# MILESTONE-EVIDENCE · 胱氨酸贮积症工作台

> 规范：`AGENTS.md`「证据要求与测试用例」（**没有证据，不算完成**）。
> 规则：每条"完成"结论必须能回指到本文件的证据条目；回指不到的降级为"未验证"。
> 采集时间：**2026-11-25**（Asia/Shanghai）· 机型：Windows 10 / i5-10200H / 64 GB · Node **v24.22.1** · Chrome（本机安装，headless=new）
> 本目录**不是 git 仓库**（`git status` → `fatal: not a git repository`），因此没有 commit 号；本轮也**未获授权**做 commit / push。

## 0. 一句话汇总

| 层 | 结论 | 关键数字 |
|---|---|---|
| L1 静态 / 语法 / 包合同 / 文案红线 | **通过** | `npm run check` → **EXIT=0**；文案红线 4 文件 / 8 规则 / **0 命中** |
| L2 家族一致性（audit:loop） | **通过（含 6 项 skip）** | **15 pass / 6 skip / 0 fail**，EXIT=0 |
| L3 原型浏览器行为 | **通过** | **59 / 59** 条 CDP 断言，EXIT=0 |
| L4 家族 conformance（`npm run audit`） | **未通过（预期内）** | **28/38 通过 · 8 失败 · 2 待人工**；8 条全是 M2/M3/M5 里程碑项 |
| L5 打包 / 装机 / Desktop 加载 | **未验证** | 未打包、未安装 |
| L6 业务闭环（真实用户 / 真实数据） | **未验证** | 零访谈（见 `USER-RESEARCH.md` §0） |

## 1. M1 · 需求与设计者（文档层）

| # | 交付物 | 证据 | 状态 |
|---|---|---|---|
| 1 | `docs/USER-RESEARCH.md` | 含 §0 零访谈声明（6 项"0 次/未做"）、§2 疾病特征→字段映射 8 条（每条带来源）、§3 任务假设 10 条（全部标【推断】）、§5 缺口 8 条 | 完成 |
| 2 | `docs/BRIEF.md` | 代表谁 / 核心场景 8 条 / 三条差异 / 成功判据 AC1–AC11 / 三层边界 / 硬约束 7 条 / 一期不做 8 条 | 完成 |
| 3 | `docs/SCENARIOS.md` | **10 条**（一期 8 + 二期 2），逐条「触发→动作→产物」+ 五层落地表 + 角色 | 完成 |
| 4 | `docs/DIFF-MATRIX.md` | **5 条**（D1 两条检验轨道 / D2 眼表两列 / D3 用药三块 + D4 生长双轨 / D5 遗传不算风险），每条七项齐全 | 完成 |
| 5 | `docs/SPEC.md` | G1 草案；边界清单 **B1–B10**；**§4.1 登记出口句取"非肿瘤第二句"**；ADR 三个候选 | 完成（**G1 未签**） |

## 2. M2 · 原型（浏览器层）

### 2.1 三条命令的原文

```
$ npm run check
…
✓ 患者可见文案红线：扫描 4 个文件，8 条禁词规则，0 命中
✓ 链接断言：56 项结构 + 未联网，55 通过，0 失败
✓ 随包文件占位符 = 0（扫描 20 个文件 / 5 条模式）
EXIT=0

$ npm run audit:loop
…
15 pass / 6 skip / 0 fail（共 21）
结论：无 fail。skip 项按各自 reason 判定（缺能力/未到阶段），不是"已通过"。
EXIT_AUDIT=0

$ node scripts/check-primer-links.mjs
…
PASS  L13 landscape 固定出口 ✓

✓ 链接断言：56 项结构 + 未联网，55 通过，0 失败
EXIT_PRIMER=0
```

### 2.2 CDP 断言（59 条，全过）

