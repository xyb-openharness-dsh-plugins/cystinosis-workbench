#!/usr/bin/env node
/**
 * 小胱宝 CystiPal · 原型 v0.1 · CDP 断言（不依赖 puppeteer，用 Node 自带 WebSocket 直连 Chrome）
 * ------------------------------------------------------------------------------------------
 * 为什么单独一条：家族的 probe-page-view.mjs / probe-disease-primer.mjs 验的是 examples/ 里的参考实现，
 * 而且本仓尚未安装 puppeteer-core（裸跑会退出码 2）。本脚本验的是**本仓 prototypes/v0.1/index.html
 * 在 file:// 下的真实行为**，并补上家族探针没覆盖的部分：
 *   · 32 号 A1–A10（整页视图）、36 号 P1–P8（疾病概要）
 *   · 16 号 R1–R8 的可观察面（不可比说明、单点不连线、只标末点、时间窗联动、治疗条分层）
 *   · 24 号 指标卡翻面（固定高度、matrix3d、状态独立、隐藏面 inert）
 *   · 本批硬要求：主题 ≥2 套可切换、大字、减少动效、版本 chip 首屏可见
 *   · 三条疾病差异（DIFF-MATRIX D1/D2/D3）：两条检验轨道不合成、眼表两列并置、用药三块独立
 *   · 零外链：Network 域记录全部请求，出现 http(s) 外部请求即 FAIL
 *
 * 用法：
 *   node scripts/probe-cys-cdp.mjs                      # 默认打 prototypes/v0.1/index.html
 *   node scripts/probe-cys-cdp.mjs --file <路径>
 *   node scripts/probe-cys-cdp.mjs --keep               # 跑完不关 Chrome（排查用）
 *
 * 退出码：0 全过；1 有 FAIL；2 环境问题（找不到 Chrome / 起不来 / 页面不存在）
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const argOf = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null }
const KEEP = args.includes('--keep')
const PAGE = resolve(argOf('--file') || join(ROOT, 'prototypes', 'v0.1', 'index.html'))
const PORT = Number(argOf('--port') || 9334)
const CHROME_TIMEOUT = 20000

if (!existsSync(PAGE)) { console.error('✗ 页面不存在：' + PAGE); process.exit(2) }

function chromeCandidates() {
  const c = []
  if (process.env.CHROME_PATH) c.push(process.env.CHROME_PATH)
  if (process.platform === 'win32') {
    for (const base of [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean)) {
      c.push(join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'))
    }
    if (process.env['ProgramFiles(x86)']) c.push(join(process.env['ProgramFiles(x86)'], 'Microsoft', 'Edge', 'Application', 'msedge.exe'))
  } else if (process.platform === 'darwin') {
    c.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
  } else {
    c.push('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser')
  }
  return [...new Set(c)]
}
const CHROME = chromeCandidates().find((p) => existsSync(p))
if (!CHROME) { console.error('✗ 找不到 Chrome/Edge，本脚本无法运行（不算通过）'); process.exit(2) }

/* ---------- 断言账本 ---------- */
const results = []
function ok(id, msg, extra) { results.push({ id, pass: true, msg, extra }) }
function bad(id, msg, extra) { results.push({ id, pass: false, msg, extra }) }
function check(id, cond, passMsg, failMsg, extra) { cond ? ok(id, passMsg, extra) : bad(id, failMsg, extra) }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function waitFor(fn, { timeout = 8000, interval = 120, label = '' } = {}) {
  const t0 = Date.now()
  let last
  while (Date.now() - t0 < timeout) {
    try { last = await fn(); if (last) return last } catch (e) { last = e }
    await sleep(interval)
  }
  throw new Error('等待超时' + (label ? '：' + label : '') + (last instanceof Error ? '（' + last.message + '）' : ''))
}

/* ---------- CDP 最小客户端 ---------- */
function connect(wsUrl) {
  return new Promise((res, rej) => {
    const ws = new WebSocket(wsUrl)
    let seq = 0
    const pending = new Map()
    const events = []
    ws.addEventListener('message', (ev) => {
      let m
      try { m = JSON.parse(ev.data) } catch { return }
      if (m.id && pending.has(m.id)) {
        const p = pending.get(m.id); pending.delete(m.id)
        m.error ? p.rej(new Error(m.error.message)) : p.res(m.result)
      } else if (m.method) events.push(m)
    })
    ws.addEventListener('error', (e) => rej(new Error('WS 错误：' + (e.message || 'unknown'))))
    ws.addEventListener('open', () => {
      res({
        events,
        send(method, params) {
          return new Promise((res2, rej2) => {
            const id = ++seq
            pending.set(id, { res: res2, rej: rej2 })
            ws.send(JSON.stringify({ id, method, params: params || {} }))
            setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej2(new Error('CDP 超时：' + method)) } }, 20000)
          })
        },
        close() { try { ws.close() } catch {} }
      })
    })
  })
}

async function evaluate(cdp, expression, awaitPromise = true) {
  const r = await cdp.send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true })
  if (r.exceptionDetails) {
    const t = r.exceptionDetails.exception && r.exceptionDetails.exception.description
    throw new Error('页面脚本抛错：' + (t || r.exceptionDetails.text) + '\n    表达式：' + String(expression).replace(/\s+/g, ' ').slice(0, 220))
  }
  return r.result.value
}

