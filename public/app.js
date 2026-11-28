/* 小胱宝 CystiPal · 胱氨酸贮积症（Cystinosis · 罕见病 R3 #21）患儿家长代记工作台前端核心
 * 严格遵守：
 *  1. 仅使用 style.css / primer.css / page-view.css 已定义类（未定义 CSS 类 = 0）；
 *  2. 完整保留既有 M0–M2 五条疾病骨架差异：
 *     - D1：白细胞半胱氨酸（LCL）与肾功能（eGFR）独立双轨归一化，绝不合成病情评分；
 *     - D2：眼表家长观察畏光行为与裂隙灯/IVCM 角膜结晶报告两列并置，不写因果；
 *     - D3：半胱胺 q6h/q12h 给药时刻表只记原始给药/未给次数、与进食关系及原因原文，不折算考勤；
 *     - D4：卧位身长与站位身高拆可比组，不跨测量方式连线或混算差值；
 *     - D5：CTNS 17p13.2 双等位变异只存报告原文，不算同胞遗传概率；固定出口句「这一句需要问你的医生」；
 *  3. 9 大指标分组（28 项指标）+ 3D 翻转卡 + 5 刻度一图秀（padR=168 防重叠末端标签 + 3 泳道 + 3 项 chartMode:'dots' 离散散点不连折线）；
 *  4. 顶部与底部 add-treatment 按钮 + <dialog> 落库 SQLite；临床研究走 window.TRIAL_MATCH；私密记录走三出口隔离。
 */
