/* 35 号 · 胱氨酸贮积症（Cystinosis）临床试验粗筛纯函数（小胱宝 CystiPal · 仅展示层计算）
 * 红线约束：
 *   1. 判据只来自快照真实字段（title/conditions/studyType/overallStatus/hasChinaSite/healthyVolunteers）；未结构化项标 '?' 不进已对照分母；
 *   2. 可对照项不足 2 条不出百分数（pct = null，归入「需补充信息」）；
 *   3. 待确认（'?'）按 0 符合计，不进已对照分母；
 *   4. 受试人群红线：健康人群 / 预防性疫苗试验一律判「硬性条件不满足」（pct: 0）；
 *   5. 符合度 pct 只在展示层计算，不写判读列、不称"入选资格"；
 *   6. 登记状态一律标注「未核实，以官方登记页与主诊医生为准 · 快照 2026-11-28」。
 */
;(function (global) {
  'use strict'

  var RELEVANT = /cystinosis|\bctns\b|cystinosin|cysteamine|procysbi|cystaran|cystadrops|cystagon|ctns[-\s]?rd[-\s]?04|avr[-\s]?rd[-\s]?04|\brp103\b|\bcf10\b|renal\s+fanconi|corneal\s+cystine|wbc\s+cystine|leukocyte\s+cystine|胱氨酸贮积症|胱氨酸病|半胱胺|白细胞半胱氨酸|白细胞胱氨酸|角膜胱氨酸结晶|角膜结晶|肾小管\s*fanconi/i

  function items(facts, prefs) {
    var out = []
    var title = String((facts && (facts.fullTitle || facts.title)) || '')
    var conds = Array.isArray(facts && facts.conditions) ? facts.conditions.join(' / ') : String((facts && facts.conditions) || '')
    var haystack = title + ' ' + conds
    var rawType = String((facts && (facts.rawStudyType || facts.studyType)) || '')
    var status = String((facts && (facts.overallStatus || facts.status)) || '')
    var hasChina = Boolean(facts && facts.hasChinaSite)
    var prefType = prefs && prefs.type ? String(prefs.type) : 'all'
    var prefRegion = prefs && prefs.region ? String(prefs.region) : 'all'
    var prefSubtype = prefs && prefs.subtype ? String(prefs.subtype) : 'all'

    /* ① 疾病相关性（硬性条件） */
    var relOk = Boolean(facts && facts.isCystinosisSpecific) || RELEVANT.test(haystack)
    out.push({
      state: relOk ? '✓' : '✕',
      label: '与本台疾病相关（胱氨酸贮积症 Cystinosis / CTNS / 半胱胺 / 角膜胱氨酸结晶 / 肾性 Fanconi）',
      hard: true,
      got: '题目「' + (title.length > 48 ? title.slice(0, 48) + '…' : title) + '」',
      req: '登记题目或适应症字段包含 Cystinosis / CTNS / Cysteamine / Corneal Cystine Crystals 相关词条'
    })

    /* ①b 受试人群红线：健康人群 / 预防性疫苗试验不是胱氨酸贮积症患者治疗或随访研究 */
    var healthyPop = Boolean(facts && facts.healthyVolunteers) ||
      /healthy\s+(volunteer|participant|female|male|adult|child|subject|women|men)s?|健康(人群|志愿者|受试者)/i.test(haystack + ' ' + title)
    var prophVaccine = /vaccin|疫苗/i.test(haystack + ' ' + title) &&
      /immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|免疫原性|预防性/i.test(haystack + ' ' + title) &&
      !/cystinosis|cysteamine|ctns|胱氨酸贮积|半胱胺/i.test(title)
    if (healthyPop || prophVaccine) {
      out.push({
        state: '✕',
        label: '受试人群为胱氨酸贮积症（Cystinosis）患者（非健康人群 / 预防性疫苗试验）',
        hard: true,
        got: '题目/入排字段提示：接受健康志愿者或属于预防性疫苗研究',
        req: '本台只对照胱氨酸贮积症患者治疗、登记或自然史随访研究；健康人群或预防性疫苗试验不适用患儿'
      })
    }

    /* ② 研究类型偏好 */
    if (prefType !== 'all') {
      var wantInterv = prefType === 'interventional'
      var isInterv = /INTERVENTIONAL|干预|介入/i.test(rawType)
      var isObs = /OBSERVATIONAL|观察/i.test(rawType)
      var typeKnown = isInterv || isObs
      out.push({
        state: !typeKnown ? '?' : ((wantInterv && isInterv) || (!wantInterv && isObs) ? '✓' : '✕'),
        label: '研究类型与偏好一致',
        hard: false,
        got: rawType ? '快照字段 studyType：「' + rawType + '」' : '快照未填 studyType（待核原登记页）',
        req: '建档偏好：' + (wantInterv ? '干预性研究（INTERVENTIONAL）' : '观察性研究（OBSERVATIONAL）')
      })
    } else if (rawType) {
      out.push({
        state: /INTERVENTIONAL|OBSERVATIONAL|干预|观察/i.test(rawType) ? '✓' : '?',
        label: '已登记明确研究类型',
        hard: false,
        got: '快照字段 studyType：「' + rawType + '」',
        req: '登记库具备明确研究类型字段'
      })
    }

    /* ③ 地区/中国中心偏好 */
    if (prefRegion === 'china') {
      out.push({
        state: hasChina ? '✓' : '✕',
        label: '登记信息含中国/港澳台研究中心',
        hard: false,
        got: hasChina ? '快照地区字段含中国/港澳台中心（待核实地开组状态）' : '快照地区字段未见中国中心',
        req: '建档偏好：优先查看含中国/港澳台中心的登记研究'
      })
    }

    /* ④ 胱氨酸贮积症研究方向偏好 */
    if (prefSubtype === 'cystinosis_gene_hsc') {
      var mGene = /gene\s+therapy|cd34|lentivir|ctns[-\s]?rd[-\s]?04|avr[-\s]?rd[-\s]?04|hematopoietic|基因治疗|造血干细胞/i.test(haystack)
      out.push({
        state: mGene ? '✓' : '?',
        label: '登记词条涉及 CTNS 自体造血干祖细胞基因修饰治疗（如 CTNS-RD-04）',
        hard: false,
        got: mGene ? '标题/适应症含 CTNS 慢病毒造血干细胞基因治疗词条' : '快照摘要未结构化标注基因治疗要求，标为待确认',
        req: '档案关注 CTNS 基因与细胞治疗在研方向，以方案原文为准'
      })
    } else if (prefSubtype === 'cystinosis_dr_q12h') {
      var mDr = /delayed[-\s]?release|extended[-\s]?release|procysbi|rp103|\bcf10\b|prodrug|q12h|every\s+12|缓释|前药|白细胞半胱氨酸/i.test(haystack)
      out.push({
        state: mDr ? '✓' : '?',
        label: '登记词条涉及缓释 q12h 或新型前药半胱胺及白细胞半胱氨酸（LCL）控制',
        hard: false,
        got: mDr ? '标题/适应症含缓释半胱胺 q12h、前药 CF10 或 WBC Cystine 词条' : '快照摘要未结构化标注长效/前药剂型要求，标为待确认',
        req: '档案关注长效半胱胺给药节律与胃肠道耐受方向，以方案原文为准'
      })
    } else if (prefSubtype === 'cystinosis_corneal_ivcm') {
      var mEye = /corneal|ophthalmic|cystadrops|cystaran|ivcm|confocal|photophobia|keratopath|角膜|滴眼|共聚焦|畏光/i.test(haystack)
      out.push({
        state: mEye ? '✓' : '?',
        label: '登记词条涉及角膜胱氨酸结晶共聚焦（IVCM）与局部半胱胺滴眼液/凝胶',
        hard: false,
        got: mEye ? '标题/适应症含角膜结晶 IVCM、前节 OCT 或半胱胺滴眼制剂词条' : '快照摘要未结构化标注角膜眼表要求，标为待确认',
        req: '档案关注眼表角膜结晶定量随访与局部滴眼制剂研究'
      })
    } else if (prefSubtype === 'cystinosis_fanconi_egfr') {
      var mRenal = /fanconi|egfr|schwartz|registry|growth|rhgh|phosphate|肾小管|登记|生长/i.test(haystack)
      out.push({
        state: mRenal ? '✓' : '?',
        label: '登记词条涉及儿童肾性 Fanconi 综合征补充、Schwartz eGFR 与生长发育登记队列',
        hard: false,
        got: mRenal ? '标题/适应症含肾性 Fanconi、eGFR 或多中心自然史登记词条' : '快照摘要未结构化标注肾小管/生长队列要求，标为待确认',
        req: '档案关注儿肾 Fanconi 补充与长期肾功能及生长随访队列'
      })
    }

    /* ⑤ 招募状态（硬口径：登记状态未核实，始终标待确认 '?' 不进分母） */
    out.push({
      state: '?',
      label: '当前招募与入排资格（待核官方登记页）',
      hard: false,
      got: '快照登记状态：' + (status || '未知') + '（登记状态一律未核实，条目无法结构化替代入排审核，标为待确认，需核方案原文 · 快照 2026-11-28）',
      req: '实时在招且符合全部年龄、CTNS 分子确认、LCL 谷值与 eGFR 标准——以 ClinicalTrials.gov 官方登记页与主诊医师核实为准'
    })

    return out
  }

  function score(itemListOrFacts, prefs) {
    var list = Array.isArray(itemListOrFacts) ? itemListOrFacts : items(itemListOrFacts || {}, prefs || {})
    var hardFail = list.some(function (i) { return i.hard && i.state === '✕' })
    var comparable = list.filter(function (i) { return i.state !== '?' })
    var unknown = list.filter(function (i) { return i.state === '?' }).length
    if (hardFail) {
      var failReason = '未满足硬性条件（疾病相关性或受试人群为胱氨酸贮积症患者）；仅作粗筛参考，登记状态未核实 · 快照 2026-11-28'
      return {
        items: list,
        pct: 0,
        ok: 0,
        matched: 0,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '硬性条件不满足',
        reason: failReason,
        note: failReason
      }
    }
    if (comparable.length < 2) {
      var okLow = comparable.filter(function (i) { return i.state === '✓' }).length
      var lowReason = '可对照项不足 2 条，暂不出粗筛百分数；待确认项按 0 符合计，需核方案原文 · 快照 2026-11-28'
      return {
        items: list,
        pct: null,
        ok: okLow,
        matched: okLow,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '需补充信息',
        reason: lowReason,
        note: lowReason
      }
    }
    var ok = comparable.filter(function (i) { return i.state === '✓' }).length
    var pct = Math.round((ok / comparable.length) * 100)
    var okReason = '粗筛符合度仅反映已对照字段命中比例，不是入组资格，也不代表效果；登记状态未核实 · 快照 2026-11-28'
    return {
      items: list,
      pct: pct,
      ok: ok,
      matched: ok,
      m: comparable.length,
      checked: comparable.length,
      unknown: unknown,
      tier: tierOf(pct),
      reason: okReason,
      note: okReason
    }
  }

  function tierOf(pct) {
    if (pct == null) return '需补充信息'
    if (pct >= 75) return '字段都对得上'
    if (pct >= 40) return '部分对得上'
    if (pct >= 1) return '需补充信息'
    return '硬性条件不满足'
  }

  function tierLabel(pct) {
    if (pct == null) return '需补充信息（可对照不足 2 条）'
    if (pct >= 75) return '高 · 字段都对得上'
    if (pct >= 40) return '中 · 部分对得上'
    if (pct >= 1) return '低 · 少数对得上'
    return '硬性条件不满足'
  }

  var api = {
    items: items,
    score: score,
    tier: tierOf,
    tierLabel: tierLabel,
    RELEVANT: RELEVANT
  }

  global.TRIAL_MATCH = api
  global.CystinosisTrialMatch = api
})(typeof window !== 'undefined' ? window : globalThis)
