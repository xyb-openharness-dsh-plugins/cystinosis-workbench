/* 胱氨酸贮积症（Cystinosis · 罕见病 R3 #21 · 小胱宝 CystiPal）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是患儿家长/家属视角或公开依据摘录，无结论列）；
 *   2. 显式 null != 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 胱氨酸贮积症数据层红线（0 主观判断列）：
 *   A. 全库 25 张表不设任何判读类、推算类或入选资格类列名；
 *   B. CTNS 17p13.2 双等位变异原文照录，不做遗传概率计算；
 *   C. 白细胞半胱氨酸（LCL）与肾小球滤过功能（eGFR）分两条独立轨道存储，绝不合并算分；
 *   D. 半胱胺 q6h/q12h 定时给药台账仅存原始次数、延迟分钟与原因原文，不折算考勤比例；
 *   E. 眼表家长观察行为与裂隙灯/IVCM 共聚焦报告并置存放，不写因果；
 *   F. 私密记录三出口隔离：含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key        TEXT PRIMARY KEY,
  name               TEXT NOT NULL,
  age_years          REAL,
  age_label          TEXT,            -- 如「2 岁 6 个月」「9 岁 4 个月」
  caregiver_proxy    TEXT,            -- 代记者称谓（如「王妈妈」「赵爸爸」）
  meta               TEXT,            -- 侧栏简要标签
  headline           TEXT,            -- 看板顶部家长代记客观事实摘要
  anchor_date        TEXT,            -- 确诊或随访建档锚点（YYYY-MM-DD，无则 NULL）
  anchor_label       TEXT,            -- 如「CTNS 确诊与多学科随访起点」
  action_plan        TEXT,            -- 医生行动计划【原话照录】，界面不生成；无则 NULL
  ctns_genotype_raw  TEXT,            -- CTNS 基因报告原文摘要
  dash_keys          TEXT,            -- JSON 数组：看板快捷卡键序
  created_on         TEXT,
  is_demo            INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- 9 大随访分组 key
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（连续曲线） / dots（离散散点，不连折线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct / abs
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 NHC 2025 / 国际共识监测条目，无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 随访阶段标签
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本（如卧位身长/站位身高可比组标注）
  unit          TEXT,
  ref_low       REAL,            -- 报告自带参考下限
  ref_high      REAL,            -- 报告自带参考上限
  method        TEXT,            -- LCL 谷值质谱 / Schwartz 公式 / 卧位身长 / 站位身高 / 家长代记
  org           TEXT,            -- 遗传代谢实验室 / 儿肾科 / 眼科 / 家长代记
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、胱氨酸贮积症专属临床与代记实体（7） ---------- */

/* 6. CTNS 基因双等位变异档案表（原样抄录，不算遗传概率） */
CREATE TABLE IF NOT EXISTS ctns_genetic_profiles (
  id                      INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key             TEXT NOT NULL REFERENCES subjects(profile_key),
  specimen_date           TEXT,            -- 基因检测报告日期
  allele_one_text         TEXT NOT NULL,   -- 等位基因 1 变异原文（如 c.922G>A 或 57-kb 大片段缺失）
  allele_two_text         TEXT NOT NULL,   -- 等位基因 2 变异原文（如 c.922G>A 或 c.18_21delGACT）
  zygosity_text           TEXT NOT NULL,   -- 纯合变异 / 复合杂合变异（报告原文照录）
  has_57kb_deletion_note  TEXT,            -- 57-kb 大片段缺失检测结果原文
  clinical_form_verbatim  TEXT,            -- 病历记录的临床形态原文（如婴儿型肾病型，系统不自行归类）
  parental_carrier_text   TEXT,            -- 父母携带验证状态与遗传咨询记录原文（不算同胞概率）
  genetics_org            TEXT,
  report_ref              TEXT,
  is_private              INTEGER NOT NULL DEFAULT 0,
  ver                     INTEGER NOT NULL DEFAULT 1,
  superseded_by           INTEGER,
  created_on              TEXT
);

/* 7. 白细胞半胱氨酸（LCL）独立轨道测定表（D1：与肾功能分轨） */
CREATE TABLE IF NOT EXISTS lcl_cysteine_logs (
  id                      INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key             TEXT NOT NULL REFERENCES subjects(profile_key),
  measured_on             TEXT NOT NULL,
  wbc_cystine_val         REAL,            -- nmol ½-cystine/mg protein
  unit_text               TEXT NOT NULL DEFAULT 'nmol ½-cystine/mg protein',
  blood_draw_timing       TEXT,            -- 谷值采血时点（如速释 q6h 给药前 5.5–6h / 缓释 q12h 给药前）
  cysteamine_daily_mg_m2  REAL,            -- 当期处方日剂量抄录（mg/m²/d）
  assay_method            TEXT,            -- LC-MS/MS 混合白细胞或粒细胞测定口径
  lab_org                 TEXT,            -- 遗传代谢实验室（换实验室拆可比组）
  ref_range_verbatim      TEXT,            -- 报告自带参考区间原文
  note                    TEXT,
  is_private              INTEGER NOT NULL DEFAULT 0,
  ver                     INTEGER NOT NULL DEFAULT 1,
  superseded_by           INTEGER,
  created_on              TEXT
);