```
$ node scripts/probe-cys-cdp.mjs
PASS  B1  两套数据文件都加载（CYSI_DEMO + DISEASE_PRIMER）
PASS  B4  零外链：3 条请求全部是 file:// 或 data:（外部请求 0 条）
PASS  V3  页签 6 项：看板 + 5 个业务页签
PASS  M1  指标卡分 5 组（半胱氨酸 / 肾功能 / 眼表 / 生长 / 用药记录）
PASS  M5  翻面前后卡片 rect 完全一致（固定高度 172px）
PASS  M6  翻面用 matrix3d 旋转（不是高度变化）
PASS  C4  只标末点：数值标签数（3）等于有连线的序列数（3）
PASS  C5  关掉用药与检查条：曲线 path 的 d 完全不变，事件泳道消失
PASS  C6  切「近 3 个月」后窗口内点数由 8 变为 7（时间窗联动）
PASS  D1  两条检验轨道独立成组（cysteine/renal/eye/growth/adherence），无「评分/总分/综合」指标名，图上写明不合成
PASS  D2  眼表两列并置（表达面 ｜ 指标面），标签区分，页面写明不等于因果
PASS  D3  用药三块独立：有「与进食关系」列、有「原因」列、明写不折算比例，且全页无依从性百分比
PASS  S1  切到档案 B 后整页联动（出现 B 的化名、A 的内容不再出现）
PASS  R1  卧位身长只有 1 次记录 → 图上写「只有 1 次记录，暂不连线」
PASS  R3  同一天两种测量方式在图例里是两条独立线（2 条）
PASS  A5  面板高度 868px（整页形态，不是小弹窗）
PASS  A8  关闭后焦点回到触发元素
PASS  A9  关闭后主页滚动位置保持在 400px（点开前 400px）
PASS  A11 其余 6 个整页路由都能打开（depth=1、标题对得上）且 Esc 后回到 depth=0
PASS  P5  面板高度占视口 96.4%（整页，不是弹窗）
PASS  P8  来源链接 27 条全是 https 原件/二次来源（可点）
PASS  P9  趋势段无展望/推荐类禁词（扫 16 条）
PASS  T1  主题可切换（night → celadon，背景色确实变化）
PASS  T2  大字生效：--tz=1.15，正文字号 16.1px
PASS  T3  减少动效生效：动画时长 1e-06s
PASS  W1  390 宽：6 个页签 documentElement.scrollWidth 都等于 clientWidth
PASS  W2  1440 宽：6 个页签 documentElement.scrollWidth 都等于 clientWidth
PASS  N1  6 个页签都有实质内容（最少 645 字）

✓ CDP 断言：59 条，59 通过，0 失败
```

### 2.3 JS 真的执行了（不是静态 HTML）

```
$ chrome --headless=new --disable-gpu --virtual-time-budget=3000 --dump-dom "file:///…/prototypes/v0.1/index.html"
EXIT=0
DOM_BYTES=144798
HAS_BRAND=True        # 小胱宝 CystiPal
HAS_CHIP=True         # v0.1.0
HAS_TABS=True         # 用药与依从性
HAS_CARDS=True        # 指标卡（按类别分组）
RENDERED_MCARD=8      # 静态 HTML 里 class="mcard" 为 0，这 8 个全部由 JS 创建
```

> 为什么这条重要：`--dump-dom` 拿到的是**执行后的 DOM**。静态 HTML 里没有任何 `.mcard` 节点，
> 出现 8 个就等于证明 `demo-data.js` 被加载、`renderMetricCards()` 被调用、`document` 被改写。

## 3. M3 · 疾病概要（数据层 + 渲染层）

| 项 | 证据 | 状态 |
|---|---|---|
| 四段 id 与顺序 | CDP `B3`（`definition,evidence,landscape,trend`）、`P4` | 通过 |
| landscape 固定出口（L13） | `check-primer-links.mjs` → `PASS L13 landscape 固定出口 ✓` | 通过 |
| 出口句在 `exit` 与 `points[0]` 两处 | 读 `primer-data.js`（人工逐字比对 `SPEC.md` §4.1） | 通过 |
| 链接语义 L1–L13 | 56 项结构 / 55 通过 / **0 失败** | 通过 |
| 来源计数 | 18 条 `sources[]`，其中 1 条 `original:false`（S11 协和新闻页） | 通过 |
| 原件是否真的是文件本身 | 5 条 `kind:pdf` 静态形状校验通过；**content-type 未实测**（未跑 `--http`） | **部分**（见 §6 未验证 4） |

