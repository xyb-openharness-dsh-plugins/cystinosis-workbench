import test from 'node:test'
import assert from 'node:assert/strict'
import '../public/trial-match.js'

const TM = globalThis.TRIAL_MATCH

test('临床试验粗筛纯函数（globalThis.TRIAL_MATCH）：胱氨酸贮积症正常匹配 + 健康人群/预防性疫苗硬性排除（pct: 0）', () => {
  assert.ok(TM && typeof TM.score === 'function' && typeof TM.items === 'function')

  const cystiTrial = {
    title: 'Phase 3 Study of Delayed-Release Cysteamine Bitartrate (RP103 / PROCYSBI q12h) on WBC Cystine Levels in Nephropathic Cystinosis',
    conditions: ['Nephropathic Cystinosis', 'White Blood Cell Cystine Depletion'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'COMPLETED',
    hasChinaSite: false,
    healthyVolunteers: false,
    isCystinosisSpecific: true,
  }
  const sc1 = TM.score(cystiTrial, { type: 'interventional', region: 'all', subtype: 'cystinosis_dr_q12h' })
  assert.ok(sc1.pct >= 75)
  assert.equal(sc1.tier, '字段都对得上')

  const sc1b = TM.score(TM.items(cystiTrial, { type: 'interventional', region: 'all', subtype: 'cystinosis_dr_q12h' }))
  assert.equal(sc1b.pct, sc1.pct)
  assert.equal(sc1b.tier, '字段都对得上')

  const healthyTrial = {
    title: 'Phase 1 Safety and Immunogenicity Study of Preventive Vaccine in Healthy Volunteers',
    conditions: ['Healthy Volunteers', 'Cystinosis'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    hasChinaSite: true,
    healthyVolunteers: true,
  }
  const sc2 = TM.score(healthyTrial, { type: 'interventional', region: 'china', subtype: 'all' })
  assert.equal(sc2.pct, 0)
  assert.equal(sc2.tier, '硬性条件不满足')

  const nonCysti = {
    title: 'Study of Drug X in Unrelated Skin Dermatitis Patients',
    conditions: ['Dermatitis'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
  }
  const sc3 = TM.score(nonCysti, { type: 'all', region: 'all', subtype: 'all' })
  assert.equal(sc3.pct, 0)
  assert.equal(sc3.tier, '硬性条件不满足')
})
