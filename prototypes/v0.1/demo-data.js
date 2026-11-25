/* 小胱宝 CystiPal · 胱氨酸贮积症（Cystinosis）患者与家属工作台 · 原型 v0.1
 * 演示数据（window.CYSI_DEMO）—— 全部为虚构合成档案，不含任何真实病历。
 * ------------------------------------------------------------------
 * 两套合成档案（AGENTS「开发检查点」硬要求）：
 *   A · 婴幼儿刚确诊：记录少、裂隙灯与生长各有「尚未记录」项，用来看新患者路径不空白。
 *   B · 青少年长期随访：记录多、跨 5 年、两条检验轨道都有多次值，用来看长档案不塌结构。
 *
 * 边界（docs/SPEC.md §4 边界清单）：
 *   - 只记录「看到 / 测到 / 医生说过 / 报告上写着」的事实；不做判定、不做因果、不给处置；
 *   - 白细胞半胱氨酸值（化验面）与肾功能（化验面）是**两条独立轨道**，
 *     各自归一化、不合成「病情评分」，也不互相换算（DIFF-MATRIX D1）；
 *   - 眼表分两列：家长可观察的畏光行为（表达面）与裂隙灯报告的角膜结晶（指标面），
 *     两列并置、不写「因为 A 所以 B」（DIFF-MATRIX D2）；
 *   - 用药只记「照处方抄录 + 给药时刻表 + 漏服原因」，不计算剂量、不评价依从性高低（DIFF-MATRIX D3）；
 *   - 身长／身高按测量方式拆可比组，卧位与站位不连成一条线。
 *
 * 所有数值均为虚构；「报告原文摘录」段落是虚构报告的口吻，不来自任何真实病历。
 * ------------------------------------------------------------------
 */
