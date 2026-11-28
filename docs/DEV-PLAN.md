# DEV-PLAN · 小胱宝 CystiPal（胱氨酸贮积症 R3 #21 家长代记工作台 · Issue #141 续建）

> **阶段定位**：M0–M2 已有孵化仓接管续建 → M3–M7 生产级工作台全量落地
> **上游继承**：完整保留既有 G1 草案（[BRIEF.md](./BRIEF.md)、[SPEC.md](./SPEC.md)、[DIFF-MATRIX.md](./DIFF-MATRIX.md)、[SCHEMA.md](./SCHEMA.md)）、来源账本（[research/SOURCES-LEDGER.md](../research/SOURCES-LEDGER.md)）与 `prototypes/v0.1/` 原型精华（三层信息边界、LCL 与肾功能分轨无总评 D1、眼表行为与角膜结晶两列并置不写因果 D2、q6h/q12h 给药事实记录不折算考勤 D3、卧位/站位身高拆组 D4、CTNS 基因原文不算遗传概率 D5、疾病概要四段同源）。
> **生产基线**：对齐 `alagille-workbench` / `vte-workbench` 生产架构（25 张 SQLite 表 · 9 大指标分组 ≥22 项指标 · 双患儿家长代记 Demo 画像 · `npm test` 16/16 + `npm run check` 25/25）。

---

## 1. 核心工程标识与边界约定

| 标识项 | 约定值 | 说明 |
|---|---|---|
| `API_PREFIX` | `'cystinosis'` | `/api/cystinosis/*` 全部后端路由前缀 |
| `PLUGIN_ID` | `'cystinosis-main'` | DSH 插件注册主 ID（`dsh/index.js`） |
| `DB_FILE` | `'cystinosis_workbench.sqlite'` | 本地 SQLite 数据库文件名 |
| `window.CYSTINOSIS_APP` | 全局命名空间 | 前端单页应用挂载对象 |
| 品牌名称 | **小胱宝 CystiPal** | 面向胱氨酸贮积症（Cystinosis，R3 #21）患儿家长的本机优先代记工作台 |

### 家长代记视角与三层信息边界（继承 `docs/SPEC.md §4`）
1. **代记主体（Caregiver-Proxy）**：婴幼儿及学龄期患儿不直接操作界面，由家长（如王妈妈、赵爸爸）代记夜间给药、化验抄录、眼表观察与多系统随访；数据层按主体事实建模，为青少年期逐步过渡至患者自记预留平滑结构。
2. **只做第 ① 层（记录）与第 ② 层（解释），零第 ③ 层（判断）**：
   - **CTNS 基因双等位变异档案**：原样抄录 17p13.2 双等位变异位点（如 57-kb 大片段缺失、错义/移码变异）、纯合/复合杂合状态与父母携带验证原文，**不做致病性重分类或同胞再发风险计算**（D5）。
   - **白细胞半胱氨酸（LCL）与肾功能（eGFR）独立双轨**：LCL（`nmol ½-cystine/mg protein`）回答胱氨酸清除监测，eGFR/血肌酐回答肾小球滤过功能，各自独立归一化展示，**严禁合成「病情评分」或写入因果推断**（D1）。
   - **半胱胺酒石酸盐（Cysteamine）q6h 夜间给药打卡与缓释剂切换**：完整记录速释 q6h（含 `00:00` 夜间槽位）给药时间偏移、漏服/呕吐原因原文、与进食关系及后续切换缓释剂（q12h）节点，**只记原始事实不折算依从性考勤评分，不给补服或剂量调整建议**（D3）。
   - **半胱胺滴眼液频次与角膜结晶两列并置**：左列记录家长可观察的户外畏光次数、眯眼流泪与遮光措施，右列原样抄录裂隙灯/角膜共聚焦显微镜（IVCM）结晶评分与 0.44%/0.37% 半胱胺滴眼液点眼频次及开封效期，**两列并置不写因果**（D2）。
   - **肾性 Fanconi 综合征补充台账**：围绕近端肾小管酸中毒、低磷血症、低钾血症与多尿，系统记录碳酸氢盐、血磷、血钾、24h 尿量及枸橼酸/磷酸盐/钾/左卡尼汀/骨化三醇补充事实。
   - **eGFR 与生长激素 / 甲状腺多系统独立随访**：区分卧位身长与站位身高可比组（D4），独立追踪 eGFR、rhGH 生长激素、甲状腺功能（TSH/FT4）、糖代谢（HbA1c）与吞咽/肌力随访。
   - **固定出口句**：所有涉及个人治疗选择或临床判断处，统一给出登记句——「**这一句需要问你的医生**」。

