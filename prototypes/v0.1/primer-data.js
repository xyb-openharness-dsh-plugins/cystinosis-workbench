/* 小胱宝 CystiPal · 胱氨酸贮积症（Cystinosis）患者与家属工作台 · 原型 v0.1
 * 疾病概要数据（window.DISEASE_PRIMER）—— 36 号四段固定，顺序不可变。
 * ------------------------------------------------------------------
 * 三层信息边界（docs/36-DISEASE-PRIMER.md §2.2）：本概要整体属第 ② 层（解释）。
 *   - 不生成一句针对某个人的判断；
 *   - 治疗全景只写「手段类别」，不写具体品种名、剂量、疗程、疗效排序、手术指征；
 *   - 非肿瘤慢性病口径（36 号 §2.2 登记的第二句）：
 *     手段按「受累器官与病情轻重」排列，不伪造病期与线序；本台在 docs/SPEC.md §4 登记取第二句。
 *   - 「选哪一个」的固定出口原话同时写进 landscape.exit 与 landscape.points：
 *     闸门 L13 只扫 intro / points / groups，渲染层用 exit，两边都写才不会一边绿一边空。
 *
 * 发展趋势（36 号 §2.3）只写已发生的事实，每条带日期或版本号。
 * 本文件不复抄禁用词表，避免把注释本身判红。
 *
 * 来源采集方式：2026-11-25 逐条检索并打开核对；没拿到原件的写 original:false + secondaryUrl + note。
 * 溯源台账见 research/SOURCES-LEDGER.md，正文草稿见 research/PRIMER-DRAFT.md。
 * 本文件不复制任何指南正文：只引用病种名称、目录编号、版本与页位置。
 * ------------------------------------------------------------------
 */