window.CYSI_DEMO = {
  meta: {
    brand: '小胱宝 CystiPal',
    disease: '胱氨酸贮积症',
    diseaseEn: 'Cystinosis（CTNS 相关；OMIM #219800 / #219900）',
    version: '0.1.0',
    updated: '2026-11-25',
    demo: true,
    demoNote: '本文件全部为虚构演示数据，用于确认界面与信息结构，不可用于任何个人判断。'
  },

  /* ---------- 指标目录（指标卡与一图秀共用同一份；组名 / 顺序 / 项数必须一致） ----------
     DIFF-MATRIX D1：cysteine 与 renal 是两个组，任何一处都不出现「总分 / 综合 / 评分」字段。 */
  metricGroups: [
    { id: 'cysteine', label: '白细胞半胱氨酸（化验面）', note: '半胱胺有没有把细胞里的胱氨酸降下来；与肾功能不是一回事。' },
    { id: 'renal', label: '肾功能与电解质（化验面）', note: 'eGFR 与血磷来自同一份生化/肾功能报告；与白细胞半胱氨酸各自成组。' },
    { id: 'eye', label: '眼表（两列并置）', note: '畏光是家长看的，角膜结晶是裂隙灯报告写的；两列不互为因果。' },
    { id: 'growth', label: '生长', note: '卧位身长与站位身高是两种测量方式，不跨方式连线。' },
    { id: 'adherence', label: '用药记录（只记不评）', note: '记漏服次数与原因，不折算依从性百分比，也不和化验值连线。' }
  ],

  metrics: [
    { code: 'lcl', group: 'cysteine', name: '白细胞半胱氨酸（谷值）', unit: 'nmol ½Cys/mg 蛋白', digits: 1, kind: 'lab',
      howto: '来自专门实验室的白细胞胱氨酸测定，只抄报告数值与采血时点（是否谷值）。',
      changeMode: 'abs', sourceLabel: '白细胞胱氨酸测定报告（虚构）' },
    { code: 'egfr', group: 'renal', name: 'eGFR（估算）', unit: 'mL/min/1.73m²', digits: 0, kind: 'lab',
      howto: '报告上给出的估算肾小球滤过率，公式与是否按体表面积校正见每条记录来源。',
      changeMode: 'abs', sourceLabel: '肾功能报告（虚构）' },
    { code: 'phos', group: 'renal', name: '血磷', unit: 'mmol/L', digits: 2, kind: 'lab',
      howto: '血清磷，来自生化报告；采血时是否空腹见记录。',
      changeMode: 'pct', sourceLabel: '生化报告（虚构）' },
    { code: 'photophobia', group: 'eye', name: '户外畏光（家长记录）', unit: '次/天', digits: 0, kind: 'obs',
      howto: '家长记「户外需要立刻遮眼 / 眯眼停下来的次数」，不是量表分值。',
      changeMode: 'abs', sourceLabel: '家长记录表（虚构）' },
    { code: 'crystal', group: 'eye', name: '角膜结晶（报告口径）', unit: '级', digits: 2, kind: 'obs',
      howto: '只抄裂隙灯 / 共聚焦报告上写的分级与原文；本台不换算、不合并不同口径。',
      changeMode: 'abs', sourceLabel: '眼科检查报告（虚构）' },
    { code: 'height', group: 'growth', name: '身长／身高', unit: 'cm', digits: 1, kind: 'growth',
      howto: '2 岁前多为卧位身长，之后多为站位身高；两种方式拆成两条可比组。',
      changeMode: 'abs', sourceLabel: '门诊 / 床旁测量（虚构）' },
    { code: 'weight', group: 'growth', name: '体重', unit: 'kg', digits: 2, kind: 'growth',
      howto: '同一台秤、同一时段称量为可比组；换秤或换时段另起一组。',
      changeMode: 'abs', sourceLabel: '门诊 / 床旁测量（虚构）' },
    { code: 'missed', group: 'adherence', name: '漏服次数', unit: '次/周', digits: 0, kind: 'obs',
      howto: '家长按「给药时刻表」记「这一次没给 / 晚给了多少分钟」，只记次数与原因，不折算比例。',
      changeMode: 'abs', sourceLabel: '给药时刻表记录（虚构）' }
  ],

  /* ---------- 两套档案 ---------- */
  profiles: [
    {
      id: 'A',
      label: '档案 A · 婴幼儿刚确诊',
      name: '小穗（化名）',
      ageLabel: '1 岁 3 个月',
      anchorLabel: '确诊后',
      anchorDate: '2026-07-02',
      nextVisit: { date: '2026-12-18', dept: '小儿肾脏科', what: '复诊' },
      geneRaw: 'CTNS（家长抄录自基因报告原文：检出两个变异位点；报告编号已隐去）',
      demo: true,
      careTeam: ['小儿肾脏科', '眼科', '营养门诊'],
      /* ① 用药与依从性：照处方抄录 + 给药时刻表（只记不评） */
      meds: [
        { id: 'A-m1', name: '半胱胺酒石酸（速释，家长照处方抄录）', since: '2026-07-10',
          form: '口服，每 6 小时一次（处方原文写明 4 次/日）',
          withFood: '处方原文：与进食关系未写清（家长待问）',
          recordedAs: '剂量按体表面积计算，具体以处方为准；本台不计算、不换算',
          prescriber: '小儿肾脏科', status: '在服' },
        { id: 'A-m2', name: '半胱胺滴眼液（家长照处方抄录）', since: '2026-09-05',
          form: '滴双眼，处方原文写明 4 次/日（清醒时）',
          withFood: '不涉及进食',
          recordedAs: '处方原文：冷藏保存，开封后按说明使用',
          prescriber: '眼科', status: '在服' },
        { id: 'A-m3', name: '磷酸盐补充剂（家长照处方抄录）', since: '2026-07-02',
          form: '口服，处方原文写明分次服用',
          withFood: '处方原文：随餐或按医生交代的时点',
          recordedAs: '具体剂型与次数以处方为准',
          prescriber: '小儿肾脏科', status: '在服' },
        { id: 'A-m4', name: '维生素 D 滴剂（家长记录，非处方条目）', since: '2026-07-02',
          form: '口服，每日一次（家长按门诊交代记录）',
          withFood: '随餐',
          recordedAs: '来源为营养门诊交代原文',
          prescriber: '营养门诊', status: '在服' }
      ],
      /* 给药时刻表：每个时段的「记录到给药」与「未记录」都是原始次数，不折算成比例。
         为什么这样记：速释半胱胺每 6 小时一次，其中有一次落在夜里；
         「夜里那次没给」是最常见的事实，也最容易被只记「有没有吃药」的界面吃掉。 */
      schedule: {
        slots: ['06:00', '12:00', '18:00', '00:00'],
        weeks: [
          { week: '2026-11-09', given: [7, 7, 7, 3], missed: { '00:00': 4 }, reasons: [{ reason: '夜里没醒 / 起不来', count: 3 }, { reason: '呕吐后停了一次（家长记录）', count: 1 }] },
          { week: '2026-11-16', given: [7, 6, 7, 2], missed: { '12:00': 1, '00:00': 5 }, reasons: [{ reason: '夜里没醒 / 起不来', count: 4 }, { reason: '外出没带药', count: 2 }] }
        ],
        missedOptions: ['夜里没醒 / 起不来', '外出没带药', '呕吐后停了一次（家长记录）', '药没了 / 等取药', '忘记', '其他（家长自填）'],
        doseLog: [
          { date: '2026-11-16', slot: '00:00', state: '未给', note: '家长补记：凌晨那次没起来' },
          { date: '2026-11-17', slot: '00:00', state: '晚 45 分钟', note: '' },
          { date: '2026-11-18', slot: '06:00', state: '已给', note: '' },
          { date: '2026-11-19', slot: '00:00', state: '未给', note: '家长补记：夜间呕吐一次' },
          { date: '2026-11-20', slot: '12:00', state: '已给', note: '' }
        ]
      },
      /* ② 肾功能与化验：两条独立轨道 */
      cysteine: {
        lcl: [
          { id: 'A-c1', date: '2026-08-20', value: 2.4, unit: 'nmol ½Cys/mg 蛋白', timing: '谷值（下次给药前）',
            lab: '演示医院 · 遗传代谢实验室', method: '白细胞胱氨酸测定（报告口径）', refText: '报告参考区间原文：未转录' },
          { id: 'A-c2', date: '2026-11-20', value: 1.6, unit: 'nmol ½Cys/mg 蛋白', timing: '谷值（下次给药前）',
            lab: '演示医院 · 遗传代谢实验室', method: '同一实验室同一方法', refText: '报告参考区间原文：未转录' }
        ],
        note: '这条轨道回答的是「半胱胺有没有把细胞里的胱氨酸降下来」，不是肾功能，也不是病情总评。'
      },
      renal: {
        labs: [
          { id: 'A-r1', date: '2026-08-20', egfr: 88, phos: 1.05, creatinine: 32, creatinineUnit: 'μmol/L',
            bicarb: 20.5, k: 4.1, lab: '演示医院 · 肾功能 + 生化', method: '同一仪器同一方法',
            egfrFormula: '报告原文：按床旁 Schwartz 公式估算（公式名照抄报告）' },
          { id: 'A-r2', date: '2026-11-20', egfr: 84, phos: 1.12, creatinine: 34, creatinineUnit: 'μmol/L',
            bicarb: 21.0, k: 4.2, lab: '演示医院 · 肾功能 + 生化', method: '同一仪器同一方法',
            egfrFormula: '报告原文：同上' }
        ],
        note: '这条轨道回答的是「肾脏现在测出来是什么样」，与白细胞半胱氨酸各自独立。'
      },
      /* ③ 眼表与畏光：两列并置（表达面 / 指标面） */
      eye: {
        observed: [
          { id: 'A-e0', date: '2026-07-25', photophobia: 5, outdoorSquint: '有（户外眯眼、停下来）',
            tearing: '有', shading: '出门戴帽子', nightLight: '否',
            note: '确诊后第一次记录：家长开始留意出门时的反应', source: '家长记录表（虚构）' },
          { id: 'A-e1', date: '2026-09-18', photophobia: 4, outdoorSquint: '有（户外眯眼、停下来）',
            tearing: '有', shading: '出门戴帽子 + 推车遮阳棚', nightLight: '否',
            note: '家长记录：下午阳光强时需要抱起遮眼', source: '家长记录表（虚构）' },
          { id: 'A-e2', date: '2026-10-20', photophobia: 3, outdoorSquint: '有', tearing: '偶有',
            shading: '同前', nightLight: '否', note: '', source: '家长记录表（虚构）' },
          { id: 'A-e3', date: '2026-11-20', photophobia: 3, outdoorSquint: '有', tearing: '偶有',
            shading: '同前', nightLight: '是（夜里开小灯）', note: '家长记录：夜里开灯后能再入睡', source: '家长记录表（虚构）' }
        ],
        exams: [
          { id: 'A-x1', date: '2026-11-20', place: '眼科', device: '裂隙灯',
            crystalText: '报告原文摘录：双眼角膜可见细点状反光，建议下次复查时加做角膜共聚焦检查。',
            grade: null, gradeScale: '报告未写分级（未转录）',
            eyeDrops: '同年 9 月起按处方使用半胱胺滴眼液' }
        ]
      },
      /* ④ 生长营养与就诊准备 */
      growth: {
        measures: [
          { id: 'A-g1', date: '2026-07-02', height: 73.5, heightMode: '卧位身长', weight: 8.10, scale: '儿科门诊婴儿秤', note: '确诊时' },
          { id: 'A-g2', date: '2026-09-18', height: 75.5, heightMode: '卧位身长', weight: 8.45, scale: '儿科门诊婴儿秤', note: '' },
          { id: 'A-g3', date: '2026-11-20', height: 77.0, heightMode: '卧位身长', weight: 8.70, scale: '儿科门诊婴儿秤', note: '家长记录：同一台秤' }
        ],
        nutrition: [
          { id: 'A-n1', date: '2026-07-02', feeding: '配方奶 + 辅食（每日 3 餐）', fortify: '是（按营养门诊给的冲调比例）',
            phosphate: '磷酸盐补充剂（照处方）', vitamins: '维生素 D 滴剂', mealMinutes: 40, vomit: '偶有',
            note: '确诊时营养评估记录' },
          { id: 'A-n2', date: '2026-09-18', feeding: '同前', fortify: '是（同上）', phosphate: '磷酸盐补充剂（照处方）',
            vitamins: '维生素 D 滴剂', mealMinutes: 45, vomit: '每周 1–2 次', note: '' },
          { id: 'A-n3', date: '2026-11-20', feeding: '同前 + 每日 1 次加餐', fortify: '是（同上）', phosphate: '磷酸盐补充剂（照处方）',
            vitamins: '维生素 D 滴剂', mealMinutes: 50, vomit: '每周 1 次', note: '家长记录：进食时间偏长' }
        ]
      },
      visitPrep: {
        nextDate: '2026-12-18',
        dept: '小儿肾脏科',
        bring: ['最近两次白细胞胱氨酸报告', '肾功能 + 生化报告原件', '给药时刻表记录（近两周）', '在服药物清单（含处方照片）'],
        questions: [
          '这次复查要不要再做一次白细胞胱氨酸测定？采血时点有什么要求？',
          '夜里 00:00 那一次经常给不了，这个情况在这次门诊要不要专门说？',
          '裂隙灯报告里写的「细点状反光」，下次是不是要加做共聚焦检查？'
        ],
        lastVisit: { date: '2026-11-20', summaryRaw: '门诊记录原文摘录：继续现有方案，3 个月后复查白细胞胱氨酸、肾功能与生长指标。' }
      }
    },

    {
      id: 'B',
      label: '档案 B · 青少年长期随访',
      name: '小槿（化名）',
      ageLabel: '14 岁 2 个月',
      anchorLabel: '确诊后',
      anchorDate: '2013-05-20',
      nextVisit: { date: '2026-12-02', dept: '罕见病多学科门诊', what: '年度随访' },
      geneRaw: 'CTNS（家长抄录自基因报告原文：纯合变异；报告编号已隐去）',
      demo: true,
      careTeam: ['小儿肾脏科', '眼科', '营养门诊', '内分泌科', '康复科'],
      meds: [
        { id: 'B-m1', name: '半胱胺酒石酸（缓释，家长照处方抄录）', since: '2019-08-15',
          form: '口服，每 12 小时一次（处方原文写明 2 次/日）',
          withFood: '处方原文：可与食物同服，具体以处方与说明书为准',
          recordedAs: '剂量按体表面积计算，具体以处方为准；本台不计算、不换算',
          prescriber: '小儿肾脏科', status: '在服' },
        { id: 'B-m2', name: '半胱胺滴眼液（家长照处方抄录）', since: '2018-03-12',
          form: '滴双眼，处方原文写明 4 次/日（清醒时）',
          withFood: '不涉及进食',
          recordedAs: '处方原文：开封后按说明保存，一周内用完（照抄处方）',
          prescriber: '眼科', status: '在服' },
        { id: 'B-m3', name: '磷酸盐补充剂（家长照处方抄录）', since: '2013-06-01',
          form: '口服，处方原文写明分 3 次',
          withFood: '处方原文：随餐',
          recordedAs: '具体剂型与次数以处方为准',
          prescriber: '小儿肾脏科', status: '在服' },
        { id: 'B-m4', name: '骨化三醇（家长照处方抄录）', since: '2015-04-10',
          form: '口服，每日一次（处方原文）',
          withFood: '处方原文：随餐',
          recordedAs: '以处方为准', prescriber: '小儿肾脏科', status: '在服' },
        { id: 'B-m5', name: '左卡尼汀（家长照处方抄录）', since: '2016-09-02',
          form: '口服，分次（处方原文）',
          withFood: '不涉及特殊要求',
          recordedAs: '以处方为准', prescriber: '小儿肾脏科', status: '在服' }
      ],
      schedule: {
        slots: ['08:00', '20:00'],
        weeks: [
          { week: '2026-10-19', given: [7, 7], missed: {}, reasons: [] },
          { week: '2026-11-02', given: [7, 6], missed: { '20:00': 1 }, reasons: [{ reason: '忘记', count: 1 }] },
          { week: '2026-11-09', given: [7, 7], missed: {}, reasons: [] },
          { week: '2026-11-16', given: [6, 7], missed: { '08:00': 1 }, reasons: [{ reason: '上学出门太赶', count: 1 }] }
        ],
        missedOptions: ['上学 / 上班出门太赶', '外出没带药', '忘记', '药没了 / 等取药', '呕吐后停了一次（家长记录）', '其他（家长自填）'],
        doseLog: [
          { date: '2026-11-03', slot: '20:00', state: '未给', note: '家长补记：当天忘了带药出门' },
          { date: '2026-11-17', slot: '08:00', state: '晚 30 分钟', note: '' },
          { date: '2026-11-18', slot: '08:00', state: '已给', note: '' },
          { date: '2026-11-19', slot: '20:00', state: '已给', note: '' },
          { date: '2026-11-20', slot: '08:00', state: '已给', note: '本人自己记的（家长代录）' }
        ]
      },
      cysteine: {
        lcl: [
          { id: 'B-c1', date: '2022-06-15', value: 1.9, unit: 'nmol ½Cys/mg 蛋白', timing: '谷值（下次给药前）',
            lab: '演示医院 · 遗传代谢实验室', method: '白细胞胱氨酸测定（报告口径）', refText: '报告参考区间原文：未转录' },
          { id: 'B-c2', date: '2023-07-04', value: 1.5, unit: 'nmol ½Cys/mg 蛋白', timing: '谷值（下次给药前）',
            lab: '演示医院 · 遗传代谢实验室', method: '同一实验室同一方法', refText: '同上' },
          { id: 'B-c3', date: '2024-08-13', value: 1.2, unit: 'nmol ½Cys/mg 蛋白', timing: '谷值（下次给药前）',
            lab: '演示医院 · 遗传代谢实验室', method: '同一实验室同一方法', refText: '同上' },
          { id: 'B-c4', date: '2025-09-09', value: 0.9, unit: 'nmol ½Cys/mg 蛋白', timing: '谷值（下次给药前）',
            lab: '演示医院 · 遗传代谢实验室', method: '同一实验室同一方法', refText: '同上' },
          { id: 'B-c5', date: '2026-10-22', value: 0.7, unit: 'nmol ½Cys/mg 蛋白', timing: '谷值（下次给药前）',
            lab: '演示医院 · 遗传代谢实验室', method: '同一实验室同一方法', refText: '同上' }
        ],
        note: '这条轨道只有白细胞胱氨酸测定一种量；报告换了实验室或方法时必须拆组，本档案全程同一实验室。'
      },
      renal: {
        labs: [
          { id: 'B-r1', date: '2022-06-15', egfr: 62, phos: 1.18, creatinine: 96, creatinineUnit: 'μmol/L', bicarb: 21.5, k: 4.3,
            lab: '演示医院 · 肾功能 + 生化', method: '同一仪器同一方法',
            egfrFormula: '报告原文：按 CKD-EPI 公式估算（公式名照抄报告）' },
          { id: 'B-r2', date: '2023-07-04', egfr: 58, phos: 1.22, creatinine: 104, creatinineUnit: 'μmol/L', bicarb: 21.0, k: 4.4,
            lab: '演示医院 · 肾功能 + 生化', method: '同一仪器同一方法', egfrFormula: '报告原文：同上' },
          { id: 'B-r3', date: '2024-08-13', egfr: 51, phos: 1.10, creatinine: 118, creatinineUnit: 'μmol/L', bicarb: 20.2, k: 4.6,
            lab: '演示医院 · 肾功能 + 生化', method: '同一仪器同一方法', egfrFormula: '报告原文：同上' },
          { id: 'B-r4', date: '2025-09-09', egfr: 46, phos: 1.02, creatinine: 132, creatinineUnit: 'μmol/L', bicarb: 19.6, k: 4.7,
            lab: '演示医院 · 肾功能 + 生化', method: '同一仪器同一方法', egfrFormula: '报告原文：同上' },
          { id: 'B-r5', date: '2026-05-14', egfr: 43, phos: 0.98, creatinine: 141, creatinineUnit: 'μmol/L', bicarb: 19.0, k: 4.8,
            lab: '演示医院 · 肾功能 + 生化', method: '同一仪器同一方法', egfrFormula: '报告原文：同上' },
          { id: 'B-r6', date: '2026-10-22', egfr: 41, phos: 0.95, creatinine: 148, creatinineUnit: 'μmol/L', bicarb: 18.7, k: 4.9,
            lab: '演示医院 · 肾功能 + 生化', method: '同一仪器同一方法', egfrFormula: '报告原文：同上' }
        ],
        note: 'eGFR 与血磷同属肾功能这条轨道；它们与白细胞半胱氨酸不合并、不换算。'
      },
      eye: {
        observed: [
          { id: 'B-e1', date: '2025-03-20', photophobia: 5, outdoorSquint: '有（户外必须戴墨镜）', tearing: '有',
            shading: '墨镜 + 帽子', nightLight: '是', note: '家长记录：晴天上体育课要请假（按校医当时说明）', source: '家长记录表（虚构）' },
          { id: 'B-e2', date: '2025-09-09', photophobia: 4, outdoorSquint: '有', tearing: '有',
            shading: '墨镜 + 帽子', nightLight: '是', note: '', source: '家长记录表（虚构）' },
          { id: 'B-e3', date: '2026-01-15', photophobia: 3, outdoorSquint: '有', tearing: '偶有',
            shading: '墨镜', nightLight: '否', note: '家长记录：换滴眼液频次后本人说好一些（本人主诉）', source: '家长记录表（虚构）' },
          { id: 'B-e4', date: '2026-05-14', photophobia: 3, outdoorSquint: '偶有', tearing: '偶有',
            shading: '墨镜', nightLight: '否', note: '', source: '家长记录表（虚构）' },
          { id: 'B-e5', date: '2026-10-22', photophobia: 2, outdoorSquint: '偶有', tearing: '无',
            shading: '墨镜', nightLight: '否', note: '家长记录：本人自己记了 3 天，其余家长代录', source: '家长记录表（虚构）' }
        ],
        exams: [
          { id: 'B-x1', date: '2024-08-14', place: '眼科', device: '裂隙灯 + 角膜共聚焦',
            crystalText: '报告原文摘录：双眼角膜基质层可见弥漫点状高反光；共聚焦 IVCM 总评分 12（报告口径）。',
            grade: 2.0, gradeScale: '报告分级口径：CCCS 0–3（报告原文写 2.0）',
            eyeDrops: '按处方使用半胱胺滴眼液 4 次/日' },
          { id: 'B-x2', date: '2025-09-10', place: '眼科', device: '裂隙灯 + 角膜共聚焦',
            crystalText: '报告原文摘录：角膜基质层高反光较前减少；IVCM 总评分 9（报告口径）。',
            grade: 1.5, gradeScale: '报告分级口径：CCCS 0–3（报告原文未写单值，按报告分项照录）',
            eyeDrops: '同前' },
          { id: 'B-x3', date: '2026-10-23', place: '眼科', device: '裂隙灯 + 角膜共聚焦',
            crystalText: '报告原文摘录：角膜基质层高反光进一步减少；IVCM 总评分 7（报告口径）。',
            grade: 1.0, gradeScale: '报告分级口径：同上',
            eyeDrops: '同前（本人自己点，家长每周补录一次）' }
        ]
      },
      growth: {
        measures: [
          { id: 'B-g1', date: '2024-06-12', height: 141.0, heightMode: '站位身高', weight: 32.40, scale: '门诊身高体重仪', note: '' },
          { id: 'B-g2', date: '2024-12-05', height: 143.0, heightMode: '站位身高', weight: 33.60, scale: '门诊身高体重仪', note: '' },
          { id: 'B-g3', date: '2025-06-18', height: 145.0, heightMode: '站位身高', weight: 34.80, scale: '门诊身高体重仪', note: '' },
          { id: 'B-g4', date: '2025-12-10', height: 146.5, heightMode: '站位身高', weight: 35.90, scale: '门诊身高体重仪', note: '' },
          { id: 'B-g5', date: '2026-06-24', height: 147.5, heightMode: '站位身高', weight: 36.80, scale: '门诊身高体重仪', note: '' },
          { id: 'B-g6', date: '2026-10-22', height: 148.0, heightMode: '站位身高', weight: 37.40, scale: '门诊身高体重仪', note: '' },
          /* 测量方式变化 → 单独一条可比组，不与站位身高连线（一图秀 R2 / 指标卡背面） */
          { id: 'B-g7', date: '2026-10-22', height: 145.5, heightMode: '卧位身长', weight: 37.40, scale: '住院床旁测量', note: '同日住院床旁测量，方式不同，单独成组' }
        ],
        nutrition: [
          { id: 'B-n1', date: '2025-09-09', feeding: '经口三餐 + 课间加餐', fortify: '否',
            phosphate: '磷酸盐补充剂（照处方 3 次/日）', vitamins: '骨化三醇、维生素 D（照处方）', mealMinutes: 30, vomit: '无', note: '' },
          { id: 'B-n2', date: '2026-05-14', feeding: '经口三餐 + 加餐（学校配餐）', fortify: '否',
            phosphate: '磷酸盐补充剂（照处方 3 次/日）', vitamins: '骨化三醇、维生素 D（照处方）', mealMinutes: 30, vomit: '无', note: '' },
          { id: 'B-n3', date: '2026-10-22', feeding: '经口三餐 + 加餐', fortify: '否',
            phosphate: '磷酸盐补充剂（照处方 3 次/日）', vitamins: '骨化三醇、维生素 D、左卡尼汀（照处方）', mealMinutes: 35, vomit: '无',
            note: '家长记录：午餐在学校，进食时长按家庭餐估读' }
        ]
      },
      visitPrep: {
        nextDate: '2026-12-02',
        dept: '罕见病多学科门诊',
        bring: ['本年度白细胞胱氨酸报告', '肾功能 + 生化报告原件', '眼科裂隙灯与共聚焦报告', '给药时刻表记录（近四周）', '在服药物清单'],
        questions: [
          '白细胞胱氨酸谷值这五年一直在往下走，下一次测的间隔还是每年一次吗？',
          'eGFR 这两年每次都在降，这次门诊要不要把肾内科和营养一起约在同一天？',
          '本人自己点眼药水以后，滴眼液的记录方式要不要改成他自己记？'
        ],
        lastVisit: { date: '2026-10-22', summaryRaw: '门诊记录原文摘录：继续随访；眼药水频次与口服药按上次方案执行，半年后复查。' }
      }
    }
  ],

  /* ---------- 治疗与检查事件（一图秀的治疗条；只作时间参照，不表示因果） ---------- */
  events: {
    A: [
      { id: 'A-v1', date: '2026-07-02', lane: 'visit', label: '确诊门诊', kind: 'milestone' },
      { id: 'A-v2', date: '2026-07-10', lane: 'drug', label: '开始半胱胺口服（家长记录）', kind: 'drug' },
      { id: 'A-v3', date: '2026-09-05', lane: 'drug', label: '开始半胱胺滴眼液（家长记录）', kind: 'drug' },
      { id: 'A-v4', date: '2026-11-20', lane: 'exam', label: '眼科裂隙灯 / 白细胞胱氨酸采血', kind: 'exam' }
    ],
    B: [
      { id: 'B-v1', date: '2013-05-20', lane: 'visit', label: '确诊门诊', kind: 'milestone' },
      { id: 'B-v2', date: '2019-08-15', lane: 'drug', label: '换用缓释半胱胺（家长记录，处方改 2 次/日）', kind: 'drug' },
      { id: 'B-v3', date: '2024-08-14', lane: 'exam', label: '眼科裂隙灯 + 角膜共聚焦', kind: 'exam' },
      { id: 'B-v4', date: '2025-09-10', lane: 'exam', label: '眼科复查', kind: 'exam' },
      { id: 'B-v5', date: '2026-10-22', lane: 'exam', label: '年度随访：采血 + 眼科', kind: 'exam' }
    ]
  },

  /* ---------- 看板提醒：表达面与指标面两列并置，不写因果、不写处置 ---------- */
  alerts: {
    A: [
      { id: 'A-a1', side: 'express', title: '表达面（家长观察）',
        text: '最近一次记录：户外畏光 3 次/天；出门要戴帽子加遮阳棚；夜里开小灯。',
        since: '2026-11-20' },
      { id: 'A-a2', side: 'metric', title: '指标面（化验）',
        text: '最近一次：白细胞半胱氨酸 1.6 nmol ½Cys/mg 蛋白（谷值）；eGFR 84 mL/min/1.73m²、血磷 1.12 mmol/L（同一份肾功能报告）。',
        since: '2026-11-20' },
      { id: 'A-a3', side: 'schedule', title: '给药时刻表（原始记录）',
        text: '近两周记录里，00:00 这一时段未给 9 次、已给 5 次；家长写的原因是「夜里没醒 / 起不来」与「外出没带药」。本台不折算比例、不评价。',
        since: '2026-11-16' }
    ],
    B: [
      { id: 'B-a1', side: 'express', title: '表达面（本人 / 家长观察）',
        text: '最近一次记录：户外畏光 2 次/天；仍然戴墨镜；本人自己记了 3 天，其余家长代录。',
        since: '2026-10-22' },
      { id: 'B-a2', side: 'metric', title: '指标面（化验）',
        text: '最近一次：白细胞半胱氨酸 0.7 nmol ½Cys/mg 蛋白（谷值）；eGFR 41 mL/min/1.73m²、血磷 0.95 mmol/L（同一份肾功能报告）。',
        since: '2026-10-22' },
      { id: 'B-a3', side: 'schedule', title: '给药时刻表（原始记录）',
        text: '近四周记录里，20:00 未给 1 次、08:00 未给 1 次；家长写的原因是「忘记」与「上学出门太赶」。本台不折算比例、不评价。',
        since: '2026-11-16' }
    ]
  },

  /* ---------- 设置默认值（主题 ≥2 套：本页 3 套） ---------- */
  settings: {
    themes: [
      { id: 'warm', label: '暖纸古蓝（默认）' },
      { id: 'night', label: '夜墨' },
      { id: 'celadon', label: '青瓷' }
    ],
    fontSteps: [
      { id: 'std', label: '标准', tz: 1 },
      { id: 'lg', label: '大字', tz: 1.15 },
      { id: 'xl', label: '特大字', tz: 1.32 }
    ],
    defaultTheme: 'warm',
    defaultFont: 'std',
    defaultReduceMotion: false
  }
};