/* 8. 半胱胺酒石酸盐定时给药打卡与缓释切换台账表（D3：只记事实不折算考勤；兼承接泳道治疗历程） */
CREATE TABLE IF NOT EXISTS q6h_dose_schedules (
  id                      INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key             TEXT NOT NULL REFERENCES subjects(profile_key),
  entry_type              TEXT NOT NULL DEFAULT 'schedule', -- schedule（周/日打卡台账） / course（治疗与缓释切换泳道）
  logged_on               TEXT NOT NULL,
  end_date                TEXT,            -- entry_type='course' 时结束日期，NULL 表示进行中
  course_kind             TEXT,            -- cysteamine_ir_q6h / cysteamine_dr_q12h / cysteamine_eyedrops / fanconi_repl / rhgh_endocrine / other
  title                   TEXT,            -- 泳道或节律标题
  formulation_mode        TEXT,            -- 速释胶囊 q6h（06/12/18/00） / 缓释胶囊 q12h（07:30/19:30）
  slots_text              TEXT,            -- 槽位时刻与原始给药次数记录（如 06:00 7/7 · 12:00 7/7 · 18:00 7/7 · 00:00 6/7）
  weekly_missed_doses     INTEGER,         -- 本周未给原始次数
  night_dose_delay_min    INTEGER,         -- 夜间槽位最大或典型延迟分钟数
  q6h_dose_timing_grade   INTEGER,         -- 给药准点记录分级（0–3 离散散点）
  missed_reason_verbatim  TEXT,            -- 漏服/呕吐/晚给原因原文（不评价）
  with_food_verbatim      TEXT,            -- 与进食关系处方原文
  switch_milestone_note   TEXT,            -- 速释转缓释或方案历程原话备注
  status_text             TEXT,            -- 进行中 / 已切换 / 已完成
  org                     TEXT,
  note                    TEXT,
  is_private              INTEGER NOT NULL DEFAULT 0,
  ver                     INTEGER NOT NULL DEFAULT 1,
  superseded_by           INTEGER,
  created_on              TEXT
);

/* 9. 眼表两列并置随访表（D2：家长观察畏光行为 vs 裂隙灯/IVCM 结晶与滴眼液频次，不写因果） */
CREATE TABLE IF NOT EXISTS corneal_eye_logs (
  id                                 INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                        TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                          TEXT NOT NULL,
  outdoor_photophobia_events         INTEGER,         -- 家长观察：户外畏光/眯眼停步次数（次/天）
  squint_tearing_shading_note        TEXT,            -- 家长观察：流泪、遮光帽/防紫外线墨镜、夜间小夜灯行为
  eyedrop_conc_text                  TEXT,            -- 滴眼液规格原文（如 0.44% 水剂 / 0.37% 黏稠型）
  eyedrop_daily_instills             INTEGER,         -- 每日点眼频次（次/天）
  bottle_open_expiry_note            TEXT,            -- 冷藏与开封效期记录（如开封 7 天更换台账）
  exam_device_text                   TEXT,            -- 裂隙灯 / 角膜共聚焦显微镜（IVCM）
  ivcm_crystal_val                   REAL,            -- IVCM 共聚焦结晶报告分值（未查为 NULL）
  corneal_crystal_photophobia_grade  INTEGER,         -- 角膜结晶与畏光离散分级（0–4 级）
  crystal_report_verbatim            TEXT,            -- 眼科报告原文摘录与分级口径说明
  org                                TEXT,
  note                               TEXT,
  is_private                         INTEGER NOT NULL DEFAULT 0,
  ver                                INTEGER NOT NULL DEFAULT 1,
  superseded_by                      INTEGER
);

/* 10. 肾性 Fanconi 综合征补充与多尿台账表 */
CREATE TABLE IF NOT EXISTS fanconi_supplement_logs (
  id                            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                   TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                     TEXT NOT NULL,
  serum_phosphorus_mmol         REAL,            -- 血磷（mmol/L）
  serum_bicarbonate_mmol        REAL,            -- 碳酸氢根 HCO3-（mmol/L）
  serum_potassium_mmol          REAL,            -- 血钾（mmol/L）
  daily_urine_volume_l          REAL,            -- 24 小时尿量（L/天）
  urine_pcr_mg_mmol             REAL,            -- 尿蛋白/肌酐比值（mg/mmol）
  urine_trp_pct                 REAL,            -- 肾小管磷重吸收率 TRP（%）
  fanconi_tubular_balance_grade INTEGER,         -- Fanconi 酸碱电解质平衡离散分级（0–3 级）
  citrate_bicarb_note           TEXT,            -- 枸橼酸钾钠 / 碳酸氢钠分次补充原话
  phosphate_calcitriol_note     TEXT,            -- 中性磷酸盐 / 骨化三醇 / 左卡尼汀补充原话
  polyuria_hydration_note       TEXT,            -- 多饮多尿、夜间自由饮水与胃肠补液记录
  org                           TEXT,
  note                          TEXT,
  is_private                    INTEGER NOT NULL DEFAULT 0,
  ver                           INTEGER NOT NULL DEFAULT 1,
  superseded_by                 INTEGER
);