## 4. M4 · 家族一致性（conformance，未通过但预期内）

```
$ npm run audit
  ✗ version/lib  缺少 lib/version.js（生成物，供客户端显示版本）
  ✗ panel/单一来源  缺少 lib/layout.js（面板参数必须有唯一来源）
  ✗ panel/customFrame  lib/layout.js 里没有 customFrame: true
  ✗ check/单测  检查链缺少这一项
  ✗ docs/DEV-PLAN  缺 docs/DEV-PLAN.md
  ✗ docs/强约束  缺 docs/DEV-REQUIREMENTS-<日期>.md
  ✗ ui/外壳入口  界面只在 prototypes/v0.1 里，没提升到 public/，外壳也没有 UI_ENTRY
  ✗ ui/外壳自绘  lib/client.js 自己在画业务卡片，且没有 iframe UI_ENTRY
  ! data/冻结合同  没有 freeze-contract.md
  ! ui/原型基线  没有 prototypes/v0.2
  28/38 通过 · 8 失败 · 2 待人工
EXIT=1
```

**这 8 条失败全部是 M2/M3/M5 里程碑项**（`lib/version.js`、`lib/layout.js`、`public/` 提升、DEV-PLAN、DEV-REQUIREMENTS、单测接入），
不是本轮原型任务的产物缺口；同批样板 `alagille-workbench` 跑同一脚本也是 **28/38 且失败项完全一致**。
本轮 README 补上 `## 疾病概要` 后，`primer/README` 由 ✗ 转 ✓（27/38 → 28/38）。

## 5. 逐条交付物销项（本轮 13 件）

| # | 交付物 | 状态 | 证据 |
|---|---|---|---|
| 1 | `docs/USER-RESEARCH.md` | 完成 | 零访谈声明 + 三层证据 + 8 条缺口 |
| 2 | `docs/BRIEF.md` | 完成 | 六段齐全；AC1–AC11 全部有对应断言 |
| 3 | `docs/SCENARIOS.md` | 完成 | 10 条 × 五层表 |
| 4 | `docs/DIFF-MATRIX.md` | 完成 | 5 条 × 七项；三条骨架差异对应 CDP `D1/D2/D3` |
| 5 | `docs/SPEC.md` | 完成（G1 草案） | B1–B10 边界 + §4.1 出口句登记 |
| 6 | `research/PRIMER-DRAFT.md` | 完成 | 四段草稿 + 5 条改稿留痕 |
| 7 | `research/SOURCES-LEDGER.md` | 完成 | S1–S11 逐条实测；5 条待核项；5 条弃用候选 |
| 8 | `prototypes/v0.1/index.html` | 完成 | 120,230 B / 2,154 行；`file://` 直开 |
| 9 | `prototypes/v0.1/demo-data.js` | 完成 | 30,082 B；两套档案；8 个指标；5 个分组 |
| 10 | `prototypes/v0.1/primer-data.js` | 完成 | 25,512 B；四段 + `landscape.exit` / `points` |
| 11 | `docs/PROTOTYPE-REVIEW.md` | 完成（**G2 未签**） | 指纹 + 10 项待确认 + 8 条偏差 |
| 12 | `docs/MILESTONE-EVIDENCE.md`（本文件） | 完成 | 命令原文 + 断言摘录 + 未验证清单 |
| 13 | `docs/ACCEPTANCE.md` + `README.md` `## 疾病概要` | 完成 | L1–L8 分层；README 四段小标题与 `primer-data.js` 同源 |

## 6. 未验证清单（逐条给原因，不写成"通过"）

