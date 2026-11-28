/**
 * 小胱宝 CystiPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实患儿档案写 is_demo = 0 与演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  if (!sandbox.window.DEMO_DATA) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = sandbox.window.DEMO_DATA
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'lab_results', 'ctns_genetic_profiles', 'lcl_cysteine_logs', 'q6h_dose_schedules',
  'corneal_eye_logs', 'fanconi_supplement_logs', 'growth_endocrine_logs',
  'multisystem_screens', 'feelings_logs', 'visit_prep_items', 'trials_matches',
  'viewpoints', 'reports', 'hospitals', 'documents', 'meds', 'profile_facts',
  'section_titles', 'metric_group_titles',
]

export const DEFAULT_METRIC_GROUPS = [
  { key: 'lcl_cysteine', title: '1. 白细胞半胱氨酸靶标（LCL 独立轨道）' },
  { key: 'q6h_medication_rhythm', title: '2. 半胱胺 q6h/q12h 定时给药节律' },
  { key: 'corneal_eye_surface', title: '3. 角膜胱氨酸结晶与滴眼液随访' },
  { key: 'fanconi_tubular', title: '4. 肾性 Fanconi 酸碱与电解质台账' },
  { key: 'polyuria_urine_loss', title: '5. 多尿、尿液丢失与补液追踪' },
  { key: 'renal_function_track', title: '6. 肾小球滤过功能（eGFR 独立轨道）' },
  { key: 'growth_gh_bone', title: '7. 生长发育、生长激素（rhGH）与骨代谢' },
  { key: 'endocrine_thyroid_glucose', title: '8. 甲状腺与糖代谢多系统内分泌随访' },
  { key: 'gi_nutrition_caregiver', title: '9. 喂养耐受、热量强化与家庭夜间照护' },
]

export const DEFAULT_DASH_KEYS = [
  'WBC_CYSTINE_LCL',
  'EGFR_SCHWARTZ',
  'CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE',
  'Q6H_DOSE_TIMING_GRADE',
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category, m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#2b5b84', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, age_label, caregiver_proxy, meta, headline, anchor_date, anchor_label, action_plan, ctns_genotype_raw, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    const insGroupTitle = db.prepare(`INSERT OR REPLACE INTO metric_group_titles
      (profile_key, category, title, ord) VALUES (?,?,?,?)`)
    const insCtns = db.prepare(`INSERT INTO ctns_genetic_profiles
      (profile_key, specimen_date, allele_one_text, allele_two_text, zygosity_text, has_57kb_deletion_note,
       clinical_form_verbatim, parental_carrier_text, genetics_org, report_ref, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insLcl = db.prepare(`INSERT INTO lcl_cysteine_logs
      (profile_key, measured_on, wbc_cystine_val, unit_text, blood_draw_timing, cysteamine_daily_mg_m2,
       assay_method, lab_org, ref_range_verbatim, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1,?)`)
    const insSchedule = db.prepare(`INSERT INTO q6h_dose_schedules
      (profile_key, entry_type, logged_on, end_date, course_kind, title, formulation_mode, slots_text,
       weekly_missed_doses, night_dose_delay_min, q6h_dose_timing_grade, missed_reason_verbatim,
       with_food_verbatim, switch_milestone_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
    const insEye = db.prepare(`INSERT INTO corneal_eye_logs
      (profile_key, logged_on, outdoor_photophobia_events, squint_tearing_shading_note, eyedrop_conc_text,
       eyedrop_daily_instills, bottle_open_expiry_note, exam_device_text, ivcm_crystal_val,
       corneal_crystal_photophobia_grade, crystal_report_verbatim, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insFanconi = db.prepare(`INSERT INTO fanconi_supplement_logs
      (profile_key, logged_on, serum_phosphorus_mmol, serum_bicarbonate_mmol, serum_potassium_mmol,
       daily_urine_volume_l, urine_pcr_mg_mmol, urine_trp_pct, fanconi_tubular_balance_grade,
       citrate_bicarb_note, phosphate_calcitriol_note, polyuria_hydration_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insGrowth = db.prepare(`INSERT INTO growth_endocrine_logs
      (profile_key, logged_on, height_cm, height_mode, weight_kg, scale_device_text, haz_z_val,
       alp_u_l, tsh_miu_l, ft4_pmol_l, hba1c_pct, daily_calorie_kcal_kg, caregiver_night_wakes,
       rhgh_levothyroxine_note, feeding_gi_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insScreen = db.prepare(`INSERT INTO multisystem_screens
      (profile_key, screen_code, screen_name, workflow_state, checked_on, finding_verbatim, dept_org, is_private, ver)
      VALUES (?,?,?,?,?,?,?,0,1)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insMed = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, with_food_text, prescriber, since_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insVisit = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
    const insView = db.prepare(`INSERT INTO viewpoints
      (profile_key, scope, body, author, is_private, ver)
      VALUES (?,?,?,?,0,1)`)
    const insReport = db.prepare(`INSERT INTO reports
      (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,1,?)`)
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on)
      VALUES (?,?,?,?,?,?)`)
    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count,
       evidence_json, status_note, is_saved, user_track_state, saved_on, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,'准备问',?,NULL)`)
    const insFact = db.prepare(`INSERT OR REPLACE INTO profile_facts
      (profile_key, fact_key, fact_value, fact_date, is_private, ver)
      VALUES (?,?,?,?,0,1)`)

    const groups = Array.isArray(seed.METRIC_GROUPS) && seed.METRIC_GROUPS.length ? seed.METRIC_GROUPS : DEFAULT_METRIC_GROUPS

    for (const p of seed.profiles || []) {
      const dashKeys = Array.isArray(p.dashKeys) && p.dashKeys.length ? p.dashKeys : DEFAULT_DASH_KEYS
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.ageLabel ?? null, p.caregiverProxy ?? null,
        p.tag ?? null, p.headline ?? null, p.anchorDate ?? null, p.anchorLabel ?? null,
        p.actionPlan ?? null, p.ctnsGenotypeRaw ?? null,
        JSON.stringify(dashKeys), seed.TODAY, p.isDemo ? 1 : 0,
      )
      groups.forEach((g, idx) => insGroupTitle.run(p.id, g.key, g.title, idx))

      if (p.ctnsRecord && p.ctnsRecord.alleleOneText) {
        const cg = p.ctnsRecord
        insCtns.run(
          p.id, cg.specimenDate ?? null, cg.alleleOneText, cg.alleleTwoText || '',
          cg.zygosityText || '', cg.has57kbDeletionNote ?? null, cg.clinicalFormVerbatim ?? null,
          cg.parentalCarrierText ?? null, cg.geneticsOrg ?? null, cg.reportRef ?? null, seed.TODAY,
        )
        if (cg.zygosityText) insFact.run(p.id, 'ctns_zygosity', cg.zygosityText, seed.TODAY)
      }

      for (const lc of p.lclCysteineLogs || []) {
        insLcl.run(
          p.id, lc.measuredOn, lc.wbcCystineVal ?? null,
          lc.unitText || 'nmol ½-cystine/mg protein', lc.bloodDrawTiming ?? null,
          lc.cysteamineDailyMgM2 ?? null, lc.assayMethod ?? null, lc.labOrg ?? null,
          lc.refRangeVerbatim ?? null, lc.note ?? null, lc.private ? 1 : 0, seed.TODAY,
        )
      }

      for (const tr of p.treatments || []) {
        insSchedule.run(
          p.id, 'course', tr.startDate, tr.endDate ?? null, tr.courseKind || 'other',
          tr.title, tr.formulationMode ?? null, null, null, null, null, null,
          tr.cumulativeNote ?? null, tr.regimenText ?? null, tr.statusText || '进行中',
          tr.org ?? null, tr.note ?? null, tr.private ? 1 : 0, seed.TODAY,
        )
      }

      for (const sc of p.q6hScheduleLogs || []) {
        insSchedule.run(
          p.id, 'schedule', sc.loggedOn, null, null, sc.title ?? null,
          sc.formulationMode ?? null, sc.slotsText ?? null,
          sc.weeklyMissedDoses ?? null, sc.nightDoseDelayMin ?? null,
          sc.q6hDoseTimingGrade ?? null, sc.missedReasonVerbatim ?? null,
          sc.withFoodVerbatim ?? null, sc.switchMilestoneNote ?? null,
          sc.statusText ?? null, sc.org ?? null, sc.note ?? null, sc.private ? 1 : 0, seed.TODAY,
        )
      }

      for (const ey of p.cornealEyeLogs || []) {
        insEye.run(
          p.id, ey.loggedOn, ey.outdoorPhotophobiaEvents ?? null, ey.squintTearingShadingNote ?? null,
          ey.eyedropConcText ?? null, ey.eyedropDailyInstills ?? null, ey.bottleOpenExpiryNote ?? null,
          ey.examDeviceText ?? null, ey.ivcmCrystalVal ?? null, ey.cornealCrystalPhotophobiaGrade ?? null,
          ey.crystalReportVerbatim ?? null, ey.org ?? null, ey.note ?? null, ey.private ? 1 : 0,
        )
      }

      for (const fn of p.fanconiSupplementLogs || []) {
        insFanconi.run(
          p.id, fn.loggedOn, fn.serumPhosphorusMmol ?? null, fn.serumBicarbonateMmol ?? null,
          fn.serumPotassiumMmol ?? null, fn.dailyUrineVolumeL ?? null, fn.urinePcrMgMmol ?? null,
          fn.urineTrpPct ?? null, fn.fanconiTubularBalanceGrade ?? null, fn.citrateBicarbNote ?? null,
          fn.phosphateCalcitriolNote ?? null, fn.polyuriaHydrationNote ?? null,
          fn.org ?? null, fn.note ?? null, fn.private ? 1 : 0,
        )
      }

      for (const ge of p.growthEndocrineLogs || []) {
        insGrowth.run(
          p.id, ge.loggedOn, ge.heightCm ?? null, ge.heightMode || '站位身高',
          ge.weightKg ?? null, ge.scaleDeviceText ?? null, ge.hazZVal ?? null,
          ge.alpUL ?? null, ge.tshMiuL ?? null, ge.ft4PmolL ?? null, ge.hba1cPct ?? null,
          ge.dailyCalorieKcalKg ?? null, ge.caregiverNightWakes ?? null,
          ge.rhghLevothyroxineNote ?? null, ge.feedingGiNote ?? null,
          ge.org ?? null, ge.note ?? null, ge.private ? 1 : 0,
        )
      }

      const screenItems = seed.SCREEN_ITEMS || []
      const screenNameByCode = {}
      screenItems.forEach((it) => { screenNameByCode[it.id] = it.name })
      for (const sRow of p.screens || []) {
        if (Array.isArray(sRow)) {
          insScreen.run(
            p.id, sRow[0], screenNameByCode[sRow[0]] || sRow[0],
            sRow[1] || 'none', sRow[2] ?? null, sRow[3] ?? null, sRow[4] ?? null,
          )
        }
      }

      for (const l of p.labs || []) {
        insLab.run(
          p.id, l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, l.valueText ?? null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null,
          l.org ?? null, l.reportId ?? null, l.private ? 1 : 0, l.note ?? null,
        )
      }

      for (const m of p.meds || []) {
        insMed.run(
          p.id, m.name, m.schedule ?? null, m.withFood ?? null,
          m.prescriber ?? null, m.since ?? null, m.note ?? null, m.private ? 1 : 0,
        )
      }

      for (const v of p.visitPrep || []) {
        insVisit.run(
          p.id, v.kind || 'question', v.content, v.sourceRef ?? null,
          v.selectedForExport === false ? 0 : 1, v.addedOn ?? seed.TODAY, v.answeredOn ?? null, v.private ? 1 : 0,
        )
      }

      for (const f of p.feelings || []) {
        insFeel.run(p.id, f.kind || 'feel', f.notedOn, f.topic ?? null, f.body, f.author ?? '患儿家长', f.private === false ? 0 : 1)
      }

      for (const vp of p.viewpoints || []) {
        insView.run(p.id, vp.scope ?? null, vp.body, vp.author ?? '公开资料摘录')
      }

      for (const r of p.reports || []) {
        insReport.run(p.id, r.reportKey ?? null, r.title, r.kind ?? null, r.reportedOn ?? null, r.sourceState ?? '原件已登记', r.keyFinding ?? null, r.private ? 1 : 0, seed.TODAY)
      }

      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.docType ?? null, d.docDate ?? null, d.state ?? '已登记', d.filePath ?? null, d.private ? 1 : 0, seed.TODAY)
      }

      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, 1, seed.TODAY)
      }

      for (const tr of p.savedTrials || []) {
        insTrial.run(
          p.id, tr.nctId, tr.recordId || `CTGOV:${tr.nctId}`, seed.TODAY,
          tr.tierLabel || '字段都对得上', tr.matchedCount ?? 3, tr.checkedCount ?? 3, tr.unknownCount ?? 1,
          JSON.stringify(tr.evidence || []), tr.statusNote || '登记状态，未核实', seed.TODAY,
        )
      }
    }

    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  return db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all().map((r) => ({
    key: r.key,
    title: r.title,
    category: r.category,
    unit: r.unit,
    decimals: r.decimals,
    chartMode: r.chart_mode,
    discrete: r.chart_mode === 'dots' || r.chart_mode === 'discrete_node',
    changeMode: r.change_mode,
    color: r.color,
    ctcaeTerm: r.ctcae_term,
    note: r.note,
  }))
}

export function readMetricGroups(db) {
  const rows = db.prepare('SELECT DISTINCT category, title, ord FROM metric_group_titles ORDER BY ord, rowid').all()
  if (!rows.length) return DEFAULT_METRIC_GROUPS
  const seen = new Set()
  const out = []
  for (const r of rows) {
    if (seen.has(r.category)) continue
    seen.add(r.category)
    out.push({ key: r.category, title: r.title })
  }
  return out
}

export function readSubject(db, profileKey) {
  const s = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!s) return null
  const parseJson = (str, fallback) => { try { return str ? JSON.parse(str) : fallback } catch { return fallback } }
  const genoRow = db.prepare('SELECT * FROM ctns_genetic_profiles WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(profileKey)
  const ctnsRecord = genoRow ? {
    specimenDate: genoRow.specimen_date,
    alleleOneText: genoRow.allele_one_text,
    alleleTwoText: genoRow.allele_two_text,
    zygosityText: genoRow.zygosity_text,
    has57kbDeletionNote: genoRow.has_57kb_deletion_note,
    clinicalFormVerbatim: genoRow.clinical_form_verbatim,
    parentalCarrierText: genoRow.parental_carrier_text,
    geneticsOrg: genoRow.genetics_org,
    reportRef: genoRow.report_ref,
  } : null

  const lclCysteineLogs = db.prepare('SELECT * FROM lcl_cysteine_logs WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    measuredOn: r.measured_on,
    wbcCystineVal: r.wbc_cystine_val,
    unitText: r.unit_text,
    bloodDrawTiming: r.blood_draw_timing,
    cysteamineDailyMgM2: r.cysteamine_daily_mg_m2,
    assayMethod: r.assay_method,
    labOrg: r.lab_org,
    refRangeVerbatim: r.ref_range_verbatim,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const treatments = db.prepare("SELECT * FROM q6h_dose_schedules WHERE profile_key = ? AND entry_type = 'course' ORDER BY logged_on, rowid").all(profileKey).map((r) => ({
    id: r.id,
    courseKind: r.course_kind,
    title: r.title,
    regimenText: r.switch_milestone_note,
    startDate: r.logged_on,
    endDate: r.end_date,
    formulationMode: r.formulation_mode,
    cumulativeNote: r.with_food_verbatim,
    statusText: r.status_text,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const q6hScheduleLogs = db.prepare("SELECT * FROM q6h_dose_schedules WHERE profile_key = ? AND entry_type = 'schedule' ORDER BY logged_on, rowid").all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    title: r.title,
    formulationMode: r.formulation_mode,
    slotsText: r.slots_text,
    weeklyMissedDoses: r.weekly_missed_doses,
    nightDoseDelayMin: r.night_dose_delay_min,
    q6hDoseTimingGrade: r.q6h_dose_timing_grade,
    missedReasonVerbatim: r.missed_reason_verbatim,
    withFoodVerbatim: r.with_food_verbatim,
    switchMilestoneNote: r.switch_milestone_note,
    statusText: r.status_text,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const cornealEyeLogs = db.prepare('SELECT * FROM corneal_eye_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    outdoorPhotophobiaEvents: r.outdoor_photophobia_events,
    squintTearingShadingNote: r.squint_tearing_shading_note,
    eyedropConcText: r.eyedrop_conc_text,
    eyedropDailyInstills: r.eyedrop_daily_instills,
    bottleOpenExpiryNote: r.bottle_open_expiry_note,
    examDeviceText: r.exam_device_text,
    ivcmCrystalVal: r.ivcm_crystal_val,
    cornealCrystalPhotophobiaGrade: r.corneal_crystal_photophobia_grade,
    crystalReportVerbatim: r.crystal_report_verbatim,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const fanconiSupplementLogs = db.prepare('SELECT * FROM fanconi_supplement_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    serumPhosphorusMmol: r.serum_phosphorus_mmol,
    serumBicarbonateMmol: r.serum_bicarbonate_mmol,
    serumPotassiumMmol: r.serum_potassium_mmol,
    dailyUrineVolumeL: r.daily_urine_volume_l,
    urinePcrMgMmol: r.urine_pcr_mg_mmol,
    urineTrpPct: r.urine_trp_pct,
    fanconiTubularBalanceGrade: r.fanconi_tubular_balance_grade,
    citrateBicarbNote: r.citrate_bicarb_note,
    phosphateCalcitriolNote: r.phosphate_calcitriol_note,
    polyuriaHydrationNote: r.polyuria_hydration_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const growthEndocrineLogs = db.prepare('SELECT * FROM growth_endocrine_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    heightCm: r.height_cm,
    heightMode: r.height_mode,
    weightKg: r.weight_kg,
    scaleDeviceText: r.scale_device_text,
    hazZVal: r.haz_z_val,
    alpUL: r.alp_u_l,
    tshMiuL: r.tsh_miu_l,
    ft4PmolL: r.ft4_pmol_l,
    hba1cPct: r.hba1c_pct,
    dailyCalorieKcalKg: r.daily_calorie_kcal_kg,
    caregiverNightWakes: r.caregiver_night_wakes,
    rhghLevothyroxineNote: r.rhgh_levothyroxine_note,
    feedingGiNote: r.feeding_gi_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const multisystemScreens = db.prepare('SELECT * FROM multisystem_screens WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    screenCode: r.screen_code,
    screenName: r.screen_name,
    workflowState: r.workflow_state,
    checkedOn: r.checked_on,
    findingVerbatim: r.finding_verbatim,
    deptOrg: r.dept_org,
    private: Boolean(r.is_private),
  }))
  const screens = multisystemScreens.map((ms) => [ms.screenCode, ms.workflowState, ms.checkedOn || '—', ms.findingVerbatim || '—', ms.deptOrg || '—'])

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    metricKey: r.metric_key,
    date: r.measured_on,
    carePhase: r.care_phase,
    value: r.value,
    valueText: r.value_text,
    unit: r.unit,
    refLow: r.ref_low,
    refHigh: r.ref_high,
    method: r.method,
    org: r.org,
    reportId: r.report_id,
    private: Boolean(r.is_private),
    note: r.note,
  }))

  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    schedule: r.schedule_text,
    withFood: r.with_food_text,
    prescriber: r.prescriber,
    since: r.since_on,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.item_kind,
    content: r.content,
    sourceRef: r.source_ref,
    selectedForExport: Boolean(r.selected_for_export),
    addedOn: r.added_on,
    answeredOn: r.answered_on,
    private: Boolean(r.is_private),
  }))

  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? ORDER BY noted_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.kind,
    notedOn: r.noted_on,
    topic: r.topic,
    body: r.body,
    author: r.author,
    private: Boolean(r.is_private),
  }))

  const viewpoints = db.prepare('SELECT * FROM viewpoints WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    scope: r.scope,
    body: r.body,
    author: r.author,
    private: Boolean(r.is_private),
  }))

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? ORDER BY reported_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    reportKey: r.report_key,
    title: r.title,
    kind: r.kind,
    reportedOn: r.reported_on,
    sourceState: r.source_state,
    keyFinding: r.key_finding,
    private: Boolean(r.is_private),
  }))

  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY doc_date DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    docType: r.doc_type,
    docDate: r.doc_date,
    state: r.state,
    filePath: r.file_path,
    private: Boolean(r.is_private),
  }))

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    dept: r.dept,
    contact: r.contact,
  }))

  const savedTrials = db.prepare('SELECT * FROM trials_matches WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    nctId: r.nct_id,
    recordId: r.record_id,
    snapshotDate: r.snapshot_date,
    tierLabel: r.tier_label,
    matchedCount: r.matched_count,
    checkedCount: r.checked_count,
    unknownCount: r.unknown_count,
    evidence: parseJson(r.evidence_json, []),
    statusNote: r.status_note,
    userTrackState: r.user_track_state,
    savedOn: r.saved_on,
  }))

  const profile = {
    id: s.profile_key,
    name: s.name,
    ageYears: s.age_years,
    ageLabel: s.age_label || '',
    caregiverProxy: s.caregiver_proxy || '',
    tag: s.meta || '',
    headline: s.headline || '',
    anchorDate: s.anchor_date,
    anchorLabel: s.anchor_label || '',
    actionPlan: s.action_plan,
    ctnsGenotypeRaw: s.ctns_genotype_raw || '',
    dashKeys: parseJson(s.dash_keys, DEFAULT_DASH_KEYS),
    isDemo: Boolean(s.is_demo),
    ctnsRecord,
    lclCysteineLogs,
    treatments,
    q6hScheduleLogs,
    cornealEyeLogs,
    fanconiSupplementLogs,
    growthEndocrineLogs,
    multisystemScreens,
    screens,
    labs,
    meds,
    visitPrep,
    feelings,
    viewpoints,
    reports,
    docs,
    hospitals,
    savedTrials,
  }
  profile.privateCount = countPrivateRecords(profile)
  return profile
}

export function readBootstrap(db) {
  const keys = db.prepare('SELECT profile_key FROM subjects ORDER BY is_demo DESC, rowid ASC').all().map((r) => r.profile_key)
  const profiles = keys.map((k) => readSubject(db, k)).filter(Boolean)
  const seed = (() => { try { return loadDemoSeed() } catch { return { TODAY: '2026-11-28' } } })()
  return {
    TODAY: seed.TODAY || '2026-11-28',
    METRIC_DEFS: readMetricDefs(db),
    METRIC_GROUPS: readMetricGroups(db),
    profiles,
  }
}

export function bootstrapForExit(db, exit = 'export') {
  const raw = readBootstrap(db)
  if (exit === 'raw') return raw
  return stripPrivateFromBootstrap(raw)
}

export function readDerivedStatus(db, profileKey, today = '2026-11-28') {
  const p = readSubject(db, profileKey)
  if (!p) return null
  const publicLabs = filterPublicRecords(p.labs)
  const latestByKey = {}
  for (const l of publicLabs) latestByKey[l.metricKey] = l
  const anchorDays = p.anchorDate ? Math.round((Date.parse(today + 'T00:00:00') - Date.parse(p.anchorDate + 'T00:00:00')) / 86400000) : null
  return {
    profileKey: p.id,
    name: p.name,
    anchorDate: p.anchorDate,
    anchorDays,
    privateCount: countPrivateRecords(p),
    latest: latestByKey,
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, age_label, caregiver_proxy, meta, is_demo, created_on FROM subjects ORDER BY is_demo DESC, rowid ASC').all()
}

export function createSubject(db, input = {}) {
  const name = String(input.name || '').trim()
  if (!name) throw new Error('患儿姓名/称呼不能为空')
  const key = String(input.profileKey || ('cystinosis-' + Date.now().toString(36))).replace(/[^a-zA-Z0-9_-]/g, '')
  const today = new Date().toISOString().slice(0, 10)
  const ageYears = input.ageYears != null && input.ageYears !== '' ? Number(input.ageYears) : null
  const ageLabel = String(input.ageLabel || (Number.isFinite(ageYears) ? `${ageYears} 岁` : '')).trim() || null
  const caregiverProxy = String(input.caregiverProxy || '患儿家长').trim()
  const meta = String(input.meta || input.tag || '新建胱氨酸贮积症家长代记随访档案').trim()
  const headline = String(input.headline || `${name} 的本机家长代记胱氨酸贮积症随访档案，可陆续登记 CTNS 基因原文、白细胞半胱氨酸 LCL 与 eGFR 双轨、半胱胺 q6h/q12h 给药时刻表、眼表并置记录与 Fanconi 补充台账。`).trim()
  const anchorDate = input.anchorDate ? String(input.anchorDate).trim() : today
  const anchorLabel = String(input.anchorLabel || '首次建档随访起点').trim()

  db.prepare(`INSERT INTO subjects
    (profile_key, name, age_years, age_label, caregiver_proxy, meta, headline, anchor_date, anchor_label, action_plan, ctns_genotype_raw, dash_keys, created_on, is_demo)
    VALUES (?,?,?,?,?,?,?,?,?,NULL,?,?,?,0)`)
    .run(key, name, Number.isFinite(ageYears) ? ageYears : null, ageLabel, caregiverProxy, meta, headline, anchorDate, anchorLabel, input.ctnsGenotypeRaw ?? null, JSON.stringify(DEFAULT_DASH_KEYS), today)

  const insGroupTitle = db.prepare('INSERT OR REPLACE INTO metric_group_titles (profile_key, category, title, ord) VALUES (?,?,?,?)')
  DEFAULT_METRIC_GROUPS.forEach((g, idx) => insGroupTitle.run(key, g.key, g.title, idx))

  if (input.alleleOneText || input.alleleTwoText || input.zygosityText) {
    db.prepare(`INSERT INTO ctns_genetic_profiles
      (profile_key, specimen_date, allele_one_text, allele_two_text, zygosity_text, clinical_form_verbatim, parental_carrier_text, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
      .run(
        key, anchorDate,
        String(input.alleleOneText || '待补充 CTNS 等位基因 1 原文'),
        String(input.alleleTwoText || '待补充 CTNS 等位基因 2 原文'),
        String(input.zygosityText || 'CTNS 基因报告原文待核'),
        input.clinicalFormVerbatim ?? null,
        input.parentalCarrierText ?? null,
        today,
      )
  }
  return { ok: true, profileKey: key, profile: readSubject(db, key) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const row = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!row) throw new Error('档案不存在：' + key)
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    const batches = db.prepare('SELECT id FROM import_batches WHERE profile_key = ?').all(key).map((b) => b.id)
    for (const bid of batches) {
      db.prepare('DELETE FROM import_conflicts WHERE batch_id = ?').run(bid)
      db.prepare('DELETE FROM import_candidates WHERE batch_id = ?').run(bid)
    }
    db.prepare('DELETE FROM import_batches WHERE profile_key = ?').run(key)
    db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(key)
    db.exec('COMMIT')
    return { ok: true, deleted: key }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function saveHospital(db, input = {}) {
  const key = String(input.profileKey || '').trim()
  const name = String(input.name || '').trim()
  if (!key || !name) throw new Error('缺少 profileKey 或医院名称')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,1,?)')
    .run(key, name, input.dept ? String(input.dept).trim() : null, input.contact ? String(input.contact).trim() : null, today)
  return { ok: true, id: Number(info.lastInsertRowid) }
}

export function addRecord(db, input = {}) {
  const kind = String(input.kind || '').trim()
  const key = String(input.profileKey || '').trim()
  const p = input.payload || {}
  if (!key) throw new Error('缺少 profileKey')
  if (!db.prepare('SELECT 1 FROM subjects WHERE profile_key = ?').get(key)) throw new Error('档案不存在：' + key)
  const today = new Date().toISOString().slice(0, 10)

  if (kind === 'lab') {
    const metricKey = String(p.metricKey || '').trim()
    if (!metricKey) throw new Error('缺少指标代码 metricKey')
    const val = p.value !== undefined && p.value !== null && p.value !== '' ? Number(p.value) : null
    const info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, metricKey, p.date || today, p.carePhase || '随访期',
        Number.isFinite(val) ? val : null, p.valueText ?? null, p.unit ?? null,
        p.refLow != null ? Number(p.refLow) : null, p.refHigh != null ? Number(p.refHigh) : null,
        p.method || '手工登记', p.org || '家长代记', p.reportId ?? null, p.private ? 1 : 0, p.note ?? null,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'treatment') {
    const title = String(p.title || '').trim()
    if (!title) throw new Error('干预/用药事件名称不能为空')
    const info = db.prepare(`INSERT INTO q6h_dose_schedules
      (profile_key, entry_type, logged_on, end_date, course_kind, title, formulation_mode,
       with_food_verbatim, switch_milestone_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,'course',?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.startDate || today, p.endDate || null, p.courseKind || 'other',
        title, p.formulationMode ?? null, p.cumulativeNote ?? null,
        p.regimenText ?? null, p.statusText || '进行中', p.org || '家长代记', p.note ?? null,
        p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'lcl_cysteine') {
    const info = db.prepare(`INSERT INTO lcl_cysteine_logs
      (profile_key, measured_on, wbc_cystine_val, unit_text, blood_draw_timing, cysteamine_daily_mg_m2,
       assay_method, lab_org, ref_range_verbatim, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.measuredOn || today,
        p.wbcCystineVal != null && p.wbcCystineVal !== '' ? Number(p.wbcCystineVal) : null,
        p.unitText || 'nmol ½-cystine/mg protein',
        p.bloodDrawTiming ?? '谷值（下次给药前采血）',
        p.cysteamineDailyMgM2 != null && p.cysteamineDailyMgM2 !== '' ? Number(p.cysteamineDailyMgM2) : null,
        p.assayMethod ?? null, p.labOrg ?? null, p.refRangeVerbatim ?? null, p.note ?? null,
        p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'q6h_schedule') {
    const info = db.prepare(`INSERT INTO q6h_dose_schedules
      (profile_key, entry_type, logged_on, title, formulation_mode, slots_text,
       weekly_missed_doses, night_dose_delay_min, q6h_dose_timing_grade, missed_reason_verbatim,
       with_food_verbatim, switch_milestone_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,'schedule',?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.loggedOn || today, p.title ?? null, p.formulationMode || '速释胶囊 q6h（06/12/18/00）',
        p.slotsText ?? null,
        p.weeklyMissedDoses != null && p.weeklyMissedDoses !== '' ? Number(p.weeklyMissedDoses) : null,
        p.nightDoseDelayMin != null && p.nightDoseDelayMin !== '' ? Number(p.nightDoseDelayMin) : null,
        p.q6hDoseTimingGrade != null && p.q6hDoseTimingGrade !== '' ? Number(p.q6hDoseTimingGrade) : null,
        p.missedReasonVerbatim ?? null, p.withFoodVerbatim ?? null, p.switchMilestoneNote ?? null,
        p.statusText ?? '家长原始记录', p.org ?? '家长代记', p.note ?? null,
        p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'corneal_eye') {
    const info = db.prepare(`INSERT INTO corneal_eye_logs
      (profile_key, logged_on, outdoor_photophobia_events, squint_tearing_shading_note, eyedrop_conc_text,
       eyedrop_daily_instills, bottle_open_expiry_note, exam_device_text, ivcm_crystal_val,
       corneal_crystal_photophobia_grade, crystal_report_verbatim, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today,
        p.outdoorPhotophobiaEvents != null && p.outdoorPhotophobiaEvents !== '' ? Number(p.outdoorPhotophobiaEvents) : null,
        p.squintTearingShadingNote ?? null, p.eyedropConcText ?? null,
        p.eyedropDailyInstills != null && p.eyedropDailyInstills !== '' ? Number(p.eyedropDailyInstills) : null,
        p.bottleOpenExpiryNote ?? null, p.examDeviceText ?? null,
        p.ivcmCrystalVal != null && p.ivcmCrystalVal !== '' ? Number(p.ivcmCrystalVal) : null,
        p.cornealCrystalPhotophobiaGrade != null && p.cornealCrystalPhotophobiaGrade !== '' ? Number(p.cornealCrystalPhotophobiaGrade) : null,
        p.crystalReportVerbatim ?? null, p.org ?? '家长代记', p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'fanconi_supplement') {
    const info = db.prepare(`INSERT INTO fanconi_supplement_logs
      (profile_key, logged_on, serum_phosphorus_mmol, serum_bicarbonate_mmol, serum_potassium_mmol,
       daily_urine_volume_l, urine_pcr_mg_mmol, urine_trp_pct, fanconi_tubular_balance_grade,
       citrate_bicarb_note, phosphate_calcitriol_note, polyuria_hydration_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today,
        p.serumPhosphorusMmol != null && p.serumPhosphorusMmol !== '' ? Number(p.serumPhosphorusMmol) : null,
        p.serumBicarbonateMmol != null && p.serumBicarbonateMmol !== '' ? Number(p.serumBicarbonateMmol) : null,
        p.serumPotassiumMmol != null && p.serumPotassiumMmol !== '' ? Number(p.serumPotassiumMmol) : null,
        p.dailyUrineVolumeL != null && p.dailyUrineVolumeL !== '' ? Number(p.dailyUrineVolumeL) : null,
        p.urinePcrMgMmol != null && p.urinePcrMgMmol !== '' ? Number(p.urinePcrMgMmol) : null,
        p.urineTrpPct != null && p.urineTrpPct !== '' ? Number(p.urineTrpPct) : null,
        p.fanconiTubularBalanceGrade != null && p.fanconiTubularBalanceGrade !== '' ? Number(p.fanconiTubularBalanceGrade) : null,
        p.citrateBicarbNote ?? null, p.phosphateCalcitriolNote ?? null, p.polyuriaHydrationNote ?? null,
        p.org ?? '家长代记', p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'growth_endocrine') {
    const info = db.prepare(`INSERT INTO growth_endocrine_logs
      (profile_key, logged_on, height_cm, height_mode, weight_kg, scale_device_text, haz_z_val,
       alp_u_l, tsh_miu_l, ft4_pmol_l, hba1c_pct, daily_calorie_kcal_kg, caregiver_night_wakes,
       rhgh_levothyroxine_note, feeding_gi_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today,
        p.heightCm != null && p.heightCm !== '' ? Number(p.heightCm) : null,
        p.heightMode || '站位身高',
        p.weightKg != null && p.weightKg !== '' ? Number(p.weightKg) : null,
        p.scaleDeviceText ?? null,
        p.hazZVal != null && p.hazZVal !== '' ? Number(p.hazZVal) : null,
        p.alpUL != null && p.alpUL !== '' ? Number(p.alpUL) : null,
        p.tshMiuL != null && p.tshMiuL !== '' ? Number(p.tshMiuL) : null,
        p.ft4PmolL != null && p.ft4PmolL !== '' ? Number(p.ft4PmolL) : null,
        p.hba1cPct != null && p.hba1cPct !== '' ? Number(p.hba1cPct) : null,
        p.dailyCalorieKcalKg != null && p.dailyCalorieKcalKg !== '' ? Number(p.dailyCalorieKcalKg) : null,
        p.caregiverNightWakes != null && p.caregiverNightWakes !== '' ? Number(p.caregiverNightWakes) : null,
        p.rhghLevothyroxineNote ?? null, p.feedingGiNote ?? null,
        p.org ?? '家长代记', p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'visit_prep') {
    const content = String(p.content || '').trim()
    if (!content) throw new Error('复诊问题内容不能为空')
    const info = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,1,?,NULL,?,1)`)
      .run(key, p.itemKind || 'question', content, p.sourceRef ?? null, p.addedOn || today, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'feeling') {
    const body = String(p.body || '').trim()
    if (!body) throw new Error('感受内容不能为空')
    const info = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
      .run(key, p.kind || 'feel', p.notedOn || today, p.topic ?? null, body, p.author || '患儿家长', p.private === false ? 0 : 1)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'med') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('药物名称不能为空')
    const info = db.prepare('INSERT INTO meds (profile_key, name, schedule_text, with_food_text, prescriber, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,?,?,1)')
      .run(key, name, p.schedule ?? null, p.withFood ?? null, p.prescriber ?? null, p.since || today, p.note ?? null, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'doc') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('文件名称不能为空')
    const info = db.prepare('INSERT INTO documents (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on) VALUES (?,?,?,?,?,?,?,?)')
      .run(key, name, p.docType || '检查报告原件', p.docDate || today, p.state || '已登记', p.filePath ?? null, p.private ? 1 : 0, today)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  throw new Error('不支持的记录类型：' + kind)
}
