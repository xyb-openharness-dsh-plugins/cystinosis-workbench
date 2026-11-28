/**
 * MinerU 六部件（胱氨酸贮积症 · 小胱宝 CystiPal 版）：
 * 导入 → 队列 → 解析 → 候选（in_use=0）→ 人工核对入库 → 重复冲突分流。
 * Token 解析严格遵守「密钥文件先于环境变量」优先级；不落数据库、不进日志。
 */
import { readFileSync as readFileSyncFn, writeFileSync as writeFileSyncFn, mkdirSync, chmodSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { readZip } from '../lib/zip.js'

export const MINERU_TOKEN_URL = 'https://mineru.net/apiManage/token'
export const SECRETS_FILE = '.secrets/mineru-token'

export function defaultTokenFile() {
  return join(homedir(), '.cystinosis-workbench', 'mineru-token')
}

export function resolveToken({ readFileFn, env, tokenFile } = {}) {
  return resolveMineruToken({ readFileFn, env, tokenFile })
}

export function resolveMineruToken({ readFileFn, env, tokenFile } = {}) {
  const read = readFileFn || ((p) => { try { return readFileSyncFn(p, 'utf8') } catch { return null } })
  const secretFile = tokenFile || defaultTokenFile()
  const fromFile = read(secretFile)
  if (fromFile && typeof fromFile === 'string' && fromFile.trim()) return { source: 'file', token: fromFile.trim() }
  const fromEnv = env?.MINERU_TOKEN ?? process.env.MINERU_TOKEN
  if (fromEnv && String(fromEnv).trim()) return { source: 'env', token: String(fromEnv).trim() }
  return null
}

export function saveMineruToken(token, { writeFileFn, tokenFile } = {}) {
  const t = String(token || '').trim()
  if (!t) return { saved: false, reason: 'empty-token' }
  if (t.length > 4096) return { saved: false, reason: 'token-too-long' }
  const file = tokenFile || defaultTokenFile()
  const write = writeFileFn || ((p, s) => {
    mkdirSync(join(file, '..'), { recursive: true })
    writeFileSyncFn(p, s, 'utf8')
    try { chmodSync(p, 0o600) } catch { /* 权限收紧失败不阻塞 */ }
    return true
  })
  write(file, t)
  return { saved: true, path: file }
}

export function importFiles(files, { maxBytes = 50 * 1024 * 1024 } = {}) {
  const supported = ['.txt', '.md', '.csv', '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.docx', '.xlsx']
  const accepted = []
  const rejected = []
  for (const f of files || []) {
    const name = String(f?.name || '')
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase()
    if (!supported.includes(ext)) rejected.push({ name, reason: 'unsupported-type' })
    else if ((f?.size ?? 0) > maxBytes) rejected.push({ name, reason: 'too-large' })
    else accepted.push({ name, ext, size: f?.size ?? null, localOnly: ['.txt', '.md', '.csv'].includes(ext) })
  }
  return { batchId: 'batch-' + Date.now().toString(36), accepted, rejected }
}

export function enqueue(batch) {
  const jobs = (batch?.accepted || []).map((f, i) => ({
    jobId: `${batch.batchId}-${i}`,
    file: f.name,
    channel: f.localOnly ? 'local' : 'mineru-cloud',
    status: f.localOnly ? 'ready' : 'queued',
  }))
  return { batchId: batch?.batchId ?? null, jobs }
}

export function parseJob(job, { token } = {}) {
  if (job.channel === 'mineru-cloud' && !token) {
    return { ...job, status: 'needsSetup', reason: 'MINERU_TOKEN 未配置（设置页填 Token 后启用云解析）', tokenUrl: MINERU_TOKEN_URL }
  }
  return { ...job, status: job.status === 'ready' || token ? 'parsing' : job.status }
}

const NUM = /^[<>≥≤+-]?\s*\d+(?:\.\d+)?$/

export const METRIC_DICT = [
  { code: 'WBC_CYSTINE_LCL', names: ['白细胞半胱氨酸', '白细胞胱氨酸', 'LCL', 'WBC cystine', 'WBC_CYSTINE_LCL'] },
  { code: 'CYSTEAMINE_DAILY_DOSE', names: ['半胱胺日剂量', '半胱胺体表面积剂量', 'Cysteamine剂量', 'CYSTEAMINE_DAILY_DOSE'] },
  { code: 'Q6H_DOSE_TIMING_GRADE', names: ['半胱胺定时给药分级', '给药准点分级', 'Q6H_DOSE_TIMING_GRADE'] },
  { code: 'WEEKLY_MISSED_DOSES', names: ['每周漏服次数', '周漏服次数', '漏服次数', 'WEEKLY_MISSED_DOSES'] },
  { code: 'NIGHT_DOSE_DELAY_MIN', names: ['夜间给药延迟', '凌晨给药延迟', 'NIGHT_DOSE_DELAY_MIN'] },
  { code: 'CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE', names: ['角膜结晶与畏光分级', '角膜结晶畏光分级', 'CORNEAL_CRYSTAL_PHOTOPHOBIA_GRADE'] },
  { code: 'IVCM_CRYSTAL_SCORE', names: ['角膜共聚焦结晶分值', 'IVCM评分', 'IVCM结晶评分', 'IVCM', 'IVCM_CRYSTAL_SCORE'] },
  { code: 'EYEDROP_DAILY_INSTILLS', names: ['滴眼液每日点眼频次', '每日点眼次数', '半胱胺滴眼液频次', 'EYEDROP_DAILY_INSTILLS'] },
  { code: 'OUTDOOR_PHOTOPHOBIA_EVENTS', names: ['户外畏光次数', '户外畏光', 'OUTDOOR_PHOTOPHOBIA_EVENTS'] },
  { code: 'SERUM_PHOSPHORUS', names: ['血清磷', '血磷', '无机磷', 'SERUM_PHOSPHORUS'] },
  { code: 'SERUM_BICARBONATE', names: ['碳酸氢根', '血清碳酸氢盐', 'HCO3-', 'HCO3', 'SERUM_BICARBONATE'] },
  { code: 'SERUM_POTASSIUM', names: ['血清钾', '血钾', 'SERUM_POTASSIUM'] },
  { code: 'FANCONI_TUBULAR_BALANCE_GRADE', names: ['Fanconi小管平衡分级', '肾小管平衡分级', 'FANCONI_TUBULAR_BALANCE_GRADE'] },
  { code: 'DAILY_URINE_VOLUME', names: ['24小时尿量', '每日尿量', '日尿量', 'DAILY_URINE_VOLUME'] },
  { code: 'URINE_PROTEIN_CR_RATIO', names: ['尿蛋白/肌酐比值', '尿蛋白肌酐比', 'uPCR', 'UPCR', 'URINE_PROTEIN_CR_RATIO'] },
  { code: 'URINE_PHOSPHATE_TRP', names: ['肾小管磷重吸收率', 'TRP', 'URINE_PHOSPHATE_TRP'] },
  { code: 'EGFR_SCHWARTZ', names: ['估算肾小球滤过率', 'eGFR', 'Schwartz eGFR', 'EGFR_SCHWARTZ'] },
  { code: 'SERUM_CREATININE', names: ['血清肌酐', '血肌酐', 'SCr', 'SERUM_CREATININE'] },
  { code: 'SERUM_CYSTATIN_C', names: ['血清胱抑素C', '胱抑素C', 'CysC', 'SERUM_CYSTATIN_C'] },
  { code: 'HEIGHT_CM', names: ['站位身高', '卧位身长', '身高', '身长', 'HEIGHT_CM'] },
  { code: 'WEIGHT_KG', names: ['清晨空腹体重', '体重', 'WEIGHT_KG'] },
  { code: 'HAZ_ZSCORE', names: ['年龄别身高Z值', '身高HAZ', 'HAZ', 'HAZ_ZSCORE'] },
  { code: 'ALP_BONE_MARKER', names: ['碱性磷酸酶', 'ALP', 'ALP_BONE_MARKER'] },
  { code: 'SERUM_TSH', names: ['促甲状腺激素', '血清TSH', 'TSH', 'SERUM_TSH'] },
  { code: 'SERUM_FT4', names: ['游离甲状腺素', '血清FT4', 'FT4', 'SERUM_FT4'] },
  { code: 'HBA1C_PCT', names: ['糖化血红蛋白', 'HbA1c', 'HBA1C_PCT'] },
  { code: 'DAILY_CALORIE_INTAKE', names: ['每日热卡摄入', '日热卡', 'DAILY_CALORIE_INTAKE'] },
  { code: 'CAREGIVER_NIGHT_WAKES', names: ['夜间起夜次数', '家长夜间醒来次数', 'CAREGIVER_NIGHT_WAKES'] },
]

export function parseLocalText(text, { dateHint } = {}) {
  const out = []
  let currentDate = dateHint ?? null
  const lines = String(text || '').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const dm = line.match(/(\d{4}[-/年]\d{1,2}[-/月]\d{1,2})/)
    if (dm) {
      const parts = dm[1].replace(/年|月|\//g, '-').replace(/日/g, '').split('-')
      currentDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
    }
    for (const entry of METRIC_DICT) {
      let matchedLine = false
      for (const name of entry.names) {
        const re = new RegExp('(?:^|\\s|｜|\\|)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[:：\\s]\\s*([<>≥≤+-]?\\s*\\d+(?:\\.\\d+)?)\\s*([a-zA-Z/\\u4e00-\\u9fa5%·°⁹²½μµ-]+)?', 'i')
        const m = line.match(re)
        if (m && NUM.test(m[1])) {
          out.push({
            code: entry.code,
            matchedName: name,
            date: currentDate,
            valueText: m[1].trim(),
            unit: (m[2] || '').trim() || null,
            kind: 'metric',
          })
          matchedLine = true
          break
        }
      }
      if (matchedLine) break
    }
  }
  return out
}

export function extractObservationCandidates(text, dateHint = null) {
  return parseLocalText(text, { dateHint }).map((c) => {
    const num = Number(c.valueText.replace(/[<>≥≤\s]/g, ''))
    return {
      sourceLocator: `line:${c.matchedName}`,
      confidence: 0.9,
      payload: {
        metricCode: c.code,
        valueNum: num,
        valueRaw: c.valueText,
        comparator: /[<>≥≤]/.test(c.valueText) ? (c.valueText.includes('<') ? '<' : '>') : '=',
        unitRaw: c.unit,
        occurredAt: c.date ?? dateHint ?? null,
        sourceText: `${c.matchedName} ${c.valueText}${c.unit ? ' ' + c.unit : ''}`,
      },
    }
  }).filter((c) => Number.isFinite(c.payload.valueNum))
}

export function toCandidates(parsed) {
  return (parsed || []).map((c) => ({ ...c, inUse: 0 }))
}

export function describeMineruFailure(error) {
  const status = error?.status ?? error?.httpStatus ?? null
  if (status === 401 || status === 403) return { kind: 'AUTH', message: `Token 无效或已过期，请前往 ${MINERU_TOKEN_URL} 重新获取` }
  if (status === 429) return { kind: 'QUOTA', message: 'MinerU 配额受限，请稍后重试或更换 Token' }
  return { kind: 'NETWORK', message: String(error?.message || error || '云解析失败') }
}

export async function extractWithMineru(bytes, ext, { token, fetchImpl = globalThis.fetch } = {}) {
  if (!token) {
    const err = new Error(`缺少 MinerU Token，请先前往 ${MINERU_TOKEN_URL} 申请并在设置页保存`)
    err.kind = 'NO_TOKEN'
    throw err
  }
  if (typeof fetchImpl !== 'function') throw new Error('当前运行时缺少 fetch 实现')
  if (ext === '.zip') {
    const zip = readZip(bytes)
    const mdName = zip.names.find((n) => n.endsWith('.md'))
    if (mdName) return { markdown: zip.text(mdName) }
  }
  const err = new Error('当前为离线/本机环境，未发起外部云上传；请确认网络与 Token 后在客户端触发解析')
  err.kind = 'OFFLINE'
  throw err
}