| # | 未验证 | 原因 | 影响 |
|---|---|---|---|
| 1 | 打包（`npm pack`）/ 装机 / DSH Desktop 真加载 | 本轮只做原型，未获授权做装机；本机也**未确认** DSH Desktop 的存在与 profile | 「装进去能用」完全没证明。**`check` 绿 ≠ 装上** |
| 2 | 原生 Agent 右侧面板 | 一期不接（`SPEC.md` §3）；`check-agent-pane-contract` 只跑了 `lib/client.js` 的静态契约 | 面板行为未测 |
| 3 | 真实用户可用性（零访谈） | 见 `USER-RESEARCH.md` §0：0 访谈 / 0 问卷 / 0 社群编码 | 页面优先级仍是假设 |
| 4 | `check-primer-links.mjs --http`（content-type 实测） | 本轮时间只够跑静态结构断言 | 3 条 `kind:pdf` 链接**没有**实测是否真返回 `application/pdf` |
| 5 | 官方 PDF 正文页区间 | 本机无 PDF 文本抽取工具（`python` 不在 PATH；随包 python 无 pdfplumber / pypdf） | 只核到"目录第 21 项 / 起始页 122"，正文区间写"待核" |
| 6 | iPad / 安卓平板排版 | 只实测 390 与 1440 两档 | 768–1024 中间档靠 CSS 推断 |
| 7 | HVT 需求审核报告 | 本轮**未产出** `docs/HVT-REVIEW.md` | G1 不能签 |
| 8 | 独立模型 review | `docs/DESIGN-REVIEW.md` 保持 pending | 无第三方审查结论 |
| 9 | 真实设备上的键盘 / 读屏 | 只有 CDP 里的 `Input.dispatchKeyEvent` 与 `activeElement` 断言 | 未做 VoiceOver / NVDA 实测 |
| 10 | `prototypes/v0.2` 基线 | 本轮只交付 v0.1 | conformance `ui/原型基线` 待人工 |

## 7. 证据产生者 ≠ 检查者（自查）

- `probe-cys-cdp.mjs` 只**读**页面与状态，不写任何文件、不改任何数据（唯一副作用是 `window.scrollTo` 与点击，均为断言所需）；
- 它的输出**不**被用来证明它自己正确：59 条里包含 3 条"反向可证伪"的对照——
  `C5`（关掉事件条后 `path[d]` 必须不变，否则说明分层错）、`R2`（单点组必须既无 path 也无 label）、
  `D3`（全页**不得**出现 `N% 依从` 这类百分比）；
- 本轮**没有**用"脚本运行成功"替代"界面正确"：L3 同时给了 CDP 断言与 `--dump-dom` 两份不同来源的证据。

## 浏览器层实测（验收方补齐，2026-11-25）

家族官方探针 `probe-page-view` / `probe-disease-primer` 依赖 `puppeteer-core`，本机无该依赖（exit 2）。
为不让"浏览器层"继续空着，本仓加入**零依赖 CDP 探针** `scripts/probe-cdp-universal.mjs`
（Node 内置 `child_process` + 全局 `WebSocket`，自动找 Chrome、临时 profile、跑完清理）。

```bash
node scripts/probe-cdp-universal.mjs              # 正测
node scripts/probe-cdp-universal.mjs --self-test  # 反向对照：空壳夹具必须报 FAIL
```

**实测：pass=11 fail=0（共 11 条）**

| 断言 | 内容 | 实测 |
|---|---|---|
| B1 | 页面能打开且 JS 执行 | DOM 渲染 2664 字符正文 |
| B2 | 零外部网络请求 | 零外部 http(s) 请求 |
| B3 | 无 ES module import / 无 fetch( | 无 ES module import、无 fetch( |
| B4 | 五个以上一级页签 | 6 个页签：home,meds,renal,eye,growth,primer |
| B5 | 指标卡 preserve-3d 与卡高 | preserve-3d 存在；卡高 170 |
| B6 | 一图秀有真实 svg 图表 | 图表 svg=8 path=10 circle=26 |
| B7 | 整页视图 history 导航 | history.length=2，pushState 与 history.back 均存在 |
| B8 | 减少动效下曲线仍可见 | 减少动效生效；可见 path 7/10 |
| B9 | 两档宽度无整页横向溢出 | 390 宽：scrollWidth=390 ≤ clientWidth=390 |
| B9 | 两档宽度无整页横向溢出 | 1440 宽：scrollWidth=1440 ≤ clientWidth=1440 |
| B10 | 版本 chip 可见 | 版本 chip 可见：v0.1.0 |

**诚实边界**：① 自研探针 ≠ 官方 A1–A10 / P1–P8 细则，官方探针仍未跑；② 探针只验结构，不验交互状态切换；
③ 390 / 1440 是 CDP 设备模拟，不是真机。
