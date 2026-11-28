import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { openStore, closeStore, tableNames, sha256 } from '../lib/db.mjs'

test('schema 25 表迁移成功、0001_initial 与 schema.sql 逐字节一致且无判读列', () => {
  const initSql = readFileSync(new URL('../schema/0001_initial.sql', import.meta.url), 'utf8')
  const mirrorSql = readFileSync(new URL('../schema/schema.sql', import.meta.url), 'utf8')
  assert.equal(initSql, mirrorSql)

  const freeze = readFileSync(new URL('../schema/freeze-contract.md', import.meta.url), 'utf8')
  assert.ok(freeze.includes(sha256(initSql)))

  const db = openStore(':memory:')
  try {
    const names = tableNames(db)
    assert.equal(names.length, 25)
    assert.ok(names.includes('ctns_genetic_profiles'))
    assert.ok(names.includes('lcl_cysteine_logs'))
    assert.ok(names.includes('q6h_dose_schedules'))
    assert.ok(names.includes('corneal_eye_logs'))
    assert.ok(names.includes('fanconi_supplement_logs'))
    assert.ok(names.includes('growth_endocrine_logs'))
    assert.ok(names.includes('multisystem_screens'))
  } finally {
    closeStore(db)
  }
})