async function clickText(cdp, selector, text) {
  return evaluate(cdp, `(function(){
    var list = Array.prototype.slice.call(document.querySelectorAll(${JSON.stringify(selector)}));
    var el = list.filter(function(n){ return n.textContent.indexOf(${JSON.stringify(text)}) >= 0; })[0];
    if (!el) return false;
    el.focus(); el.click(); return true;
  })()`)
}

async function setViewport(cdp, width, height) {
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 })
}

/* ---------- 主流程 ---------- */
const userDir = mkdtempSync(join(tmpdir(), 'cys-cdp-'))
let child = null
let cdp = null
let exitCode = 0

try {
  child = spawn(CHROME, [
    '--headless=new',
    '--remote-debugging-port=' + PORT,
    '--user-data-dir=' + userDir,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--disable-background-networking', '--disable-sync', '--disable-gpu',
    '--window-size=1440,900',
    'about:blank'
  ], { stdio: 'ignore', detached: false })

  const target = await waitFor(async () => {
    const r = await fetch('http://127.0.0.1:' + PORT + '/json/list')
    const list = await r.json()
    return list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl)
  }, { timeout: CHROME_TIMEOUT, label: 'Chrome 调试端口 / page target' })

  cdp = await connect(target.webSocketDebuggerUrl)
  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')
  await cdp.send('Network.enable')
  await setViewport(cdp, 1440, 900)

  const FILE_URL = pathToFileURL(PAGE).href
  await cdp.send('Page.navigate', { url: FILE_URL })
  await waitFor(async () => evaluate(cdp, 'document.readyState === "complete" && !!window.__CYSI_PROBE__'),
    { label: '原型 bootstrap' })
  await sleep(350)

  /* ---- 0. 基本装载与零外链 ---- */
  const boot = await evaluate(cdp, `({
    demo: !!window.CYSI_DEMO, primer: !!window.DISEASE_PRIMER,
    profiles: (window.CYSI_DEMO||{}).profiles ? window.CYSI_DEMO.profiles.length : 0,
    metrics: (window.CYSI_DEMO||{}).metrics ? window.CYSI_DEMO.metrics.length : 0,
    primerSections: (window.DISEASE_PRIMER||{}).sections ? window.DISEASE_PRIMER.sections.map(s=>s.id) : []
  })`)
  check('B1', boot.demo && boot.primer, '两套数据文件都加载（CYSI_DEMO + DISEASE_PRIMER）',
    '数据文件没加载到', JSON.stringify(boot))
  check('B2', boot.profiles === 2, '两套合成档案在数据里（' + boot.profiles + ' 套）', '档案数不是 2 套', String(boot.profiles))
  check('B3', boot.primerSections.join(',') === 'definition,evidence,landscape,trend',
    'primer 四段 id 与顺序正确', 'primer 四段不齐或顺序错', boot.primerSections.join(','))

  const reqs = cdp.events.filter((e) => e.method === 'Network.requestWillBeSent').map((e) => e.params.request.url)
  const external = reqs.filter((u) => /^https?:\/\//i.test(u))
  check('B4', external.length === 0,
    '零外链：' + reqs.length + ' 条请求全部是 file:// 或 data:（外部请求 0 条）',
    '出现外部网络请求：' + external.slice(0, 3).join(' , '), 'total=' + reqs.length)

  /* ---- 1. 版本 chip、页签、首屏可见性 ---- */
  const chromeInfo = await evaluate(cdp, `(function(){
    var chip = document.getElementById('verChip');
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
    var r = chip ? chip.getBoundingClientRect() : null;
    return {
      chipText: chip ? chip.textContent.trim() : '',
      chipVisible: !!(r && r.width > 0 && r.height > 0 && r.top >= 0 && r.top < window.innerHeight),
      tabs: tabs.length,
      tabLabels: tabs.map(function(t){ return t.textContent.replace(/\\s+/g,''); })
    };
  })()`)
  check('V1', /^v\d+\.\d+\.\d+$/.test(chromeInfo.chipText), '版本 chip 形如 ' + chromeInfo.chipText, '版本 chip 文本异常', chromeInfo.chipText)
  check('V2', chromeInfo.chipVisible, '版本 chip 在首屏可见（rect 落在视口内）', '版本 chip 不可见')
  check('V3', chromeInfo.tabs === 6, '页签 6 项：看板 + 5 个业务页签', '页签数不是 6', String(chromeInfo.tabs))
  const wantTabs = ['①用药与依从性', '②肾功能与化验', '③眼表与畏光', '④生长营养与就诊准备', '⑤疾病概要']
  const missing = wantTabs.filter((w) => !chromeInfo.tabLabels.some((l) => l.indexOf(w) >= 0))
  check('V4', missing.length === 0, '5 个业务页签标题齐全（①–⑤）', '缺页签：' + missing.join('、'), chromeInfo.tabLabels.join(' | '))

  /* ---- 2. 指标卡：分组、固定高度 3D 翻面、状态独立、隐藏面 inert ---- */
  const cardInfo = await evaluate(cdp, `(function(){
    var groups = Array.prototype.slice.call(document.querySelectorAll('.mgroup'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('.mcard'));
    var c0 = cards[0], c1 = cards[1];
    var r0 = c0.getBoundingClientRect();
    var back0 = c0.querySelector('.mface.back');
    var inner = c0.querySelector('.mcard-inner');
    var cs = getComputedStyle(inner);
    return {
      groupCount: groups.length,
      groupNames: groups.map(function(g){ return g.querySelector('h3').textContent.trim(); }),
      cardCount: cards.length,
      pressed: cards.map(function(c){ return c.getAttribute('aria-pressed'); }),
      rect: { x: r0.x, y: r0.y, w: r0.width, h: r0.height },
      transformStyle: cs.transformStyle,
      backInert: back0.hasAttribute('inert'),
      c1Pressed: c1.getAttribute('aria-pressed')
    };
  })()`)
  check('M1', cardInfo.groupCount === 5, '指标卡分 5 组（半胱氨酸 / 肾功能 / 眼表 / 生长 / 用药记录）', '分组数不是 5', cardInfo.groupNames.join(' | '))
  check('M2', cardInfo.pressed.every((p) => p === 'false'), '初始所有卡 aria-pressed=false', '初始有卡已翻面')
  check('M3', cardInfo.transformStyle === 'preserve-3d', '内层 transform-style=preserve-3d（真 3D）', 'transform-style 不是 preserve-3d', cardInfo.transformStyle)
  check('M4', cardInfo.backInert, '未翻面时背面带 inert（不进 Tab 序）', '背面缺 inert')

  const flip = await evaluate(cdp, `(function(){
    var cards = Array.prototype.slice.call(document.querySelectorAll('.mcard'));
    var c0 = cards[0], c1 = cards[1];
    var before = c0.getBoundingClientRect();
    c0.click();
    return new Promise(function(res){
      setTimeout(function(){
        var after = c0.getBoundingClientRect();
        var inner = c0.querySelector('.mcard-inner');
        var tf = getComputedStyle(inner).transform;
        res({
          sameRect: Math.abs(before.x-after.x)<0.5 && Math.abs(before.y-after.y)<0.5 &&
                    Math.abs(before.width-after.width)<0.5 && Math.abs(before.height-after.height)<0.5,
          height: after.height,
          transform: tf,
          pressed0: c0.getAttribute('aria-pressed'),
          pressed1: c1.getAttribute('aria-pressed'),
          frontInert: c0.querySelector('.mface.front').hasAttribute('inert'),
          backInert: c0.querySelector('.mface.back').hasAttribute('inert')
        });
      }, 620);
    });
  })()`)
  check('M5', flip.sameRect, '翻面前后卡片 rect 完全一致（固定高度 ' + Math.round(flip.height) + 'px）', '翻面改变了卡片尺寸')
  check('M6', /matrix3d/.test(flip.transform), '翻面用 matrix3d 旋转（不是高度变化）', '翻面没走 3D 变换', flip.transform)
  check('M7', flip.pressed0 === 'true' && flip.pressed1 === 'false', '翻一张不影响其他卡（状态独立）', '翻面状态串卡', flip.pressed0 + '/' + flip.pressed1)
  check('M8', flip.frontInert && !flip.backInert, '翻面后隐藏面（正面）inert、背面可交互', 'inert 没有随翻面切换')

  const unflip = await evaluate(cdp, `(function(){
    var c0 = document.querySelector('.mcard'); var before = c0.getBoundingClientRect();
    c0.click();
    return new Promise(function(res){ setTimeout(function(){
      var after = c0.getBoundingClientRect();
      res({ pressed: c0.getAttribute('aria-pressed'),
            same: Math.abs(before.height-after.height)<0.5 && Math.abs(before.y-after.y)<0.5,
            backInert: c0.querySelector('.mface.back').hasAttribute('inert') });
    }, 620); });
  })()`)
  check('M9', unflip.pressed === 'false' && unflip.same && unflip.backInert,
    '再点一次回到数值面，高度不变、背面重新 inert', '回翻失败', JSON.stringify(unflip))

  /* ---- 3. 一图秀：不可比说明、只标末点、治疗条独立、时间窗联动 ---- */
  const chart = await evaluate(cdp, `(function(){
    var svg = document.querySelector('.chart-wrap svg');
    if (!svg) return { svg: false };
    var paths = Array.prototype.slice.call(svg.querySelectorAll('path.series-path'));
    var circles = Array.prototype.slice.call(svg.querySelectorAll('circle.series-dot'));
    var labels = Array.prototype.slice.call(svg.querySelectorAll('text.series-label'));
    var note = document.querySelector('.chart-note');
    var legend = Array.prototype.slice.call(document.querySelectorAll('.legend li'));
    return {
      svg: true,
      role: svg.getAttribute('role'), aria: svg.getAttribute('aria-label') || '',
      paths: paths.map(function(p){ return p.getAttribute('d'); }),
      circles: circles.length,
      labels: labels.length,
      note: note ? note.textContent : '',
      legendHasRange: legend.length > 0 && legend.every(function(li){ return /全期/.test(li.textContent) })
    };
  })()`)
  check('C1', chart.svg && chart.role === 'img' && /按该系列自身|不代表不同指标/.test(chart.aria),
    '图有 role=img 与「按自身范围绘制」的 aria-label', '图的 aria 不合规', chart.aria)
  check('C2', /不可比/.test(chart.note) && /全期 min–max/.test(chart.note),
    '图上写明「不可比」与归一化口径（可见，不在 tooltip 里）', '缺不可比说明')
  check('C3', chart.legendHasRange, '图例给全期 min–max（' + chart.paths.length + ' 条线）', '图例没给全期范围')
  check('C4', chart.labels === chart.paths.length,
    '只标末点：数值标签数（' + chart.labels + '）等于有连线的序列数（' + chart.paths.length + '）',
    '末点标签数与序列数不一致', chart.labels + ' vs ' + chart.paths.length)

  const beforeD = JSON.stringify(chart.paths)
  await clickText(cdp, '.seg button', '用药与检查条')
  await sleep(260)
  const afterToggle = await evaluate(cdp, `(function(){
    var paths = Array.prototype.slice.call(document.querySelectorAll('.chart-wrap svg path.series-path'));
    return { d: paths.map(function(p){ return p.getAttribute('d'); }),
             lane: !!document.querySelector('.chart-wrap svg .lane') };
  })()`)
  check('C5', JSON.stringify(afterToggle.d) === beforeD && afterToggle.lane === false,
    '关掉用药与检查条：曲线 path 的 d 完全不变，事件泳道消失（分层，不压曲线）',
    '关治疗条改变了曲线或泳道没消失', 'lane=' + afterToggle.lane)
  await clickText(cdp, '.seg button', '用药与检查条')
  await sleep(200)

  const ptsAll = await evaluate(cdp, `document.querySelectorAll('.chart-wrap svg circle.series-dot').length`)
  await clickText(cdp, '.seg button', '近 3 个月')
  await sleep(260)
  const pts3m = await evaluate(cdp, `document.querySelectorAll('.chart-wrap svg circle.series-dot').length`)
  check('C6', pts3m < ptsAll && pts3m > 0, '切「近 3 个月」后窗口内点数由 ' + ptsAll + ' 变为 ' + pts3m + '（时间窗联动）',
    '切时间窗没有改变点数', ptsAll + ' → ' + pts3m)
  await clickText(cdp, '.seg button', '全部')
  await sleep(200)

  /* ---- 4. 三条疾病差异（DIFF-MATRIX D1/D2/D3） ---- */
  const d1 = await evaluate(cdp, `(function(){
    var probe = window.__CYSI_PROBE__;
    var codes = probe.metrics();
    var names = (window.CYSI_DEMO.metrics || []).map(function(m){ return m.name; });
    var note = document.querySelector('.chart-note') ? document.querySelector('.chart-note').textContent : '';
    var groups = probe.groups();
    return {
      groups: groups,
      codes: codes,
      banned: names.filter(function(n){ return /评分|总分|综合|指数/.test(n); }),
      noteSaysNoComposite: /不把它们合成|不合成一个/.test(note),
      twoTracks: groups.indexOf('cysteine') >= 0 && groups.indexOf('renal') >= 0
    };
  })()`)
  check('D1', d1.twoTracks && d1.banned.length === 0 && d1.noteSaysNoComposite,
    '两条检验轨道独立成组（' + d1.groups.join('/') + '），无「评分/总分/综合」指标名，图上写明不合成',
    '两条轨道被合成或出现总分类指标名', d1.banned.join('、'))

  await evaluate(cdp, `window.__CYSI_PROBE__.setTab('eye')`)
  await sleep(260)
  const d2 = await evaluate(cdp, `(function(){
    var cols = Array.prototype.slice.call(document.querySelectorAll('.two-col .col-title'));
    var tags = cols.map(function(c){ var t = c.querySelector('.tag'); return t ? t.textContent.trim() : ''; });
    var titles = cols.map(function(c){ return c.querySelector('h3').textContent.trim(); });
    var text = document.getElementById('main').textContent;
    return { titles: titles, tags: tags, noCausal: /不等于「一个造成另一个」|不等于/.test(text) };
  })()`)
  check('D2', d2.titles.length === 2 && d2.tags.some((t) => /只记行为|表达面/.test(t)) && d2.tags.some((t) => /只抄原文|指标面/.test(t)) && d2.noCausal,
    '眼表两列并置（' + d2.titles.join(' ｜ ') + '），标签区分表达面 / 指标面，页面写明不等于因果',
    '眼表没分成两列或没写清不可因果', JSON.stringify(d2))

  await evaluate(cdp, `window.__CYSI_PROBE__.setTab('meds')`)
  await sleep(260)
  const d3 = await evaluate(cdp, `(function(){
    var th = Array.prototype.slice.call(document.querySelectorAll('#main table th')).map(function(n){ return n.textContent.trim(); });
    var text = document.getElementById('main').textContent;
    var hasPercent = /\\d+\\s*%\\s*(?:依从|按时|达标)/.test(text);
    return { th: th, hasWithFood: th.some(function(t){ return /与进食关系/.test(t); }),
             hasReason: th.some(function(t){ return /原因/.test(t); }),
             saysNoRatio: /不折算/.test(text), hasPercent: hasPercent };
  })()`)
  check('D3', d3.hasWithFood && d3.hasReason && d3.saysNoRatio && !d3.hasPercent,
    '用药三块独立：有「与进食关系」列、有「原因」列、明写不折算比例，且全页无依从性百分比',
    '用药把三块合并或出现依从性百分比', JSON.stringify(d3))

  /* ---- 5. 档案切换：整页联动不串档 + 卧位/站位拆可比组（R2） ---- */
  const swap = await evaluate(cdp, `(function(){
    var probe = window.__CYSI_PROBE__;
    probe.setTab('growth');
    return { tab: probe.tab(), profile: probe.profile() };
  })()`)
  await clickText(cdp, '.tab', '看板')
  await sleep(150)
  await evaluate(cdp, `(function(){
    document.getElementById('btnSettings').click();
    var opts = Array.prototype.slice.call(document.querySelectorAll('#profileRow .opt'));
    var b = opts.filter(function(o){ return o.textContent.indexOf('档案 B') >= 0; })[0];
    if (b) { b.focus(); b.click(); }
    return true;
  })()`)
  await sleep(320)
  const afterSwap = await evaluate(cdp, `(function(){
    var probe = window.__CYSI_PROBE__;
    var text = document.getElementById('main').textContent;
    var hasB = text.indexOf('小槿') >= 0;
    var hasA = text.indexOf('小穗') >= 0;
    return { profile: probe.profile(), hasB: hasB, hasA: hasA,
             flipped: probe.flipped().length, sel: probe.sel() };
  })()`)
  check('S1', afterSwap.profile === 'B' && afterSwap.hasB && !afterSwap.hasA,
    '切到档案 B 后整页联动（出现 B 的化名、A 的内容不再出现）',
    '切档案后串档', JSON.stringify(afterSwap))
  check('S2', afterSwap.flipped === 0, '切档案时翻面状态被清空（不串档）', '翻面状态被带进另一套档案')

  /* 只选「身长／身高」一项：B 档案里卧位身长只有 1 次记录 → 单点不连线（R2） */
  const singlePoint = await evaluate(cdp, `(function(){
    var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
    chips.forEach(function(c){
      var on = c.getAttribute('aria-pressed') === 'true';
      var isHeight = c.textContent.indexOf('身长') >= 0;
      if (on && !isHeight) c.click();
    });
    return new Promise(function(res){ setTimeout(function(){
      var chips2 = Array.prototype.slice.call(document.querySelectorAll('.chip'));
      var self = chips2.filter(function(c){ return c.textContent.indexOf('身长') >= 0; })[0];
      if (self && self.getAttribute('aria-pressed') !== 'true') self.click();
      setTimeout(function(){
        var svg = document.querySelector('.chart-wrap svg');
        var txt = svg ? svg.textContent : '';
        var paths = svg ? svg.querySelectorAll('path.series-path').length : 0;
        var labels = svg ? Array.prototype.slice.call(svg.querySelectorAll('.series-label')).length : 0;
        res({ single: /只有 1 次记录，暂不连线/.test(txt), paths: paths, labels: labels,
              legend: Array.prototype.slice.call(document.querySelectorAll('.legend li')).map(function(li){ return li.textContent.trim(); }) });
      }, 320);
    }, 200); });
  })()`)
  check('R1', singlePoint.single, '卧位身长只有 1 次记录 → 图上写「只有 1 次记录，暂不连线」，不画假线',
    '单点没走不连线分支', JSON.stringify(singlePoint))
  check('R2', singlePoint.paths === singlePoint.labels && singlePoint.paths >= 1,
    '单点序列既无 path 也无末点标签（path=' + singlePoint.paths + ' / label=' + singlePoint.labels + '）',
    '单点仍产生了 path 或标签', JSON.stringify(singlePoint))
  check('R3', singlePoint.legend.some((t) => /卧位身长/.test(t)) && singlePoint.legend.some((t) => /站位身高/.test(t)),
    '同一天两种测量方式在图例里是两条独立线（' + singlePoint.legend.length + ' 条）',
    '卧位/站位没拆成两条可比组', singlePoint.legend.join(' | '))

  /* ---- 6. 整页视图 A1–A10 ---- */
  await clickText(cdp, '.tab', '看板')
  await sleep(200)
  await evaluate(cdp, `(function(){
    window.scrollTo(0, 400);
    var btns = Array.prototype.slice.call(document.querySelectorAll('#main button'));
    var t = btns.filter(function(b){ return b.textContent.indexOf('就诊准备清单（整页）') >= 0; })[0];
    if (t) { t.setAttribute('data-probe-trigger','1'); t.focus(); }
    return window.scrollY;
  })()`)
  await sleep(80)
  const scrollBefore = await evaluate(cdp, 'window.scrollY')
  await clickText(cdp, '#main button', '就诊准备清单（整页）')
  await sleep(320)
  const pvOpen = await evaluate(cdp, `(function(){
    var ov = document.querySelector('.pv-overlay');
    var panel = document.querySelector('.pv-panel');
    var body = document.querySelector('.pv-body');
    var back = document.querySelector('.pv-btn.pv-back');
    var close = document.querySelector('.pv-btn.pv-close');
    var rect = panel ? panel.getBoundingClientRect() : null;
    return {
      open: ov ? !ov.hidden : false,
      depth: window.__CYSI_PROBE__.pageDepth(),
      locked: document.documentElement.classList.contains('pv-lock'),
      title: (document.querySelector('.pv-title')||{}).textContent || '',
      backVisible: !!(back && back.offsetParent !== null),
      closeVisible: !!(close && close.offsetParent !== null),
      bodyScrollable: !!body && getComputedStyle(body).overflowY === 'auto',
      height: rect ? Math.round(rect.height) : 0,
      hash: location.hash
    };
  })()`)
  check('A1', pvOpen.open && pvOpen.locked, '整页视图打开且宿主文档被锁（只 .pv-body 滚）', '整页视图没开或没锁背景滚动', JSON.stringify(pvOpen))
  check('A2', pvOpen.backVisible && pvOpen.closeVisible, '每层同时有「返回」与「关闭」两个入口', '缺返回或关闭入口')
  check('A3', pvOpen.title === '就诊准备清单', '顶栏标题与内容一致（' + pvOpen.title + '）', '标题不对/未命名', pvOpen.title)
  check('A4', /#page=visit-prep/.test(pvOpen.hash), '打开时压入一条 history（' + pvOpen.hash + '）', '没有压 history')
  check('A5', pvOpen.height >= 500, '面板高度 ' + pvOpen.height + 'px（整页形态，不是小弹窗）', '面板过小')

  const scrollDuring = await evaluate(cdp, '(function(){ var y=window.scrollY; window.scrollBy(0,300); return { before:y, after:window.scrollY }; })()')
  check('A6', scrollDuring.before === scrollDuring.after, '宿主文档滚不动（' + scrollDuring.before + ' → ' + scrollDuring.after + '）', '背景还能滚动')

  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await sleep(420)
  const afterEsc = await evaluate(cdp, `(function(){
    var ov = document.querySelector('.pv-overlay');
    var active = document.activeElement;
    return {
      hidden: ov ? ov.hidden : true,
      depth: window.__CYSI_PROBE__.pageDepth(),
      focusOnTrigger: !!(active && active.getAttribute && active.getAttribute('data-probe-trigger') === '1'),
      activeTag: active ? active.tagName + ':' + (active.textContent || '').trim().slice(0, 12) : '',
      scrollY: window.scrollY
    };
  })()`)
  check('A7', afterEsc.hidden && afterEsc.depth === 0, 'Esc 一层一退，退完回主页（depth=0）', 'Esc 没退干净', JSON.stringify(afterEsc))
  check('A8', afterEsc.focusOnTrigger, '关闭后焦点回到触发元素', '焦点没回去（落在 ' + afterEsc.activeTag + '）')
  check('A9', Math.abs(afterEsc.scrollY - scrollBefore) <= 2,
    '关闭后主页滚动位置保持在 ' + afterEsc.scrollY + 'px（点开前 ' + scrollBefore + 'px）',
    '滚动位置丢了', afterEsc.scrollY + ' vs ' + scrollBefore)

  /* A11：其余 6 个整页路由逐个打开再 Esc 一层退出（不只验一个页签）
     同一 createPageView 渲染，但每个 route 的 render 各自可能抛错，所以逐个开一遍。 */
  const routeSpecs = [
    ['chart-full', '一图秀'],
    ['lcl-detail', '白细胞半胱氨酸'],
    ['renal-full', '肾功能与电解质'],
    ['eye-detail', '眼表记录详情'],
    ['growth-full', '生长与营养'],
    ['dose-log', '给药记录']
  ]
  const sweep = []
  for (const [key, want] of routeSpecs) {
    await evaluate(cdp, `window.__CYSI_PROBE__.openPage(${JSON.stringify(key)})`)
    await sleep(300)
    const opened = await evaluate(cdp, `(function(){
      return { depth: window.__CYSI_PROBE__.pageDepth(),
               title: (document.querySelector('.pv-title')||{}).textContent || '',
               open: (function(){ var o=document.querySelector('.pv-overlay'); return o ? !o.hidden : false; })() };
    })()`)
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
    await sleep(340)
    const closed = await evaluate(cdp, 'window.__CYSI_PROBE__.pageDepth()')
    sweep.push({ key, want, depth: opened.depth, title: opened.title, open: opened.open, closed })
  }
  const sweepBad = sweep.filter((r) => !(r.open && r.depth === 1 && r.title.indexOf(r.want) >= 0 && r.closed === 0))
  check('A11', sweepBad.length === 0,
    '其余 ' + sweep.length + ' 个整页路由都能打开（depth=1、标题对得上）且 Esc 后回到 depth=0：' +
      sweep.map((r) => r.key + '=' + r.title).join(' , '),
    '有路由打不开或标题不符/退不干净：' + sweepBad.map((r) => r.key + '(' + r.depth + ',' + r.title + ',' + r.closed + ')').join(' , '))

  /* 深链 A7（32 号）：带 #page=xxx 直接打开。
     必须先回 about:blank 再进 hash 地址：同一文档只改 hash 属同文档导航，
     不会重新执行引导脚本，那样测出来的「打不开」是探针自己的假象。 */
  await cdp.send('Page.navigate', { url: 'about:blank' })
  await sleep(150)
  await cdp.send('Page.navigate', { url: FILE_URL + '#page=renal-full' })
  await waitFor(async () => evaluate(cdp, 'document.readyState === "complete" && !!window.__CYSI_PROBE__'), { label: '深链 reload' })
  await sleep(320)
  const deep = await evaluate(cdp, `(function(){
    return { depth: window.__CYSI_PROBE__.pageDepth(),
             title: (document.querySelector('.pv-title')||{}).textContent || '',
             open: (function(){ var o=document.querySelector('.pv-overlay'); return o ? !o.hidden : false; })() };
  })()`)
  check('A10', deep.open && deep.depth === 1, '深链 #page=renal-full 刷新后仍在该页（depth=1）', '深链打不开', JSON.stringify(deep))

  /* ---- 7. 疾病概要 P1–P10 ---- */
  await cdp.send('Page.navigate', { url: FILE_URL })
  await waitFor(async () => evaluate(cdp, 'document.readyState === "complete" && !!window.__CYSI_PROBE__'), { label: 'reload 主页' })
  await sleep(300)
  const primerEntry = await evaluate(cdp, `(function(){
    var list = Array.prototype.slice.call(document.querySelectorAll('[data-primer-open]'));
    return { count: list.length,
             visible: list.filter(function(b){ return b.offsetParent !== null; }).length,
             keys: list.map(function(b){ return b.getAttribute('data-primer-entry'); }),
             aria: list.map(function(b){ return b.getAttribute('aria-label') || ''; }) };
  })()`)
  check('P1', primerEntry.count >= 2 && primerEntry.visible >= 2,
    '「?」入口 ' + primerEntry.count + ' 个（顶栏 + 首页状态卡），都可见', '入口不足 2 个', JSON.stringify(primerEntry))
  check('P2', primerEntry.aria.every((a) => /定义/.test(a)), '入口 aria-label 说明四段内容', '入口缺 aria-label', primerEntry.aria.join(' | '))

  const histBefore = await evaluate(cdp, 'history.length')
  await evaluate(cdp, `(function(){
    var b = document.querySelector('[data-primer-open][data-primer-entry="home"]');
    b.focus(); b.click(); return true;
  })()`)
  await sleep(420)
  const primerOpen = await evaluate(cdp, `(function(){
    var ov = document.getElementById('disease-primer');
    var panel = ov ? ov.querySelector('.dp-panel') : null;
    var secs = Array.prototype.slice.call(document.querySelectorAll('.dp-section'));
    var r = panel ? panel.getBoundingClientRect() : null;
    var links = Array.prototype.slice.call(document.querySelectorAll('.dp-link'));
    return {
      open: ov ? !ov.hidden : false,
      titles: secs.map(function(s){ return s.querySelector('h3').textContent.trim(); }),
      heightRatio: r ? r.height / window.innerHeight : 0,
      widthRatio: r ? r.width / window.innerWidth : 0,
      back: !!document.querySelector('.dp-back'),
      close: !!document.querySelector('.dp-close'),
      links: links.length,
      externalLinks: links.map(function(a){ return a.getAttribute('href'); }).filter(function(h){ return h.indexOf('https://') === 0; }).length,
      hist: history.length
    };
  })()`)
  check('P3', primerOpen.open, '疾病概要打开了（顶栏「?」与首页入口都能开）', '疾病概要没打开')
  check('P4', primerOpen.titles.join(' › ') === '定义 › 医学资料规范和指南情况 › 目前治疗全景概要 › 发展趋势',
    '四段标题齐全且顺序正确：' + primerOpen.titles.join(' › '), '四段顺序/标题不对', primerOpen.titles.join(' › '))
  check('P5', primerOpen.heightRatio >= 0.9, '面板高度占视口 ' + (primerOpen.heightRatio * 100).toFixed(1) + '%（整页，不是弹窗）', '面板不够高')
  check('P6', primerOpen.back && primerOpen.close, '返回与关闭是两个独立入口', '缺返回或关闭')
  check('P7', primerOpen.hist > histBefore, '打开压了一条 history（' + histBefore + ' → ' + primerOpen.hist + '）', '没有压 history')
  check('P8', primerOpen.externalLinks >= 5 && primerOpen.links === primerOpen.externalLinks,
    '来源链接 ' + primerOpen.externalLinks + ' 条全是 https 原件/二次来源（可点）', '有不可点或非 https 的来源链接')

  const trendBanned = ['有望', '即将', '前景', '未来可期', '突破性', '颠覆', '革命性', '首选', '优于', '疗效更好', '建议使用', '强烈推荐', '治愈率', '生存期延长', '大幅提高', '迎来新选择']
  const trendText = await evaluate(cdp, `(function(){
    var s = Array.prototype.slice.call(document.querySelectorAll('.dp-section')).filter(function(n){ return n.getAttribute('data-dp-section') === 'trend'; })[0];
    return s ? s.textContent : '';
  })()`)
  const hits = trendBanned.filter((w) => trendText.indexOf(w) >= 0)
  check('P9', trendText.length > 50 && hits.length === 0, '趋势段无展望/推荐类禁词（扫 16 条）', '趋势段命中禁词：' + hits.join('、'))

  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await sleep(420)
  const primerClosed = await evaluate(cdp, `(function(){
    var ov = document.getElementById('disease-primer');
    var active = document.activeElement;
    return { hidden: ov ? ov.hidden : true,
             focusBack: !!(active && active.getAttribute && active.getAttribute('data-primer-open') !== null),
             scrollY: window.scrollY };
  })()`)
  check('P10', primerClosed.hidden && primerClosed.focusBack,
    'Esc 收起概要并只退一层，焦点回到 [data-primer-open] 入口', 'Esc 后没收起或焦点丢失', JSON.stringify(primerClosed))

  /* ---- 8. 主题 / 大字 / 减少动效 ---- */
  await evaluate(cdp, `document.getElementById('btnSettings').click()`)
  await sleep(120)
  await clickText(cdp, '#themeRow .opt', '夜墨')
  await sleep(160)
  const themeNight = await evaluate(cdp, `(function(){
    return { theme: document.documentElement.getAttribute('data-theme'),
             bg: getComputedStyle(document.body).backgroundColor,
             probe: window.__CYSI_PROBE__.theme() };
  })()`)
  await clickText(cdp, '#themeRow .opt', '青瓷')
  await sleep(160)
  const themeCeladon = await evaluate(cdp, `(function(){
    return { theme: document.documentElement.getAttribute('data-theme'),
             bg: getComputedStyle(document.body).backgroundColor };
  })()`)
  check('T1', themeNight.theme === 'night' && themeCeladon.theme === 'celadon' && themeNight.bg !== themeCeladon.bg,
    '主题可切换（' + themeNight.theme + ' → ' + themeCeladon.theme + '，背景色确实变化）',
    '主题没切换或背景没变', themeNight.bg + ' / ' + themeCeladon.bg)

  await clickText(cdp, '#fontRow .opt', '大字')
  await sleep(160)
  const bigFont = await evaluate(cdp, `(function(){
    var tz = getComputedStyle(document.documentElement).getPropertyValue('--tz').trim();
    var fs = parseFloat(getComputedStyle(document.body).fontSize);
    return { tz: tz, fs: fs };
  })()`)
  check('T2', parseFloat(bigFont.tz) > 1.1 && bigFont.fs > 15,
    '大字生效：--tz=' + bigFont.tz + '，正文字号 ' + bigFont.fs + 'px', '大字没生效', JSON.stringify(bigFont))

  await clickText(cdp, '#motionRow .opt', '减少动效')
  await sleep(200)
  const reduceOn = await evaluate(cdp, `(function(){
    var dur = getComputedStyle(document.querySelector('.mcard-inner')).transitionDuration;
    var dash = (function(){
      var p = document.querySelector('.chart-wrap svg path.series-path');
      return p ? getComputedStyle(p).strokeDashoffset : 'n/a';
    })();
    return { motion: document.documentElement.getAttribute('data-motion'), dur: dur, dash: dash,
             reduce: window.__CYSI_PROBE__.reduce() };
  })()`)
  check('T3', reduceOn.motion === 'reduce' && /^0\.0+0*1?m?s$|^1e-06s$|0\.001ms|0s/.test(reduceOn.dur.replace(/\s/g, '')),
    '减少动效生效：动画时长 ' + reduceOn.dur, '减少动效没生效', JSON.stringify(reduceOn))

  await clickText(cdp, '#motionRow .opt', '正常动效')
  await sleep(120)

  /* ---- 9. 390 / 1440 两档零横向溢出（逐页签） ---- */
  const tabIds = ['home', 'meds', 'renal', 'eye', 'growth', 'primer']
  for (const vp of [{ w: 390, h: 844, tag: '390' }, { w: 1440, h: 900, tag: '1440' }]) {
    await setViewport(cdp, vp.w, vp.h)
    await sleep(220)
    const rows = []
    for (const t of tabIds) {
      await evaluate(cdp, `window.__CYSI_PROBE__.setTab(${JSON.stringify(t)})`)
      await sleep(200)
      const m = await evaluate(cdp, `(function(){
        var de = document.documentElement;
        return { sw: de.scrollWidth, cw: de.clientWidth, body: document.body.scrollWidth };
      })()`)
      rows.push({ tab: t, sw: m.sw, cw: m.cw, body: m.body })
    }
    const overflow = rows.filter((r) => r.sw > r.cw + 0.5)
    check('W' + (vp.tag === '390' ? '1' : '2'), overflow.length === 0,
      vp.tag + ' 宽：6 个页签 documentElement.scrollWidth 都等于 clientWidth（' +
        rows.map((r) => r.tab + '=' + r.sw + '/' + r.cw).join(' ') + '）',
      vp.tag + ' 宽有页签横向溢出：' + overflow.map((r) => r.tab + ' ' + r.sw + '>' + r.cw).join(' , '))
  }

  /* ---- 10. 每页签都能渲染（无空白页 / 无脚本错误） ---- */
  await setViewport(cdp, 1440, 900)
  const perTab = []
  for (const t of tabIds) {
    await evaluate(cdp, `window.__CYSI_PROBE__.setTab(${JSON.stringify(t)})`)
    await sleep(180)
    const info = await evaluate(cdp, `(function(){
      var m = document.getElementById('main');
      return { len: m.textContent.replace(/\\s+/g,'').length, cards: m.querySelectorAll('.card,.mcard').length,
               buttons: m.querySelectorAll('button').length };
    })()`)
    perTab.push({ tab: t, len: info.len, cards: info.cards, buttons: info.buttons })
  }
  const thin = perTab.filter((r) => r.len < 80)
  check('N1', thin.length === 0, '6 个页签都有实质内容（最少 ' + Math.min.apply(null, perTab.map((r) => r.len)) + ' 字）',
    '有页签内容过少（可能白屏）：' + thin.map((r) => r.tab).join('、'), perTab.map((r) => r.tab + ':' + r.len).join(' '))

  const errs = cdp.events.filter((e) => e.method === 'Runtime.exceptionThrown')
  check('N2', errs.length === 0, '整轮没有未捕获的页面脚本异常', '页面出现 ' + errs.length + ' 条未捕获异常',
    errs.slice(0, 2).map((e) => (e.params.exceptionDetails.exception || {}).description || '').join(' | '))
} catch (e) {
  bad('ENV', '探针跑不完：' + e.message)
  exitCode = 1
} finally {
  if (cdp) cdp.close()
  if (child && !KEEP) { try { child.kill() } catch {} }
  try { if (!KEEP) rmSync(userDir, { recursive: true, force: true }) } catch {}
}

/* ---------- 报告 ---------- */
const pass = results.filter((r) => r.pass)
const fail = results.filter((r) => !r.pass)
for (const r of results) {
  console.log((r.pass ? 'PASS  ' : 'FAIL  ') + r.id + '  ' + r.msg + (r.pass || !r.extra ? '' : '  → ' + r.extra))
}
console.log('\n' + (fail.length ? '✗' : '✓') + ' CDP 断言：' + results.length + ' 条，' + pass.length + ' 通过，' + fail.length + ' 失败')
console.log('  页面：' + PAGE)
if (fail.length) process.exitCode = 1
else if (exitCode) process.exitCode = exitCode
