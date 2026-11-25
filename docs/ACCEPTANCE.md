# 验收记录 · 小胱宝 CystiPal（胱氨酸贮积症患者与家属工作台）

> 版本 **0.1.0**（`VERSION` / `package.json` / `prototypes/v0.1/demo-data.js` → `meta.version` 三处一致）
> 验收日期：2026-11-25 ｜ 环境：Windows 10（i5-10200H / 64 GB）/ Node **v24.22.1** / Chrome（本机安装，headless=new）
> **本文件只记录我实际跑过的**。没跑的写"未验证"并给原因，不用"应当可用"顶替。

## 0. 环境与版本

| 项 | 值 |
|---|---|
| 代码版本 | **本目录不是 git 仓库**（`git status` → `fatal: not a git repository`），没有 commit/hash；本轮**未获授权**做 commit / push |
| 包名称 / 版本 | `@xyb-community/cystinosis-workbench` / `0.1.0` |
| tgz / SHA-256 | **未打包、未安装**（本轮只做原型） |
| Desktop 版本 / OS / 架构 | **未接入**：未在 DSH Desktop 里加载过 |
| 安装入口 / 实际 profile | 不适用（未安装） |
| Agent 是否运行在目标 Desktop 内 | 否（本会话跑在 DSH 子代理侧） |
| 原型指纹 | `index.html` sha256 前 24 位 `0645370a0a0672a996f7abff`（120,230 B / 2,154 行）；`demo-data.js` `940a8f6854f1f9d86b47120d`；`primer-data.js` `99eb12a66d73af9e2e61c6ad` |

## 1. 分层验收 L1–L8（一层绿不等于下一层绿）

| 层 | 结论 | 证据 |
|---|---|---|
| **L1 静态 / 语法 / 包合同 / 文案红线** | **通过** | `npm run check` → **EXIT=0**（含：随包文件占位符 0（20 文件 / 5 模式）；患者可见文案红线 **4 文件 / 8 规则 / 0 命中**；疾病概要链接断言 **56 项结构 / 55 通过 / 0 失败**；底本残留 0（25 条词表）；语法 `node --check` 两项） |
| **L2 家族一致性（audit:loop）** | **通过（含 6 项 skip）** | `npm run audit:loop` → **EXIT=0**，**15 pass / 6 skip / 0 fail**；skip 逐条原因见 §3 |
| **L3 原型浏览器行为（CDP）** | **通过** | `node scripts/probe-cys-cdp.mjs` → **EXIT=0**，**59/59**；`chrome --headless=new --dump-dom` → **EXIT=0**，DOM **144,798 字节**，渲染出 **8 个 `.mcard`**（静态 HTML 里 0 个 → 证明 JS 执行） |
| **L4 家族 conformance（`npm run audit`）** | **未通过（预期内，非本轮缺口）** | **28/38 通过 · 8 失败 · 2 待人工**；8 条失败全部是 M2/M3/M5 里程碑项（`lib/version.js`、`lib/layout.js`、`public/` 提升、DEV-PLAN、DEV-REQUIREMENTS、单测接入）；同批样板 `alagille-workbench` 跑同一脚本同为 28/38 且失败项一致 |
| **L5 打包 / 装机 / Desktop 加载** | **未验证** | 未打包、未安装；本轮未获授权做装机 |
| **L6 业务闭环（真实数据、真实用户）** | **未验证** | 零访谈（`USER-RESEARCH.md` §0）；无真实病历数据（且不该有） |
| **L7 疾病概要链接语义（36 号 P10 / L1–L13）** | **通过（静态）／部分（联网）** | 静态 L1–L13：**56 项 / 55 通过 / 0 失败**；**`--http` 的 content-type 实测未做** → 三个 `kind:pdf` 链接未验"是否真返回 PDF" |
| **L8 三条疾病差异（DIFF-MATRIX D1–D3）** | **通过（界面层）** | CDP `D1`（两条轨道独立成组 / 无总分类指标名 / 图上写明不合成）、`D2`（两列并置 + 标签 + 写明不等于因果）、`D3`（有"与进食关系"列 + 有"原因"列 + 明写不折算 + 全页无依从性百分比） |

## 2. 交付物验收（本轮 13 件）

