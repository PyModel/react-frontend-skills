import { join, resolve } from 'node:path'
import { auditedRelease, behindRegistry, surfaceProblems } from './baseline.mjs'
import { skillBlocks, skillNames } from './extract.mjs'
import { ledgerProblems, ledgerSummary, stamp } from './ledger.mjs'
import { proseProblems } from './prose.mjs'
import { snippetProblems } from './snippets.mjs'
import { WORKSPACE } from './typecheck.mjs'

const ROOT = resolve(WORKSPACE, '..')
const SKILLS = join(ROOT, 'skills')

const USAGE = `usage: node src/cli.mjs <command>

  snippets [skill...]        type-check every TS/JS block, and each API name in the prose
  ledger [skill...]          every rule has a current verdict
  check [skill...]           snippets + ledger + baseline surfaces (CI)
  stamp <skill> [rule...]    record the current text of re-verified rules
  summary                    verdict counts per skill
  baseline                   exit 1 when an audited package is behind npm`

function report(problems) {
  for (const problem of problems) console.log(problem)
  console.log(`${problems.length} problem(s)`)
  return problems.length ? 1 : 0
}

async function main([command, ...args]) {
  const all = skillNames(SKILLS)
  const unknown = command === 'stamp' ? args.slice(0, 1).filter((name) => !all.includes(name)) : args.filter((name) => !all.includes(name))
  if (unknown.length) throw new Error(`unknown skill: ${unknown.join(', ')}`)
  const skills = args.length ? args : all
  const snippets = async () => [
    ...(await snippetProblems(skills.flatMap((skill) => skillBlocks(SKILLS, skill)))),
    ...(await proseProblems(SKILLS, skills)),
  ]
  const ledger = () => skills.flatMap((skill) => ledgerProblems(SKILLS, skill, auditedRelease(skill)))

  if (command === 'snippets') return report(await snippets())
  if (command === 'ledger') return report(ledger())
  if (command === 'check') return report([...(await snippets()), ...ledger(), ...surfaceProblems(ROOT)])
  if (command === 'summary') {
    console.table(ledgerSummary(SKILLS))
    return 0
  }
  if (command === 'stamp' && args.length) {
    const [skill, ...rules] = args
    console.log(`${stamp(SKILLS, skill, auditedRelease(skill), rules)} verdict(s) in ${skill}`)
    return 0
  }
  if (command === 'baseline') {
    const rows = await behindRegistry()
    console.table(rows)
    return rows.some(({ behind }) => behind) ? 1 : 0
  }
  console.error(USAGE)
  return 2
}

process.exitCode = await main(process.argv.slice(2))