---

## 2. 9 大指标分组与 28 项指标规格（`METRIC_GROUPS` + `METRIC_DEFS`）

全站指标卡（3D 翻面卡）与一图秀（多指标时间轴）共享同一份 `METRIC_GROUPS` 与 `METRIC_DEFS`（≥22 项，含 3 项强制 `chartMode: 'dots'`）：

| 组别 Key | 组名 | 包含指标 Key（共 28 项，含 3 项 `chartMode: 'dots'`） | 临床与家长代记说明 |
|---|---|---|---|
| `1. lcl_cysteine` | 1. 白细胞半胱氨酸靶标（LCL 独立轨道） | `WBC_CYSTINE_LCL` (nmol ½-cystine/mg protein, curve)、`CYSTEAMINE_DAILY_DOSE` (mg/m²/d, curve) | 采血谷值时点、实验室与参考区间原文；与肾功能独立成轨 |
| `2. q6h_medication_rhythm` | 2. 半胱胺 q6h/q12h 定时给药节律 | `Q6H_DOSE_TIMING_GRADE` (级 0–3, **`dots`**)、`WEEKLY_MISSED_DOSES` (次/周, curve)、`NIGHT_DOSE_DELAY_MIN` (分钟, curve) | 速释 q6h 夜间 00:00 定时打卡、延迟偏移及缓释 q12h 切换追踪 |
| `3. corneal_eye_surface` | 3. 角膜胱氨酸结晶与滴眼液随访 | `CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE` (级 0–4, **`dots`**)、`IVCM_CRYSTAL_SCORE` (分, curve)、`EYEDROP_DAILY_INSTILLS` (次/天, curve)、`OUTDOOR_PHOTOPHOBIA_EVENTS` (次/天, curve) | 眼表行为与裂隙灯/IVCM 共聚焦报告两列并置，记录 0.44%/0.37% 点眼频次 |
| `4. fanconi_tubular` | 4. 肾性 Fanconi 酸碱与电解质台账 | `SERUM_PHOSPHORUS` (mmol/L, curve)、`SERUM_BICARBONATE` (mmol/L, curve)、`SERUM_POTASSIUM` (mmol/L, curve)、`FANCONI_TUBULAR_BALANCE_GRADE` (级 0–3, **`dots`**) | 低磷、代谢性酸中毒（HCO₃⁻）、低钾监测及口服补剂平稳状态 |
| `5. polyuria_urine_loss` | 5. 多尿、尿液丢失与补液追踪 | `DAILY_URINE_VOLUME` (L/天, curve)、`URINE_PROTEIN_CR_RATIO` (mg/mmol, curve)、`URINE_PHOSPHATE_TRP` (%, curve) | 24 小时尿量、低分子蛋白尿（uPCR）与肾小管磷重吸收率（TRP） |
| `6. renal_function_track` | 6. 肾小球滤过功能（eGFR 独立轨道） | `EGFR_SCHWARTZ` (mL/min/1.73m², curve)、`SERUM_CREATININE` (μmol/L, curve)、`SERUM_CYSTATIN_C` (mg/L, curve) | 按报告公式抄录 eGFR、血肌酐与胱抑素 C，不与 LCL 合并评分 |
| `7. growth_gh_bone` | 7. 生长发育、生长激素（rhGH）与骨代谢 | `HEIGHT_CM` (cm, curve)、`WEIGHT_KG` (kg, curve)、`HAZ_ZSCORE` (SD, curve)、`ALP_BONE_MARKER` (U/L, curve) | 严格区分卧位身长/站位身高可比组，追踪 rhGH 身高追赶与 ALP 骨代谢 |
| `8. endocrine_thyroid_glucose` | 8. 甲状腺与糖代谢多系统内分泌随访 | `SERUM_TSH` (mIU/L, curve)、`SERUM_FT4` (pmol/L, curve)、`HBA1C_PCT` (%, curve) | 胱氨酸沉积所致原发性甲减（TSH/FT4）及胰腺内分泌（HbA1c）随访 |
| `9. gi_nutrition_caregiver` | 9. 喂养耐受、热量强化与家庭夜间照护 | `DAILY_CALORIE_INTAKE` (kcal/kg/d, curve)、`CAREGIVER_NIGHT_WAKES` (次/夜, curve) | 每日热卡强化摄入与家长夜间因给药/多尿/呕吐醒来次数 |