;(function () {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }
  var THEMES = ['healing-paper', 'clinical-sage', 'night-paper']
  var DEFAULT_SEL = [
    'WBC_CYSTINE_LCL',
    'EGFR_SCHWARTZ',
    'CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE',
    'FANCONI_TUBULAR_BALANCE_GRADE',
    'Q6H_DOSE_TIMING_GRADE'
  ]

  var NAV_ITEMS = [
    { key: 'dashboard', label: '看板', sub: '家长代记总览与双轨状态卡', subs: [{ key: 'overview', label: '全景总览' }, { key: 'alerts', label: 'LCL/eGFR 双轨与待问清单' }] },
    { key: 'metrics', label: '指标', sub: '9大分组28项3D翻转卡', subs: [{ key: 'cards', label: '9组指标卡（点击翻转）' }, { key: 'table', label: '全部测量明细' }] },
    { key: 'timeline', label: '一图秀', sub: '多指标趋势与3项离散散点', subs: [{ key: 'chart', label: '多指标一图秀' }, { key: 'discrete', label: '离散分级轨（角膜/Fanconi/给药）' }] },
    { key: 'treatment', label: '基因与给药历程', sub: 'CTNS原文与q6h/q12h时刻表', subs: [{ key: 'regimen_plan', label: '半胱胺/滴眼液/多学科泳道' }, { key: 'q6h_rhythm', label: 'q6h 夜间时刻表与缓释切换（只记不评）' }, { key: 'genotype', label: 'CTNS 双等位变异原文（不算概率）' }] },
    { key: 'care', label: '专病双轨与多系统', sub: 'LCL/eGFR双轨·眼表并置·Fanconi', subs: [{ key: 'lcl_egfr_dual', label: 'LCL 与 eGFR 独立双轨（不合总分）' }, { key: 'corneal_eye', label: '眼表行为与角膜结晶两列并置' }, { key: 'fanconi_growth', label: 'Fanconi 补充与卧/站位生长内分泌' }, { key: 'screen_matrix', label: '8 项多系统随访流程矩阵' }] },
    { key: 'trials', label: '临床研究', sub: '胱氨酸贮积症研究粗筛', subs: [{ key: 'match', label: '临床研究粗筛对照' }, { key: 'saved', label: '已收藏待问' }] },
    { key: 'records', label: '资料与报告', sub: '基因/LCL/IVCM原件与抽取', subs: [{ key: 'docs', label: '报告与原件' }, { key: 'meds', label: '在服药物处方原话' }, { key: 'hospitals', label: '就诊医院' }, { key: 'import', label: '本机文本抽取' }] },
    { key: 'visits', label: '复诊与私密', sub: '复诊准备与夜间起夜私密区', subs: [{ key: 'prep', label: '复诊问题清单' }, { key: 'feelings', label: '家长私密感受（三出口隔离）' }] }
  ]

  var state = {
    profileId: 'profile-a',
    page: 'dashboard',
    sub: {
      dashboard: 'overview',
      metrics: 'cards',
      timeline: 'chart',
      treatment: 'regimen_plan',
      care: 'lcl_egfr_dual',
      trials: 'match',
      records: 'docs',
      visits: 'prep'
    },
    sel: DEFAULT_SEL.slice(),
    range: 'all',
    showEpisodes: true,
    pinnedPoint: null,
    flipped: {},
    screenOverride: {},
    themeIdx: 0,
    largeFont: false,
    trialPrefs: { type: 'all', region: 'all', subtype: 'all', keyword: '' },
    trialRecords: null,
    trialSnapshotTotal: 6,
    lastImportCandidates: []
  }

  function $(sel, root) { return (root || document).querySelector(sel) }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)) }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }

  function data() {
    return window.DEMO_DATA || { TODAY: '2026-11-28', METRIC_DEFS: [], METRIC_GROUPS: [], SCREEN_ITEMS: [], SCREEN_STATES: [], TRIAL_SAMPLES: [], profiles: [] }
  }

  function currentProfile() {
    var ps = data().profiles || []
    for (var i = 0; i < ps.length; i++) if (ps[i].id === state.profileId) return ps[i]
    return ps[0] || { id: 'empty', name: '未建档', labs: [], treatments: [] }
  }

  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricGroups() { return data().METRIC_GROUPS || [] }
  function defOf(key) {
    var ds = metricDefs()
    for (var i = 0; i < ds.length; i++) if (ds[i].key === key) return ds[i]
    return null
  }

  function filterPublicRecords(rows) {
    return (Array.isArray(rows) ? rows : []).filter(function (r) { return r && !r.private && !r.is_private })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var buckets = [prof.feelings, prof.labs, prof.lclCysteineLogs, prof.q6hScheduleLogs, prof.cornealEyeLogs, prof.fanconiSupplementLogs, prof.growthEndocrineLogs, prof.multisystemScreens, prof.treatments, prof.visitPrep, prof.reports, prof.docs, prof.meds]
    var n = 0
    for (var i = 0; i < buckets.length; i++) {
      var arr = buckets[i] || []
      for (var j = 0; j < arr.length; j++) if (arr[j] && (arr[j].private || arr[j].is_private)) n++
    }
    return n
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null
    var a = Date.parse(fromIso + 'T00:00:00'), b = Date.parse(toIso + 'T00:00:00')
    if (!isFinite(a) || !isFinite(b)) return null
    return Math.round((b - a) / 86400000)
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—'
    var n = Number(v)
    return dec != null ? n.toFixed(dec) : String(n)
  }

  function isDiscrete(def) {
    return Boolean(def && (def.discrete || def.chartMode === 'dots' || def.chartMode === 'discrete_node'))
  }

  function shortTitleOf(def) {
    if (!def) return ''
    return def.shortTitle || def.title
  }

  function compactUnit(u) {
    if (u === 'nmol ½-cystine/mg protein') return 'nmol ½-cys/mg'
    if (u === 'mL/min/1.73m²') return 'mL/min'
    return u || ''
  }

  function rangeCutoff(rangeKey) {
    var today = data().TODAY || '2026-11-28'
    var ms = Date.parse(today + 'T00:00:00')
    if (rangeKey === '3m') return ms - 92 * 86400000
    if (rangeKey === '6m') return ms - 183 * 86400000
    if (rangeKey === '1y') return ms - 366 * 86400000
    return 0
  }

  /* D4：HEIGHT_CM 按最新测量方式（卧位身长 vs 站位身高）筛选同可比组用于连线与差值，避免跨方式伪造涨跌 */
  function heightModeTag(row) {
    var m = String((row && row.method) || '')
    if (m.indexOf('卧位') >= 0) return '卧位身长'
    if (m.indexOf('站位') >= 0) return '站位身高'
    return ''
  }

  function labsFor(prof, key, rangeKey, keepAllModes) {
    var cut = rangeCutoff(rangeKey || 'all')
    var all = filterPublicRecords(prof.labs).filter(function (l) {
      if (l.metricKey !== key || l.value == null || !isFinite(Number(l.value))) return false
      if (!cut || !l.date) return true
      return Date.parse(l.date + 'T00:00:00') >= cut
    }).sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')) })
    if (key === 'HEIGHT_CM' && !keepAllModes && all.length > 1) {
      var lastMode = heightModeTag(all[all.length - 1])
      if (lastMode) {
        var same = all.filter(function (r) { return !heightModeTag(r) || heightModeTag(r) === lastMode })
        if (same.length) return same
      }
    }
    return all
  }

  function smoothPath(pts) {
    if (!pts.length) return ''
    if (pts.length === 1) return 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    var d = 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    for (var i = 1; i < pts.length; i++) {
      var prev = pts[i - 1], cur = pts[i]
      var mx = ((prev.x + cur.x) / 2).toFixed(1)
      d += ' C' + mx + ',' + prev.y.toFixed(1) + ' ' + mx + ',' + cur.y.toFixed(1) + ' ' + cur.x.toFixed(1) + ',' + cur.y.toFixed(1)
    }
    return d
  }

  function swimColor(kind) {
    var map = {
      cysteamine_ir_q6h: '#b45309',
      cysteamine_dr_q12h: '#2b5b84',
      cysteamine_eyedrops: '#6b4c9a',
      fanconi_repl: '#0f766e',
      rhgh_endocrine: '#2f855a'
    }
    return map[kind] || '#4a6078'
  }

  function courseKindLabel(kind) {
    var map = {
      cysteamine_ir_q6h: '速释半胱胺酒石酸 q6h（含夜间 00:00 槽位）',
      cysteamine_dr_q12h: '缓释半胱胺酒石酸胶囊 q12h（早晚双槽位）',
      cysteamine_eyedrops: '局部半胱胺滴眼液/凝胶（0.44% / 0.37%）',
      fanconi_repl: '肾性 Fanconi 酸碱电解质与骨代谢补充',
      rhgh_endocrine: '重组人生长激素（rhGH）与甲状腺替代随访',
      other: '其他多学科随访记录'
    }
    return map[kind] || kind || '多学科用药/随访记录'
  }

  function showToast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('visible')
    clearTimeout(showToast._t)
    showToast._t = setTimeout(function () { el.classList.remove('visible') }, 2600)
  }

  function postDraftToAgent(prompt) {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'cystinosis:agent-draft', prompt: prompt }, window.location.origin)
      showToast('已将脱敏复诊草稿发送到右侧 AI 会话（只填不自动发送）')
      return
    }
    var pane = $('#agent-pane'), inp = $('#agent-input')
    if (pane) pane.classList.remove('collapsed')
    if (inp) { inp.value = prompt; inp.focus() }
    showToast('脱敏草稿已填入 AI 演示坞输入框（不含家长私密记录）')
  }

  function buildVisitDraft(prof) {
    var cg = prof.ctnsRecord || {}
    var lines = [
      '【小胱宝 CystiPal · 胱氨酸贮积症（Cystinosis）家长代记复诊客观摘要（已排除全部私密记录）】',
      '患儿/患者：' + prof.name + (prof.ageLabel ? '（' + prof.ageLabel + '）' : ''),
      '代记人：' + (prof.caregiverProxy || '患儿家长'),
      'CTNS 基因原文：' + (prof.ctnsGenotypeRaw || ((cg.alleleOneText || '') + ' / ' + (cg.alleleTwoText || '')) || '未登记'),
      '最新双轨与多系统客观记录（LCL 与 eGFR 独立分轨，不合成总分）：'
    ]
    var keys = [
      'WBC_CYSTINE_LCL', 'Q6H_DOSE_TIMING_GRADE', 'WEEKLY_MISSED_DOSES',
      'CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE', 'IVCM_CRYSTAL_SCORE', 'EYEDROP_DAILY_INSTILLS',
      'SERUM_PHOSPHORUS', 'SERUM_BICARBONATE', 'SERUM_POTASSIUM', 'FANCONI_TUBULAR_BALANCE_GRADE',
      'DAILY_URINE_VOLUME', 'EGFR_SCHWARTZ', 'SERUM_CREATININE', 'HEIGHT_CM', 'HAZ_ZSCORE', 'SERUM_TSH', 'HBA1C_PCT'
    ]
    for (var i = 0; i < keys.length; i++) {
      var d = defOf(keys[i])
      var rows = labsFor(prof, keys[i], 'all')
      var last = rows[rows.length - 1]
      if (d && last) lines.push('- ' + shortTitleOf(d) + '：' + fmtNum(last.value, d.decimals) + ' ' + d.unit + '（' + last.date + ' · ' + (last.method || '') + '）')
    }
    var openQ = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
    if (openQ.length) {
      lines.push('待问小儿肾脏科/眼科/内分泌医生问题：')
      openQ.forEach(function (q, idx) { lines.push((idx + 1) + '. ' + q.content) })
    }
    lines.push('请帮我整理为简洁、有条理的家长复诊沟通用语（不要做诊断、不折算依从性比例、不给处方或剂量改动意见）。')
    return lines.join('\n')
  }

  function badgeForMetric(def, latest) {
    if (!latest) return '<span class="tag">暂无记录</span>'
    var v = Number(latest.value)
    if (def.key === 'WBC_CYSTINE_LCL') return v < 1.0 ? '<span class="tag ok">&lt;1.0 监测参考带</span>' : '<span class="tag">谷值随访中</span>'
    if (def.key === 'Q6H_DOSE_TIMING_GRADE') return v === 0 ? '<span class="tag ok">0 级 · 准点平稳</span>' : '<span class="tag">' + v + ' 级 · 离散记录</span>'
    if (def.key === 'WEEKLY_MISSED_DOSES') return v === 0 ? '<span class="tag ok">0 次未给</span>' : '<span class="tag">' + v + ' 次原始记录</span>'
    if (def.key === 'CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE') return v <= 1 ? '<span class="tag ok">' + v + ' 级 · 轻度/平稳</span>' : '<span class="tag">' + v + ' 级 · 离散记录</span>'
    if (def.key === 'IVCM_CRYSTAL_SCORE') return v <= 8.0 ? '<span class="tag ok">IVCM ' + fmtNum(v, 1) + ' 分</span>' : '<span class="tag">共聚焦随访</span>'
    if (def.key === 'SERUM_PHOSPHORUS') return v >= 1.10 ? '<span class="tag ok">≥1.10 参考窗</span>' : '<span class="tag">补磷随访</span>'
    if (def.key === 'SERUM_BICARBONATE') return v >= 21.0 ? '<span class="tag ok">≥21.0 参考窗</span>' : '<span class="tag">碱剂补充随访</span>'
    if (def.key === 'SERUM_POTASSIUM') return (v >= 3.50 && v <= 5.20) ? '<span class="tag ok">3.5–5.2 参考窗</span>' : '<span class="tag">血钾核对</span>'
    if (def.key === 'FANCONI_TUBULAR_BALANCE_GRADE') return v <= 1 ? '<span class="tag ok">' + v + ' 级 · 补充平稳</span>' : '<span class="tag">' + v + ' 级 · 离散记录</span>'
    if (def.key === 'EGFR_SCHWARTZ') return v >= 90 ? '<span class="tag ok">≥90 正常参考</span>' : '<span class="tag">独立轨道随访</span>'
    if (def.key === 'HEIGHT_CM') return '<span class="tag ok">' + esc(heightModeTag(latest) || '同方式可比组') + '</span>'
    if (def.key === 'HAZ_ZSCORE') return v >= -2.0 ? '<span class="tag ok">≥-2.0 SD</span>' : '<span class="tag">追赶随访</span>'
    if (def.key === 'SERUM_TSH') return (v >= 0.6 && v <= 4.5) ? '<span class="tag ok">参考窗内</span>' : '<span class="tag">甲功复核</span>'
    if (def.key === 'HBA1C_PCT') return v < 5.7 ? '<span class="tag ok">&lt;5.7% 参考窗</span>' : '<span class="tag">糖代谢复核</span>'
    return '<span class="tag">客观记录</span>'
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var allRows = labsFor(prof, def.key, 'all', true)
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条同口径记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = Number(latest.value) - Number(prev.value)
      if (def.changeMode === 'pct' && Number(prev.value) !== 0) {
        var pct = (diff / Math.abs(Number(prev.value))) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + compactUnit(def.unit) + ' 较前次'
      }
      if (def.key === 'HEIGHT_CM' && allRows.length > rows.length) {
        deltaText += '（已拆卧/站位组）'
      }
    } else if (!latest) {
      deltaText = '暂无记录'
    }

    var spark = ''
    if (rows.length >= 2 && !isDiscrete(def)) {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals), maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        return { x: 8 + (i / (rows.length - 1)) * 164, y: 34 - ((Number(r.value) - minV) / span) * 26 }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      var dots = rows.map(function (r, i) {
        var x = rows.length === 1 ? 90 : 14 + (i / (rows.length - 1)) * 152
        return '<circle cx="' + x.toFixed(1) + '" cy="20" r="4.5" fill="' + esc(def.color) + '"/>'
      }).join('')
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + dots + '</svg>'
    }

    var histHtml = allRows.slice(-4).reverse().map(function (r) {
      var mTag = def.key === 'HEIGHT_CM' && heightModeTag(r) ? '（' + heightModeTag(r) + '）' : ''
      return '<li><span>' + esc(r.date + mTag) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(compactUnit(def.unit)) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史测量</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(shortTitleOf(def)) + '</span>' + badgeForMetric(def, latest) + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.refText || def.note || '') + '</p>' +
          '<ul class="fc-hist">' + histHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-28'
    var days = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var cg = prof.ctnsRecord || {}

    if (sub === 'alerts') {
      var openPrep = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
      var lcl = labsFor(prof, 'WBC_CYSTINE_LCL', 'all').pop()
      var egfr = labsFor(prof, 'EGFR_SCHWARTZ', 'all').pop()
      var ivcm = labsFor(prof, 'IVCM_CRYSTAL_SCORE', 'all').pop()
      var photo = labsFor(prof, 'OUTDOOR_PHOTOPHOBIA_EVENTS', 'all').pop()
      return '<section class="card">' +
        '<div class="card-head"><div><h2>胱氨酸贮积症双轨并置回顾与待问医生清单</h2><p>频繁呕吐无法口服药物/饮水、尿量骤减或嗜睡抽搐请立即急诊；任何个人判断处，这一句需要问你的医生</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>轨道 A · 白细胞半胱氨酸（LCL 谷值）</span><strong>' + (lcl ? fmtNum(lcl.value, 2) + ' nmol ½-cys/mg' : '—') + '</strong><small>' + esc((cg.zygosityText || 'CTNS 原文') + ' · 不与肾功能合成评分') + '</small></div>' +
          '<div class="stat-box"><span>轨道 B · 肾小球滤过（eGFR 独立轨）</span><strong>eGFR ' + (egfr ? fmtNum(egfr.value, 0) + ' mL/min/1.73m²' : '—') + '</strong><small>与轨道 A 各自独立归一化，不互相换算</small></div>' +
          '<div class="stat-box"><span>眼表表达面与报告面（两列不写因果）</span><strong>户外畏光 ' + (photo ? fmtNum(photo.value, 0) + ' 次/天' : '—') + '</strong><small>IVCM 报告：' + (ivcm ? fmtNum(ivcm.value, 1) + ' 分' : '未转录') + ' · 口服药管不到角膜</small></div>' +
        '</div>' +
        '<h3 class="sub-h3">待问小儿肾脏科/眼科/内分泌医生清单（' + openPrep.length + ' 条）</h3>' +
        '<ul class="list">' + (openPrep.map(function (q) {
          return '<li><div><strong>' + esc(q.content) + '</strong><small>来源：' + esc(q.sourceRef || '家长整理') + ' · ' + esc(q.addedOn || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无待问条目</li>') + '</ul>' +
      '</section>'
    }

    var dashKeys = (Array.isArray(prof.dashKeys) && prof.dashKeys.length)
      ? prof.dashKeys
      : ['WBC_CYSTINE_LCL', 'EGFR_SCHWARTZ', 'CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE', 'Q6H_DOSE_TIMING_GRADE']
    var quickCards = dashKeys.map(function (k) {
      var d = defOf(k)
      return d ? metricCardHtml(prof, d) : ''
    }).join('')

    return '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<div class="hero-kicker">罕见病 R3 #21 · 胱氨酸贮积症（Cystinosis · CTNS）· 患儿家长代记工作台</div>' +
          '<h2 class="hero-title">' + esc(prof.name) + '</h2>' +
          '<p class="hero-sub">' + esc(prof.headline || prof.tag || '') + '</p>' +
        '</div>' +
        '<div class="hero-badges">' +
          '<span class="pill-info">' + esc(prof.anchorLabel || '建档随访起点') + '：' + (days != null ? '第 ' + days + ' 天' : '—') + '</span>' +
          '<span class="pill-info">代记人：' + esc(prof.caregiverProxy || '患儿家长') + '</span>' +
          '<span class="pill-info">已隔离私密记录：' + privCount + ' 条</span>' +
        '</div>' +
      '</div>' +
      (prof.actionPlan ? '<div class="callout-plan"><strong>多学科医生行动计划（病历原话照录 · 剧烈呕吐脱水/少尿嗜睡请立即急诊）</strong><p>' + esc(prof.actionPlan) + '</p></div>' : '') +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>核心双轨与离散随访卡（点击 3D 翻转看历史与报告口径）</h2><p>覆盖 9 大分组 28 项指标（含角膜畏光分级、Fanconi 平衡分级、给药节律分级 3 项离散散点）；LCL 与 eGFR 分轨展示、绝不合成总分</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="go-page" data-to="metrics">查看全部 9 组指标</button><button type="button" class="btn-primary" data-action="add-lab">＋ 登记化验/测量值</button></div></div>' +
      '<div class="flip-grid">' + quickCards + '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>家长代记快捷入口</h2><p>记录夜间 q6h 给药或缓释 q12h 时刻表、核对眼表并置记录、查看多指标一图秀或整理联合门诊问题</p></div></div>' +
      '<div class="action-grid">' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="timeline"><strong>打开多指标一图秀</strong><span>5 刻度时间轴 + 3 泳道 + LCL/eGFR 独立归一化 + 3 项离散散点</span></button>' +
        '<button type="button" class="action-tile" data-action="add-treatment"><strong>＋ 记录半胱胺切换/滴眼液/多学科事件</strong><span>速释 q6h、缓释 q12h 切换、半胱胺滴眼液、Fanconi 补剂与 rhGH 随访</span></button>' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="care"><strong>进入 LCL/eGFR 双轨与眼表两列并置</strong><span>保留三大疾病骨架差异：不合总分、不写因果、卧/站位身高拆组</span></button>' +
        '<button type="button" class="action-tile" data-action="draft-visit"><strong>生成多学科复诊草稿</strong><span>脱敏摘要一键填入 AI 面板，家长夜间起夜私密感受严格不进入上下文</span></button>' +
      '</div>' +
    '</section>'
  }

  function renderMetrics(prof, sub) {
    var defs = metricDefs()
    var groups = metricGroups()
    if (sub === 'table') {
      var rows = filterPublicRecords(prof.labs).slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>全部公开测量明细（' + rows.length + ' 条）</h2><p>按日期倒序展示，完整保留采血谷值时点、eGFR 公式名与卧位/站位身高可比组标注</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 登记新测量</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>随访阶段</th><th>方法/实验室口径</th><th>备注</th></tr></thead><tbody>' +
        (rows.map(function (r) {
          var d = defOf(r.metricKey)
          return '<tr><td>' + esc(r.date || '—') + '</td><td><strong>' + esc(d ? shortTitleOf(d) : r.metricKey) + '</strong></td><td>' + fmtNum(r.value, d ? d.decimals : 1) + ' ' + esc(r.unit || (d ? d.unit : '')) + '</td><td>' + esc(r.carePhase || '—') + '</td><td>' + esc((r.method || '') + (r.org ? ' · ' + r.org : '')) + '</td><td>' + esc(r.note || '—') + '</td></tr>'
        }).join('') || '<tr><td colspan="6" class="muted">暂无测量记录</td></tr>') +
        '</tbody></table></div>' +
      '</section>'
    }

    var groupBlocks = groups.map(function (g) {
      var gDefs = defs.filter(function (d) { return d.category === g.key })
      if (!gDefs.length) return ''
      return '<section class="card">' +
        '<div class="card-head"><div><h2>' + esc(g.title) + '</h2><p>点击卡片任意位置 3D 翻转查看报告口径说明与近 4 次历史测量</p></div>' +
        '<button type="button" class="btn-ghost" data-action="add-lab" data-cat="' + esc(g.key) + '">＋ 登记本组指标</button></div>' +
        '<div class="flip-grid">' + gDefs.map(function (d) { return metricCardHtml(prof, d) }).join('') + '</div>' +
      '</section>'
    }).join('')

    return groupBlocks || '<section class="card"><p class="muted">未加载指标分组定义</p></section>'
  }

  function renderTimeline(prof, sub) {
    var defs = metricDefs()
    if (sub === 'discrete') {
      var discDefs = defs.filter(isDiscrete)
      return discDefs.map(function (d) {
        var rows = labsFor(prof, d.key, 'all')
        return '<section class="card">' +
          '<div class="card-head"><div><h2>' + esc(d.title) + '（离散散点轨 · 不连续插值）</h2><p>' + esc(d.refText || d.note || '') + '</p></div></div>' +
          '<ul class="list">' + (rows.map(function (r) {
            return '<li><div><strong>' + esc(r.date) + ' · ' + fmtNum(r.value, 0) + ' ' + esc(d.unit) + '</strong> ' + badgeForMetric(d, r) + '<small>' + esc(r.carePhase || '') + (r.method ? ' · ' + r.method : '') + (r.org ? ' · ' + r.org : '') + '</small></div></li>'
          }).join('') || '<li class="muted">暂无该离散分级记录</li>') + '</ul>' +
        '</section>'
      }).join('')
    }

    var series = state.sel.map(function (k) {
      var d = defOf(k)
      return d ? { def: d, rows: labsFor(prof, k, state.range) } : null
    }).filter(Boolean)

    var allDates = []
    series.forEach(function (s) { s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) }) })
    if (state.showEpisodes) {
      ;(prof.treatments || []).forEach(function (t) {
        if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
        if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
      })
    }
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-28']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var W = 840, H = 336
    var padL = 46, padR = 168, padT = 74, padB = 34
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes) {
      var trs = prof.treatments || []
      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 14 + (idx % 3) * 18
        var color = swimColor(t.courseKind)
        if (Math.abs(x2 - x1) < 6) {
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.35"/>' +
            '<text x="' + (x1 + 8).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(10, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.20" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#d4e0ec" stroke-dasharray="2,3"/>'
    }).join('')

    var endCandidates = []
    var curvesBody = series.map(function (s) {
      var def = s.def, rows = s.rows
      if (!rows.length) return ''
      var disc = isDiscrete(def)
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = disc ? 0 : Math.min.apply(null, vals)
      var maxV = disc ? (def.key === 'CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE' ? 4 : 3) : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return { x: xOf(r.date), y: padT + (1 - norm) * plotH, row: r }
      })
      var pathEl = ''
      if (!disc && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.5" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = disc ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(shortTitleOf(def) + ' ' + pt.row.date + ': ' + fmtNum(pt.row.value, def.decimals) + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      if (lastPt) {
        var shortUnit = def.unit === 'nmol ½-cystine/mg protein' ? ' nmol' : (def.unit === 'mL/min/1.73m²' ? ' mL/min' : (' ' + def.unit))
        endCandidates.push({
          x: W - padR + 8,
          y: Math.max(padT + 10, Math.min(H - padB - 6, lastPt.y)),
          color: def.color,
          text: shortTitleOf(def) + ' ' + fmtNum(lastPt.row.value, def.decimals) + shortUnit
        })
      }
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + '</g>'
    }).join('')

    /* 右侧末端标签防重叠算法（最小间距 16px，padR=168 完整不裁切） */
    endCandidates.sort(function (a, b) { return a.y - b.y })
    for (var ei = 1; ei < endCandidates.length; ei++) {
      if (endCandidates[ei].y - endCandidates[ei - 1].y < 16) endCandidates[ei].y = endCandidates[ei - 1].y + 16
    }
    var maxEndY = H - padB - 4
    if (endCandidates.length && endCandidates[endCandidates.length - 1].y > maxEndY) {
      endCandidates[endCandidates.length - 1].y = maxEndY
      for (var ej = endCandidates.length - 2; ej >= 0; ej--) {
        if (endCandidates[ej + 1].y - endCandidates[ej].y < 16) endCandidates[ej].y = endCandidates[ej + 1].y - 16
      }
    }
    var endLabelsHtml = endCandidates.map(function (c) {
      return '<text x="' + c.x.toFixed(1) + '" y="' + c.y.toFixed(1) + '" font-size="10.5" font-weight="600" fill="' + esc(c.color) + '">' + esc(c.text) + '</text>'
    }).join('')

    /* 5 刻度 X 轴 */
    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#53687e" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var legendHtml = '<div class="chart-legend">' + series.map(function (s) {
      var d = s.def, rs = s.rows
      if (!rs.length) return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + '</b><em>暂无记录</em></span>'
      var vs = rs.map(function (r) { return Number(r.value) })
      var last = rs[rs.length - 1]
      var lo = fmtNum(Math.min.apply(null, vs), d.decimals), hi = fmtNum(Math.max.apply(null, vs), d.decimals)
      return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + ' ' + esc(fmtNum(last.value, d.decimals)) + ' ' + esc(d.unit) + '</b><em>全期 ' + esc(lo) + '–' + esc(hi) + '（' + rs.length + '点' + (isDiscrete(d) ? ' · 离散散点' : '') + '）</em></span>'
    }).join('') + '</div>'

    var swimLegendHtml = (state.showEpisodes && (prof.treatments || []).length)
      ? '<div class="swim-legend">' + (prof.treatments || []).map(function (t) {
          return '<span><i style="background:' + swimColor(t.courseKind) + '"></i>' + esc(t.title) + '（' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + '）</span>'
        }).join('') + '</div>' : ''

    var checks = defs.map(function (d) {
      var checked = state.sel.indexOf(d.key) >= 0
      return '<label class="chk-pill' + (checked ? ' on' : '') + '">' +
        '<input type="checkbox" data-pick-metric="' + esc(d.key) + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="dot" style="background:' + esc(d.color) + '"></span>' +
        '<span>' + esc(shortTitleOf(d)) + (isDiscrete(d) ? '（离散）' : '') + '</span>' +
      '</label>'
    }).join('')

    var pinBox = state.pinnedPoint
      ? '<div class="pin-box"><strong>已固定点位：' + esc(state.pinnedPoint.title) + '</strong> · ' + esc(state.pinnedPoint.date) + ' · <b>' + esc(state.pinnedPoint.value) + ' ' + esc(state.pinnedPoint.unit) + '</b>（' + esc(state.pinnedPoint.org || '门诊/家长代记') + '）<button type="button" class="btn-mini" data-action="go-page" data-to="records">查看原件</button></div>'
      : ''

    return '<section class="card">' +
      '<div class="card-head"><div><h2>胱氨酸贮积症多指标一图秀（各自归一化 · 不合成病情评分）</h2><p>5 刻度时间轴 + 顶部 3 泳道治疗历程；LCL 与 eGFR 按自身范围独立归一化展示不可互换，3 项离散分级（角膜畏光/Fanconi平衡/给药节律）仅绘圆点不连折线</p></div>' +
      '<div class="toolbar">' +
        '<select id="chart-range" aria-label="时间窗">' +
          '<option value="all"' + (state.range === 'all' ? ' selected' : '') + '>全部时间</option>' +
          '<option value="1y"' + (state.range === '1y' ? ' selected' : '') + '>近 1 年</option>' +
          '<option value="6m"' + (state.range === '6m' ? ' selected' : '') + '>近 6 个月</option>' +
          '<option value="3m"' + (state.range === '3m' ? ' selected' : '') + '>近 3 个月</option>' +
        '</select>' +
        '<label class="chk-pill' + (state.showEpisodes ? ' on' : '') + '"><input type="checkbox" id="toggle-episodes"' + (state.showEpisodes ? ' checked' : '') + '><span>显示治疗泳道</span></label>' +
      '</div></div>' +
      '<div class="metric-picker">' + checks + '</div>' +
      legendHtml +
      '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="胱氨酸贮积症多指标一图秀（各自按自身范围独立归一化绘制，不可直接比较高低）">' +
        swimHtml + gridHtml + curvesBody + endLabelsHtml + axisHtml +
      '</svg></div>' +
      '<p class="chart-note">↑ 连续曲线各自按全期 min–max 独立归一化（不可跨线比高低、不合成总分；卧位身长与站位身高分属两条可比组）；右侧末端标签已防重叠排布（padR=168），3 项离散分级仅绘制圆点</p>' +
      pinBox +
      swimLegendHtml +
    '</section>'
  }

  function renderTreatment(prof, sub) {
    var cg = prof.ctnsRecord || {}
    if (sub === 'genotype') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>CTNS（17p13.2）双等位变异档案原文照录（不算同胞遗传概率）</h2><p>常染色体隐性遗传；本台只保存基因检测报告原文与亲代验证记录，不做致病性重分类、不计算再生育概率——这一句需要问你的医生</p></div></div>' +
        '<div class="kv-grid">' +
          '<div class="kv-item"><span>等位基因 1 变异原文</span><strong>' + esc(cg.alleleOneText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>等位基因 2 变异原文</span><strong>' + esc(cg.alleleTwoText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>纯合/复合杂合状态原文</span><strong>' + esc(cg.zygosityText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>57-kb 大片段缺失核查原文</span><strong>' + esc(cg.has57kbDeletionNote || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>病历记载临床形态原文</span><strong>' + esc(cg.clinicalFormVerbatim || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>检测机构与报告日期</span><strong>' + esc((cg.geneticsOrg || '—') + ' · ' + (cg.specimenDate || '—')) + '</strong></div>' +
        '</div>' +
        '<h3 class="sub-h3">亲代携带验证与遗传咨询记录原文</h3><p class="para">' + esc(cg.parentalCarrierText || '暂无记录') + '</p>' +
      '</section>'
    }

    if (sub === 'q6h_rhythm') {
      var list = filterPublicRecords(prof.q6hScheduleLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>半胱胺 q6h 夜间给药时刻表与缓释 q12h 切换台账（只记事实 · 不折算考勤）</h2><p>速释每 6 小时一次含凌晨 00:00 槽位是结构性难点；本页只记录各槽位原始给药次数、与进食关系及未给/晚给原因原文，不折算百分比、不评价</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-q6h-schedule">＋ 登记给药时刻表</button></div>' +
        '<ul class="list">' + (list.map(function (s) {
          return '<li><div><strong>' + esc(s.loggedOn) + ' · ' + esc(s.formulationMode || '') + ' · 节律分级 ' + esc(s.q6hDoseTimingGrade != null ? s.q6hDoseTimingGrade + ' 级' : '—') + '（周未给 ' + esc(s.weeklyMissedDoses != null ? s.weeklyMissedDoses : 0) + ' 次）</strong>' +
            '<p class="item-body">槽位原始次数：' + esc(s.slotsText || '—') + '</p>' +
            '<p class="item-body">未给/延迟原因原文：' + esc(s.missedReasonVerbatim || '—') + '</p>' +
            '<small>与进食关系原文：' + esc(s.withFoodVerbatim || '—') + (s.switchMilestoneNote ? ' · 切换备忘：' + esc(s.switchMilestoneNote) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无给药时刻表记录</li>') + '</ul>' +
      '</section>'
    }

    var trs = prof.treatments || []
    return '<section class="card">' +
      '<div class="card-head"><div><h2>半胱胺口服/缓释切换、局部滴眼液与多学科随访历程（同步展示于一图秀泳道）</h2><p>仅如实照录主诊医生已开具的方案与切换节点；选哪一种剂型，这一句需要问你的医生</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-treatment">＋ 记录新用药/随访事件</button></div>' +
      '<ul class="list">' + (trs.map(function (t) {
        return '<li><div><strong><span class="dot" style="background:' + swimColor(t.courseKind) + ';display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;"></span>' + esc(t.title) + '</strong> <span class="tag">' + esc(t.statusText || '记录中') + '</span>' +
          '<p class="item-body">' + esc(t.regimenText || '') + '</p>' +
          '<small>' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + ' · ' + esc(courseKindLabel(t.courseKind)) + (t.cumulativeNote ? ' · ' + esc(t.cumulativeNote) : '') + (t.org ? ' · ' + esc(t.org) : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无治疗历程记录</li>') + '</ul>' +
      '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="add-treatment">＋ 记录新用药/随访事件</button></div>' +
    '</section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'corneal_eye') {
      var eyes = filterPublicRecords(prof.cornealEyeLogs)
      var photo = labsFor(prof, 'OUTDOOR_PHOTOPHOBIA_EVENTS', 'all').pop()
      var ivcm = labsFor(prof, 'IVCM_CRYSTAL_SCORE', 'all').pop()
      var drops = labsFor(prof, 'EYEDROP_DAILY_INSTILLS', 'all').pop()
      return '<section class="card">' +
        '<div class="card-head"><div><h2>眼表两列并置台账（家长观察畏光行为 vs 裂隙灯/IVCM 结晶与滴眼液频次）</h2><p>保留 D2 骨架差异：「同时发生」不等于「一个造成另一个」；口服半胱胺对角膜结晶无明显作用，角膜局部点眼频次与开封效期按眼科处方抄录</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-corneal-eye">＋ 登记眼表与滴眼液</button></div>' +
        '<div class="grid two">' +
          '<div class="stat-box"><span>左列 · 只记行为（家长/本人可观察表达面）</span><strong>户外畏光 ' + (photo ? fmtNum(photo.value, 0) + ' 次/天' : '—') + '</strong><small>遮光帽/防紫外线墨镜、迎风流泪与夜间小夜灯习惯（不换算量表分）</small></div>' +
          '<div class="stat-box"><span>右列 · 只抄原文（裂隙灯/IVCM 报告与滴眼液）</span><strong>IVCM ' + (ivcm ? fmtNum(ivcm.value, 1) + ' 分' : '未转录') + ' · 点眼 ' + (drops ? fmtNum(drops.value, 0) + ' 次/天' : '—') + '</strong><small>照抄报告口径分级及 0.44%/0.37% 冷藏与开封 7 天更换台账</small></div>' +
        '</div>' +
        '<ul class="list">' + (eyes.map(function (e) {
          return '<li><div><strong>' + esc(e.loggedOn) + ' · 畏光观察 ' + esc(e.outdoorPhotophobiaEvents != null ? e.outdoorPhotophobiaEvents + ' 次/天' : '—') + ' ｜ 点眼 ' + esc(e.eyedropDailyInstills != null ? e.eyedropDailyInstills + ' 次/天' : '—') + ' · IVCM ' + esc(e.ivcmCrystalVal != null ? fmtNum(e.ivcmCrystalVal, 1) + ' 分' : '未转录') + ' · 综合记录 ' + esc(e.cornealCrystalPhotophobiaGrade != null ? e.cornealCrystalPhotophobiaGrade + ' 级' : '—') + '</strong>' +
            '<p class="item-body">【只记行为】' + esc(e.squintTearingShadingNote || '—') + '</p>' +
            '<p class="item-body">【只抄原文】' + esc(e.crystalReportVerbatim || '—') + '</p>' +
            '<small>滴眼液与开封效期：' + esc((e.eyedropConcText || '') + ' · ' + (e.bottleOpenExpiryNote || '—')) + '</small></div></li>'
        }).join('') || '<li class="muted">暂无眼表并置记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'fanconi_growth') {
      var fans = filterPublicRecords(prof.fanconiSupplementLogs)
      var grows = filterPublicRecords(prof.growthEndocrineLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>肾性 Fanconi 综合征补充台账与生长（卧/站位拆组）/ rhGH / 甲状腺随访</h2><p>汇总酸碱电解质（血磷/HCO₃⁻/血钾/24h尿量）补充事实，以及严格区分卧位身长与站位身高的生长、rhGH 与甲功/糖代谢记录</p></div>' +
        '<div class="toolbar"><button type="button" class="btn-ghost" data-action="add-fanconi">＋ 登记 Fanconi 补充</button><button type="button" class="btn-primary" data-action="add-growth-endo">＋ 登记生长/内分泌</button></div></div>' +
        '<h3 class="sub-h3">肾性 Fanconi 酸中毒/低磷/低钾补充与 24h 多尿台账</h3>' +
        '<ul class="list">' + (fans.map(function (f) {
          return '<li><div><strong>' + esc(f.loggedOn) + ' · 血磷 ' + fmtNum(f.serumPhosphorusMmol, 2) + ' mmol/L · HCO₃⁻ ' + fmtNum(f.serumBicarbonateMmol, 1) + ' mmol/L · 血钾 ' + fmtNum(f.serumPotassiumMmol, 2) + ' mmol/L · 24h尿量 ' + fmtNum(f.dailyUrineVolumeL, 2) + ' L · 平衡分级 ' + esc(f.fanconiTubularBalanceGrade != null ? f.fanconiTubularBalanceGrade + ' 级' : '—') + '</strong>' +
            '<p class="item-body">补碱与补磷处方记录：' + esc((f.citrateBicarbNote || '') + ' ｜ ' + (f.phosphateCalcitriolNote || '')) + '</p>' +
            '<small>多饮多尿与补液备忘：' + esc(f.polyuriaHydrationNote || '—') + (f.org ? ' · ' + esc(f.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无 Fanconi 补充台账</li>') + '</ul>' +
        '<h3 class="sub-h3">生长发育（卧位身长/站位身高拆组）、rhGH、甲状腺与营养热卡</h3>' +
        '<ul class="list">' + (grows.map(function (g) {
          return '<li><div><strong>' + esc(g.loggedOn) + ' · 【' + esc(g.heightMode || '站位身高') + '】' + fmtNum(g.heightCm, 1) + ' cm（HAZ ' + fmtNum(g.hazZVal, 2) + ' SD）· 体重 ' + fmtNum(g.weightKg, 2) + ' kg · TSH ' + fmtNum(g.tshMiuL, 2) + ' mIU/L · HbA1c ' + fmtNum(g.hba1cPct, 1) + '%</strong>' +
            '<p class="item-body">rhGH 与甲状腺记录：' + esc(g.rhghLevothyroxineNote || '—') + '</p>' +
            '<small>喂养热卡与夜间照护：' + esc((g.dailyCalorieKcalKg != null ? g.dailyCalorieKcalKg + ' kcal/kg/d · ' : '') + (g.feedingGiNote || '—') + ' · 起夜 ' + fmtNum(g.caregiverNightWakes, 1) + ' 次/夜') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无生长与内分泌记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'screen_matrix') {
      var items = data().SCREEN_ITEMS || []
      var states = data().SCREEN_STATES || []
      var map = {}
      ;(prof.screens || []).forEach(function (r) { map[r[0]] = { st: r[1], dt: r[2], res: r[3], ref: r[4] } })
      var rowsHtml = items.map(function (it) {
        var row = map[it.id] || { st: 'none', dt: '—', res: '待家长登记', ref: '—' }
        var curSt = state.screenOverride[prof.id + '|' + it.id] || row.st
        var btns = states.map(function (st) {
          return '<button type="button" class="btn-mini' + (curSt === st.id ? ' active' : '') + '" data-screen-item="' + esc(it.id) + '" data-screen-state="' + esc(st.id) + '">' + esc(st.label) + '</button>'
        }).join(' ')
        return '<tr><td><strong>' + esc(it.name) + '</strong><small>' + esc(it.hint) + '</small></td><td>' + btns + '</td><td>' + esc(row.dt) + '</td><td>' + esc(row.res) + '</td><td>' + esc(row.ref) + '</td></tr>'
      }).join('')
      return '<section class="card">' +
        '<div class="card-head"><div><h2>8 项多系统专项随访流程矩阵（只记流程状态，0 正常/异常判定列）</h2><p>严格采用四档纯流程词表：未安排 / 已预约 / 已做·结果待核 / 已核对；表头与数据层不设任何临床判定列</p></div></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>多系统随访条目</th><th>当前流程状态（点击切换）</th><th>最近日期</th><th>报告原文/家长备忘</th><th>专科来源</th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div>' +
      '</section>'
    }

    /* 默认：lcl_egfr_dual（D1 白细胞半胱氨酸与肾功能独立双轨） */
    var lcls = filterPublicRecords(prof.lclCysteineLogs)
    var egfrRows = labsFor(prof, 'EGFR_SCHWARTZ', 'all')
    var crRows = labsFor(prof, 'SERUM_CREATININE', 'all')
    var cysRows = labsFor(prof, 'SERUM_CYSTATIN_C', 'all')
    var lastLcl = lcls[lcls.length - 1]
    var lastEgfr = egfrRows[egfrRows.length - 1]
    return '<section class="card">' +
      '<div class="card-head"><div><h2>白细胞半胱氨酸（LCL）与肾功能（eGFR）独立双轨台账（不合成病情评分）</h2><p>保留 D1 骨架差异：轨道 A 回答「细胞内胱氨酸清除监测」，轨道 B 回答「肾小球滤过当前测量水平」；采样频率与量纲不同，绝不合并算分或互推因果</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-lcl-log">＋ 登记 LCL 谷值报告</button></div>' +
      '<div class="grid two">' +
        '<div class="stat-box"><span>轨道 A · 白细胞半胱氨酸测定（LCL 谷值）</span><strong>' + (lastLcl ? fmtNum(lastLcl.wbcCystineVal, 2) + ' ' + esc(lastLcl.unitText) : '—') + '</strong><small>采血时点：' + esc(lastLcl ? lastLcl.bloodDrawTiming : '待登记') + ' · 共 ' + lcls.length + ' 次独立记录</small></div>' +
        '<div class="stat-box"><span>轨道 B · 肾小球滤过功能（eGFR / Cr / CysC）</span><strong>eGFR ' + (lastEgfr ? fmtNum(lastEgfr.value, 0) + ' mL/min/1.73m²' : '—') + '</strong><small>方法原文：' + esc(lastEgfr ? lastEgfr.method : '待登记') + ' · 与轨道 A 不合并算分</small></div>' +
      '</div>' +
      '<h3 class="sub-h3">轨道 A 明细 · 白细胞半胱氨酸（LCL）测定记录</h3>' +
      '<ul class="list">' + (lcls.map(function (c) {
        return '<li><div><strong>' + esc(c.measuredOn) + ' · ' + fmtNum(c.wbcCystineVal, 2) + ' ' + esc(c.unitText) + (c.cysteamineDailyMgM2 != null ? '（当期半胱胺 ' + fmtNum(c.cysteamineDailyMgM2, 0) + ' mg/m²/d）' : '') + '</strong>' +
          '<p class="item-body">采血时点与方法：' + esc((c.bloodDrawTiming || '') + ' · ' + (c.assayMethod || '')) + '</p>' +
          '<small>' + esc((c.labOrg || '') + ' · ' + (c.refRangeVerbatim || '')) + '</small></div></li>'
      }).join('') || '<li class="muted">暂无 LCL 测定记录</li>') + '</ul>' +
      '<h3 class="sub-h3">轨道 B 明细 · 肾小球滤过（eGFR / 血肌酐 / 胱抑素 C）记录</h3>' +
      '<ul class="list">' + (egfrRows.map(function (r, idx) {
        var cr = crRows[idx], cy = cysRows[idx]
        return '<li><div><strong>' + esc(r.date) + ' · eGFR ' + fmtNum(r.value, 0) + ' mL/min/1.73m²' + (cr ? ' · 肌酐 ' + fmtNum(cr.value, 0) + ' μmol/L' : '') + (cy ? ' · CysC ' + fmtNum(cy.value, 2) + ' mg/L' : '') + '</strong>' +
          '<small>公式与机构原文：' + esc((r.method || '') + ' · ' + (r.org || '')) + '</small></div></li>'
      }).join('') || '<li class="muted">暂无 eGFR 轨道记录</li>') + '</ul>' +
    '</section>'
  }

  function renderTrials(prof, sub) {
    if (sub === 'saved') {
      var saved = prof.savedTrials || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>已收藏待问临床研究（' + saved.length + ' 项）</h2><p>登记状态一律未核实，仅供复诊与主诊医生讨论——这一句需要问你的医生</p></div></div>' +
        '<ul class="list">' + (saved.map(function (s) {
          return '<li><div><strong>' + esc(s.nctId) + '</strong> <span class="tag ok">' + esc(s.tierLabel) + '</span><small>' + esc(s.statusNote || '登记状态，未核实') + ' · 已对照命中 ' + esc(s.matchedCount) + '/' + esc(s.checkedCount) + '（待确认 ' + esc(s.unknownCount) + '）</small></div></li>'
        }).join('') || '<li class="muted">暂无已收藏研究</li>') + '</ul>' +
      '</section>'
    }

    var TM = window.TRIAL_MATCH || window.CystinosisTrialMatch
    var records = state.trialRecords || data().TRIAL_SAMPLES || []
    var kw = (state.trialPrefs.keyword || '').trim().toLowerCase()
    var filtered = records.filter(function (r) {
      if (!kw) return true
      return JSON.stringify(r).toLowerCase().includes(kw)
    })

    var cardsHtml = filtered.map(function (r) {
      var sc = TM ? TM.score(r, state.trialPrefs) : { pct: null, tier: '需补充信息', items: [], reason: '' }
      var scoreText = sc.pct == null ? '待补' : (sc.pct + '%')
      var tierCls = sc.pct >= 75 ? 'ok' : (sc.pct === 0 ? 'rose' : 'yellow')
      var evHtml = (sc.items || []).map(function (it) {
        return '<li><b>' + esc(it.state) + '</b> <span>' + esc(it.label) + '</span><small>' + esc(it.got) + '</small></li>'
      }).join('')
      return '<div class="trial-card">' +
        '<div class="tc-main">' +
          '<div class="tc-head"><h3>' + esc(r.title || r.fullTitle) + '</h3><span class="tag">' + esc(r.nctId) + '</span>' + (r.hasChinaSite ? '<span class="tag ok">含中国/港澳台中心</span>' : '') + '</div>' +
          '<p class="tc-meta">' + esc((r.phases || (r.phase ? [r.phase] : [])).join('/') || '未注明阶段') + ' · ' + esc(r.studyType || r.rawStudyType || '') + ' · ' + esc(r.overallStatus || r.statusNote || '登记状态，未核实') + '</p>' +
          '<p class="tc-sub">干预/随访内容：' + esc((r.interventions || []).join(' / ') || '—') + '</p>' +
          '<ul class="tc-ev">' + evHtml + '</ul>' +
          '<div class="tc-foot"><span>' + esc(sc.reason) + '</span><a class="btn-mini" href="' + esc(r.sourceUrl || r.url || '#') + '" target="_blank" rel="noopener noreferrer">官方登记页 ↗</a></div>' +
        '</div>' +
        '<div class="tc-score ' + tierCls + '"><small>登记字段符合度</small><strong>' + esc(scoreText) + '</strong><span>' + esc(sc.tier) + '</span><em>' + esc(sc.ok) + ' / ' + esc(sc.m) + ' 项对得上</em></div>' +
      '</div>'
    }).join('')

    return '<section class="card">' +
      '<div class="card-head"><div><h2>胱氨酸贮积症临床研究粗筛对照（建档档案字段对照 · 快照共 ' + (state.trialSnapshotTotal || records.length) + ' 项）</h2><p>仅对照已建档客观快照字段与关键词检索；四档分层展示，待确认项按 0 符合计不进分母，健康志愿者/预防性疫苗一律硬排除（0%）；所有登记状态标注「未核实」，不是入组资格</p></div></div>' +
      '<div class="toolbar wrap">' +
        '<select id="trial-type" aria-label="研究类型">' +
          '<option value="all"' + (state.trialPrefs.type === 'all' ? ' selected' : '') + '>全部类型</option>' +
          '<option value="interventional"' + (state.trialPrefs.type === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
          '<option value="observational"' + (state.trialPrefs.type === 'observational' ? ' selected' : '') + '>观察性/登记研究</option>' +
        '</select>' +
        '<select id="trial-region" aria-label="地区偏好">' +
          '<option value="all"' + (state.trialPrefs.region === 'all' ? ' selected' : '') + '>全球多中心</option>' +
          '<option value="china"' + (state.trialPrefs.region === 'china' ? ' selected' : '') + '>优先含中国/港澳台中心</option>' +
        '</select>' +
        '<select id="trial-subtype" aria-label="重点方向偏好">' +
          '<option value="all"' + (state.trialPrefs.subtype === 'all' ? ' selected' : '') + '>全部胱氨酸贮积症方向</option>' +
          '<option value="cystinosis_gene_hsc"' + (state.trialPrefs.subtype === 'cystinosis_gene_hsc' ? ' selected' : '') + '>CTNS 自体造血干细胞基因治疗</option>' +
          '<option value="cystinosis_dr_q12h"' + (state.trialPrefs.subtype === 'cystinosis_dr_q12h' ? ' selected' : '') + '>缓释 q12h / 前药半胱胺与 LCL 控制</option>' +
          '<option value="cystinosis_corneal_ivcm"' + (state.trialPrefs.subtype === 'cystinosis_corneal_ivcm' ? ' selected' : '') + '>角膜结晶 IVCM 与局部滴眼凝胶</option>' +
          '<option value="cystinosis_fanconi_egfr"' + (state.trialPrefs.subtype === 'cystinosis_fanconi_egfr' ? ' selected' : '') + '>儿童 Fanconi 补充、eGFR 与生长登记</option>' +
        '</select>' +
        '<input type="search" id="trial-kw" value="' + esc(state.trialPrefs.keyword) + '" placeholder="关键词筛选 NCT / CTNS / 缓释半胱胺 / IVCM / Fanconi…">' +
      '</div>' +
      '<div class="trial-list">' + (cardsHtml || '<p class="muted">没有匹配的研究快照</p>') + '</div>' +
    '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'meds') {
      var meds = filterPublicRecords(prof.meds)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>当前在服药物处方抄录（含与进食关系原文）</h2><p>严格照处方抄录给药间隔、与进食关系及冷藏效期说明，本台不计算剂量、不作调药判断</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-med">＋ 登记在服药物</button></div>' +
        '<ul class="list">' + (meds.map(function (m) {
          return '<li><div><strong>' + esc(m.name) + '</strong><p class="item-body">处方频次原文：' + esc(m.schedule || '') + '</p><small>与进食关系：' + esc(m.withFood || '未注明') + ' · 开方专科：' + esc(m.prescriber || '—') + ' · 始于 ' + esc(m.since || '—') + (m.note ? ' · ' + esc(m.note) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无在服药物记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'hospitals') {
      var hs = prof.hospitals || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>就诊医院与多学科专科联络备忘</h2><p>记录小儿肾脏科、眼科角膜组、小儿内分泌科、营养与遗传咨询门诊</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-hospital">＋ 登记就诊医院</button></div>' +
        '<ul class="list">' + (hs.map(function (h) {
          return '<li><div><strong>' + esc(h.name) + '</strong><small>' + esc(h.dept || '') + (h.contact ? ' · ' + esc(h.contact) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无医院记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'import') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>本机报告文本解析（候选核对入库）</h2><p>粘贴白细胞半胱氨酸（LCL）、儿肾生化（eGFR/血磷/碳酸氢根）或眼科 IVCM 报告文本，本机抽取候选（in_use=0），核对后再写入事实层</p></div></div>' +
        '<textarea id="local-import-text" rows="5" placeholder="示例：\n2026-11-28\n白细胞半胱氨酸: 0.82 nmol\neGFR: 86 mL/min\n血磷: 1.18 mmol/L\n碳酸氢根: 21.6 mmol/L\nIVCM评分: 7.5 分"></textarea>' +
        '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="run-local-extract">本机抽取候选</button></div>' +
        (state.lastImportCandidates.length
          ? '<ul class="list">' + state.lastImportCandidates.map(function (c) {
              return '<li><div><strong>' + esc(c.metricCode) + ' = ' + esc(c.valueNum) + ' ' + esc(c.unitRaw || '') + '</strong><small>日期：' + esc(c.occurredAt || '未识别') + ' · 原文：' + esc(c.sourceText || '') + '</small></div></li>'
            }).join('') + '</ul>'
          : '') +
      '</section>'
    }

    var reps = filterPublicRecords(prof.reports)
    var docs = filterPublicRecords(prof.docs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>核心检查报告原文摘录（' + reps.length + ' 份）</h2><p>CTNS 基因检测、白细胞半胱氨酸 LCL 谷值、眼科裂隙灯/IVCM 与儿肾内分泌报告互证</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-doc">＋ 登记资料原件</button></div>' +
      '<ul class="list">' + (reps.map(function (r) {
        return '<li><div><strong>' + esc(r.title) + '</strong> <span class="tag ok">' + esc(r.sourceState || '原件已登记') + '</span><p class="item-body">' + esc(r.keyFinding || '') + '</p><small>' + esc(r.reportedOn || '') + ' · ' + esc(r.kind || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无报告摘要</li>') + '</ul>' +
      '<h3 class="sub-h3">已登记原件清单（' + docs.length + ' 件）</h3>' +
      '<ul class="list">' + (docs.map(function (d) {
        return '<li><div><strong>' + esc(d.name) + '</strong> <span class="tag">' + esc(d.state || '已登记') + '</span><small>' + esc(d.docType || '') + ' · ' + esc(d.docDate || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无原件登记</li>') + '</ul>' +
    '</section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>家长夜间起夜与照护私密感受区（严格三出口隔离）</h2><p>本区记录缺省标记 is_private=1，绝对不会进入看板公开摘要、复诊导出或 AI 对话上下文</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写一条私密记录</button></div>' +
        '<ul class="list">' + (feels.map(function (f) {
          return '<li><div><strong>' + esc(f.topic || '家长私密随记') + '</strong> <span class="tag">🔒 私密隔离</span><p class="item-body">' + esc(f.body || '') + '</p><small>' + esc(f.notedOn || '') + ' · ' + esc(f.author || '患儿家长') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无私密记录</li>') + '</ul>' +
      '</section>'
    }

    var prep = filterPublicRecords(prof.visitPrep)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>小儿肾脏科/眼科/内分泌复诊准备清单（' + prep.length + ' 条）</h2><p>汇总携带原件、待问问题与上次医嘱原文，一键整理脱敏草稿——这一句需要问你的医生</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="add-visit-prep">＋ 新增待问问题</button><button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div></div>' +
      '<ul class="list">' + (prep.map(function (v) {
        return '<li><div><strong>' + esc(v.content) + '</strong> <span class="tag ' + (v.answeredOn ? 'ok' : '') + '">' + (v.answeredOn ? '已答复' : '待问') + '</span><small>来源：' + esc(v.sourceRef || '家长整理') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无复诊准备条目</li>') + '</ul>' +
    '</section>'
  }

  function openDialog(title, bodyHtml, onSubmit) {
    var dlg = $('#dialog'), t = $('#dialog-title'), b = $('#dialog-body'), form = $('#dialog-form')
    if (!dlg || !form) return
    t.textContent = title
    b.innerHTML = bodyHtml
    form.onsubmit = function (ev) {
      ev.preventDefault()
      var fd = new FormData(form)
      var obj = {}
      fd.forEach(function (v, k) { obj[k] = v })
      onSubmit(obj)
      dlg.close()
    }
    dlg.showModal()
  }

  function persistRecord(kind, payload, localApply) {
    var prof = currentProfile()
    localApply(prof)
    render()
    if (window.CYSTINOSIS_LIVE_API) {
      fetch((window.CYSTINOSIS_API_BASE || '') + '/api/records', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: kind, profileKey: prof.id, payload: payload })
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        showToast('已写入本机 SQLite 数据库')
      }).catch(function () {
        showToast('已在当前页面更新（离线演示态）')
      })
    } else {
      showToast('已保存至当前演示档案')
    }
  }

  function handleAction(act, el) {
    var prof = currentProfile()
    var today = data().TODAY || '2026-11-28'

    if (act === 'go-page') {
      var to = el.getAttribute('data-to')
      if (to) { state.page = to; render() }
      return
    }
    if (act === 'draft-visit') { postDraftToAgent(buildVisitDraft(prof)); return }

    if (act === 'create-subject') {
      openDialog('新建患儿/患者档案',
        '<label class="fld"><span>患儿称呼/姓名 *</span><input name="name" required placeholder="如：陈小安（母亲代记）"></label>' +
        '<label class="fld"><span>年龄说明</span><input name="ageLabel" placeholder="如：3 岁 2 个月"></label>' +
        '<label class="fld"><span>代记人称谓</span><input name="caregiverProxy" placeholder="如：陈妈妈"></label>' +
        '<label class="fld"><span>CTNS 基因与随访简要标签</span><input name="tag" placeholder="如：CTNS 复合杂合 · 速释 q6h 随访"></label>' +
        '<label class="fld"><span>确诊/建档起点日期</span><input name="anchorDate" type="date" value="' + today + '"></label>',
        function (v) {
          var newId = 'cystinosis-' + Date.now().toString(36)
          var newProf = {
            id: newId, name: v.name.trim(), ageYears: null, ageLabel: v.ageLabel || '', caregiverProxy: v.caregiverProxy || '患儿家长', isDemo: false,
            tag: v.tag || '新建胱氨酸贮积症家长代记随访档案',
            headline: v.name.trim() + ' 的本机家长代记胱氨酸贮积症随访档案，可陆续录入 CTNS 基因原文、LCL 与 eGFR 独立双轨、q6h/q12h 给药时刻表与眼表并置记录。',
            anchorDate: v.anchorDate || today, anchorLabel: '建档起点',
            dashKeys: ['WBC_CYSTINE_LCL', 'EGFR_SCHWARTZ', 'CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE', 'Q6H_DOSE_TIMING_GRADE'],
            ctnsRecord: {}, lclCysteineLogs: [], treatments: [], q6hScheduleLogs: [], cornealEyeLogs: [], fanconiSupplementLogs: [], growthEndocrineLogs: [], multisystemScreens: [], screens: [], labs: [], meds: [], visitPrep: [], feelings: [], reports: [], docs: [], hospitals: [], savedTrials: []
          }
          data().profiles.push(newProf)
          state.profileId = newId
          state.flipped = {}
          render()
          if (window.CYSTINOSIS_LIVE_API) {
            fetch((window.CYSTINOSIS_API_BASE || '') + '/api/subjects', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: newId, name: newProf.name, ageLabel: newProf.ageLabel, caregiverProxy: newProf.caregiverProxy, tag: newProf.tag, anchorDate: newProf.anchorDate })
            }).then(function () { showToast('新患儿档案已持久化至本机 SQLite') }).catch(function () {})
          } else { showToast('已新建档案：' + newProf.name) }
        })
      return
    }

    if (act === 'add-lab') {
      var cat = el.getAttribute('data-cat') || ''
      var opts = metricDefs().filter(function (d) { return !cat || d.category === cat }).map(function (d) {
        return '<option value="' + esc(d.key) + '">' + esc(shortTitleOf(d)) + '（' + esc(d.unit) + '）</option>'
      }).join('')
      openDialog('登记随访指标客观测量值',
        '<label class="fld"><span>选择指标 *</span><select name="metricKey">' + opts + '</select></label>' +
        '<label class="fld"><span>测量日期 *</span><input name="date" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>测量数值 *</span><input name="value" type="number" step="any" required placeholder="输入报告客观数值"></label>' +
        '<label class="fld"><span>方法/采血时点/卧站位标注</span><input name="method" placeholder="如：给药前谷值 / Schwartz公式 / 站位身高"></label>' +
        '<label class="fld"><span>检查机构或来源</span><input name="org" placeholder="如：遗传代谢实验室 / 儿肾科 / 家长代记"></label>',
        function (v) {
          var d = defOf(v.metricKey)
          var rec = { metricKey: v.metricKey, date: v.date || today, value: Number(v.value), unit: d ? d.unit : '', carePhase: '随访期', method: v.method || '手工登记', org: v.org || '家长代记', note: '' }
          persistRecord('lab', rec, function (p) { p.labs = (p.labs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-treatment') {
      openDialog('记录半胱胺给药切换/滴眼液/多学科事件（同步显示于一图秀泳道）',
        '<label class="fld"><span>方案类别 *</span><select name="courseKind">' +
          '<option value="cysteamine_ir_q6h">速释半胱胺酒石酸 q6h（含夜间 00:00 槽位）</option>' +
          '<option value="cysteamine_dr_q12h">缓释半胱胺酒石酸胶囊 q12h（早晚切换/维持）</option>' +
          '<option value="cysteamine_eyedrops">局部半胱胺滴眼液/凝胶（0.44% / 0.37%）</option>' +
          '<option value="fanconi_repl">肾性 Fanconi 枸橼酸/磷酸盐/骨化三醇补充</option>' +
          '<option value="rhgh_endocrine">重组人生长激素（rhGH）与甲状腺替代随访</option>' +
          '<option value="other">其他多学科随访事件</option>' +
        '</select></label>' +
        '<label class="fld"><span>简短标题（用于泳道展示）*</span><input name="title" required placeholder="如：平稳切换缓释半胱胺 q12h / 0.37%滴眼液 qid"></label>' +
        '<label class="fld"><span>处方医嘱原文记录</span><textarea name="regimenText" rows="2" placeholder="照抄处方给药频次与说明原文"></textarea></label>' +
        '<label class="fld"><span>开始日期 *</span><input name="startDate" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>结束日期（进行中可留空）</span><input name="endDate" type="date"></label>' +
        '<label class="fld"><span>进食关系/效期/随访备注</span><input name="cumulativeNote" placeholder="如：开封 7 天更换 / 免除凌晨起夜"></label>',
        function (v) {
          var rec = { courseKind: v.courseKind, title: v.title.trim(), regimenText: v.regimenText || '', startDate: v.startDate || today, endDate: v.endDate || null, cumulativeNote: v.cumulativeNote || '', statusText: v.endDate ? '已完成' : '进行中', org: '家长代记' }
          persistRecord('treatment', rec, function (p) { p.treatments = (p.treatments || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-lcl-log') {
      openDialog('登记白细胞半胱氨酸（LCL 独立轨道）报告',
        '<label class="fld"><span>采血日期 *</span><input name="measuredOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>LCL 数值 (nmol ½-cystine/mg protein) *</span><input name="wbcCystineVal" type="number" step="0.01" required></label>' +
        '<label class="fld"><span>采血时点（是否谷值）</span><input name="bloodDrawTiming" value="谷值（下次给药前采血）"></label>' +
        '<label class="fld"><span>实验室与方法</span><input name="labOrg" placeholder="如：遗传代谢实验室 · LC-MS/MS"></label>' +
        '<label class="fld"><span>报告参考区间原文</span><input name="refRangeVerbatim" placeholder="照抄该实验室报告上的参考区间原文"></label>',
        function (v) {
          var rec = { measuredOn: v.measuredOn || today, wbcCystineVal: Number(v.wbcCystineVal), unitText: 'nmol ½-cystine/mg protein', bloodDrawTiming: v.bloodDrawTiming || '谷值', labOrg: v.labOrg || '遗传代谢实验室', refRangeVerbatim: v.refRangeVerbatim || '未转录' }
          persistRecord('lcl_cysteine', rec, function (p) { p.lclCysteineLogs = (p.lclCysteineLogs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-q6h-schedule') {
      openDialog('登记半胱胺 q6h/q12h 给药时刻表（只记事实不折算比例）',
        '<label class="fld"><span>记录日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>剂型与间隔形态</span><select name="formulationMode"><option value="速释胶囊 q6h（06:00 / 12:00 / 18:00 / 00:00）">速释胶囊 q6h（06:00 / 12:00 / 18:00 / 00:00）</option><option value="缓释胶囊 q12h（07:30 / 19:30）">缓释胶囊 q12h（07:30 / 19:30）</option></select></label>' +
        '<label class="fld"><span>各槽位原始给药次数记录</span><input name="slotsText" placeholder="如：06:00 7/7 · 12:00 7/7 · 18:00 7/7 · 00:00 6/7"></label>' +
        '<label class="fld"><span>本周未给原始次数</span><input name="weeklyMissedDoses" type="number" min="0" value="0"></label>' +
        '<label class="fld"><span>夜间槽位延迟分钟数</span><input name="nightDoseDelayMin" type="number" min="0" value="0"></label>' +
        '<label class="fld"><span>给药节律分级（0–3 级）</span><input name="q6hDoseTimingGrade" type="number" min="0" max="3" value="0"></label>' +
        '<label class="fld"><span>未给/呕吐/延迟原因原文</span><input name="missedReasonVerbatim" placeholder="如：凌晨闹钟没醒 1 次（如实记录不评价）"></label>' +
        '<label class="fld"><span>与进食关系处方原文</span><input name="withFoodVerbatim" placeholder="照抄处方与进食关系说明"></label>',
        function (v) {
          var rec = { loggedOn: v.loggedOn || today, formulationMode: v.formulationMode, slotsText: v.slotsText || '', weeklyMissedDoses: Number(v.weeklyMissedDoses || 0), nightDoseDelayMin: Number(v.nightDoseDelayMin || 0), q6hDoseTimingGrade: Number(v.q6hDoseTimingGrade || 0), missedReasonVerbatim: v.missedReasonVerbatim || '', withFoodVerbatim: v.withFoodVerbatim || '', org: '家长代记' }
          persistRecord('q6h_schedule', rec, function (p) { p.q6hScheduleLogs = [rec].concat(p.q6hScheduleLogs || []) })
        })
      return
    }

    if (act === 'add-corneal-eye') {
      openDialog('登记眼表畏光观察与裂隙灯/IVCM 及滴眼液记录',
        '<label class="fld"><span>日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>户外畏光眯眼次数（次/天）</span><input name="outdoorPhotophobiaEvents" type="number" min="0" value="2"></label>' +
        '<label class="fld"><span>家长观察遮光/流泪/夜灯行为</span><input name="squintTearingShadingNote" placeholder="如：戴宽檐帽或防紫外线墨镜"></label>' +
        '<label class="fld"><span>半胱胺滴眼液每日点眼次数（次/天）</span><input name="eyedropDailyInstills" type="number" min="0" value="6"></label>' +
        '<label class="fld"><span>冷藏与开封 7 天效期台账</span><input name="bottleOpenExpiryNote" placeholder="如：2–8℃冷藏，每周一更换新支"></label>' +
        '<label class="fld"><span>IVCM 共聚焦评分（未做留空）</span><input name="ivcmCrystalVal" type="number" step="0.1"></label>' +
        '<label class="fld"><span>角膜畏光离散分级（0–4 级）</span><input name="cornealCrystalPhotophobiaGrade" type="number" min="0" max="4" value="1"></label>' +
        '<label class="fld"><span>眼科裂隙灯/IVCM 报告原文摘录</span><input name="crystalReportVerbatim" placeholder="原样抄录眼科报告描述与分级口径"></label>',
        function (v) {
          var rec = { loggedOn: v.loggedOn || today, outdoorPhotophobiaEvents: v.outdoorPhotophobiaEvents !== '' ? Number(v.outdoorPhotophobiaEvents) : null, squintTearingShadingNote: v.squintTearingShadingNote || '', eyedropDailyInstills: v.eyedropDailyInstills !== '' ? Number(v.eyedropDailyInstills) : null, bottleOpenExpiryNote: v.bottleOpenExpiryNote || '', ivcmCrystalVal: v.ivcmCrystalVal !== '' ? Number(v.ivcmCrystalVal) : null, cornealCrystalPhotophobiaGrade: v.cornealCrystalPhotophobiaGrade !== '' ? Number(v.cornealCrystalPhotophobiaGrade) : 1, crystalReportVerbatim: v.crystalReportVerbatim || '未转录', org: '家长代记' }
          persistRecord('corneal_eye', rec, function (p) { p.cornealEyeLogs = [rec].concat(p.cornealEyeLogs || []) })
        })
      return
    }

    if (act === 'add-fanconi') {
      openDialog('登记肾性 Fanconi 酸碱电解质与多尿补充记录',
        '<label class="fld"><span>日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>血清磷 (mmol/L)</span><input name="serumPhosphorusMmol" type="number" step="0.01"></label>' +
        '<label class="fld"><span>碳酸氢根 HCO₃⁻ (mmol/L)</span><input name="serumBicarbonateMmol" type="number" step="0.1"></label>' +
        '<label class="fld"><span>血清钾 (mmol/L)</span><input name="serumPotassiumMmol" type="number" step="0.01"></label>' +
        '<label class="fld"><span>24 小时尿量 (L/天)</span><input name="dailyUrineVolumeL" type="number" step="0.05"></label>' +
        '<label class="fld"><span>Fanconi 平衡分级（0–3 级）</span><input name="fanconiTubularBalanceGrade" type="number" min="0" max="3" value="1"></label>' +
        '<label class="fld"><span>枸橼酸/磷酸盐/骨化三醇补充记录</span><input name="phosphateCalcitriolNote"></label>',
        function (v) {
          var rec = { loggedOn: v.loggedOn || today, serumPhosphorusMmol: v.serumPhosphorusMmol !== '' ? Number(v.serumPhosphorusMmol) : null, serumBicarbonateMmol: v.serumBicarbonateMmol !== '' ? Number(v.serumBicarbonateMmol) : null, serumPotassiumMmol: v.serumPotassiumMmol !== '' ? Number(v.serumPotassiumMmol) : null, dailyUrineVolumeL: v.dailyUrineVolumeL !== '' ? Number(v.dailyUrineVolumeL) : null, fanconiTubularBalanceGrade: v.fanconiTubularBalanceGrade !== '' ? Number(v.fanconiTubularBalanceGrade) : 1, phosphateCalcitriolNote: v.phosphateCalcitriolNote || '', org: '家长代记' }
          persistRecord('fanconi_supplement', rec, function (p) { p.fanconiSupplementLogs = [rec].concat(p.fanconiSupplementLogs || []) })
        })
      return
    }

    if (act === 'add-growth-endo') {
      openDialog('登记生长发育（区分卧位/站位）、rhGH 与甲状腺记录',
        '<label class="fld"><span>日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>测量方式（不同方式自动拆可比组）*</span><select name="heightMode"><option value="站位身高">站位身高</option><option value="卧位身长">卧位身长</option></select></label>' +
        '<label class="fld"><span>身长/身高数值 (cm)</span><input name="heightCm" type="number" step="0.1"></label>' +
        '<label class="fld"><span>清晨空腹体重 (kg)</span><input name="weightKg" type="number" step="0.05"></label>' +
        '<label class="fld"><span>血清 TSH (mIU/L)</span><input name="tshMiuL" type="number" step="0.01"></label>' +
        '<label class="fld"><span>HbA1c (%)</span><input name="hba1cPct" type="number" step="0.1"></label>' +
        '<label class="fld"><span>rhGH 与左甲状腺素处方记录</span><input name="rhghLevothyroxineNote"></label>',
        function (v) {
          var rec = { loggedOn: v.loggedOn || today, heightMode: v.heightMode || '站位身高', heightCm: v.heightCm !== '' ? Number(v.heightCm) : null, weightKg: v.weightKg !== '' ? Number(v.weightKg) : null, tshMiuL: v.tshMiuL !== '' ? Number(v.tshMiuL) : null, hba1cPct: v.hba1cPct !== '' ? Number(v.hba1cPct) : null, rhghLevothyroxineNote: v.rhghLevothyroxineNote || '', org: '家长代记' }
          persistRecord('growth_endocrine', rec, function (p) { p.growthEndocrineLogs = [rec].concat(p.growthEndocrineLogs || []) })
        })
      return
    }

    if (act === 'add-visit-prep') {
      openDialog('新增联合门诊待问问题',
        '<label class="fld"><span>问题内容 *</span><textarea name="content" rows="3" required placeholder="输入下次复诊想问儿肾科/眼科/内分泌医生的问题"></textarea></label>' +
        '<label class="fld"><span>关联来源</span><input name="sourceRef" placeholder="如：LCL 谷值核对 / 缓释切换咨询 / IVCM 复查"></label>',
        function (v) {
          var rec = { kind: 'question', content: v.content.trim(), sourceRef: v.sourceRef || '家长整理', addedOn: today, answeredOn: null, selectedForExport: true }
          persistRecord('visit_prep', rec, function (p) { p.visitPrep = (p.visitPrep || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-feeling') {
      openDialog('写一条家长私密感受（严格三出口隔离）',
        '<label class="fld"><span>主题</span><input name="topic" placeholder="如：凌晨 00:00 喂药或等化验单时的心情"></label>' +
        '<label class="fld"><span>内容 *</span><textarea name="body" rows="3" required></textarea></label>',
        function (v) {
          var rec = { kind: 'feel', notedOn: today, topic: v.topic || '家长私密随记', body: v.body.trim(), author: prof.caregiverProxy || '患儿家长', private: true }
          persistRecord('feeling', rec, function (p) { p.feelings = [rec].concat(p.feelings || []) })
        })
      return
    }

    if (act === 'add-med') {
      openDialog('登记在服药物处方原话',
        '<label class="fld"><span>药物名称 *</span><input name="name" required></label>' +
        '<label class="fld"><span>处方频次原文</span><input name="schedule" placeholder="如：每 6 小时一次 / 清醒时 6–8 次/日"></label>' +
        '<label class="fld"><span>与进食关系原文</span><input name="withFood" placeholder="如：随餐或避开乳制品钙剂"></label>' +
        '<label class="fld"><span>备注（冷藏/开封效期等）</span><input name="note"></label>',
        function (v) {
          var rec = { name: v.name.trim(), schedule: v.schedule || '', withFood: v.withFood || '', since: today, note: v.note || '' }
          persistRecord('med', rec, function (p) { p.meds = (p.meds || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-doc') {
      openDialog('登记资料原件',
        '<label class="fld"><span>文件名称 *</span><input name="name" required placeholder="如：2026-11-28_白细胞半胱氨酸LCL谷值原件.pdf"></label>' +
        '<label class="fld"><span>资料类型</span><input name="docType" value="检查报告原件"></label>',
        function (v) {
          var rec = { name: v.name.trim(), docType: v.docType || '检查报告原件', docDate: today, state: '已登记' }
          persistRecord('doc', rec, function (p) { p.docs = [rec].concat(p.docs || []) })
        })
      return
    }

    if (act === 'add-hospital') {
      openDialog('登记就诊医院',
        '<label class="fld"><span>医院名称 *</span><input name="name" required></label>' +
        '<label class="fld"><span>科室</span><input name="dept" placeholder="如：小儿肾脏科 / 眼科角膜组 / 内分泌科"></label>' +
        '<label class="fld"><span>门诊/联络备忘</span><input name="contact"></label>',
        function (v) {
          var rec = { name: v.name.trim(), dept: v.dept || '', contact: v.contact || '' }
          prof.hospitals = (prof.hospitals || []).concat([rec])
          render()
          if (window.CYSTINOSIS_LIVE_API) {
            fetch((window.CYSTINOSIS_API_BASE || '') + '/api/hospitals', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: prof.id, name: rec.name, dept: rec.dept, contact: rec.contact })
            }).catch(function () {})
          }
          showToast('已登记就诊医院')
        })
      return
    }

    if (act === 'run-local-extract') {
      var txt = ($('#local-import-text') && $('#local-import-text').value) || ''
      if (!txt.trim()) { showToast('请先粘贴报告文本'); return }
      var found = []
      var lines = txt.split(/\r?\n/)
      var curDate = today
      var aliases = {
        WBC_CYSTINE_LCL: '白细胞半胱氨酸|白细胞胱氨酸|LCL|WBC_CYSTINE_LCL',
        EGFR_SCHWARTZ: '估算肾小球滤过率|eGFR|EGFR_SCHWARTZ',
        SERUM_PHOSPHORUS: '血清磷|血磷|SERUM_PHOSPHORUS',
        SERUM_BICARBONATE: '碳酸氢根|HCO3-|HCO3|SERUM_BICARBONATE',
        SERUM_POTASSIUM: '血清钾|血钾|SERUM_POTASSIUM',
        IVCM_CRYSTAL_SCORE: 'IVCM评分|IVCM结晶评分|角膜IVCM分值|IVCM_CRYSTAL_SCORE',
        SERUM_TSH: '促甲状腺激素|血清TSH|TSH|SERUM_TSH'
      }
      lines.forEach(function (line) {
        var dm = line.match(/(\d{4}-\d{2}-\d{2})/)
        if (dm) curDate = dm[1]
        metricDefs().forEach(function (d) {
          var pat = aliases[d.key] || (d.key + '|' + shortTitleOf(d).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
          var m = line.match(new RegExp('(?:' + pat + ')\\s*[:：\\s]\\s*([+-]?\\d+(?:\\.\\d+)?)', 'i'))
          if (m) found.push({ metricCode: d.key, valueNum: Number(m[1]), unitRaw: d.unit, occurredAt: curDate, sourceText: line.trim() })
        })
      })
      state.lastImportCandidates = found
      render()
      showToast(found.length ? '本机抽取 ' + found.length + ' 条候选' : '未识别出胱氨酸贮积症核心指标')
    }
  }

  function render() {
    var prof = currentProfile()
    var sel = $('#profile-select')
    if (sel) {
      sel.innerHTML = (data().profiles || []).map(function (p) {
        return '<option value="' + esc(p.id) + '"' + (p.id === prof.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'
      }).join('')
    }
    var meta = $('#profile-meta')
    if (meta) meta.textContent = prof.tag || ''

    var nav = $('#nav')
    if (nav) {
      nav.innerHTML = NAV_ITEMS.map(function (item) {
        return '<button type="button" class="nav-btn' + (state.page === item.key ? ' active' : '') + '" data-nav="' + item.key + '"><span>' + esc(item.label) + '</span><small>' + esc(item.sub) + '</small></button>'
      }).join('')
    }

    var curNav = NAV_ITEMS[0]
    for (var i = 0; i < NAV_ITEMS.length; i++) if (NAV_ITEMS[i].key === state.page) curNav = NAV_ITEMS[i]
    if ($('#page-title')) $('#page-title').textContent = curNav.label
    if ($('#page-sub')) $('#page-sub').textContent = curNav.sub

    var curSub = state.sub[curNav.key] || curNav.subs[0].key
    var subtabs = $('#subtabs')
    if (subtabs) {
      subtabs.innerHTML = curNav.subs.map(function (s) {
        return '<button type="button" role="tab" class="subtab' + (curSub === s.key ? ' active' : '') + '" aria-selected="' + (curSub === s.key ? 'true' : 'false') + '" data-sub="' + s.key + '">' + esc(s.label) + '</button>'
      }).join('')
    }

    var main = $('#main')
    if (main) {
      if (state.page === 'dashboard') main.innerHTML = renderDashboard(prof, curSub)
      else if (state.page === 'metrics') main.innerHTML = renderMetrics(prof, curSub)
      else if (state.page === 'timeline') main.innerHTML = renderTimeline(prof, curSub)
      else if (state.page === 'treatment') main.innerHTML = renderTreatment(prof, curSub)
      else if (state.page === 'care') main.innerHTML = renderCare(prof, curSub)
      else if (state.page === 'trials') main.innerHTML = renderTrials(prof, curSub)
      else if (state.page === 'records') main.innerHTML = renderRecords(prof, curSub)
      else if (state.page === 'visits') main.innerHTML = renderVisits(prof, curSub)
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var navBtn = ev.target.closest('[data-nav]')
      if (navBtn) { state.page = navBtn.getAttribute('data-nav'); render(); return }

      var subBtn = ev.target.closest('[data-sub]')
      if (subBtn) { state.sub[state.page] = subBtn.getAttribute('data-sub'); render(); return }

      var flipCard = ev.target.closest('[data-flip]')
      if (flipCard) {
        var k = flipCard.getAttribute('data-flip')
        state.flipped[k] = !state.flipped[k]
        flipCard.classList.toggle('flipped', state.flipped[k])
        return
      }

      var scrBtn = ev.target.closest('[data-screen-item]')
      if (scrBtn) {
        var sid = scrBtn.getAttribute('data-screen-item')
        var sst = scrBtn.getAttribute('data-screen-state')
        state.screenOverride[currentProfile().id + '|' + sid] = sst
        render()
        showToast('已更新该多系统随访流程状态')
        return
      }

      var dot = ev.target.closest('[data-pin-metric]')
      if (dot) {
        var mk = dot.getAttribute('data-pin-metric'), idx = Number(dot.getAttribute('data-pin-idx'))
        var def = defOf(mk), rows = labsFor(currentProfile(), mk, state.range)
        if (def && rows[idx]) {
          state.pinnedPoint = { title: shortTitleOf(def), date: rows[idx].date, value: fmtNum(rows[idx].value, def.decimals), unit: def.unit, org: rows[idx].org }
          render()
        }
        return
      }

      var actBtn = ev.target.closest('[data-action]')
      if (actBtn) { handleAction(actBtn.getAttribute('data-action'), actBtn); return }
    })

    document.addEventListener('change', function (ev) {
      var t = ev.target
      if (t.id === 'profile-select') {
        state.profileId = t.value
        state.flipped = {}
        state.sel = DEFAULT_SEL.slice()
        state.pinnedPoint = null
        render()
      } else if (t.id === 'chart-range') {
        state.range = t.value; render()
      } else if (t.id === 'toggle-episodes') {
        state.showEpisodes = t.checked; render()
      } else if (t.hasAttribute('data-pick-metric')) {
        var k = t.getAttribute('data-pick-metric')
        var idx = state.sel.indexOf(k)
        if (t.checked && idx < 0) state.sel.push(k)
        if (!t.checked && idx >= 0) state.sel.splice(idx, 1)
        render()
      } else if (t.id === 'trial-type') { state.trialPrefs.type = t.value; render()
      } else if (t.id === 'trial-region') { state.trialPrefs.region = t.value; render()
      } else if (t.id === 'trial-subtype') { state.trialPrefs.subtype = t.value; render() }
    })

    document.addEventListener('input', function (ev) {
      if (ev.target.id === 'trial-kw') { state.trialPrefs.keyword = ev.target.value; render() }
    })

    if ($('#btn-theme')) $('#btn-theme').onclick = function () {
      state.themeIdx = (state.themeIdx + 1) % THEMES.length
      document.documentElement.setAttribute('data-theme', THEMES[state.themeIdx])
    }
    if ($('#btn-font')) $('#btn-font').onclick = function () {
      state.largeFont = !state.largeFont
      document.documentElement.classList.toggle('large-font', state.largeFont)
    }
    if ($('#btn-menu')) $('#btn-menu').onclick = function () {
      var sb = $('#sidebar'); if (sb) sb.classList.toggle('open')
    }
    if ($('#agent-toggle')) $('#agent-toggle').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.toggle('collapsed')
    }
    if ($('#btn-agent-close')) $('#btn-agent-close').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.add('collapsed')
    }
    if ($('#btn-agent-send')) $('#btn-agent-send').onclick = function () {
      var inp = $('#agent-input'), body = $('#agent-body')
      if (!inp || !body || !inp.value.trim()) return
      var txt = inp.value.trim()
      body.innerHTML += '<div class="agent-msg user">' + esc(txt) + '</div>' +
        '<div class="agent-msg bot">（演示模式）已收到脱敏复诊草稿；在 DSH Desktop 宿主态中，右侧将直接承接原生 AI 对话引擎。</div>'
      inp.value = ''
      body.scrollTop = body.scrollHeight
    }
    if ($('#dialog-close')) $('#dialog-close').onclick = function () { $('#dialog').close() }
    if ($('#dialog-cancel')) $('#dialog-cancel').onclick = function () { $('#dialog').close() }
  }

  window.CYSTINOSIS_APP = {
    info: APP_INFO,
    state: state,
    render: render
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindEvents()
    render()
  })
})()


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.CYSTINOSIS_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.CYSTINOSIS_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    if (Array.isArray(b.METRIC_GROUPS) && b.METRIC_GROUPS.length) window.DEMO_DATA.METRIC_GROUPS = b.METRIC_GROUPS
    var app = window.CYSTINOSIS_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[cystipal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.CYSTINOSIS_APP) {
      window.CYSTINOSIS_APP.state.trialRecords = t.records
      if (t.total) window.CYSTINOSIS_APP.state.trialSnapshotTotal = t.total
      if (window.CYSTINOSIS_APP.state.page === 'trials') window.CYSTINOSIS_APP.render()
    }
  }).catch(function () {})
})()
