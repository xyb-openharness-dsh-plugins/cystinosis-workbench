# DEV-REQUIREMENTS · 小胱宝 CystiPal（2026-11-28 · M3–M7 续建强约束清单）

| 编号 | 强约束内容 | 自动化验证命令 / 实渲截图证据 |
|---|---|---|
| R1 | 核心工程标识：`API_PREFIX='cystinosis'`、`PLUGIN_ID='cystinosis-main'`、`DB_FILE='cystinosis_workbench.sqlite'`、`window.CYSTINOSIS_APP` | `node scripts/check-route-prefix.mjs` & `test/host-apply.test.mjs` |
| R2 | 25 张 SQLite 表（0 主观判断列），`schema/0001_initial.sql` 与 `schema/schema.sql` 逐字节一致并登记 `freeze-contract.md` | `node scripts/check-schema-words.mjs .` & `test/schema.test.mjs` |
| R3 | 9 大指标分组共 28 项指标，强制包含 3 项 `chartMode: 'dots'`（`CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE`、`FANCONI_TUBULAR_BALANCE_GRADE`、`Q6H_DOSE_TIMING_GRADE`） | `test/db-crud.test.mjs` & `docs/shots/03-timeline-chart.png` |
| R4 | 双患儿家长代记 Demo 画像（王小辰、赵小溪）+ 支持真实用户新建/删除档案（`is_demo=0`） | `node scripts/check-patient-create.mjs .` & `test/db-crud.test.mjs` |
| R5 | 三层信息边界与既有差异保留：LCL 与 eGFR 独立双轨不合总分（D1）、眼表行为与角膜结晶两列并置不写因果（D2）、q6h/q12h 给药时刻表只记事实不折算考勤（D3）、卧位/站位身高拆组（D4）、CTNS 基因原文不算概率（D5） | `node scripts/check-wording.mjs .` & `node scripts/check-primer-links.mjs` |
| R6 | 前端语法与未定义 CSS 类 ≤ 2，3D 翻转指标卡背面无镜像透叠，一图秀 `padR=168` 右侧末端标签防重叠 | `npm run check` & `docs/shots/01-dashboard-overview.png`、`02-metrics-cards-flip.png`、`03-timeline-chart.png` |
| R7 | 私密记录三出口隔离（看板摘要 / 复诊导出 / AI 对话上下文强制排除 `is_private=1`） | `test/readmodels-privacy.test.mjs` |
| R8 | 临床研究粗筛纯函数（`globalThis.TRIAL_MATCH`）：健康志愿者与预防性疫苗硬性排除（`pct: 0`），登记状态标注未核实 | `node scripts/check-trial-matching.mjs .` & `test/trial-match.test.mjs` |
