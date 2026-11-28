/* 小胱宝 CystiPal · 胱氨酸贮积症（Cystinosis · 罕见病 R3 #21）演示数据（prototypes/v0.1 & SQLite 唯一同源种子）
 * 诚实声明：0 患者/家属访谈 · 0 临床审核；以下双患儿家长代记档案（王小辰、赵小溪）均为严格对齐 NHC 2025（第 21 项）/ GeneReviews NBK1400 / 2014 国际共识的虚构合成随访示例。
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-28'

  var METRIC_GROUPS = [
    { key: 'lcl_cysteine', title: '1. 白细胞半胱氨酸靶标（LCL 独立轨道）' },
    { key: 'q6h_medication_rhythm', title: '2. 半胱胺 q6h/q12h 定时给药节律' },
    { key: 'corneal_eye_surface', title: '3. 角膜胱氨酸结晶与滴眼液随访' },
    { key: 'fanconi_tubular', title: '4. 肾性 Fanconi 酸碱与电解质台账' },
    { key: 'polyuria_urine_loss', title: '5. 多尿、尿液丢失与补液追踪' },
    { key: 'renal_function_track', title: '6. 肾小球滤过功能（eGFR 独立轨道）' },
    { key: 'growth_gh_bone', title: '7. 生长发育、生长激素（rhGH）与骨代谢' },
    { key: 'endocrine_thyroid_glucose', title: '8. 甲状腺与糖代谢多系统内分泌随访' },
    { key: 'gi_nutrition_caregiver', title: '9. 喂养耐受、热量强化与家庭夜间照护' }
  ]

  var METRIC_DEFS = [
    /* 组 1：白细胞半胱氨酸靶标（LCL 独立轨道） */
    {
      key: 'WBC_CYSTINE_LCL',
      title: '白细胞半胱氨酸谷值（LCL）',
      shortTitle: '白细胞半胱氨酸LCL',
      category: 'lcl_cysteine',
      unit: 'nmol ½-cystine/mg protein',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b5b84',
      ctcaeTerm: null,
      note: '下次半胱胺给药前谷值采血；国际共识监测参考界值常列为 <1.0（各实验室参考区间不同，必录报告原文），与 eGFR 分轨不合总分。'
    },
    {
      key: 'CYSTEAMINE_DAILY_DOSE',
      title: '半胱胺处方体表面积日剂量（抄录）',
      shortTitle: '半胱胺日剂量',
      category: 'lcl_cysteine',
      unit: 'mg/m²/d',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#3b76a8',
      ctcaeTerm: null,
      note: '严格照抄专科处方折算记录值（文献常列维持量 1300–1950 mg/m²/d），本台只抄录不计算剂量。'
    },

    /* 组 2：半胱胺 q6h/q12h 定时给药节律 */
    {
      key: 'Q6H_DOSE_TIMING_GRADE',
      title: '半胱胺定时给药节律记录分级（0–3 级）',
      shortTitle: '给药节律分级',
      category: 'q6h_medication_rhythm',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#b45309',
      ctcaeTerm: null,
      note: '离散散点（0–3 级事实口径）：0=全时段含夜间或缓释 q12h 误差≤15分 · 1=偶有夜间延迟15–60分 · 2=周内夜间漏服1–2次 · 3=周漏服≥3次或呕吐暂停。'
    },
    {
      key: 'WEEKLY_MISSED_DOSES',
      title: '每周未给药原始次数（只记不评）',
      shortTitle: '周未给次数',
      category: 'q6h_medication_rhythm',
      unit: '次/周',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#d97706',
      ctcaeTerm: null,
      note: '按给药时刻表如实累计未给原始次数与原因原文，绝不折算考勤比例，也不与 LCL 做因果连线。'
    },
    {
      key: 'NIGHT_DOSE_DELAY_MIN',
      title: '夜间槽位典型延迟分钟数',
      shortTitle: '夜间延迟分钟',
      category: 'q6h_medication_rhythm',
      unit: '分钟',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#c2410c',
      ctcaeTerm: null,
      note: '速释 q6h 凌晨 00:00 槽位较计划时间偏移分钟数；已切换缓释 q12h 无凌晨槽位时记 0 分钟。'
    },

    /* 组 3：角膜胱氨酸结晶与滴眼液随访 */
    {
      key: 'CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE',
      title: '角膜结晶与畏光综合记录分级（0–4 级）',
      shortTitle: '角膜畏光分级',
      category: 'corneal_eye_surface',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#6b4c9a',
      ctcaeTerm: 'Photophobia',
      note: '离散散点（0–4 级）：0=未见明显结晶/无畏光 · 1=细点状反光/偶眯眼 · 2=轻中度结晶/户外需帽或墨镜 · 3=明显结晶/日多次流泪 · 4=室内亦畏光。'
    },
    {
      key: 'IVCM_CRYSTAL_SCORE',
      title: '角膜共聚焦显微镜结晶评分（IVCM）',
      shortTitle: '角膜IVCM分值',
      category: 'corneal_eye_surface',
      unit: '分',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#805ad5',
      ctcaeTerm: null,
      note: '照抄眼科活体共聚焦显微镜（IVCM）报告总分（0–28 分报告口径）；未行共聚焦检查时留空不补 0。'
    },
    {
      key: 'EYEDROP_DAILY_INSTILLS',
      title: '半胱胺滴眼液每日点眼频次',
      shortTitle: '日点眼频次',
      category: 'corneal_eye_surface',
      unit: '次/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#5a6fa8',
      ctcaeTerm: null,
      note: '记录 0.44% 水剂（常清醒时 6–8 次/日）或 0.37% 黏稠型滴眼液（常 4 次/日）实际每日点眼次数。'
    },
    {
      key: 'OUTDOOR_PHOTOPHOBIA_EVENTS',
      title: '户外畏光眯眼/停步次数（家长观察）',
      shortTitle: '户外畏光次数',
      category: 'corneal_eye_surface',
      unit: '次/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4c51bf',
      ctcaeTerm: 'Photophobia',
      note: '家长记录的表达面行为（户外强光立刻遮眼或停步次数），与眼科结晶报告两列并置、不写因果。'
    },

    /* 组 4：肾性 Fanconi 酸碱与电解质台账 */
    {
      key: 'SERUM_PHOSPHORUS',
      title: '空腹血清磷（无机磷）',
      shortTitle: '血清磷',
      category: 'fanconi_tubular',
      unit: 'mmol/L',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#0f766e',
      ctcaeTerm: 'Hypophosphatemia',
      note: '儿童年龄段常规参考高于成人（婴幼儿常 1.25–2.10 mmol/L，学龄期 1.10–1.85 mmol/L），以当次报告参考区间为准。'
    },
    {
      key: 'SERUM_BICARBONATE',
      title: '血清碳酸氢根（HCO₃⁻）',
      shortTitle: '碳酸氢根HCO₃⁻',
      category: 'fanconi_tubular',
      unit: 'mmol/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0d9488',
      ctcaeTerm: 'Metabolic acidosis',
      note: '近端肾小管酸中毒随访指标（常规参考 21.0–27.0 mmol/L），配合枸橼酸盐或碳酸氢钠处方补充记录复盘。'
    },
    {
      key: 'SERUM_POTASSIUM',
      title: '血清钾（K⁺）',
      shortTitle: '血清钾',
      category: 'fanconi_tubular',
      unit: 'mmol/L',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#14b8a6',
      ctcaeTerm: 'Hypokalemia',
      note: '肾小管失钾监测指标（常规参考 3.50–5.20 mmol/L）；呕吐腹泻时须警惕波动并及时就医。'
    },
    {
      key: 'FANCONI_TUBULAR_BALANCE_GRADE',
      title: '肾性 Fanconi 小管酸碱电解质平衡分级（0–3 级）',
      shortTitle: 'Fanconi平衡分级',
      category: 'fanconi_tubular',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#c53030',
      ctcaeTerm: null,
      note: '离散散点（0–3 级）：0=磷/钾/HCO₃⁻均在参考窗 · 1=单项轻度偏低常规口服补剂 · 2=多项偏低伴多尿加重 · 3=明显酸中毒或脱水静脉补液。'
    },

    /* 组 5：多尿、尿液丢失与补液追踪 */
    {
      key: 'DAILY_URINE_VOLUME',
      title: '24 小时尿量（家庭量杯/门诊记录）',
      shortTitle: '24h尿量',
      category: 'polyuria_urine_loss',
      unit: 'L/天',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b6cb0',
      ctcaeTerm: null,
      note: 'Fanconi 多尿与自由饮水监测指标，发热或胃肠炎期间尿量骤减或无法饮水须立即急诊。'
    },
    {
      key: 'URINE_PROTEIN_CR_RATIO',
      title: '晨尿总蛋白/肌酐比值（uPCR）',
      shortTitle: '尿蛋白/肌酐uPCR',
      category: 'polyuria_urine_loss',
      unit: 'mg/mmol',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#3182ce',
      ctcaeTerm: 'Proteinuria',
      note: '反映近端肾小管低分子蛋白尿及肾小球蛋白丢失（常规参考 <20 mg/mmol），照抄尿生化报告。'
    },
    {
      key: 'URINE_PHOSPHATE_TRP',
      title: '肾小管磷重吸收率（TRP）',
      shortTitle: '磷重吸收率TRP',
      category: 'polyuria_urine_loss',
      unit: '%',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2c5282',
      ctcaeTerm: null,
      note: '门诊同步血尿磷肌酐计算并写在报告上的 TRP 百分比（健康儿童常 >85%），未测时留空。'
    },

    /* 组 6：肾小球滤过功能（eGFR 独立轨道） */
    {
      key: 'EGFR_SCHWARTZ',
      title: '估算肾小球滤过率（eGFR 报告值）',
      shortTitle: '肾滤过eGFR',
      category: 'renal_function_track',
      unit: 'mL/min/1.73m²',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2f855a',
      ctcaeTerm: 'Chronic kidney disease',
      note: '儿科床旁 Schwartz 或 CysC 联合公式报告值（≥90 为常规参考）；与白细胞半胱氨酸独立成轨、绝不合成评分。'
    },
    {
      key: 'SERUM_CREATININE',
      title: '血清肌酐（酶法）',
      shortTitle: '血清肌酐',
      category: 'renal_function_track',
      unit: 'μmol/L',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#38a169',
      ctcaeTerm: 'Creatinine increased',
      note: '随患儿年龄与肌肉量增长变化（幼儿常 20–45 μmol/L，学龄儿童 30–65 μmol/L），结合身高与 CysC 复盘。'
    },
    {
      key: 'SERUM_CYSTATIN_C',
      title: '血清胱抑素 C（CysC）',
      shortTitle: '胱抑素CysC',
      category: 'renal_function_track',
      unit: 'mg/L',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#276749',
      ctcaeTerm: null,
      note: '不受肌肉量低估干扰的肾小球滤过标志物（常规参考 0.55–1.05 mg/L）。'
    },

    /* 组 7：生长发育、生长激素（rhGH）与骨代谢 */
    {
      key: 'HEIGHT_CM',
      title: '身长／身高（卧位与站位拆可比组）',
      shortTitle: '身长/身高',
      category: 'growth_gh_bone',
      unit: 'cm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#975a16',
      ctcaeTerm: 'Growth retardation',
      note: '2 岁前卧位身长与 2 岁后站位身高分属两条可比组（同日可相差 1.5–2.5 cm），不跨测量方式连线或算差值。'
    },
    {
      key: 'WEIGHT_KG',
      title: '清晨空腹体重（同秤测量）',
      shortTitle: '空腹体重',
      category: 'growth_gh_bone',
      unit: 'kg',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#b7791f',
      ctcaeTerm: null,
      note: '同一台婴儿秤或立式体重仪固定时段称量，换秤另起可比组。'
    },
    {
      key: 'HAZ_ZSCORE',
      title: '年龄别身高标准差积分（HAZ Z-score）',
      shortTitle: '身高HAZ',
      category: 'growth_gh_bone',
      unit: 'SD',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#744210',
      ctcaeTerm: null,
      note: '照抄儿科内分泌/营养门诊生长评估报告上的 HAZ 数值（常规参考 -2.0~+2.0 SD），追踪追赶生长趋势。'
    },
    {
      key: 'ALP_BONE_MARKER',
      title: '血清碱性磷酸酶（ALP 骨代谢）',
      shortTitle: '骨代谢ALP',
      category: 'growth_gh_bone',
      unit: 'U/L',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#a0522d',
      ctcaeTerm: null,
      note: '儿童生长期生理性偏高（常 150–420 U/L），显著升高时供儿肾科与骨代谢门诊结合血磷/PTH 核对佝偻病活动。'
    },

    /* 组 8：甲状腺与糖代谢多系统内分泌随访 */
    {
      key: 'SERUM_TSH',
      title: '血清促甲状腺激素（TSH）',
      shortTitle: '血清TSH',
      category: 'endocrine_thyroid_glucose',
      unit: 'mIU/L',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#702459',
      ctcaeTerm: 'Hypothyroidism',
      note: '学龄期起常见甲状腺滤泡胱氨酸沉积所致原发性甲减（常规参考 0.60–4.50 mIU/L），供内分泌科复核。'
    },
    {
      key: 'SERUM_FT4',
      title: '血清游离甲状腺素（FT4）',
      shortTitle: '游离FT4',
      category: 'endocrine_thyroid_glucose',
      unit: 'pmol/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#97266d',
      ctcaeTerm: null,
      note: '与 TSH 同步抄录（常规参考 11.5–22.7 pmol/L），左甲状腺素替代治疗期间按医嘱定期复查。'
    },
    {
      key: 'HBA1C_PCT',
      title: '糖化血红蛋白（HbA1c）',
      shortTitle: '糖化HbA1c',
      category: 'endocrine_thyroid_glucose',
      unit: '%',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#b83280',
      ctcaeTerm: null,
      note: '胰岛 β 细胞胱氨酸蓄积及 rhGH 治疗期间的糖代谢随访指标（常规参考 <5.7%）。'
    },

    /* 组 9：喂养耐受、热量强化与家庭夜间照护 */
    {
      key: 'DAILY_CALORIE_INTAKE',
      title: '每日热卡强化摄入估算',
      shortTitle: '日热卡摄入',
      category: 'gi_nutrition_caregiver',
      unit: 'kcal/kg/d',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#285e61',
      ctcaeTerm: null,
      note: '营养门诊评估记录的单位体重每日能量摄入（婴幼儿常 100–130 kcal/kg/d，学龄儿童 70–90 kcal/kg/d）。'
    },
    {
      key: 'CAREGIVER_NIGHT_WAKES',
      title: '家长每夜因给药/夜尿/呕吐醒来次数',
      shortTitle: '夜间起夜次数',
      category: 'gi_nutrition_caregiver',
      unit: '次/夜',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4a5568',
      ctcaeTerm: null,
      note: '客观反映速释 q6h 凌晨给药与 Fanconi 夜间饮水排尿带来的家庭照护负荷变化。'
    }
  ]

  /* 8 项多系统专项随访流程矩阵（四档纯流程词表，0 正常/异常判定列） */
  var SCREEN_STATES = [
    { id: 'none', label: '未安排' },
    { id: 'booked', label: '已预约' },
    { id: 'pending_check', label: '已做·结果待核' },
    { id: 'checked', label: '已核对' }
  ]

  var SCREEN_ITEMS = [
    { id: 'bone_rickets_xray', name: '手腕骨龄 / 双膝肾性佝偻病 X 线', hint: '低磷性骨病与 rhGH 骨龄评估，记录拍摄日期与报告原文' },
    { id: 'renal_ultrasound', name: '双肾及泌尿系超声（髓质钙质沉着）', hint: '高尿钙/磷酸盐补充期间年度肾脏回声与结石随访' },
    { id: 'thyroid_panel', name: '甲状腺功能全套（TSH / FT4）', hint: '5 岁后常见原发性甲减筛查与替代随访' },
    { id: 'ogtt_glucose', name: '空腹血糖 / HbA1c / 口服糖耐量（OGTT）', hint: '胰腺内分泌功能与生长激素联用期间糖代谢筛查' },
    { id: 'eye_ivcm_slitlamp', name: '眼科裂隙灯与角膜共聚焦显微镜（IVCM）', hint: '角膜胱氨酸结晶分层定量与局部滴眼液方案复盘' },
    { id: 'swallow_myopathy', name: '吞咽功能与远端手内肌肌力评估', hint: '大龄儿童及青少年期吞咽安全与肌病筛查' },
    { id: 'nutrition_growth', name: '临床营养门诊热卡与胃肠道耐受评估', hint: '能量强化比例、进食时长、反流呕吐与管饲评估' },
    { id: 'genetic_transition', name: '遗传咨询存档与青少年自主记录过渡', hint: '保存 CTNS 报告原文与日间点眼/服药过渡备忘' }
  ]

  var TRIAL_SAMPLES = [
    {
      nctId: 'NCT03897361',
      recordId: 'CTGOV:NCT03897361',
      title: '自体 CD34+ 造血干祖细胞体外慢病毒转导人 CTNS 基因疗法（CTNS-RD-04 / AVR-RD-04）治疗肾病型胱氨酸贮积症的 I/II 期临床研究',
      fullTitle: 'Phase 1/2 Clinical Trial of Autologous CD34+ Enriched Hematopoietic Stem and Progenitor Cells Genetically Modified Ex Vivo With Lentiviral Vector Encoding Human CTNS Gene (CTNS-RD-04) for Nephropathic Cystinosis',
      conditions: ['Nephropathic Cystinosis', 'CTNS Gene Mutation', 'Lysosomal Storage Disorder'],
      interventions: ['Autologous CTNS-Transduced CD34+ Hematopoietic Stem Cell Infusion (CTNS-RD-04)'],
      studyType: 'INTERVENTIONAL',
      phases: ['PHASE1', 'PHASE2'],
      overallStatus: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isCystinosisSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT03897361'
    },
    {
      nctId: 'NCT01000961',
      recordId: 'CTGOV:NCT01000961',
      title: '每 12 小时缓释半胱胺酒石酸胶囊（RP103 / PROCYSBI）对比每 6 小时速释半胱胺控制白细胞半胱氨酸谷值与肾功能的 III 期随机交叉及长期延伸研究',
      fullTitle: 'A Phase 3 Open-Label, Randomized, Crossover Study of RP103 (Delayed-Release Cysteamine Bitartrate q12h) Compared With Cystagon (Immediate-Release q6h) on WBC Cystine Levels in Patients With Nephropathic Cystinosis',
      conditions: ['Nephropathic Cystinosis', 'White Blood Cell Cystine Depletion', 'Renal Fanconi Syndrome'],
      interventions: ['Delayed-Release Cysteamine Bitartrate (RP103 / PROCYSBI) Every 12 Hours', 'Immediate-Release Cysteamine Bitartrate Every 6 Hours'],
      studyType: 'INTERVENTIONAL',
      phases: ['PHASE3'],
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isCystinosisSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT01000961'
    },
    {
      nctId: 'NCT04125927',
      recordId: 'CTGOV:NCT04125927',
      title: '0.37% 黏稠型半胱胺滴眼凝胶（Cystadrops 每日 4 次）改善儿童与成人胱氨酸贮积症角膜结晶共聚焦（IVCM）评分与畏光症状的多中心观察性研究',
      fullTitle: 'Multicenter Prospective Study of 0.37% Viscous Cysteamine Hydrochloride Ophthalmic Gel Solution (Cystadrops) on In Vivo Confocal Microscopy (IVCM) Corneal Crystal Score and Photophobia in Cystinosis',
      conditions: ['Corneal Cystine Crystal Accumulation', 'Cystinosis', 'Photophobia'],
      interventions: ['0.37% Viscous Cysteamine Ophthalmic Solution Instilled 4 Times Daily'],
      studyType: 'OBSERVATIONAL',
      phases: ['PROSPECTIVE'],
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isCystinosisSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT04125927'
    },
    {
      nctId: 'NCT05202860',
      recordId: 'CTGOV:NCT05202860',
      title: '新型前药半胱胺制剂（CF10）改善胃肠道耐受性与体味负担并维持白细胞半胱氨酸靶标的 I/II 期药代药效学研究',
      fullTitle: 'Phase 1/2 Dose-Finding, Pharmacokinetic, and Leukocyte Cystine Depletion Study of Prodrug Cysteamine (CF10) in Patients With Nephropathic Cystinosis',
      conditions: ['Nephropathic Cystinosis', 'Gastrointestinal Intolerance to Cysteamine', 'Halitosis'],
      interventions: ['Oral CF10 Prodrug Cysteamine Twice Daily'],
      studyType: 'INTERVENTIONAL',
      phases: ['PHASE1', 'PHASE2'],
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isCystinosisSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT05202860'
    },
    {
      nctId: 'NCT05192343',
      recordId: 'CTGOV:NCT05192343',
      title: '中国儿童遗传性肾小管 Fanconi 综合征与 CTNS 基因相关肾病型胱氨酸贮积症多中心长期随访登记队列（eGFR、低磷佝偻病与 rhGH 追赶生长）',
      fullTitle: 'Chinese Multicenter Pediatric Registry of Inherited Renal Fanconi Syndrome and CTNS-Related Nephropathic Cystinosis on Schwartz eGFR, Electrolyte Supplementation, and rhGH Growth Outcomes',
      conditions: ['Nephropathic Cystinosis', 'Pediatric Renal Fanconi Syndrome', 'CTNS Mutation'],
      interventions: ['Longitudinal Registry of WBC Cystine, Schwartz eGFR, Citrate/Phosphate Replenishment, and rhGH Follow-up'],
      studyType: 'OBSERVATIONAL',
      phases: ['REGISTRY'],
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isCystinosisSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT05192343'
    },
    {
      nctId: 'NCT05781910',
      recordId: 'CTGOV:NCT05781910',
      title: '遗传代谢性角膜病变（含胱氨酸贮积症角膜结晶）前节 OCT 与活体共聚焦显微镜（IVCM）定量随访及眼表保护中国多中心队列',
      fullTitle: 'Prospective Cohort of Anterior Segment OCT and In Vivo Confocal Microscopy (IVCM) Quantitative Imaging in Metabolic Keratopathies Including Cystinosis',
      conditions: ['Cystinosis Corneal Crystals', 'Metabolic Keratopathy', 'Ocular Surface Photophobia'],
      interventions: ['Standardized Slit-Lamp + AS-OCT + IVCM Quantitative Imaging and Topical Cysteamine Adherence Log'],
      studyType: 'OBSERVATIONAL',
      phases: ['PROSPECTIVE'],
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isCystinosisSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT05781910'
    }
  ]

  /* 辅助函数：把 5 个纵向时间点展开为标准 lab_results 行 */
  function expandSeries(dates, phases, entries) {
    var out = []
    entries.forEach(function (e) {
      e.vals.forEach(function (v, idx) {
        if (v == null) return
        out.push({
          metricKey: e.key,
          date: dates[idx],
          carePhase: phases[idx],
          value: v,
          unit: e.unit,
          refLow: e.refLow != null ? e.refLow : null,
          refHigh: e.refHigh != null ? e.refHigh : null,
          method: (e.methods && e.methods[idx]) || e.method || '门诊随访报告',
          org: e.org || '儿童罕见病联合门诊',
          note: (e.notes && e.notes[idx]) || e.note || ''
        })
      })
    })
    return out
  }

  var datesA = ['2025-08-20', '2025-11-20', '2026-03-18', '2026-07-16', '2026-11-20']
  var phasesA = ['初诊启动期', '滴定3月复查', '随访8月复查', '满1年复查', '16月联合复查']

  var labsA = expandSeries(datesA, phasesA, [
    { key: 'WBC_CYSTINE_LCL', unit: 'nmol ½-cystine/mg protein', refLow: 0, refHigh: 1.0, method: 'LC-MS/MS 混合白细胞谷值（给药前5.5h）', org: '遗传代谢实验室', vals: [2.80, 1.95, 1.40, 1.05, 0.85] },
    { key: 'CYSTEAMINE_DAILY_DOSE', unit: 'mg/m²/d', refLow: 1200, refHigh: 1950, method: '儿肾科处方折算记录', org: '小儿肾脏科', vals: [950, 1150, 1250, 1300, 1320] },
    { key: 'Q6H_DOSE_TIMING_GRADE', unit: '级', refLow: 0, refHigh: 1, method: '家长 q6h 时刻表原始台账', org: '王妈妈/王爸爸代记', vals: [3, 2, 2, 1, 1] },
    { key: 'WEEKLY_MISSED_DOSES', unit: '次/周', refLow: 0, refHigh: 0, method: '06/12/18/00 四槽位周累计未给', org: '王妈妈代记', vals: [3, 2, 2, 1, 1] },
    { key: 'NIGHT_DOSE_DELAY_MIN', unit: '分钟', refLow: 0, refHigh: 15, method: '00:00 夜间闹钟给药偏移', org: '王妈妈/王爸爸代记', vals: [55, 45, 35, 30, 25] },
    { key: 'CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE', unit: '级', refLow: 0, refHigh: 1, method: '眼表观察与裂隙灯报告记录', org: '眼科与家长并置', vals: [2, 2, 2, 2, 2] },
    { key: 'IVCM_CRYSTAL_SCORE', unit: '分', refLow: 0, refHigh: 4, method: '角膜活体共聚焦显微镜 IVCM', org: '眼科角膜组', vals: [null, null, 9.5, 8.8, 8.0] },
    { key: 'EYEDROP_DAILY_INSTILLS', unit: '次/天', refLow: 6, refHigh: 10, method: '0.44% 半胱胺滴眼液清醒点眼台账', org: '王妈妈代记', vals: [6, 7, 7, 8, 8] },
    { key: 'OUTDOOR_PHOTOPHOBIA_EVENTS', unit: '次/天', refLow: 0, refHigh: 1, method: '户外眯眼停步遮光观察', org: '王妈妈代记', vals: [5, 4, 4, 3, 3] },
    { key: 'SERUM_PHOSPHORUS', unit: 'mmol/L', refLow: 1.25, refHigh: 2.10, method: '清晨空腹静脉生化', org: '检验科', vals: [0.88, 0.95, 1.06, 1.14, 1.18] },
    { key: 'SERUM_BICARBONATE', unit: 'mmol/L', refLow: 21.0, refHigh: 27.0, method: '静脉血气与电解质', org: '检验科', vals: [17.5, 18.2, 19.8, 21.0, 21.6] },
    { key: 'SERUM_POTASSIUM', unit: 'mmol/L', refLow: 3.50, refHigh: 5.20, method: '静脉电解质', org: '检验科', vals: [3.25, 3.40, 3.72, 3.90, 4.00] },
    { key: 'FANCONI_TUBULAR_BALANCE_GRADE', unit: '级', refLow: 0, refHigh: 1, method: 'Fanconi 酸碱电解质台账记录', org: '小儿肾脏科随访', vals: [2, 2, 1, 1, 1] },
    { key: 'DAILY_URINE_VOLUME', unit: 'L/天', refLow: 0.50, refHigh: 1.20, method: '家庭 24h 尿布称重+量杯记录', org: '王妈妈代记', vals: [1.75, 1.60, 1.48, 1.36, 1.30] },
    { key: 'URINE_PROTEIN_CR_RATIO', unit: 'mg/mmol', refLow: 0, refHigh: 20, method: '晨尿总蛋白/肌酐比值', org: '检验科', vals: [168.0, 152.0, 138.5, 129.0, 124.0] },
    { key: 'URINE_PHOSPHATE_TRP', unit: '%', refLow: 85.0, refHigh: 98.0, method: '同步血尿磷肌酐 TRP 报告值', org: '小儿肾脏科', vals: [48.0, 52.5, 56.0, 58.5, 60.2] },
    { key: 'EGFR_SCHWARTZ', unit: 'mL/min/1.73m²', refLow: 90, refHigh: 135, method: '儿科床旁 Schwartz 公式（照抄报告）', org: '小儿肾脏科', vals: [92, 90, 88, 87, 86] },
    { key: 'SERUM_CREATININE', unit: 'μmol/L', refLow: 18, refHigh: 42, method: '酶法肌酐', org: '检验科', vals: [27, 28, 29, 30, 31] },
    { key: 'SERUM_CYSTATIN_C', unit: 'mg/L', refLow: 0.55, refHigh: 1.05, method: '免疫比浊法 CysC', org: '检验科', vals: [0.90, 0.92, 0.93, 0.95, 0.96] },
    {
      key: 'HEIGHT_CM', unit: 'cm', refLow: null, refHigh: null,
      methods: ['卧位身长（婴儿量床）', '卧位身长（婴儿量床）', '站位身高（儿科立式仪）', '站位身高（儿科立式仪）', '站位身高（儿科立式仪）'],
      notes: ['卧位可比组', '卧位可比组', '满2岁切换站位身高可比组（不跨组连线）', '站位可比组', '站位可比组'],
      org: '儿科生长门诊', vals: [76.0, 79.2, 81.5, 83.6, 85.5]
    },
    { key: 'WEIGHT_KG', unit: 'kg', refLow: null, refHigh: null, method: '门诊同一台婴幼儿电子秤', org: '儿科生长门诊', vals: [8.80, 9.45, 10.20, 10.85, 11.40] },
    { key: 'HAZ_ZSCORE', unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '门诊生长曲线报告 HAZ', org: '儿科生长门诊', vals: [-2.25, -2.10, -1.95, -1.82, -1.70] },
    { key: 'ALP_BONE_MARKER', unit: 'U/L', refLow: 140, refHigh: 420, method: '速率法 ALP', org: '检验科', vals: [540, 485, 430, 392, 368] },
    { key: 'SERUM_TSH', unit: 'mIU/L', refLow: 0.70, refHigh: 4.50, method: '化学发光法 TSH', org: '内分泌检验', vals: [3.40, null, 3.65, null, 3.80] },
    { key: 'SERUM_FT4', unit: 'pmol/L', refLow: 12.0, refHigh: 22.0, method: '化学发光法 FT4', org: '内分泌检验', vals: [16.4, null, 16.1, null, 15.9] },
    { key: 'HBA1C_PCT', unit: '%', refLow: 4.0, refHigh: 5.6, method: 'HPLC 糖化血红蛋白', org: '检验科', vals: [5.0, null, 5.1, null, 5.1] },
    { key: 'DAILY_CALORIE_INTAKE', unit: 'kcal/kg/d', refLow: 100, refHigh: 130, method: '营养门诊3日膳食强化核算', org: '临床营养科', vals: [102, 108, 112, 115, 118] },
    { key: 'CAREGIVER_NIGHT_WAKES', unit: '次/夜', refLow: 0, refHigh: 1, method: '家长夜间 00:00 给药与换尿布起夜记录', org: '王妈妈代记', vals: [3.0, 2.5, 2.0, 1.8, 1.5] }
  ])

  var datesB = ['2025-11-15', '2026-02-18', '2026-05-20', '2026-08-19', '2026-11-18']
  var phasesB = ['2025秋冬MDT', '2026春季复查', '2026初夏复查', '2026暑期MDT', '2026年度MDT']

  var labsB = expandSeries(datesB, phasesB, [
    { key: 'WBC_CYSTINE_LCL', unit: 'nmol ½-cystine/mg protein', refLow: 0, refHigh: 1.0, method: 'LC-MS/MS 混合白细胞谷值（q12h 给药前 11.5h）', org: '遗传代谢实验室', vals: [0.78, 0.74, 0.68, 0.65, 0.62] },
    { key: 'CYSTEAMINE_DAILY_DOSE', unit: 'mg/m²/d', refLow: 1200, refHigh: 1950, method: '缓释胶囊 q12h 处方折算记录', org: '小儿肾脏科', vals: [1350, 1350, 1380, 1380, 1400] },
    { key: 'Q6H_DOSE_TIMING_GRADE', unit: '级', refLow: 0, refHigh: 1, method: '缓释 q12h（07:30/19:30）时刻表台账', org: '赵爸爸代记', vals: [0, 0, 0, 0, 0] },
    { key: 'WEEKLY_MISSED_DOSES', unit: '次/周', refLow: 0, refHigh: 0, method: '早晚双槽位周累计未给', org: '赵爸爸代记', vals: [0, 0, 0, 0, 0] },
    { key: 'NIGHT_DOSE_DELAY_MIN', unit: '分钟', refLow: 0, refHigh: 15, method: '已切换 q12h 免凌晨槽位', org: '赵爸爸代记', vals: [0, 0, 0, 0, 0] },
    { key: 'CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE', unit: '级', refLow: 0, refHigh: 1, method: '眼表观察与 IVCM 共聚焦报告', org: '眼科与家长并置', vals: [2, 2, 1, 1, 1] },
    { key: 'IVCM_CRYSTAL_SCORE', unit: '分', refLow: 0, refHigh: 4, method: '角膜活体共聚焦显微镜 IVCM', org: '眼科角膜组', vals: [14.0, 11.5, 9.0, 7.5, 6.0] },
    { key: 'EYEDROP_DAILY_INSTILLS', unit: '次/天', refLow: 4, refHigh: 4, method: '0.37% 黏稠型半胱胺滴眼液 qid 台账', org: '赵爸爸+小溪自记', vals: [4, 4, 4, 4, 4] },
    { key: 'OUTDOOR_PHOTOPHOBIA_EVENTS', unit: '次/天', refLow: 0, refHigh: 1, method: '户外体育课与通勤畏光记录', org: '赵爸爸+小溪自记', vals: [2, 2, 1, 1, 1] },
    { key: 'SERUM_PHOSPHORUS', unit: 'mmol/L', refLow: 1.10, refHigh: 1.85, method: '清晨空腹静脉生化', org: '检验科', vals: [1.16, 1.19, 1.20, 1.21, 1.22] },
    { key: 'SERUM_BICARBONATE', unit: 'mmol/L', refLow: 21.0, refHigh: 27.0, method: '静脉血气与电解质', org: '检验科', vals: [22.0, 22.3, 22.5, 22.6, 22.8] },
    { key: 'SERUM_POTASSIUM', unit: 'mmol/L', refLow: 3.50, refHigh: 5.20, method: '静脉电解质', org: '检验科', vals: [4.05, 4.10, 4.15, 4.18, 4.20] },
    { key: 'FANCONI_TUBULAR_BALANCE_GRADE', unit: '级', refLow: 0, refHigh: 1, method: 'Fanconi 口服补剂随访台账', org: '小儿肾脏科随访', vals: [1, 0, 0, 0, 0] },
    { key: 'DAILY_URINE_VOLUME', unit: 'L/天', refLow: 0.80, refHigh: 1.80, method: '周末 24h 量杯记录', org: '赵爸爸代记', vals: [2.30, 2.25, 2.20, 2.15, 2.10] },
    { key: 'URINE_PROTEIN_CR_RATIO', unit: 'mg/mmol', refLow: 0, refHigh: 20, method: '晨尿总蛋白/肌酐比值', org: '检验科', vals: [95.0, 92.5, 89.0, 88.0, 86.5] },
    { key: 'URINE_PHOSPHATE_TRP', unit: '%', refLow: 85.0, refHigh: 98.0, method: '同步血尿磷肌酐 TRP 报告值', org: '小儿肾脏科', vals: [64.0, 65.5, 66.0, 67.0, 67.5] },
    { key: 'EGFR_SCHWARTZ', unit: 'mL/min/1.73m²', refLow: 90, refHigh: 135, method: 'CKiD U25 肌酐+CysC 公式（照抄报告）', org: '小儿肾脏科', vals: [68, 67, 66, 65, 64] },
    { key: 'SERUM_CREATININE', unit: 'μmol/L', refLow: 30, refHigh: 65, method: '酶法肌酐', org: '检验科', vals: [68, 70, 71, 73, 74] },
    { key: 'SERUM_CYSTATIN_C', unit: 'mg/L', refLow: 0.55, refHigh: 1.05, method: '免疫比浊法 CysC', org: '检验科', vals: [1.18, 1.20, 1.22, 1.24, 1.26] },
    { key: 'HEIGHT_CM', unit: 'cm', refLow: null, refHigh: null, method: '站位身高（内分泌门诊固定立式仪）', org: '小儿内分泌科', vals: [122.4, 124.0, 125.6, 127.1, 128.5] },
    { key: 'WEIGHT_KG', unit: 'kg', refLow: null, refHigh: null, method: '清晨空腹同秤测量', org: '小儿内分泌科', vals: [23.20, 24.00, 24.85, 25.60, 26.40] },
    { key: 'HAZ_ZSCORE', unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '内分泌生长报告 HAZ（rhGH 随访）', org: '小儿内分泌科', vals: [-1.95, -1.80, -1.66, -1.52, -1.40] },
    { key: 'ALP_BONE_MARKER', unit: 'U/L', refLow: 140, refHigh: 420, method: '速率法 ALP', org: '检验科', vals: [312, 305, 298, 290, 286] },
    { key: 'SERUM_TSH', unit: 'mIU/L', refLow: 0.60, refHigh: 4.50, method: '化学发光法 TSH（左甲状腺素随访）', org: '小儿内分泌科', vals: [4.60, 3.95, 3.40, 3.10, 2.90] },
    { key: 'SERUM_FT4', unit: 'pmol/L', refLow: 11.5, refHigh: 22.7, method: '化学发光法 FT4', org: '小儿内分泌科', vals: [13.2, 14.5, 15.2, 15.6, 15.8] },
    { key: 'HBA1C_PCT', unit: '%', refLow: 4.0, refHigh: 5.6, method: 'HPLC 糖化血红蛋白', org: '小儿内分泌科', vals: [5.2, 5.2, 5.3, 5.3, 5.3] },
    { key: 'DAILY_CALORIE_INTAKE', unit: 'kcal/kg/d', refLow: 70, refHigh: 90, method: '家庭三餐+学校课间加餐记录', org: '临床营养科', vals: [78, 79, 80, 81, 82] },
    { key: 'CAREGIVER_NIGHT_WAKES', unit: '次/夜', refLow: 0, refHigh: 1, method: '缓释 q12h 免凌晨给药后夜尿观察', org: '赵爸爸代记', vals: [0.5, 0.5, 0.3, 0.2, 0.2] }
  ])

  var DEMO_DATA = {
    TODAY: TODAY,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    SCREEN_ITEMS: SCREEN_ITEMS,
    SCREEN_STATES: SCREEN_STATES,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: [
      {
        id: 'profile-a',
        name: '王小辰（母亲王妈妈代记）',
        ageYears: 2.5,
        ageLabel: '2 岁 6 个月',
        caregiverProxy: '王妈妈（与王爸爸轮班夜间 00:00 给药）',
        isDemo: true,
        tag: '2岁6月男童 · CTNS 纯合 c.922G>A · 速释半胱胺 q6h + 0.44%滴眼液 + Fanconi补剂',
        headline: '1 岁 2 月龄因多饮多尿与低磷性佝偻病就诊确诊；CTNS 纯合 c.922G>A (p.Gly308Arg)。经速释半胱胺 q6h 滴定，白细胞半胱氨酸（LCL）谷值由 2.80 降至 0.85 nmol ½-cystine/mg protein；eGFR 86 mL/min/1.73m² 独立随访，满 2 岁起由卧位身长切换为站位身高可比组（85.5 cm）。',
        anchorDate: '2025-07-15',
        anchorLabel: 'CTNS 确诊建档起点',
        ctnsGenotypeRaw: 'CTNS (NM_004937.3) exon 11: c.922G>A (p.Gly308Arg) 纯合变异；父母家系验证均为杂合携带者（报告编号已隐去）',
        actionPlan: '【儿肾科与眼科门诊病历原话照录】继续速释半胱胺酒石酸按每 6 小时（06:00/12:00/18:00/00:00）规律给药，下次复查采血须严格在晨起给药前 5.5–6 小时测 LCL 谷值；0.44% 半胱胺滴眼液清醒时点双眼 6–8 次/日（冷藏保存，开封满 7 天更换新支）；分次补充中性磷酸盐、枸橼酸钾钠与骨化三醇；若出现频繁呕吐无法进水或尿量明显减少，须立即急诊静脉补液。',
        dashKeys: ['WBC_CYSTINE_LCL', 'EGFR_SCHWARTZ', 'CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE', 'Q6H_DOSE_TIMING_GRADE'],
        labs: labsA,
        ctnsRecord: {
          specimenDate: '2025-07-15',
          alleleOneText: 'CTNS c.922G>A (p.Gly308Arg) 错义变异',
          alleleTwoText: 'CTNS c.922G>A (p.Gly308Arg) 错义变异',
          zygosityText: '纯合变异（Homozygous）',
          has57kbDeletionNote: 'MLPA 检测原文：未检出欧洲常见 57-kb 大片段缺失',
          clinicalFormVerbatim: '病历临床记录原文：婴儿型肾病型胱氨酸贮积症伴肾小管 Fanconi 综合征',
          parentalCarrierText: '父母 Sanger 验证原文：父亲、母亲均检出 c.922G>A 杂合携带；再生育风险由遗传咨询门诊专门解答，本台不计算概率',
          geneticsOrg: '国家儿童医学中心 · 分子遗传室',
          reportRef: 'GEN-CTNS-20250715（虚构编号）'
        },
        lclCysteineLogs: [
          { measuredOn: '2025-08-20', wbcCystineVal: 2.80, unitText: 'nmol ½-cystine/mg protein', bloodDrawTiming: '谷值（启动低剂量前基线复核）', cysteamineDailyMgM2: 950, assayMethod: 'LC-MS/MS 混合白细胞法', labOrg: '演示儿童医院 · 遗传代谢实验室', refRangeVerbatim: '报告参考区间原文：健康对照 <0.20；治疗监测常参考杂合上限 <1.0', note: '初诊启动期' },
          { measuredOn: '2025-11-20', wbcCystineVal: 1.95, unitText: 'nmol ½-cystine/mg protein', bloodDrawTiming: '谷值（06:00 给药前 15 分钟采血）', cysteamineDailyMgM2: 1150, assayMethod: '同一实验室 LC-MS/MS', labOrg: '演示儿童医院 · 遗传代谢实验室', refRangeVerbatim: '报告参考区间原文：同前', note: '逐步滴定第 1 阶段' },
          { measuredOn: '2026-03-18', wbcCystineVal: 1.40, unitText: 'nmol ½-cystine/mg protein', bloodDrawTiming: '谷值（06:00 给药前 10 分钟采血）', cysteamineDailyMgM2: 1250, assayMethod: '同一实验室 LC-MS/MS', labOrg: '演示儿童医院 · 遗传代谢实验室', refRangeVerbatim: '报告参考区间原文：同前', note: '滴定第 2 阶段' },
          { measuredOn: '2026-07-16', wbcCystineVal: 1.05, unitText: 'nmol ½-cystine/mg protein', bloodDrawTiming: '谷值（06:00 给药前采血，前夜 00:00 准点给药）', cysteamineDailyMgM2: 1300, assayMethod: '同一实验室 LC-MS/MS', labOrg: '演示儿童医院 · 遗传代谢实验室', refRangeVerbatim: '报告参考区间原文：同前', note: '满 1 年复查' },
          { measuredOn: '2026-11-20', wbcCystineVal: 0.85, unitText: 'nmol ½-cystine/mg protein', bloodDrawTiming: '谷值（06:00 给药前采血，距末次 5 小时 50 分）', cysteamineDailyMgM2: 1320, assayMethod: '同一实验室 LC-MS/MS', labOrg: '演示儿童医院 · 遗传代谢实验室', refRangeVerbatim: '报告参考区间原文：同前', note: '首次进入 <1.0 报告参考带' }
        ],
        treatments: [
          { courseKind: 'cysteamine_ir_q6h', title: '速释半胱胺酒石酸 q6h（含00:00）', regimenText: '按体表面积滴定至 1320 mg/m²/d 分 4 次每 6 小时口服（06:00/12:00/18:00/00:00）', startDate: '2025-07-22', endDate: null, statusText: '进行中', cumulativeNote: '父母轮班夜间 00:00 闹钟给药；计划下次复诊询问满 2 岁后缓释剂型可行性', org: '小儿肾脏科' },
          { courseKind: 'cysteamine_eyedrops', title: '0.44% 半胱胺滴眼液 6–8次/日', regimenText: '清醒时双眼点眼 6–8 次/日，2–8℃ 冷藏避光，开封后每 7 天登记更换新瓶', startDate: '2025-08-05', endDate: null, statusText: '进行中', cumulativeNote: '已连续登记 67 支开封效期台账', org: '小儿眼科' },
          { courseKind: 'fanconi_repl', title: 'Fanconi 枸橼酸/中性磷/骨化三醇补充', regimenText: '口服中性磷酸盐溶液分 4 次 + 枸橼酸钾钠溶液分 3 次 + 骨化三醇与左卡尼汀照处方执行', startDate: '2025-07-15', endDate: null, statusText: '长期维持中', cumulativeNote: '血磷回升至 1.18 mmol/L，HCO₃⁻ 21.6 mmol/L', org: '小儿肾脏科 + 营养科' }
        ],
        q6hScheduleLogs: [
          { loggedOn: '2025-11-20', title: '速释 q6h 夜间适应期周台账', formulationMode: '速释胶囊 q6h（06:00 / 12:00 / 18:00 / 00:00）', slotsText: '06:00 已给 7/7 · 12:00 已给 7/7 · 18:00 已给 7/7 · 00:00 已给 5/7（未给 2 次）', weeklyMissedDoses: 2, nightDoseDelayMin: 45, q6hDoseTimingGrade: 2, missedReasonVerbatim: '00:00 闹钟没醒 1 次；夜间喂药后呕吐未重喂 1 次（原始事实记录，不折算比例）', withFoodVerbatim: '处方原文：避免与高钙乳制品同服，餐后 30–60 分钟或加少量果泥送服减轻胃部不适', switchMilestoneNote: '暂未切换缓释剂型', org: '王妈妈代记' },
          { loggedOn: '2026-07-16', title: '父母双闹钟轮班后周台账', formulationMode: '速释胶囊 q6h（06:00 / 12:00 / 18:00 / 00:00）', slotsText: '06:00 已给 7/7 · 12:00 已给 7/7 · 18:00 已给 7/7 · 00:00 已给 6/7（未给 1 次）', weeklyMissedDoses: 1, nightDoseDelayMin: 30, q6hDoseTimingGrade: 1, missedReasonVerbatim: '周三晚轻度上感胃口差停 00:00 一次，其余准点', withFoodVerbatim: '同前（与配方奶间隔 1 小时以上）', switchMilestoneNote: '王爸爸接管周二四六 00:00 槽位', org: '王妈妈/王爸爸代记' },
          { loggedOn: '2026-11-20', title: '近期复诊前两周 q6h 时刻表', formulationMode: '速释胶囊 q6h（06:00 / 12:00 / 18:00 / 00:00）', slotsText: '06:00 已给 7/7 · 12:00 已给 7/7 · 18:00 已给 7/7 · 00:00 已给 6/7（晚 25 分钟 1 次）', weeklyMissedDoses: 1, nightDoseDelayMin: 25, q6hDoseTimingGrade: 1, missedReasonVerbatim: '周六外出返程睡熟未唤醒 1 次', withFoodVerbatim: '与苹果泥同服耐受平稳，近月呕吐减少至偶发', switchMilestoneNote: '已列入下次门诊待问：评估满 2 岁半后切换 q12h 缓释胶囊条件', org: '王妈妈代记' }
        ],
        cornealEyeLogs: [
          { loggedOn: '2025-11-20', outdoorPhotophobiaEvents: 4, squintTearingShadingNote: '晴天推车出门眯眼转头 4 次/天，需宽檐帽+遮阳棚，夜里不开灯', eyedropConcText: '0.44% 半胱胺盐酸盐滴眼液', eyedropDailyInstills: 7, bottleOpenExpiryNote: '冰箱冷藏层专用盒存放，每周一清晨换新瓶并贴日期签', examDeviceText: '手持裂隙灯', ivcmCrystalVal: null, cornealCrystalPhotophobiaGrade: 2, crystalReportVerbatim: '眼科报告原文：双眼角膜前基质层可见细小针尖样高反光结晶点；幼儿欠配合暂未行共聚焦分级。', org: '小儿眼科 + 王妈妈代记' },
          { loggedOn: '2026-03-18', outdoorPhotophobiaEvents: 4, squintTearingShadingNote: '午后阳光下需抱起遮眼，迎风偶有流泪', eyedropConcText: '0.44% 半胱胺盐酸盐滴眼液', eyedropDailyInstills: 7, bottleOpenExpiryNote: '外出携带冰袋保温包，7 天准时更换', examDeviceText: '裂隙灯 + 初次角膜共聚焦 IVCM', ivcmCrystalVal: 9.5, cornealCrystalPhotophobiaGrade: 2, crystalReportVerbatim: '眼科报告原文：前中基质层散在针状高反光结晶，IVCM 半定量总分 9.5 分（报告口径）；与户外畏光分列记录。', org: '眼科角膜组' },
          { loggedOn: '2026-11-20', outdoorPhotophobiaEvents: 3, squintTearingShadingNote: '习惯主动戴宽檐儿童防晒帽，户外眯眼停步 3 次/天，夜间开小夜灯易入睡', eyedropConcText: '0.44% 半胱胺盐酸盐滴眼液', eyedropDailyInstills: 8, bottleOpenExpiryNote: '每日白昼每 1.5–2 小时点眼共 8 次，开封 7 天报废', examDeviceText: '裂隙灯 + 角膜共聚焦 IVCM', ivcmCrystalVal: 8.0, cornealCrystalPhotophobiaGrade: 2, crystalReportVerbatim: '眼科报告原文：双角膜上皮完整，前基质层针状结晶较前略疏，IVCM 总分 8.0 分（报告口径）。', org: '眼科角膜组' }
        ],
        fanconiSupplementLogs: [
          { loggedOn: '2025-08-20', serumPhosphorusMmol: 0.88, serumBicarbonateMmol: 17.5, serumPotassiumMmol: 3.25, dailyUrineVolumeL: 1.75, urinePcrMgMmol: 168.0, urineTrpPct: 48.0, fanconiTubularBalanceGrade: 2, citrateBicarbNote: '枸橼酸钾钠溶液每日分 3 次餐后口服（照处方）', phosphateCalcitriolNote: '中性磷酸盐溶液分 4 次口服 + 骨化三醇胶丸', polyuriaHydrationNote: '全天自由饮水，床头备温水壶，夜间更换尿布 3 次', org: '小儿肾脏科' },
          { loggedOn: '2026-03-18', serumPhosphorusMmol: 1.06, serumBicarbonateMmol: 19.8, serumPotassiumMmol: 3.72, dailyUrineVolumeL: 1.48, urinePcrMgMmol: 138.5, urineTrpPct: 56.0, fanconiTubularBalanceGrade: 1, citrateBicarbNote: '按体重随访微调枸橼酸钾钠分次方案（照处方原话）', phosphateCalcitriolNote: '中性磷酸盐分 4 次（避开钙剂与半胱胺高峰）+ 左卡尼汀口服液', polyuriaHydrationNote: '日尿量 1.48 L，夏季外出随身带口服补液水杯', org: '小儿肾脏科' },
          { loggedOn: '2026-11-20', serumPhosphorusMmol: 1.18, serumBicarbonateMmol: 21.6, serumPotassiumMmol: 4.00, dailyUrineVolumeL: 1.30, urinePcrMgMmol: 124.0, urineTrpPct: 60.2, fanconiTubularBalanceGrade: 1, citrateBicarbNote: '枸橼酸钾钠规律分 3 次，HCO₃⁻ 升至 21.6 mmol/L', phosphateCalcitriolNote: '中性磷酸盐 + 骨化三醇 + 左卡尼汀维持，ALP 回落至 368 U/L', polyuriaHydrationNote: '24h 尿量 1.30 L，无脱水住院事件', org: '小儿肾脏科' }
        ],
        growthEndocrineLogs: [
          { loggedOn: '2025-11-20', heightCm: 79.2, heightMode: '卧位身长', weightKg: 9.45, scaleDeviceText: '儿保门诊标准卧位量床 + 婴儿秤', hazZVal: -2.10, alpUL: 485, tshMiuL: 3.40, ft4PmolL: 16.4, hba1cPct: 5.0, dailyCalorieKcalKg: 108, caregiverNightWakes: 2.5, rhghLevothyroxineNote: '暂未启用 rhGH，先纠正酸中毒与低磷并强化热卡', feedingGiNote: '高能量配方奶 + 每日 3 顿稠辅食，进食约 40 分钟，偶有药后恶心', org: '儿科生长与营养门诊' },
          { loggedOn: '2026-03-18', heightCm: 81.5, heightMode: '站位身高', weightKg: 10.20, scaleDeviceText: '儿科立式身高仪（满 2 岁切换站位可比组）', hazZVal: -1.95, alpUL: 430, tshMiuL: 3.65, ft4PmolL: 16.1, hba1cPct: 5.1, dailyCalorieKcalKg: 112, caregiverNightWakes: 2.0, rhghLevothyroxineNote: '内分泌会诊原文：继续观察半胱胺与补磷后自然追赶斜率', feedingGiNote: '三餐两点高蛋白强化，呕吐减少至每月 1–2 次', org: '儿科生长与营养门诊' },
          { loggedOn: '2026-11-20', heightCm: 85.5, heightMode: '站位身高', weightKg: 11.40, scaleDeviceText: '同一台儿科立式身高仪', hazZVal: -1.70, alpUL: 368, tshMiuL: 3.80, ft4PmolL: 15.9, hba1cPct: 5.1, dailyCalorieKcalKg: 118, caregiverNightWakes: 1.5, rhghLevothyroxineNote: 'TSH/FT4 在参考区间内，HAZ 追赶至 -1.70 SD', feedingGiNote: '经口进食良好，无需鼻饲或胃造瘘', org: '儿科生长与营养门诊' }
        ],
        screens: [
          ['bone_rickets_xray', 'checked', '2026-11-20', '左腕与双膝 X 线原文：干骺端杯口状改变较去年明显修复，骨龄约 2 岁', '儿童骨科/放射科'],
          ['renal_ultrasound', 'checked', '2026-11-20', '双肾大小形态尚可，皮髓质分界清，未见明显肾髓质钙质沉着或结石强回声', '超声诊断科'],
          ['thyroid_panel', 'checked', '2026-11-20', 'TSH 3.80 mIU/L、FT4 15.9 pmol/L，报告在参考范围内', '小儿内分泌科'],
          ['ogtt_glucose', 'checked', '2026-11-20', '空腹血糖 4.6 mmol/L，HbA1c 5.1%', '小儿内分泌科'],
          ['eye_ivcm_slitlamp', 'checked', '2026-11-20', '裂隙灯见前基质细点状结晶，IVCM 评分 8.0 分；已预约半年后复查', '眼科角膜组'],
          ['swallow_myopathy', 'none', '—', '幼儿期目前进食吞咽顺畅，待学龄期按专科安排评估', '待安排'],
          ['nutrition_growth', 'checked', '2026-11-20', '日热卡 118 kcal/kg/d，站位身高 85.5 cm（HAZ -1.70 SD）', '临床营养科'],
          ['genetic_transition', 'checked', '2025-07-15', 'CTNS c.922G>A 纯合报告与父母携带验证原件已归档保存', '遗传咨询门诊']
        ],
        meds: [
          { name: '半胱胺酒石酸胶囊（速释）', schedule: '每 6 小时口服一次（06:00 / 12:00 / 18:00 / 00:00），按处方 1320 mg/m²/d 分 4 次', withFood: '餐后 30–60 分钟或拌少量苹果泥送服，避开钙剂/乳制品', prescriber: '小儿肾脏科', since: '2025-07-22', note: '照处方抄录，本台不换算剂量' },
          { name: '0.44% 半胱胺盐酸盐滴眼液', schedule: '清醒时双眼点眼 6–8 次/日', withFood: '局部滴眼，不涉及进食', prescriber: '小儿眼科', since: '2025-08-05', note: '2–8℃ 冷藏，开封 7 天更换新支' },
          { name: '中性磷酸盐口服溶液', schedule: '每日分 4 次口服（照处方毫升数）', withFood: '随餐或餐后分服，与钙剂错开', prescriber: '小儿肾脏科', since: '2025-07-15', note: '针对肾小管尿磷丢失补充' },
          { name: '枸橼酸钾钠合剂', schedule: '每日分 3 次口服（照处方）', withFood: '餐后温水稀释口服', prescriber: '小儿肾脏科', since: '2025-07-15', note: '针对近端肾小管酸中毒与低钾补充' },
          { name: '骨化三醇软胶囊 + 左卡尼汀口服液', schedule: '骨化三醇每日 1 次；左卡尼汀分 2 次（照处方）', withFood: '随餐口服', prescriber: '小儿肾脏科', since: '2025-08-20', note: '配合骨代谢与肉碱丢失随访' }
        ],
        visitPrep: [
          { kind: 'question', content: '小辰目前已满 2 岁 6 个月、LCL 谷值降到 0.85，现阶段是否具备从速释 q6h 评估切换为缓释 q12h 胶囊的条件？这一句需要问你的医生。', sourceRef: '夜间 00:00 给药台账', addedOn: '2026-11-22', answeredOn: null },
          { kind: 'question', content: '冬季若遇急性胃肠炎呕吐无法吃下口服半胱胺和枸橼酸时，家庭观察几小时内必须直接去急诊挂水？', sourceRef: 'Fanconi 防脱水预案', addedOn: '2026-11-22', answeredOn: null },
          { kind: 'checklist', content: '携带近 3 次遗传代谢室白细胞半胱氨酸（LCL）原件、近两周 00:00 给药时刻表与滴眼液冷藏包', sourceRef: '复诊材料核对单', addedOn: '2026-11-20', answeredOn: null }
        ],
        feelings: [
          { kind: 'night_q6h_fatigue', notedOn: '2026-11-17', topic: '凌晨 00:00 闹钟与呕吐后的自责与疲惫', body: '昨晚小辰半夜迷糊喂药后吐了一口床单，我和孩子爸一边换床单一边担心算不算少吃一次，又不敢自己补喂。只盼孩子再长大一点能早日问问医生缓释药的事。', author: '王妈妈', private: true }
        ],
        viewpoints: [
          { scope: 'D1 双轨边界', body: '白细胞半胱氨酸（LCL）观察全身胱氨酸耗竭情况，eGFR 反映肾小球滤过水平，本台坚持分轨展示、绝不合成病情评分。', author: '2014 国际共识 / NHC 2025 指南整理' }
        ],
        reports: [
          { reportKey: 'RPT-A1', title: 'CTNS 全外显子及家系 Sanger 验证报告', kind: 'CTNS 基因检测', reportedOn: '2025-07-15', sourceState: '原件已登记', keyFinding: '检出 CTNS c.922G>A (p.Gly308Arg) 纯合变异，父母均为杂合携带者。' },
          { reportKey: 'RPT-A2', title: '混合白细胞半胱氨酸测定报告（谷值）', kind: '白细胞半胱氨酸 LCL', reportedOn: '2026-11-20', sourceState: '原件已登记', keyFinding: 'WBC 半胱氨酸 0.85 nmol ½-cystine/mg protein（晨 05:50 采血，距前次给药 5h50m）。' },
          { reportKey: 'RPT-A3', title: '角膜裂隙灯与活体共聚焦显微镜（IVCM）报告', kind: '裂隙灯与 IVCM', reportedOn: '2026-11-20', sourceState: '原件已登记', keyFinding: '双眼角膜前中基质层针状高反光结晶，IVCM 总分 8.0 分，角膜上皮完整。' }
        ],
        docs: [
          { name: '2026-11-20_王小辰_白细胞半胱氨酸LCL谷值报告.pdf', docType: 'LCL 测定原件', docDate: '2026-11-20', state: '已核对' },
          { name: '2026-11-20_王小辰_儿肾生化血气与24h尿检单.pdf', docType: '肾功能与 Fanconi 原件', docDate: '2026-11-20', state: '已核对' },
          { name: '2026-11-20_王小辰_眼科IVCM角膜共聚焦图文报告.pdf', docType: '眼科原件', docDate: '2026-11-20', state: '已核对' },
          { name: '2025-07-15_王小辰_CTNS基因家系检测报告.pdf', docType: '基因检测原件', docDate: '2025-07-15', state: '已核对' }
        ],
        hospitals: [
          { name: '国家儿童医学中心（演示医院）', dept: '小儿肾脏科 · 罕见病遗传性肾病专病门诊', contact: '周四上午联合随访' },
          { name: '国家儿童医学中心（演示医院）', dept: '小儿眼科 · 角膜与眼表共聚焦门诊', contact: '每 6 个月复查裂隙灯与 IVCM' }
        ],
        savedTrials: [
          { nctId: 'NCT05192343', recordId: 'CTGOV:NCT05192343', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' },
          { nctId: 'NCT01000961', recordId: 'CTGOV:NCT01000961', tierLabel: '部分对得上', matchedCount: 2, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' }
        ]
      },

      {
        id: 'profile-b',
        name: '赵小溪（父亲赵爸爸代记）',
        ageYears: 9.3,
        ageLabel: '9 岁 4 个月',
        caregiverProxy: '赵爸爸（引导患儿参与日间点眼与早晚服药记录）',
        isDemo: true,
        tag: '9岁4月女童 · CTNS 57-kb缺失/c.18_21delGACT · 缓释q12h + 0.37%滴眼液 + rhGH/甲减随访',
        headline: '1 岁 8 月龄确诊并长期随访 7 年 8 个月；CTNS 复合杂合变异（57-kb 大片段缺失 / c.18_21delGACT）。已由早期速释 q6h 平稳切换为缓释半胱胺胶囊 q12h（07:30/19:30），LCL 谷值稳定在 0.62–0.78 nmol ½-cystine/mg protein；eGFR 68→64 mL/min/1.73m² 独立密切随访，联用 0.37% 黏稠型滴眼液 qid、rhGH 身高追赶至 128.5 cm 及左甲状腺素替代。',
        anchorDate: '2019-03-18',
        anchorLabel: 'CTNS 确诊长期随访起点',
        ctnsGenotypeRaw: 'CTNS 复合杂合变异：等位基因1 57-kb 大片段缺失（含 CTNS 外显子1–10 及邻近 SHPK 部分序列）/ 等位基因2 c.18_21delGACT (p.Thr7Phefs*7)（报告编号已隐去）',
        actionPlan: '【罕见病多学科 MDT 门诊病历原话照录】继续缓释半胱胺酒石酸胶囊每 12 小时一次（07:30 / 19:30）整粒或洒于酸性果泥吞服勿嚼碎，每 3–6 个月于晨服药前复查 LCL 谷值；0.37% 黏稠型半胱胺滴眼液双眼 4 次/日；继续口服电解质补充、睡前重组人生长激素（rhGH）皮下注射及晨起空腹左甲状腺素片，半年复查肾功能、甲状腺功能、HbA1c、手腕骨龄与吞咽肌力评估。',
        dashKeys: ['WBC_CYSTINE_LCL', 'EGFR_SCHWARTZ', 'CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE', 'Q6H_DOSE_TIMING_GRADE'],
        labs: labsB,
        ctnsRecord: {
          specimenDate: '2019-03-18',
          alleleOneText: '57-kb 大片段缺失（累及 CTNS exon 1–10）',
          alleleTwoText: 'CTNS exon 3: c.18_21delGACT (p.Thr7Phefs*7) 移码变异',
          zygosityText: '复合杂合变异（Compound Heterozygous）',
          has57kbDeletionNote: 'MLPA + Gap-PCR 检测原文：检出杂合 57-kb 缺失（母源）',
          clinicalFormVerbatim: '病历临床记录原文：婴儿型肾病型胱氨酸贮积症（学龄期多系统随访阶段，CKD G2 期）',
          parentalCarrierText: '家系验证原文：母亲携带 57-kb 杂合缺失，父亲携带 c.18_21delGACT 杂合变异；遗传风险仅由遗传咨询专科解读',
          geneticsOrg: '演示大学附属第一医院 · 医学遗传中心',
          reportRef: 'GEN-CTNS-20190318（虚构编号）'
        },
        lclCysteineLogs: [
          { measuredOn: '2025-11-15', wbcCystineVal: 0.78, unitText: 'nmol ½-cystine/mg protein', bloodDrawTiming: '谷值（07:30 缓释胶囊给药前 20 分钟采血）', cysteamineDailyMgM2: 1350, assayMethod: 'LC-MS/MS 混合白细胞法', labOrg: '演示大学附属医院 · 遗传代谢实验室', refRangeVerbatim: '报告参考区间原文：健康人 <0.20；治疗监测参考值 <1.0', note: 'q12h 稳态随访' },
          { measuredOn: '2026-02-18', wbcCystineVal: 0.74, unitText: 'nmol ½-cystine/mg protein', bloodDrawTiming: '谷值（07:30 服药前采血）', cysteamineDailyMgM2: 1350, assayMethod: '同一实验室 LC-MS/MS', labOrg: '演示大学附属医院 · 遗传代谢实验室', refRangeVerbatim: '报告参考区间原文：同前', note: '寒假复查' },
          { measuredOn: '2026-05-20', wbcCystineVal: 0.68, unitText: 'nmol ½-cystine/mg protein', bloodDrawTiming: '谷值（07:30 服药前采血）', cysteamineDailyMgM2: 1380, assayMethod: '同一实验室 LC-MS/MS', labOrg: '演示大学附属医院 · 遗传代谢实验室', refRangeVerbatim: '报告参考区间原文：同前', note: '随体表面积增长按处方同步记录' },
          { measuredOn: '2026-08-19', wbcCystineVal: 0.65, unitText: 'nmol ½-cystine/mg protein', bloodDrawTiming: '谷值（07:30 服药前采血）', cysteamineDailyMgM2: 1380, assayMethod: '同一实验室 LC-MS/MS', labOrg: '演示大学附属医院 · 遗传代谢实验室', refRangeVerbatim: '报告参考区间原文：同前', note: '暑期 MDT 联合随访' },
          { measuredOn: '2026-11-18', wbcCystineVal: 0.62, unitText: 'nmol ½-cystine/mg protein', bloodDrawTiming: '谷值（07:30 服药前 15 分钟采血）', cysteamineDailyMgM2: 1400, assayMethod: '同一实验室 LC-MS/MS', labOrg: '演示大学附属医院 · 遗传代谢实验室', refRangeVerbatim: '报告参考区间原文：同前', note: '连续 5 次维持于 <0.80' }
        ],
        treatments: [
          { courseKind: 'cysteamine_dr_q12h', title: '缓释半胱胺胶囊 q12h（07:30/19:30）', regimenText: '由早期速释 q6h 平稳切换为肠溶缓释胶囊每 12 小时一次（1400 mg/m²/d 分早晚两次），免除凌晨 00:00 起夜', startDate: '2023-09-01', endDate: null, statusText: '长期维持中', cumulativeNote: '切换后夜间睡眠连续，早晚准点误差 ≤15 分钟', org: '小儿肾脏科' },
          { courseKind: 'cysteamine_eyedrops', title: '0.37% 黏稠型半胱胺滴眼液 4次/日', regimenText: '早起、午休（校医室存放）、放学、睡前各点双眼 1 次，共 4 次/日', startDate: '2024-06-10', endDate: null, statusText: '进行中', cumulativeNote: '小溪本人自己记录午间与放学两次点眼，IVCM 评分 14→6 分', org: '眼科角膜组' },
          { courseKind: 'rhgh_endocrine', title: 'rhGH 生长激素 + 左甲状腺素多系统随访', regimenText: '睡前重组人生长激素（rhGH）皮下注射 + 晨起空腹左甲状腺素钠片口服（照内分泌处方）', startDate: '2024-11-01', endDate: null, statusText: '进行中', cumulativeNote: '站位身高升至 128.5 cm（HAZ -1.40 SD），TSH 稳定于 2.90 mIU/L', org: '小儿内分泌科' }
        ],
        q6hScheduleLogs: [
          { loggedOn: '2025-11-15', title: '缓释 q12h 学期常规模板记录', formulationMode: '缓释胶囊 q12h（07:30 / 19:30）', slotsText: '07:30 已给 7/7 · 19:30 已给 7/7（周未给 0 次）', weeklyMissedDoses: 0, nightDoseDelayMin: 0, q6hDoseTimingGrade: 0, missedReasonVerbatim: '无漏服（早晚固定与上学、晚餐节律衔接）', withFoodVerbatim: '处方原文：服药前 30 分钟至服药后 30 分钟按说明书与高脂餐错开，整粒温水吞服不咀嚼', switchMilestoneNote: '2023-09 已完成速释 q6h → 缓释 q12h 切换并复测 LCL 谷值平稳', org: '赵爸爸代记' },
          { loggedOn: '2026-05-20', title: '春游周 q12h 给药台账', formulationMode: '缓释胶囊 q12h（07:30 / 19:30）', slotsText: '07:30 已给 7/7 · 19:30 已给 7/7（周未给 0 次）', weeklyMissedDoses: 0, nightDoseDelayMin: 0, q6hDoseTimingGrade: 0, missedReasonVerbatim: '春游当日随身药盒携带，19:30 晚给 10 分钟', withFoodVerbatim: '同前，避开碳酸氢盐同时吞服（间隔 1 小时）', switchMilestoneNote: '缓释维持期', org: '赵爸爸 + 小溪自记' },
          { loggedOn: '2026-11-18', title: '年度 MDT 复诊前四周台账', formulationMode: '缓释胶囊 q12h（07:30 / 19:30）', slotsText: '近 4 周 07:30 已给 28/28 · 19:30 已给 28/28（未给 0 次）', weeklyMissedDoses: 0, nightDoseDelayMin: 0, q6hDoseTimingGrade: 0, missedReasonVerbatim: '无漏服；小溪本人在日历打勾 3 周，赵爸爸周末汇总入库', withFoodVerbatim: '晨起 07:00 先服左甲状腺素，07:30 服缓释半胱胺', switchMilestoneNote: '开始练习患儿日间自主记录习惯', org: '赵爸爸 + 小溪自记' }
        ],
        cornealEyeLogs: [
          { loggedOn: '2025-11-15', outdoorPhotophobiaEvents: 2, squintTearingShadingNote: '晴天操场早操需戴防紫外线变色墨镜，强光眯眼 2 次/天', eyedropConcText: '0.37% 黏稠型半胱胺滴眼凝胶', eyedropDailyInstills: 4, bottleOpenExpiryNote: '开封前冷藏，开封后室温避光存放 7 天内用完（按说明书抄录）', examDeviceText: '裂隙灯 + 角膜共聚焦 IVCM', ivcmCrystalVal: 14.0, cornealCrystalPhotophobiaGrade: 2, crystalReportVerbatim: '眼科报告原文：双角膜前中基质层散在针状及细棒状高反光结晶，IVCM 总评分 14.0 分（报告口径）。', org: '眼科角膜组' },
          { loggedOn: '2026-05-20', outdoorPhotophobiaEvents: 1, squintTearingShadingNote: '戴防紫外线镜片可正常参加室外美术课，无夜间流泪', eyedropConcText: '0.37% 黏稠型半胱胺滴眼凝胶', eyedropDailyInstills: 4, bottleOpenExpiryNote: '学校保健室备专用收纳袋，午休点眼不漏次', examDeviceText: '裂隙灯 + 角膜共聚焦 IVCM', ivcmCrystalVal: 9.0, cornealCrystalPhotophobiaGrade: 1, crystalReportVerbatim: '眼科报告原文：角膜浅基质结晶密度较半年前下降，IVCM 总评分 9.0 分（报告口径）。', org: '眼科角膜组' },
          { loggedOn: '2026-11-18', outdoorPhotophobiaEvents: 1, squintTearingShadingNote: '仅正午强光直视时眯眼 1 次/天，小溪自己记了 5 天眼表日志', eyedropConcText: '0.37% 黏稠型半胱胺滴眼凝胶', eyedropDailyInstills: 4, bottleOpenExpiryNote: '早 07:15 / 午 12:30 / 傍晚 17:30 / 睡前 21:15 固定 4 次', examDeviceText: '裂隙灯 + 角膜共聚焦 IVCM', ivcmCrystalVal: 6.0, cornealCrystalPhotophobiaGrade: 1, crystalReportVerbatim: '眼科报告原文：双眼最佳矫正视力 1.0，角膜基质结晶进一步减少，IVCM 总评分 6.0 分（与畏光行为两列并置不写因果）。', org: '眼科角膜组' }
        ],
        fanconiSupplementLogs: [
          { loggedOn: '2025-11-15', serumPhosphorusMmol: 1.16, serumBicarbonateMmol: 22.0, serumPotassiumMmol: 4.05, dailyUrineVolumeL: 2.30, urinePcrMgMmol: 95.0, urineTrpPct: 64.0, fanconiTubularBalanceGrade: 1, citrateBicarbNote: '枸橼酸钾钠片剂/溶液分 3 次随餐后服', phosphateCalcitriolNote: '中性磷酸盐分 3 次 + 骨化三醇每日 1 次 + 左卡尼汀', polyuriaHydrationNote: '学校课桌常备 800mL 保温水壶，允许课间随时如厕与饮水', org: '小儿肾脏科' },
          { loggedOn: '2026-05-20', serumPhosphorusMmol: 1.20, serumBicarbonateMmol: 22.5, serumPotassiumMmol: 4.15, dailyUrineVolumeL: 2.20, urinePcrMgMmol: 89.0, urineTrpPct: 66.0, fanconiTubularBalanceGrade: 0, citrateBicarbNote: 'HCO₃⁻ 稳定在 22.5 mmol/L，继续原补充方案', phosphateCalcitriolNote: '血磷 1.20 mmol/L、血钾 4.15 mmol/L 均在学龄期参考区间内', polyuriaHydrationNote: '周末复测 24h 尿量 2.20 L，夜尿 0–1 次', org: '小儿肾脏科' },
          { loggedOn: '2026-11-18', serumPhosphorusMmol: 1.22, serumBicarbonateMmol: 22.8, serumPotassiumMmol: 4.20, dailyUrineVolumeL: 2.10, urinePcrMgMmol: 86.5, urineTrpPct: 67.5, fanconiTubularBalanceGrade: 0, citrateBicarbNote: '酸碱与电解质连续 1 年保持参考区间（0 级平稳）', phosphateCalcitriolNote: '与缓释半胱胺早晚服药时点错开 1 小时以上', polyuriaHydrationNote: '24h 尿量 2.10 L，体育课前额外补水 200 mL', org: '小儿肾脏科' }
        ],
        growthEndocrineLogs: [
          { loggedOn: '2025-11-15', heightCm: 122.4, heightMode: '站位身高', weightKg: 23.20, scaleDeviceText: '内分泌门诊固定立式身高体重仪', hazZVal: -1.95, alpUL: 312, tshMiuL: 4.60, ft4PmolL: 13.2, hba1cPct: 5.2, dailyCalorieKcalKg: 78, caregiverNightWakes: 0.5, rhghLevothyroxineNote: 'rhGH 满 1 年复评；TSH 轻度偏高（4.60 mIU/L），内分泌科调整左甲状腺素晨服剂量（照处方）', feedingGiNote: '学校午餐 + 课间坚果牛奶加餐，无呕吐', org: '小儿内分泌科' },
          { loggedOn: '2026-05-20', heightCm: 125.6, heightMode: '站位身高', weightKg: 24.85, scaleDeviceText: '同一台内分泌门诊立式仪', hazZVal: -1.66, alpUL: 298, tshMiuL: 3.40, ft4PmolL: 15.2, hba1cPct: 5.3, dailyCalorieKcalKg: 80, caregiverNightWakes: 0.3, rhghLevothyroxineNote: '半年身高增长 3.2 cm，TSH 回落至 3.40 mIU/L', feedingGiNote: '食欲稳定，无腹痛反酸', org: '小儿内分泌科' },
          { loggedOn: '2026-11-18', heightCm: 128.5, heightMode: '站位身高', weightKg: 26.40, scaleDeviceText: '同一台内分泌门诊立式仪', hazZVal: -1.40, alpUL: 286, tshMiuL: 2.90, ft4PmolL: 15.8, hba1cPct: 5.3, dailyCalorieKcalKg: 82, caregiverNightWakes: 0.2, rhghLevothyroxineNote: '年度身高共增长 6.1 cm（HAZ -1.40 SD），TSH 2.90 mIU/L、HbA1c 5.3%', feedingGiNote: '三餐规律，吞咽与手部精细握笔正常', org: '小儿内分泌科' }
        ],
        screens: [
          ['bone_rickets_xray', 'checked', '2026-11-18', '左手腕正位片原文：骨龄约 8 岁 10 个月，骨小梁清晰，未见活动性佝偻病征象', '小儿内分泌科/放射科'],
          ['renal_ultrasound', 'checked', '2026-11-18', '双肾实质回声略增强，集合系统未见扩张，髓质见零星点状高回声（随访对比无明显变化）', '超声诊断科'],
          ['thyroid_panel', 'checked', '2026-11-18', '左甲状腺素替代随访：TSH 2.90 mIU/L，FT4 15.8 pmol/L', '小儿内分泌科'],
          ['ogtt_glucose', 'checked', '2026-11-18', '空腹血糖 4.8 mmol/L，餐后 2h 血糖 6.1 mmol/L，HbA1c 5.3%', '小儿内分泌科'],
          ['eye_ivcm_slitlamp', 'checked', '2026-11-18', '双眼视力 1.0，0.37% 黏稠型滴眼液 qid 随访，IVCM 结晶评分降至 6.0 分', '眼科角膜组'],
          ['swallow_myopathy', 'checked', '2026-11-18', '康复与神经专科原文：饮水吞咽试验阴性，双手握力与第一骨间肌饱满对称', '康复医学科'],
          ['nutrition_growth', 'checked', '2026-11-18', '站位身高 128.5 cm（HAZ -1.40 SD），体重 26.40 kg，营养摄入均衡', '临床营养科'],
          ['genetic_transition', 'booked', '2026-12-15', '已预约青少年慢病自主管理工作坊（练习认识 LCL 与点眼效期标签）', '罕见病 MDT 护理门诊']
        ],
        meds: [
          { name: '半胱胺酒石酸肠溶缓释胶囊', schedule: '每 12 小时口服一次（07:30 / 19:30），按处方 1400 mg/m²/d 分早晚两次', withFood: '整粒吞服不嚼碎；按处方避开高脂正餐与碳酸氢盐同刻服用', prescriber: '小儿肾脏科', since: '2023-09-01', note: '由早期速释 q6h 平稳切换' },
          { name: '0.37% 黏稠型半胱胺滴眼凝胶', schedule: '双眼每日 4 次（早、午、放学、睡前）', withFood: '局部滴眼', prescriber: '眼科角膜组', since: '2024-06-10', note: '开封后室温避光 7 天内用完' },
          { name: '重组人生长激素注射液（rhGH）', schedule: '每晚睡前皮下注射（照内分泌处方剂量）', withFood: '皮下注射，轮换注射部位', prescriber: '小儿内分泌科', since: '2024-11-01', note: '每半年复查骨龄、IGF-1、甲功与糖代谢' },
          { name: '左甲状腺素钠片', schedule: '每日晨起 07:00 空腹口服一次（照处方微克数）', withFood: '早餐前 30 分钟空腹温水送服', prescriber: '小儿内分泌科', since: '2025-05-12', note: '针对原发性甲减替代随访' },
          { name: '中性磷酸盐 + 枸橼酸钾钠 + 骨化三醇', schedule: '磷酸盐与枸橼酸分 3 次口服；骨化三醇每日 1 次', withFood: '随餐或餐后分服', prescriber: '小儿肾脏科', since: '2019-03-18', note: '长期维持 Fanconi 电解质与酸碱平衡' }
        ],
        visitPrep: [
          { kind: 'question', content: '小溪今年 LCL 谷值都在 0.62–0.78，但 eGFR 从 68 缓步到 64 mL/min/1.73m²，明年肾功能与尿蛋白复查频次要不要加密？这一句需要问你的医生。', sourceRef: 'LCL 与 eGFR 双轨对比', addedOn: '2026-11-20', answeredOn: null },
          { kind: 'question', content: 'rhGH 联用满两年身高长了 11 cm，结合这次骨龄 8 岁 10 个月与甲状腺指标，下一阶段内分泌随访重点看哪几项？', sourceRef: '生长与内分泌台账', addedOn: '2026-11-20', answeredOn: null },
          { kind: 'checklist', content: '带齐本年度 4 次 LCL 报告、CKiD eGFR 肾功单、眼科 IVCM 图文页与学校午间点眼记录卡', sourceRef: 'MDT 年度随访清单', addedOn: '2026-11-19', answeredOn: null }
        ],
        feelings: [
          { kind: 'clinic_worry', notedOn: '2026-11-18', topic: '看到 eGFR 从 68 到 64 时的暗自揪心', body: '虽然早晚缓释药一次没落下、LCL 也一直很好，可每次拿到肾功能单看到 eGFR 慢慢往下掉一点，心里还是发紧。在孩子面前装作轻松表扬她自己记得点眼药水，私下把问题记好去问肾内科主任。', author: '赵爸爸', private: true }
        ],
        viewpoints: [
          { scope: 'D2 眼表分工', body: '国际共识明确口服半胱胺管不到无血管的角膜，角膜结晶须靠局部滴眼液；畏光行为与 IVCM 评分两列并排看、不写因果。', author: '2014 国际共识摘录' }
        ],
        reports: [
          { reportKey: 'RPT-B1', title: 'CTNS MLPA + 外显子测序复合杂合报告', kind: 'CTNS 基因检测', reportedOn: '2019-03-18', sourceState: '原件已登记', keyFinding: '检出母源 57-kb 大片段缺失与父源 c.18_21delGACT 复合杂合致病变异。' },
          { reportKey: 'RPT-B2', title: '2026 年度 MDT 白细胞半胱氨酸与肾功能联合报告', kind: '白细胞半胱氨酸 LCL', reportedOn: '2026-11-18', sourceState: '原件已登记', keyFinding: 'LCL 谷值 0.62 nmol ½-cystine/mg protein；eGFR 64 mL/min/1.73m²（CysC 1.26 mg/L），血磷 1.22、HCO₃⁻ 22.8 mmol/L。' },
          { reportKey: 'RPT-B3', title: '0.37% 黏稠型滴眼液随访角膜共聚焦（IVCM）报告', kind: '裂隙灯与 IVCM', reportedOn: '2026-11-18', sourceState: '原件已登记', keyFinding: '双角膜 IVCM 总评分由 14.0 分降至 6.0 分，双眼矫正视力 1.0。' }
        ],
        docs: [
          { name: '2026-11-18_赵小溪_年度MDT多学科汇总与LCL报告.pdf', docType: 'MDT 联合报告原件', docDate: '2026-11-18', state: '已核对' },
          { name: '2026-11-18_赵小溪_角膜共聚焦IVCM分层评分单.pdf', docType: '眼科原件', docDate: '2026-11-18', state: '已核对' },
          { name: '2026-11-18_赵小溪_左手腕骨龄与甲状腺糖代谢单.pdf', docType: '内分泌与影像原件', docDate: '2026-11-18', state: '已核对' },
          { name: '2019-03-18_赵小溪_CTNS基因57kb缺失与复合杂合报告.pdf', docType: '基因检测原件', docDate: '2019-03-18', state: '已核对' }
        ],
        hospitals: [
          { name: '演示大学附属第一医院', dept: '罕见病多学科联合门诊（儿肾/眼科/内分泌/营养/康复）', contact: '每半年周三下午一站式 MDT' },
          { name: '演示大学附属眼科中心', dept: '角膜病与活体共聚焦影像室', contact: '年度/半年度 IVCM 定量随访' }
        ],
        savedTrials: [
          { nctId: 'NCT03897361', recordId: 'CTGOV:NCT03897361', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' },
          { nctId: 'NCT05781910', recordId: 'CTGOV:NCT05781910', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' }
        ]
      }
    ]
  }

  global.DEMO_DATA = DEMO_DATA
  global.CYSI_DEMO = DEMO_DATA
})(typeof window !== 'undefined' ? window : globalThis)