> **3 项强制 `chartMode: 'dots'` 离散散点指标定义（事实记录口径，非临床结论）**：
> 1. `CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE`（0–4 级）：`0`=未见明显结晶/无明显畏光 · `1`=裂隙灯细点状反光/偶有强光眯眼 · `2`=轻中度结晶/户外需帽子或墨镜遮光 · `3`=明显结晶/每日多次畏光流泪 · `4`=重度结晶/室内亦畏光影响日常活动
> 2. `FANCONI_TUBULAR_BALANCE_GRADE`（0–3 级）：`0`=血磷/血钾/HCO₃⁻ 均在参考区间 · `1`=单项轻度偏低需常规口服补剂 · `2`=多项偏低伴多饮多尿加重 · `3`=明显酸中毒或脱水需静脉补液处理
> 3. `Q6H_DOSE_TIMING_GRADE`（0–3 级）：`0`=全时段（含夜间或缓释 q12h）准点误差 ≤15 分钟 · `1`=偶有夜间延迟 15–60 分钟 · `2`=周内夜间槽位漏服 1–2 次 · `3`=周内漏服 ≥3 次或因呕吐暂停给药

---

## 3. 25 张 SQLite 表结构规划（0 主观判断列）

严格遵循生产基线 25 表范式与 `docs/SCHEMA.md` 规范，**绝不设立 `severity` / `score` / `overall` / `diagnosis` / `risk` / `risk_level` / `judgment` / `conclusion` / `recommendation` 等第 ③ 层主观判断列**：