/* 11. 生长发育（区分卧位/站位 D4）、rhGH 生长激素、甲状腺与喂养热卡记录表 */
CREATE TABLE IF NOT EXISTS growth_endocrine_logs (
  id                      INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key             TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on               TEXT NOT NULL,
  height_cm               REAL,            -- 身长或身高数值（cm）
  height_mode             TEXT NOT NULL DEFAULT '站位身高', -- 卧位身长 / 站位身高（换测量方式拆可比组）
  weight_kg               REAL,            -- 体重（kg）
  scale_device_text       TEXT,            -- 婴儿秤 / 立式身高体重仪（换秤拆组）
  haz_z_val               REAL,            -- 年龄别身高 HAZ Z-score（SD，门诊报告抄录）
  alp_u_l                 REAL,            -- 碱性磷酸酶 ALP（U/L）
  tsh_miu_l               REAL,            -- 促甲状腺激素 TSH（mIU/L）
  ft4_pmol_l              REAL,            -- 游离甲状腺素 FT4（pmol/L）
  hba1c_pct               REAL,            -- 糖化血红蛋白 HbA1c（%）
  daily_calorie_kcal_kg   REAL,            -- 每日热卡摄入（kcal/kg/d）
  caregiver_night_wakes   REAL,            -- 家长夜间起夜照护次数（次/夜）
  rhgh_levothyroxine_note TEXT,            -- rhGH 生长激素与左甲状腺素处方抄录原话
  feeding_gi_note         TEXT,            -- 热量强化、进食时长、呕吐耐受记录
  org                     TEXT,
  note                    TEXT,
  is_private              INTEGER NOT NULL DEFAULT 0,
  ver                     INTEGER NOT NULL DEFAULT 1,
  superseded_by           INTEGER
);

/* 12. 多系统专项随访流程矩阵表（纯流程状态：未安排/已预约/已做·结果待核/已核对，0 判定列） */
CREATE TABLE IF NOT EXISTS multisystem_screens (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key        TEXT NOT NULL REFERENCES subjects(profile_key),
  screen_code        TEXT NOT NULL,   -- bone_rickets_xray / renal_ultrasound / thyroid_panel / ogtt_glucose / swallow_myopathy / neuro_vision / transition_prep / genetic_counseling
  screen_name        TEXT NOT NULL,
  workflow_state     TEXT NOT NULL DEFAULT 'none', -- none / booked / pending_check / checked
  checked_on         TEXT,
  finding_verbatim   TEXT,            -- 报告原文摘录或家长备忘
  dept_org           TEXT,
  is_private         INTEGER NOT NULL DEFAULT 0,
  ver                INTEGER NOT NULL DEFAULT 1,
  superseded_by      INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / night_q6h_fatigue / clinic_worry / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 凌晨 00:00 闹钟疲惫 / 化验单等待心情 / 上学带眼药水顾虑
  body          TEXT NOT NULL,
  author        TEXT,            -- 王妈妈 / 赵爸爸 / 家属
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 LCL 采血谷值核对 / 缓释 q12h 切换咨询 / IVCM 共聚焦复查）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（9） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- CTNS 基因检测 / 白细胞半胱氨酸 LCL / 裂隙灯与 IVCM / 儿肾 Fanconi 与内分泌
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key    TEXT NOT NULL REFERENCES subjects(profile_key),
  name           TEXT NOT NULL,
  schedule_text  TEXT,            -- 处方医嘱原文照录（含频次与进食关系）
  with_food_text TEXT,            -- 与进食关系原文
  prescriber     TEXT,            -- 开方专科
  since_on       TEXT,
  note           TEXT,
  is_private     INTEGER NOT NULL DEFAULT 0,
  ver            INTEGER NOT NULL DEFAULT 1,
  superseded_by  INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0,
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_ctns_genetic_profile ON ctns_genetic_profiles(profile_key, specimen_date);
CREATE INDEX IF NOT EXISTS idx_lcl_cysteine_profile ON lcl_cysteine_logs(profile_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_q6h_schedules_profile ON q6h_dose_schedules(profile_key, entry_type, logged_on);
CREATE INDEX IF NOT EXISTS idx_corneal_eye_profile ON corneal_eye_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_fanconi_supp_profile ON fanconi_supplement_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_growth_endo_profile ON growth_endocrine_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_multisystem_profile ON multisystem_screens(profile_key, screen_code);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
