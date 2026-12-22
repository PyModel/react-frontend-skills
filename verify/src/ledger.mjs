import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ruleFiles, skillNames } from './extract.mjs'
import { WORKSPACE } from './typecheck.mjs'

// One JSON file per skill: rule id → { verdict, evidence, source, refuted?, hash, against }.
//   PROVEN     a compiler, an executed probe or the installed package's own source shows the claim
//   JUDGEMENT  design advice no tool can prove; `source` is the primary document that supports it
//   refuted    what the rule got wrong before its fix, with the counterexample
const VERDICTS = new Set(['PROVEN', 'JUDGEMENT'])

const LEDGER_DIR = join(WORKSPACE, 'ledger')
const ruleId = (path) => path.replace(/^.*\//, '').replace(/\.md$/, '')
const contentHash = (path) =>
  createHash('sha256').update(readFileSync(path, 'utf8').replace(/\r\n?/g, '\n')).digest('hex').slice(0, 12)

function readLedger(skill, ledgerDir) {
  const path = join(ledgerDir, `${skill}.json`)
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {}
}

function sourceProblem(source) {
  if (typeof source !== 'string' || !source.trim()) return 'has no source'
  if (/^https:\/\//.test(source)) return undefined
  const file = source.replace(/:\d+(-\d+)?$/, '')
  if (!/^(node_modules|probes)\//.test(file)) return `source must be an https URL or a node_modules/ or probes/ path: ${source}`
  return existsSync(join(WORKSPACE, file)) ? undefined : `source does not exist: ${source}`
}

const minorOf = (spec) => /^(.+@\d+\.\d+)/.exec(spec ?? '')?.[1]

// `against` is the audited release, for example `next@16.5.3`, or null for a skill without one.
export function ledgerProblems(skillsDir, skill, against, { ledgerDir = LEDGER_DIR } = {}) {
  const problems = []
  const ledger = readLedger(skill, ledgerDir)
  const paths = ruleFiles(skillsDir, skill)
  const known = new Set(paths.map(ruleId))
  for (const id of Object.keys(ledger)) if (!known.has(id)) problems.push(`${skill}/${id}: ledger entry for a rule that does not exist`)
  for (const path of paths) {
    const id = ruleId(path)
    const entry = ledger[id]
    const at = (message) => problems.push(`${skill}/${id}: ${message}`)
    if (!entry) {
      at('no verdict in the ledger')
      continue
    }
    if (!VERDICTS.has(entry.verdict)) at(`verdict must be PROVEN or JUDGEMENT, found ${entry.verdict}`)
    if (typeof entry.evidence !== 'string' || entry.evidence.trim().length < 20) at('evidence is missing')
    const problem = sourceProblem(entry.source)
    if (problem) at(problem)
    if (entry.hash !== contentHash(join(skillsDir, skill, path))) at('changed since its verdict; re-verify it, then run `npm run stamp`')
    else if (against && minorOf(entry.against) !== minorOf(against)) at(`verified against ${entry.against}, the baseline is ${against}`)
  }
  return problems
}

export function stamp(skillsDir, skill, against, only = [], { ledgerDir = LEDGER_DIR } = {}) {
  const ledger = readLedger(skill, ledgerDir)
  const stamped = {}
  for (const path of ruleFiles(skillsDir, skill)) {
    const id = ruleId(path)
    if (!ledger[id]) continue
    stamped[id] =
      only.length && !only.includes(id)
        ? ledger[id]
        : { ...ledger[id], hash: contentHash(join(skillsDir, skill, path)), against: against ?? null }
  }
  writeFileSync(join(ledgerDir, `${skill}.json`), `${JSON.stringify(stamped, null, 2)}\n`)
  return Object.keys(stamped).length
}

export function ledgerSummary(skillsDir) {
  return skillNames(skillsDir).map((skill) => {
    const entries = Object.values(readLedger(skill, LEDGER_DIR))
    return {
      skill,
      rules: ruleFiles(skillsDir, skill).length,
      proven: entries.filter(({ verdict }) => verdict === 'PROVEN').length,
      judgement: entries.filter(({ verdict }) => verdict === 'JUDGEMENT').length,
      refuted: entries.filter(({ refuted }) => refuted).length,
    }
  })
}