| # | 交付物 | 状态 | 证据 |
|---|---|---|---|
| 1 | `docs/USER-RESEARCH.md` | 完成 | **§0 零访谈声明** + 三层证据分级 + 8 条缺口 |
| 2 | `docs/BRIEF.md` | 完成 | 代表谁 / 核心场景 8 条 / 三条差异 / AC1–AC11 / 三层边界 / 硬约束 7 条 |
| 3 | `docs/SCENARIOS.md` | 完成 | **10 条**（一期 8 + 二期 2），逐条五层落地表 |
| 4 | `docs/DIFF-MATRIX.md` | 完成 | **5 条差异**（D1 两条检验轨道 / D2 眼表两列 / D3 用药三块 / D4 生长双轨 / D5 遗传不算风险） |
| 5 | `docs/SPEC.md` | 完成（G1 草案，**未签**） | 边界 B1–B10；**§4.1 登记出口句取"非肿瘤第二句"** |
| 6 | `research/PRIMER-DRAFT.md` | 完成 | 36 号四段草稿 + 5 条改稿留痕 |
| 7 | `research/SOURCES-LEDGER.md` | 完成 | S1–S11 逐条实测（含 15,611,195 B 的 PDF）；5 条待核项；5 条弃用候选 |
| 8 | `prototypes/v0.1/index.html` | 完成 | 单文件 120,230 B / 2,154 行；`file://` 直开；import=0 / fetch=0 / 外链=0（CDP `B4`） |
| 9 | `prototypes/v0.1/demo-data.js` | 完成 | 两套合成档案 A/B；8 个指标；5 个分组 |
| 10 | `prototypes/v0.1/primer-data.js` | 完成 | 四段 id 齐全；landscape 有 `points` + `exit`（L13 绿） |
| 11 | `docs/PROTOTYPE-REVIEW.md` | 完成（**G2 未签**） | §2 确认矩阵 10 项全为"待确认"；§5 偏差 D1–D8 |
| 12 | `docs/MILESTONE-EVIDENCE.md` | 完成 | 命令原文 + 断言摘录 + 10 条未验证 |
| 13 | `docs/ACCEPTANCE.md`（本文件）+ `README.md` `## 疾病概要` | 完成 | README 四段小标题与 `primer-data.js` 同源；conformance `primer/README` 由 ✗ 转 ✓（27/38 → 28/38） |

## 3. 家族一致性明细

**audit:loop（EXIT=0，15 pass / 6 skip / 0 fail）**，skip 逐条原因：

| skip 项 | 原因（脚本原文摘要） | 本轮是否需要处理 |
|---|---|---|
| `data-dir` | 尚无「资料目录」能力（pickDirectory / setDataRoot / `/root` 写入端点皆无） | 否，M0 骨架阶段 |
| `patient-create` | 尚无患者/档案功能面（无创建入口、无 `/profiles` 路由、无建表） | 否，M3；**刻意不写"新建档案"字样**，只用"合成档案切换" |
| `schema-words` | 无 schema 目录（M3 未开始） | 否 |
| `trial-chain` | 无临床试验后端且 `research/` 无试验快照 | 否，一期不接试验 |
| `trial-snapshot` | 无临床快照 JSONL/SQLite | 否 |
| `ui-parity` | 只有 `prototypes/v0.1`，没有 `v0.2` 或 `public/` | 否，M5 |

**conformance（EXIT=1，28/38）** 的 8 条失败与 2 条待人工，逐条给出结论：

| 项 | 内容 | 结论 |
|---|---|---|
| ✗ version/lib | 缺 `lib/version.js` | M2 补齐（本轮不属原型范围） |
| ✗ panel/单一来源 | 缺 `lib/layout.js` | M2 补齐 |
| ✗ panel/customFrame | `lib/layout.js` 无 `customFrame: true` | 随上一条一起补 |
| ✗ check/单测 | 检查链缺单测项 | M2 补齐（`npm test` 已存在但未接进 check） |
| ✗ docs/DEV-PLAN | 缺 `docs/DEV-PLAN.md` | M2 |
| ✗ docs/强约束 | 缺 `docs/DEV-REQUIREMENTS-<日期>.md` | M2 |
| ✗ ui/外壳入口 | 界面只在 `prototypes/v0.1`，未提升到 `public/`、外壳无 `UI_ENTRY` | M5 |
| ✗ ui/外壳自绘 | `lib/client.js` 自己在画卡片、无 iframe `UI_ENTRY` | M5 |
| ! data/冻结合同 | 无 `freeze-contract.md` | 已人工确认：本轮无迁移，**确实没有** |
| ! ui/原型基线 | 无 `prototypes/v0.2` | 已人工确认：本轮只交付 v0.1，基线在下一版确立 |

## 4. ACC 逐项（家族模板行，逐条给真实状态）

