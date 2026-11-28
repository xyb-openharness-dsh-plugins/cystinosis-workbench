import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, readBootstrap, createSubject, deleteSubject, addRecord, saveHospital } from '../lib/db.mjs'

test('SQLite 演示播种、建档、新增胱氨酸贮积症双轨/q6h记录与删档闭环', () => {
  const db = openStore(':memory:')
  try {
    const seeded = seedDemoData(db)
    assert.equal(seeded.skipped, false)
    assert.equal(seeded.profiles, 2)

    const boot = readBootstrap(db)
    assert.equal(boot.METRIC_GROUPS.length, 9)
    assert.ok(boot.METRIC_DEFS.length >= 22)
    assert.equal(boot.profiles[0].id, 'profile-a')
    assert.ok(boot.profiles[0].name.includes('王小辰'))
    assert.ok(boot.profiles[1].name.includes('赵小溪'))
    assert.ok(boot.profiles[0].ctnsRecord.alleleOneText.includes('c.922G>A'))
    assert.ok(boot.profiles[1].ctnsRecord.alleleOneText.includes('57-kb'))
    assert.ok(boot.profiles[0].labs.length >= 120)
    assert.ok(boot.profiles[1].labs.length >= 120)

    const dotsKeys = boot.METRIC_DEFS.filter((m) => m.chartMode === 'dots').map((m) => m.key).sort()
    assert.deepEqual(dotsKeys, [
      'CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE',
      'FANCONI_TUBULAR_BALANCE_GRADE',
      'Q6H_DOSE_TIMING_GRADE',
    ])

    const created = createSubject(db, {
      name: '陈小安',
      ageYears: 3,
      ageLabel: '3 岁 2 个月',
      caregiverProxy: '陈妈妈',
      tag: 'CTNS 复合杂合 · 家长代记',
      alleleOneText: 'CTNS c.922G>A',
      alleleTwoText: 'CTNS c.18_21delGACT',
      zygosityText: '复合杂合变异',
    })
    assert.equal(created.ok, true)

    const r1 = addRecord(db, { kind: 'lab', profileKey: created.profileKey, payload: { metricKey: 'WBC_CYSTINE_LCL', value: 0.92, unit: 'nmol ½-cystine/mg protein' } })
    assert.equal(r1.ok, true)
    const r2 = addRecord(db, { kind: 'treatment', profileKey: created.profileKey, payload: { courseKind: 'cysteamine_dr_q12h', title: '平稳切换缓释半胱胺 q12h', startDate: '2026-11-20' } })
    assert.equal(r2.ok, true)
    const r3 = addRecord(db, { kind: 'q6h_schedule', profileKey: created.profileKey, payload: { formulationMode: '速释胶囊 q6h', weeklyMissedDoses: 1, nightDoseDelayMin: 20, q6hDoseTimingGrade: 1 } })
    assert.equal(r3.ok, true)
    const r4 = addRecord(db, { kind: 'corneal_eye', profileKey: created.profileKey, payload: { outdoorPhotophobiaEvents: 2, eyedropDailyInstills: 6, ivcmCrystalVal: 7.5, cornealCrystalPhotophobiaGrade: 1 } })
    assert.equal(r4.ok, true)
    const r5 = addRecord(db, { kind: 'fanconi_supplement', profileKey: created.profileKey, payload: { serumPhosphorusMmol: 1.16, serumBicarbonateMmol: 21.8, serumPotassiumMmol: 4.0, dailyUrineVolumeL: 1.35, fanconiTubularBalanceGrade: 1 } })
    assert.equal(r5.ok, true)
    const r6 = saveHospital(db, { profileKey: created.profileKey, name: '国家儿童医学中心', dept: '小儿肾脏科与眼科角膜组' })
    assert.equal(r6.ok, true)

    const del = deleteSubject(db, created.profileKey)
    assert.equal(del.ok, true)
  } finally {
    closeStore(db)
  }
})