window.DISEASE_PRIMER = {
  brand: '小胱宝 CystiPal（品牌占位名）',
  name: '胱氨酸贮积症',
  en: 'Cystinosis（CTNS 相关；OMIM #219800 / #219900）',
  updated: '2026-11-25',

  sections: [
    /* ---------- ① 定义 ---------- */
    {
      id: 'definition',
      title: '定义',
      intro:
        '胱氨酸贮积症（Cystinosis）是一种常染色体隐性遗传的溶酶体贮积病：CTNS 基因（17p13.2）变异导致'
        + '溶酶体膜上的胱氨酸转运蛋白 cystinosin 功能缺陷，胱氨酸无法运出溶酶体，在细胞内形成结晶并沉积在'
        + '角膜、肾脏、骨髓等多个组织。它的临床形态按起病年龄与受累范围分为三型，同一个变异在不同家庭里'
        + '表现仍有差别。',
      points: [
        '命名与编号：Cystinosis，中文译名胱氨酸贮积症（旧译胱氨酸病）；肾病型 OMIM #219800，'
          + '青少年型（迟发型肾病型）OMIM #219900。基因 CTNS 位于 17p13.2，编码 cystinosin。',
        '三种临床形态（文献描述，不是本台的判断）：① 婴儿型肾病型（infantile nephropathic），'
          + '最常见也最重，多在生后第一年内因肾小管 Fanconi 综合征被发现；② 青少年型肾病型（juvenile nephropathic），'
          + '起病较晚、进展较慢；③ 眼型（非肾病型，adult / ocular），主要累及角膜，肾受累不明显。'
          + '国际共识文件给出的比例是婴儿型约占 95%。',
        '发生率有三个口径并存，本台按来源分别列出而不合并：国际共识文件写约 0.5–1.0/10 万活产；'
          + 'MedlinePlus 遗传学页面写约 1/10 万–1/20 万新生儿；法国布列塔尼地区报道高达 1/2.6 万。'
          + '三个数字差异来自统计口径与地区奠基者效应，不能互相换算。',
        '常见变异：欧洲裔肾病型患者中，57-kb 大片段缺失约占 75%（Frontiers 2018 综述口径）；'
          + 'MedlinePlus 同一缺失写约 50%。两个来源口径不同，本台不取平均、也不替读者选一个。',
        '最常被写进教科书的一句：胱氨酸贮积症是幼儿期遗传性肾小管 Fanconi 综合征最常见的病因（国际共识文件）。'
          + '这句话描述的是「病因谱里的位置」，不是对某个孩子的判断。',
        '角膜结晶：国际共识文件写明，角膜里的胱氨酸结晶在生后头几个月可能还看不到，'
          + '但到 18 月龄时基本都已出现；检查手段是裂隙灯。',
        '诊断路径（国际共识文件列的三项）：① 白细胞胱氨酸测定（LCL）；② 裂隙灯下看到角膜胱氨酸结晶；'
          + '③ CTNS 基因检测。三项的证据强度与先后顺序由医生决定。',
        '白细胞胱氨酸值的量级（国际共识文件给的口径，供理解数值用）：患者通常 >2 nmol ½ 胱氨酸/mg 蛋白；'
          + '健康人 <0.2；杂合携带者（无症状）的上限被用作治疗监测的参考界值，约 <1。'
          + '不同实验室有自己的参考区间，所以本台把「报告参考区间原文」当成必录字段，而不是内置一个通用区间。',
        '遗传方式：常染色体隐性。同胞与生育相关的风险评估属遗传咨询范畴，本台只保存报告原文与咨询记录，不计算概率。'
      ],
      sources: [
        { org: '国家卫生健康委', doc: '86 个罕见病病种诊疗指南（2025 年版）· 胱氨酸贮积症（合订本目录第 21 项，正文起始页 122）',
          version: '2025-06-17 印发 / 2025-07-10 公开发布（国卫办医政函〔2025〕252 号）', original: true, kind: 'pdf',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf',
          page: '目录第 21 项；正文起始页 122（具体页码区间本台未逐页核对，写「待核」）' },
        { org: 'NCBI GeneReviews', doc: 'Cystinosis（NBK1400）',
          version: '条目持续更新（本台核对的页面署名 Nesterova 等，更新日期以页面为准）', original: true, kind: 'fulltext',
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK1400/', page: '页码待核' },
        { org: 'Emma F / Nesterova G / Langman C 等（国际共识）',
          doc: 'Nephropathic cystinosis: an international consensus document（Nephrol Dial Transplant 2014;29 Suppl 4:iv87-iv94）',
          version: '2014', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4158338/', page: '页码待核' },
        { org: 'Frontiers in Pediatrics',
          doc: 'Nephropathic Cystinosis: Symptoms, Treatment, and Perspectives of a Systemic Disease（Front Pediatr 2018;6:58）',
          version: '2018', original: true, kind: 'fulltext',
          url: 'https://www.frontiersin.org/journals/pediatrics/articles/10.3389/fped.2018.00058/full', page: '页码待核' },
        { org: 'MedlinePlus Genetics（NIH）', doc: 'Cystinosis（遗传学条目，含发生率与基因说明）',
          version: '页面未标注更新日期', original: true, kind: 'fulltext',
          url: 'https://medlineplus.gov/genetics/condition/cystinosis/', page: '页码待核' }
      ]
    },

    /* ---------- ② 医学资料规范和指南情况 ---------- */
    {
      id: 'evidence',
      title: '医学资料规范和指南情况',
      intro:
        '本台里出现的「该记什么、复查时看哪几项」，都应能追到下面某一份文件。'
        + '没拿到原件的行，在表里如实标出来并给可点的二次来源；只给官方入口的，不写成「已取得」。'
        + '表格里的「本台的用途」写的是这一行支撑本台哪一块内容，不是对文件本身的评价。'
        + '本台不复制指南正文：只引用病种名称、目录编号、版本与页位置。',
      table: {
        head: ['机构 / 出处', '文件', '版本 / 年份', '原件', '本台的用途'],
        rows: [
          ['国家卫生健康委（医政司）',
            '86 个罕见病病种诊疗指南（2025 年版）· 胱氨酸贮积症（合订本目录第 21 项，正文起始页 122）',
            '2025-06-17 印发；2025-07-10 公开发布（国卫办医政函〔2025〕252 号）',
            { text: '原件已取得 · 打开官方 PDF ↗', kind: 'pdf',
              url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf' },
            '国内诊疗与随访口径的并列引用；「疾病概要」四段的国内依据。本台只引位置，不复抄正文'],
          ['NCBI GeneReviews',
            'Cystinosis（NBK1400）',
            '条目持续更新（更新日期以页面为准）',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://www.ncbi.nlm.nih.gov/books/NBK1400/' },
            '自然史、遗传方式、监测项目的背景'],
          ['Emma F 等（国际共识）',
            'Nephropathic cystinosis: an international consensus document（NDT 2014;29 Suppl 4）',
            '2014',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4158338/' },
            '诊断三项、白细胞胱氨酸量级、口服药与滴眼液分工、给药间隔的出处'],
          ['Frontiers in Pediatrics（综述）',
            'Nephropathic Cystinosis: Symptoms, Treatment, and Perspectives of a Systemic Disease（2018;6:58）',
            '2018',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://www.frontiersin.org/journals/pediatrics/articles/10.3389/fped.2018.00058/full' },
            '三种临床形态、CTNS 位置、57-kb 缺失比例的出处'],
          ['MedlinePlus Genetics（NIH）',
            'Cystinosis（遗传学条目）',
            '页面未标注更新日期',
            { text: '原件已取得 · 打开页面 ↗', kind: 'fulltext',
              url: 'https://medlineplus.gov/genetics/condition/cystinosis/' },
            '发生率区间与「常染色体隐性」表述的旁证；与共识口径并列，不合并'],
          ['美国 FDA（说明书）',
            'CYSTARAN（cysteamine ophthalmic solution）0.44% 说明书',
            '2012 年首次批准；本台核对的是 NDA 200740/S-001 说明书 PDF',
            { text: '原件已取得 · 打开 FDA 说明书 PDF ↗', kind: 'pdf',
              url: 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2020/200740s001lbl.pdf' },
            '仅用于「发展趋势」段滴眼液获批与给药频次（清醒时每小时）这两条事实'],
          ['美国 FDA（审评文件）',
            'PROCYSBI（cysteamine bitartrate）缓释胶囊临床药理审评',
            '审评文件载明 2013-04-30 首次批准、2015-08-14 扩展至 2–5 岁、2017 年扩展至 ≥1 岁',
            { text: '原件已取得 · 打开 FDA 审评文件 ↗', kind: 'fulltext',
              url: 'https://www.fda.gov/media/110990/download' },
            '仅用于「发展趋势」段缓释剂型获批、给药间隔改为 12 小时这两条事实'],
          ['美国 FDA（审评文件）',
            'CYSTADROPS（cysteamine ophthalmic solution）0.37% 审评综述（NDA 211302）',
            '载明欧盟委员会 2017-01 首次批准、美国 2020 年批准',
            { text: '原件已取得 · 打开 FDA 审评综述 PDF ↗', kind: 'pdf',
              url: 'https://www.accessdata.fda.gov/drugsatfda_docs/nda/2020/211302Orig1s000SumR.pdf' },
            '仅用于「发展趋势」段 0.37% 黏稠型滴眼液获批（欧盟 2017 / 美国 2020）这一条事实'],
          ['《中国当代儿科杂志》',
            'CTNS 基因突变致胱氨酸贮积症（2021;23(12):1276-1281；PMC8690714）',
            '2021-12',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8690714/' },
            '中文文献里的病例报道口径（1 例，含角膜结晶与半胱胺治疗记录）；用于说明国内报道体量'],
          ['北京协和医院（新闻页）',
            '国家卫生健康委发布我国第二批罕见病诊疗指南（2025-07-11 发布，含「2023 年 9 月发布第二批罕见病目录、新增 86 种」的表述）',
            '2025-07-11',
            { text: '未取得原件，据二次来源 ↗', original: false,
              secondaryUrl: 'https://www.pumch.cn/detail/42283.html' },
            '仅用于「发展趋势」段第二批目录时间点；《第二批罕见病目录》原件本台未取得']
        ]
      },
      points: [
        '指南给的是「通常怎么做」，不是「你该怎么做」；本台引用时一律带机构、文件名与版本/年份。',
        '同一份文件换版本，条目会变。所以本台的引用都标版本；标不出原件的，写「未取得原件，据二次来源」。',
        '本台不做「哪份指南更好」的比较，只说明它在本文里被用来支撑哪一句。',
        '国家卫健委 2025 年版那本 86 个病种的指南是一份合订 PDF（本台下载核对为 15,611,195 字节）；'
          + '胱氨酸贮积症在目录里是第 21 项、正文起始页 122。本台只按这个位置标注，不复抄正文。'
      ],
      sources: [
        { org: '国家卫生健康委', doc: '86 个罕见病病种诊疗指南（2025 年版）· 胱氨酸贮积症', version: '2025-06-17 印发',
          original: true, kind: 'pdf',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf',
          page: '目录第 21 项；正文起始页 122' },
        { org: 'NCBI GeneReviews', doc: 'Cystinosis（NBK1400）', version: '更新日期以页面为准',
          original: true, kind: 'fulltext', url: 'https://www.ncbi.nlm.nih.gov/books/NBK1400/', page: '页码待核' },
        { org: 'Emma F 等', doc: 'Nephropathic cystinosis: an international consensus document', version: '2014',
          original: true, kind: 'fulltext', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4158338/', page: '页码待核' }
      ]
    },

    /* ---------- ③ 目前治疗全景概要 ---------- */
    {
      id: 'landscape',
      title: '目前治疗全景概要',
      arrangement: '按受累器官与病情轻重排列',
      intro:
        '下面按「受累器官 / 问题」分组，列出指南与文献里出现过的**手段类别**。'
        + '这是「世上大致有哪些办法」的地图：不含具体品种名、剂量、疗程、疗效排序与手术指征，'
        + '也不排先后优劣——那些属于处方与医生判断。同一个人在同一时期可能同时用到几组里的内容，'
        + '这不是「选一条路」，而是「几条线同时管」。',
      groups: [
        { label: '胱氨酸清除（对因，全身）',
          points: [
            '口服胱氨酸耗竭剂（cystine-depleting agent 这一类别）：通过与胱氨酸形成混合二硫化物把胱氨酸运出溶酶体，'
              + '属处方药类别。该类别目前只有一种成分，本段不写品种名、剂量与加量方式。',
            '给药间隔的两种剂型形态：速释剂型按短间隔多次给药（国际共识文件写每 6 小时一次）；'
              + '缓释剂型把间隔拉长到 12 小时。选哪种、什么时候换，属处方判断。',
            '监测方式：白细胞胱氨酸测定（LCL）是文献里用来观察这项治疗效果的指标；'
              + '本台只抄报告数值与采血时点，不判断数值好坏。'
          ] },
        { label: '眼表（角膜胱氨酸结晶与畏光）',
          points: [
            '局部胱氨酸耗竭滴眼液（眼科用类别）：国际共识文件明确指出口服药对角膜结晶没有明显作用，'
              + '角膜需要局部用药；给药频次与剂型由眼科按结晶情况决定。',
            '润滑与保护类措施：人工泪液、遮光（帽子 / 墨镜）、减少强光暴露等，属家长可执行的照护类别。',
            '眼科随访：裂隙灯与（部分医院的）角膜共聚焦检查，用来记录结晶的有无与报告口径的分级。'
          ] },
        { label: '肾脏与肾小管（Fanconi 综合征相关问题）',
          points: [
            '补充随尿丢失的物质（电解质与水）：磷酸盐、碳酸氢盐、钾、肉碱等属补充类别，具体品种与量以处方为准。',
            '骨代谢相关用药类别：针对低磷性佝偻病与骨病的用药，属专科处方范围。',
            '肾脏替代治疗类别：透析与肾移植，属终末期肾病的治疗路径；何时进入由肾内科团队评估。',
            '肾功能随访：eGFR、血肌酐、血磷、碳酸氢根等按专科安排的复查。'
          ] },
        { label: '生长与营养',
          points: [
            '热量与蛋白强化：提高能量密度、少量多餐，由营养团队给出比例。',
            '经口摄入不足时的管饲路径：属营养支持类别，何时进入由多学科团队与家庭共同决定。',
            '生长激素类别：用于身高增长不理想的情形，属专科评估后的处方范围。'
          ] },
        { label: '其他系统的随访与筛查',
          points: [
            '甲状腺功能、糖代谢（含口服糖耐量相关检查）、肌肉与吞咽功能、神经系统：'
              + '指南与综述把它们列为需要定期随访的项目，属筛查与评估类别。',
            '男性生殖内分泌相关评估：属专科随访条目。',
            '这些项目的间隔与做法由各专科决定，本台只记录「做没做、哪天做、报告原文写了什么」。'
          ] },
        { label: '遗传咨询与家庭',
          points: [
            '遗传咨询与家族成员检测路径：常染色体隐性遗传，家族成员的评估路径由遗传咨询门诊给出。',
            '生育相关的遗传学选项：属遗传咨询范畴，本台不展开具体方案，也不计算概率。'
          ] }
      ],
      exit: '以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。',
      /* L13 只扫 intro / points / groups：这一条把「排序口径 + 患者安全出口」放进判据可见的字段里，
         而不是只活在渲染层的 exit。两处同时存在是刻意的重复。 */
      points: [
        '以上手段按受累器官与病情轻重排列（来源：国家卫健委《86 个罕见病病种诊疗指南（2025 年版）》胱氨酸贮积症部分；'
          + 'GeneReviews 与 2014 国际共识文件）；不代表任何一项适合你，选哪一个这一句需要问你的医生。',
        '本段只写类别：不列具体品种名、剂量、疗程与手术指征。哪一项在什么情况下用，属于处方与医生判断。',
        '「口服药管不到角膜」这类分工说明也是文献原话的转述，不构成对任何个人的用药安排。'
      ],
      sources: [
        { org: '国家卫生健康委', doc: '86 个罕见病病种诊疗指南（2025 年版）· 胱氨酸贮积症', version: '2025-06-17 印发',
          original: true, kind: 'pdf',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf',
          page: '正文起始页 122' },
        { org: 'Emma F 等（国际共识）', doc: 'Nephropathic cystinosis: an international consensus document',
          version: '2014', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4158338/', page: '页码待核' },
        { org: 'NCBI GeneReviews', doc: 'Cystinosis（NBK1400）', version: '更新日期以页面为准',
          original: true, kind: 'fulltext', url: 'https://www.ncbi.nlm.nih.gov/books/NBK1400/', page: '页码待核' },
        { org: 'Frontiers in Pediatrics', doc: 'Nephropathic Cystinosis: Symptoms, Treatment, and Perspectives of a Systemic Disease',
          version: '2018', original: true, kind: 'fulltext',
          url: 'https://www.frontiersin.org/journals/pediatrics/articles/10.3389/fped.2018.00058/full', page: '页码待核' }
      ]
    },

    /* ---------- ④ 发展趋势（只写已发生的事实，每条带日期或版本号） ---------- */
    {
      id: 'trend',
      title: '发展趋势',
      intro:
        '这一段只登记「已经发生的事」：目录与指南的版本更替、监管批件、文献口径的变化。'
        + '每条都带日期或版本号；没取得原件的，写清是据二次来源。不写预测、不写推荐、不评价好坏。',
      points: [
        '1994-08-15：美国 FDA 批准速释半胱胺酒石酸胶囊用于肾病型胱氨酸贮积症的管理（据 FDA 儿科上市后审评文件记载）。',
        '2012-10：美国 FDA 批准 0.44% 半胱胺滴眼液，适应症为胱氨酸贮积症患者的角膜胱氨酸结晶；'
          + '说明书写的用法是清醒时每小时一次、开封一周内用完（FDA 说明书原文口径）。',
        '2013-04-30：美国 FDA 批准缓释半胱胺酒石酸胶囊，给药间隔改为 12 小时；'
          + '2015-08-14 适用年龄扩展到 2–5 岁，2017 年进一步扩展到 ≥1 岁（据 FDA 审评文件记载）。',
        '2017-01：欧盟委员会批准 0.37% 黏稠型半胱胺滴眼液用于角膜胱氨酸结晶；'
          + '2020 年美国 FDA 批准同一品种（据 FDA 审评综述记载）。',
        '2023-09：国家卫生健康委发布《第二批罕见病目录》，新增 86 个病种，胱氨酸贮积症在列'
          + '（据北京协和医院新闻页表述；目录原件本台未取得）。',
        '2025-06-17：国家卫生健康委办公厅印发《86 个罕见病病种诊疗指南（2025 年版）》（国卫办医政函〔2025〕252 号），'
          + '2025-07-10 在官网公开发布；胱氨酸贮积症是该合订本目录第 21 项，正文起始页 122。',
        '2021-12：《中国当代儿科杂志》报道 1 例 CTNS 变异致胱氨酸贮积症的患儿，文中记录了角膜结晶、'
          + '肾小管功能指标与半胱胺治疗（2021;23(12):1276-1281）。这是可检索到的中文病例报道之一，'
          + '不是国内报道总量的统计。',
        '2014-09：国际共识文件（Nephrol Dial Transplant 增刊）发表，把诊断三项、白细胞胱氨酸量级、'
          + '口服与局部用药的分工写成一份共同口径；本台的「该记什么」大量引用这一份。'
      ],
      sources: [
        { org: '国家卫生健康委', doc: '86 个罕见病病种诊疗指南（2025 年版）· 胱氨酸贮积症', version: '2025-06-17 印发 / 2025-07-10 发布',
          original: true, kind: 'pdf',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf',
          page: '目录第 21 项；正文起始页 122' },
        { org: '美国 FDA（说明书）', doc: 'CYSTARAN（cysteamine ophthalmic solution）0.44% 说明书（NDA 200740/S-001）',
          version: '2020 版说明书；首次批准 2012', original: true, kind: 'pdf',
          url: 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2020/200740s001lbl.pdf', page: '页码待核' },
        { org: '美国 FDA（审评文件）', doc: 'PROCYSBI（cysteamine bitartrate）缓释胶囊临床药理审评',
          version: '审评文件载 2013-04-30 批准 / 2015-08-14 扩展 / 2017 年扩展', original: true, kind: 'fulltext',
          url: 'https://www.fda.gov/media/110990/download', page: '页码待核' },
        { org: '美国 FDA（审评文件）', doc: 'CYSTADROPS（cysteamine ophthalmic solution）0.37% 审评综述（NDA 211302）',
          version: '载明欧盟 2017-01 首次批准、美国 2020 年批准', original: true, kind: 'pdf',
          url: 'https://www.accessdata.fda.gov/drugsatfda_docs/nda/2020/211302Orig1s000SumR.pdf', page: '页码待核' },
        { org: '《中国当代儿科杂志》', doc: 'CTNS 基因突变致胱氨酸贮积症（2021;23(12):1276-1281）',
          version: '2021-12', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8690714/', page: '页码待核' },
        { org: '北京协和医院（新闻页）', doc: '国家卫生健康委发布我国第二批罕见病诊疗指南',
          version: '2025-07-11', original: false, secondaryUrl: 'https://www.pumch.cn/detail/42283.html',
          note: '未取得原件，据二次来源（医院新闻页）；《第二批罕见病目录》原件本台未取得' }
      ]
    }
  ]
};