1. `subjects` — 患儿档案主表（化名、出生年月、确诊日期、临床形态原文、代记家长称谓、`ctns_genotype_raw`）
2. `section_titles` — 看板/页签自定义标题配置
3. `metric_defs` — 指标目录定义表（与 `METRIC_DEFS` 同步，含 `chart_mode`）
4. `metric_group_titles` — 9 大指标分组目录表
5. `lab_results` — 肾功能/Fanconi 电解质/骨代谢/内分泌化验结果表（eGFR、Cr、CysC、血磷、HCO₃⁻、血钾、uPCR、TRP、ALP、TSH、FT4、HbA1c）
6. `ctns_genetic_profiles` — CTNS 基因双等位变异档案表（17p13.2 等位基因 1/2 变异原文、57-kb 缺失标记、纯合/复合杂合、父母携带验证状态、检测机构）
7. `lcl_cysteine_logs` — 白细胞半胱氨酸（LCL）独立轨道测定表（数值、单位 `nmol ½-cystine/mg protein`、采血谷值时点、实验室、检测方法、报告参考区间原文）
8. `q6h_dose_schedules` — 半胱胺酒石酸盐定时给药打卡台账表（速释 q6h / 缓释 q12h 剂型状态、06:00/12:00/18:00/00:00 槽位记录、延迟分钟数、漏服/呕吐原因原文、与进食关系、缓释切换节点）
9. `corneal_eye_logs` — 眼表两列并置随访表（家长观察户外畏光/流泪/遮光行为 + 裂隙灯/IVCM 共聚焦报告原文与口径 + 0.44%/0.37% 半胱胺滴眼液频次与开封效期）
10. `fanconi_supplement_logs` — 肾性 Fanconi 综合征补充与多尿台账表（枸橼酸/碳酸氢钠、磷酸盐、钾剂、左卡尼汀、骨化三醇补充记录与 24h 尿量/多饮夜尿记录）
11. `growth_endocrine_logs` — 生长发育（区分 `height_mode` 卧位/站位）、rhGH 生长激素抄录、甲状腺素替代与喂养热卡记录表
12. `multisystem_screens` — 多系统专项随访表（骨龄/肾性佝偻病 X 线、吞咽与远端肌力评估、神经系统影像、肾脏超声/替代评估原文）
13. `feelings_logs` — 家长每日照护感受与夜间起夜照护负荷记录表
14. `visit_prep_items` — 复诊准备清单表（携带材料、待问医生问题、上次门诊原文摘录）
15. `trials_matches` — 胱氨酸贮积症临床试验与在研疗法登记追踪表（基因治疗/长效剂型等，仅列登记事实与登记字段符合度）
16. `viewpoints` — 临床指南与文献观点卡片表（NHC 2025 指南第 21 项、GeneReviews NBK1400、2014 国际共识）
17. `reports` — 复诊前一键整理报告快照表
18. `hospitals` — 罕见病/小儿肾脏科/眼科/内分泌科就诊医院与主诊团队台账表
19. `documents` — 本地化验单、LCL 报告、CTNS 基因报告、裂隙灯/IVCM 原始文件索引表
20. `meds` — 照处方抄录的在服药物台账表（速释/缓释半胱胺、半胱胺滴眼液、Fanconi 补剂、rhGH、左甲状腺素）
21. `profile_facts` — 患儿结构化基线事实键值表
22. `import_batches` — 文档解析导入批次表
23. `import_candidates` — 解析候选事实表
24. `import_conflicts` — 导入冲突待家长核对表
25. `app_setting` — 应用设置表（主题、字号、减少动效、当前激活患儿 ID）

---

## 4. 双患儿家长代记 Demo 画像规格