| ID | 层级 | 操作和预期 | 真实结果 | 证据 | 结论 |
|---|---|---|---|---|---|
| ACC-00 | 静态 | `dsh-wb-cli audit` 无 fail | 未跑该 CLI（本机未安装 `dsh-wb-cli`）；用 `npm run audit:loop` + `npm run audit` 代替 | 本文件 §3 | **未验证**（工具未安装） |
| ACC-01 | 静态 | 语法 / 包合同 / 清单 | 全过 | `npm run check` EXIT=0 | **通过** |
| ACC-02 | 集成 | 代表业务链与迁移 / 主体隔离 | **无后端、无数据库**：原型只有内存态 | `SPEC.md` §5 | **不适用**（原型阶段） |
| ACC-03 | 包 | 从实际 tgz 安装，版本 / hash 一致 | 未打包 | — | **未验证** |
| ACC-04 | UI | 已安装列表 → 入口 → 业务页 | 未接入 Desktop | — | **未验证** |
| ACC-05 | UI | 无会话可用、所选布局与原生会话 | 原型是纯业务页，无会话 | `SPEC.md` §3 | **不适用**（一期不接 Agent 面板） |
| ACC-06 | UI | 一级 / 二级页与配置弹窗逐项对照 | 6 个页签 + 7 个整页路由 + 设置面板全部可达 | CDP `V3`/`V4`/`A11`/`T1`–`T3` | **通过（原型层）** |
| ACC-07 | UI | 窄容器 / 大字 / 翻面 / 趋势 / 键盘 | 390 与 1440 零溢出；大字 16.1px；翻面 rect 不变；Esc 一层退 | CDP `W1`/`W2`/`T2`/`M5`/`A7` | **通过（两档实测）** |
| ACC-08 | 跨页 | 单一事实新增后各页一致 | 同一份事实被 5 处读取（③页签 / 指标卡 / 一图秀 / 看板提醒 / 整页）；**原型无写入功能**，未验"新增后联动" | `SPEC.md` §5 | **部分**（读侧一致，写侧未做） |
| ACC-09 | 文件 | 预览 / 解析 / 确认 / 导出真实格式 / 回顾 | 无解析、无导出（一期不做） | `BRIEF.md` §7 | **不适用** |
| ACC-10 | 外部 | API / MCP / cron 实际链路与失败恢复 | 零外部请求（`B4`：3 条请求全为 `file://`） | CDP `B4` | **不适用**（刻意无外部依赖） |
| ACC-11 | UI | UI 确认版本与实际实现对应；关键流程 / 容器尺寸 / 异常状态有预览 | 指纹与 59 条断言在案；**未经用户确认** | `PROTOTYPE-REVIEW.md` | **未验证**（G2 未签） |
| ACC-12 | UI | 重启恢复记录；首页 / 详情 / 导出 / Agent 快照一致 | 无持久化：刷新即回默认态（原型如此设计） | — | **不适用** |
| ACC-13 | UI | 纠正 / 删除后旧摘要与缓存失效，主体与工作区隔离 | 无纠正 / 删除功能；两套档案切换已验不串档 | CDP `S1`/`S2` | **部分**（隔离验了，纠正未做） |
| ACC-14 | UI | 可选记忆服务离线 / 同步失败仍能操作 | 无记忆服务 | — | **不适用** |
| ACC-15 | UI | 资料目录 / 会话双状态独立 | 无资料目录、无会话 | audit:loop `data-dir` SKIP | **不适用** |
| ACC-16 | UI | 快速切换丢弃旧状态；窄面板 / 大字下状态可读 | 切档案清空翻面与选中指标；390 宽可读 | CDP `S2`/`W1`/`T2` | **通过（原型层）** |
| ACC-17 | UI | 主任务常显、辅助配置可展开、教学可发现；错误不隐藏 | 主任务常在首屏；设置面板可展开收起；数据缺失时有明确提示文本 | CDP `N1`；`index.html` 的 `if (!DEMO)` 分支 | **通过（原型层）** |
| ACC-18 | UI | 外部字段来源 / 时效 / 适用性可追溯；失败 / 过期 / 冲突不展示为确定事实 | 每条记录带 `source` / `lab` / `method` / `refText`；来源行可点；"未取得原件"如实标注 | `check-primer-links.mjs` 0 失败 | **通过（静态 + 链接层）** |
| ACC-19 | UI | 长列表滚到中段后标题与关闭仍可见 | 整页顶栏 `position: sticky`；`.pv-body` 独立滚动 | CDP `A1`/`A5` | **通过** |

## 5. 限制 / 失败 / 需要用户完成的事

1. **未装机**：`check` 绿 ≠ 装上。要验"装进去能用"，需要授权走 `npm pack` → 目标 profile 安装 → 重启 DSH Desktop → 列表打开（见 `docs/37-DEPLOY-TARGET.md`）。本轮**未获授权**，也没确认本机是否装了 DSH Desktop。
2. **G1 / G2 都未签**：`SPEC.md` 是草案、`PROTOTYPE-REVIEW.md` §2 十项全"待确认"。**这是等用户拍板的事项，不是我能自己签的。**
3. **HVT 未做**：`docs/HVT-REVIEW.md` 仍是空模板。按 `AGENTS.md`「需求审核（G1，癌种项目）」，B 级未清零不签字；本轮如实记缺口，不写成"通过"。
4. **`--http` 未跑**：三个 `kind:pdf` 链接的真假直链未实测。
5. **PDF 正文页区间未核**：本机无 PDF 文本抽取工具，只核到"目录第 21 项 / 起始页 122"。

## 6. 结论

- **可以说**：原型 v0.1 在 `file://` 下的行为有 **59 条可复现断言**支撑；三条疾病差异在界面上真的成立；静态门禁与家族一致性门禁全绿。
- **不可以说**：这个工作台"能用"、需求"已验证"、可以"装机发布"。
  **L5 / L6 / ACC-03 / ACC-04 / ACC-11 全部未验证**，G1 与 G2 都未签。