| 维度 | 画像 A：**王小辰**（婴幼儿期肾病型 · 速释 q6h 夜间给药与 Fanconi 稳定期） | 画像 B：**赵小溪**（学龄期长期随访 · 缓释 q12h 切换与多系统协同管理） |
|---|---|---|
| **患儿基本信息** | 男，2 岁 6 个月（1 岁 2 月龄确诊，随访 1 年 4 个月），代记者：**王妈妈**（与王爸爸轮班夜间 00:00 给药） | 女，9 岁 4 个月（1 岁 8 月龄确诊，随访 7 年 8 个月），代记者：**赵爸爸**（引导患儿参与日间记录） |
| **CTNS 基因档案** | `CTNS` 17p13.2 纯合错义变异 `c.922G>A (p.Gly308Arg)`，父母均为杂合携带者（报告原文抄录） | `CTNS` 17p13.2 复合杂合变异（57-kb 大片段缺失 / `c.18_21delGACT` 移码变异），分别遗传自父母 |
| **LCL 白细胞半胱氨酸** | 谷值由初诊 `2.8` → `1.4` → 近期 `0.85 nmol ½-cystine/mg protein`（q6h 下次给药前采血） | 长期平稳维持 `0.62–0.78 nmol ½-cystine/mg protein`（q12h 下次给药前谷值，同一实验室） |
| **半胱胺给药与切换** | 速释半胱胺酒石酸胶囊，严格 `06:00 / 12:00 / 18:00 / 00:00` q6h；00:00 槽位偶有晚 30–45 分或因呕吐漏服 1 次/周（`Q6H_DOSE_TIMING_GRADE` 2→1 级）；准备复诊咨询缓释剂切换 | 已由早期速释 q6h 平稳切换为**缓释半胱胺酒石酸胶囊 q12h**（`07:30 / 19:30`），免除凌晨起夜（`Q6H_DOSE_TIMING_GRADE` 稳定 0 级，漏服 0 次/周） |
| **角膜结晶与滴眼液** | 0.44% 半胱胺滴眼液清醒时 `6–8 次/日`（冷藏、开封 7 天更换）；户外畏光 `3–4 次/天` 戴宽檐帽；裂隙灯细点状反光、IVCM 评分 `8` 分（`CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE` 2 级） | 0.37% 黏稠型半胱胺滴眼液 `4 次/日`；户外戴防紫外线墨镜、畏光 `1 次/天`；IVCM 结晶评分由 `14` 降至 `6` 分（`CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE` 1 级） |
| **Fanconi 补充台账** | 血磷 `0.95 → 1.18 mmol/L`、HCO₃⁻ `18.2 → 21.6 mmol/L`、血钾 `3.4 → 4.0 mmol/L`、24h 尿量 `1.6 → 1.3 L/天`；分次补磷酸盐/枸橼酸钾钠/骨化三醇（`FANCONI_TUBULAR_BALANCE_GRADE` 2→1 级） | 血磷 `1.22 mmol/L`、HCO₃⁻ `22.8 mmol/L`、血钾 `4.2 mmol/L`、24h 尿量 `2.1 L/天`；口服补剂平稳（`FANCONI_TUBULAR_BALANCE_GRADE` 0 级） |
| **eGFR 与多系统随访** | eGFR `86 mL/min/1.73m²`（Schwartz 公式）；由卧位身长切换至站位身高 `85.5 cm`（拆组记录，HAZ `-2.1 → -1.7 SD`）；TSH `3.8 mIU/L`；高热卡营养强化 | eGFR 缓慢波动于 `68 → 64 mL/min/1.73m²`（独立轨道密切监测）；联合 **rhGH 生长激素**追赶至站位身高 `128.5 cm`（HAZ `-1.4 SD`）；原发性甲减口服左甲状腺素，TSH `2.9 mIU/L`、HbA1c `5.3%` |
| **下次复诊准备** | 小儿肾脏科 + 眼科联合复诊（携带 LCL 报告、近两周 00:00 给药台账、IVCM 预约单） | 罕见病多学科联合门诊 MDT（肾脏/眼科/内分泌/营养四科一页汇总） |

---

## 5. M3–M7 实施与验收里程碑

1. **M3（Schema & Seed）**：落地 `schema/0001_initial.sql` 与 `schema/schema.sql`（25 表 0 主观判断列），`lib/db.mjs` 自动建库与双患儿（王小辰、赵小溪）种子注入。
2. **M4（后端与插件契约）**：完成 `dsh/index.js`（`PLUGIN_ID = 'cystinosis-main'`、`API_PREFIX = 'cystinosis'`）、`lib/client.js`、`lib/layout.js`、`lib/privacy.mjs`。
3. **M5（前端单页工作台）**：完整迁移并重构 `public/`（看板、9 大指标 3D 翻面卡、一图秀含 3 项 `dots` 散点、LCL 与 eGFR 独立双轨、q6h/q12h 定时给药打卡、眼表两列并置、Fanconi 补充台账、生长/内分泌多系统随访、复诊准备与疾病概要）。
4. **M6（测试与门禁）**：迁移 `test/*.test.mjs`（16/16 PASS）与 `npm run check`（25/25 PASS，含 `check-frontend-syntax.mjs` 与 `check-css-classes.mjs` 前置双门禁）。
5. **M7（视觉实渲验收）**：运行 `scripts/capture-shots.mjs` 生成 `docs/shots/01-dashboard-overview.png`、`02-metrics-cards-flip.png`、`03-timeline-chart.png` 并人工审阅。
