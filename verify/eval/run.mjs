// Agent eval. It calls a paid model, so it runs only with --yes and stops at --max-usd.
//   node eval/run.mjs cost
//   node eval/run.mjs selection --skills <dir> --split tune|holdout|all --repeat 3 --max-usd 5 --yes
//   node eval/run.mjs codegen --skills <dir>|none --repeat 3 --max-usd 5 --yes
//   node eval/run.mjs grade <result.json>...      (free: grades saved answers again)
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { availableParallelism, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { skillNames } from '../src/extract.mjs'
import { WORKSPACE } from '../src/typecheck.mjs'
import { answerErrors, answerFiles, answerText, withoutComments } from './answer.mjs'
import { TASKS, USES } from './codegen.mjs'
import { NONE, RELATED, WANTED } from './selection.mjs'

const CLAUDE = process.env.CLAUDE_BIN ?? 'claude'
const CONCURRENCY = 12
const TIMEOUT_MS = 600_000

// USD per million tokens, https://platform.claude.com/docs/en/about-claude/pricing (2026-12-21).
const PRICES = {
  'claude-haiku-5-5': { input: 0.1, cacheWrite: 0.125, cacheRead: 0.01, output: 0.5 },
  'claude-sonnet-5-6': { input: 2, cacheWrite: 2.5, cacheRead: 0.1, output: 10 },
  'claude-opus-5-6': { input: 4, cacheWrite: 5, cacheRead: 0.2, output: 20 },
}

// Tokens per run, set so that the estimate matches the cost of the runs of 2026-12-22 on Sonnet 5.6.
const TOKENS = {
  selection: { input: 700, cacheWrite: 0, cacheRead: 0, output: 120 },
  codegenWithout: { input: 1000, cacheWrite: 0, cacheRead: 0, output: 1500 },
  codegenWith: { input: 1000, cacheWrite: 10500, cacheRead: 20000, output: 2700 },
}

// Skills from other packs, so that picking nothing or something else is a real option.
const OTHER_SKILLS = {
  python: 'Python scripts, typing and packaging.',
  postgres: 'PostgreSQL schema design, indexes and query tuning.',
  docker: 'Dockerfiles, images and compose files.',
  'github-actions': 'GitHub Actions workflows and CI speed.',
  terraform: 'Terraform modules and state.',
  go: 'Idiomatic Go services.',
  rust: 'Idiomatic Rust.',
  swiftui: 'SwiftUI views and performance.',
  git: 'Branches, rebases, commits and conflicts.',
  writing: 'Edit prose, emails and release notes.',
  redis: 'Redis data types, eviction and caching.',
  django: 'Django models, views and migrations.',
}

export const isHeldOut = (text) => createHash('sha256').update(text).digest()[0] < 256 * 0.3

export function selectionCases(split) {
  const cases = [
    ...Object.entries(WANTED).flatMap(([skill, prompts]) => prompts.map((prompt) => ({ prompt, wanted: skill }))),
    ...NONE.map((prompt) => ({ prompt, wanted: null })),
  ]
  return split === 'all' ? cases : cases.filter(({ prompt }) => isHeldOut(prompt) === (split === 'holdout'))
}

// Correct: the wanted skill is chosen and nothing unrelated is; for a near miss, nothing of ours.
export function gradeSelection({ wanted }, chosen, ours) {
  const picked = chosen.filter((name) => ours.includes(name))
  if (!wanted) return { correct: picked.length === 0, missed: false, extra: picked }
  const extra = picked.filter((name) => name !== wanted && !RELATED[wanted].includes(name))
  return { correct: picked.includes(wanted) && extra.length === 0, missed: !picked.includes(wanted), extra }
}

// Real packages that the workspace does not install. Any other package it cannot find is a failure.
const REAL_PACKAGES = [/^(server|client)-only$/, /^@fontsource(-variable)?\//, /^@hookform\/error-message$/]

export async function gradeCode(task, answer) {
  const files = answerFiles(answer)
  const text = answerText(files)
  const code = files.map((file) => ({ ...file, code: withoutComments(file.code) }))
  const found = (pattern) => (pattern instanceof RegExp ? pattern.test(text) : pattern.test(code))
  const nameOf = (pattern) => pattern.name ?? String(pattern)
  const { errors, unknownPackages } = await answerErrors(files, task.skill)
  return {
    outdated: (task.mustNot ?? []).filter(found).map(nameOf),
    missing: files.length ? (task.must ?? []).filter((pattern) => !found(pattern)).map(nameOf) : ['code'],
    typeErrors: errors,
    unknownPackages: unknownPackages.filter((name) => !REAL_PACKAGES.some((pattern) => pattern.test(name))),
  }
}

const isClean = ({ outdated, missing, typeErrors, unknownPackages }) => !outdated.length && !missing.length && !typeErrors.length && !unknownPackages.length

// An answer is paid for, so a failure of the grader must not lose it.
const gradeSafely = (task, answer) => gradeCode(task, answer).catch((error) => ({ gradeError: error.message }))

function summarizeCode(results) {
  const graded = results.filter(({ outdated }) => outdated)
  const sum = (key) => graded.reduce((total, result) => total + result[key].length, 0)
  return {
    answers: graded.length,
    notGraded: results.length - graded.length,
    score: rateByRun(graded, isClean),
    withOutdated: rateByRun(graded, ({ outdated }) => outdated.length > 0),
    withTypeErrors: rateByRun(graded, ({ typeErrors }) => typeErrors.length > 0),
    outdated: sum('outdated'),
    missing: sum('missing'),
    typeErrors: sum('typeErrors'),
    unknownPackages: sum('unknownPackages'),
  }
}

async function regrade(paths) {
  for (const path of paths) {
    const saved = JSON.parse(readFileSync(path, 'utf8'))
    const results = []
    const queue = saved.results.entries()
    const worker = async () => {
      for (const [index, { id, run, turns, answer, error }] of queue) {
        results[index] = answer === undefined ? { id, run, error } : { id, run, turns, answer, ...(await gradeSafely(TASKS.find((task) => task.id === id), answer)) }
      }
    }
    await Promise.all(Array.from({ length: Math.max(1, Math.floor(availableParallelism() / 2)) }, worker))
    const summary = summarizeCode(results)
    writeFileSync(path.replace(/(\.graded)?\.json$/, '.graded.json'), JSON.stringify({ ...saved, ...summary, results }, null, 2))
    console.log(JSON.stringify({ skills: saved.skills, model: saved.model, spent: saved.spent, ...summary }))
  }
  return 0
}

function ask({ prompt, system, model, tools, cwd, budget }) {
  const args = [
    '-p', prompt, '--model', model, '--system-prompt', system, '--tools', tools, '--output-format', 'json',
    '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence',
    '--max-budget-usd', String(budget),
  ]
  if (tools) args.push('--allowedTools', tools)
  return new Promise((settle, reject) => {
    execFile(CLAUDE, args, { cwd, timeout: TIMEOUT_MS, maxBuffer: 32 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error) return reject(new Error(`claude failed: ${stderr.slice(0, 300) || error.message}`))
      const reply = JSON.parse(stdout)
      if (reply.is_error) return reject(new Error(`claude returned an error: ${String(reply.result).slice(0, 300)}`))
      settle({ text: reply.result, usd: reply.total_cost_usd, turns: reply.num_turns })
    })
  })
}

function describe(skillsDir) {
  return Object.fromEntries(
    skillNames(skillsDir).map((name) => [name, /^description: (.+)$/m.exec(readFileSync(join(skillsDir, name, 'SKILL.md'), 'utf8'))[1]])
  )
}

async function runAll(jobs, maxUsd, work) {
  const results = []
  const queue = [...jobs]
  let spent = 0
  let active = 0
  let largest = 0
  const runNext = async () => {
    const job = queue.shift()
    active++
    try {
      const { usd, ...result } = await work(job, maxUsd - spent)
      spent += usd
      largest = Math.max(largest, usd)
      results.push({ ...job, ...result })
    } catch (error) {
      results.push({ ...job, error: error.message })
    } finally {
      active--
    }
  }
  // Calls that still run have no known cost, so each one counts as the most expensive call so far.
  const worker = async () => {
    while (queue.length && spent + (active + 1) * largest <= maxUsd) await runNext()
  }
  // The first call runs alone and shows what a call costs.
  if (queue.length) await runNext()
  await Promise.all(Array.from({ length: CONCURRENCY }, worker))
  return { results, spent, notRun: jobs.length - results.length }
}

const repeat = (items, times) => Array.from({ length: times }, (_, run) => items.map((item) => ({ ...item, run }))).flat()

function rateByRun(results, passed) {
  const rates = Object.values(Object.groupBy(results.filter(({ error }) => !error), ({ run }) => run)).map(
    (group) => group.filter(passed).length / group.length
  )
  const mean = rates.reduce((sum, rate) => sum + rate, 0) / rates.length
  const deviation = Math.sqrt(rates.reduce((sum, rate) => sum + (rate - mean) ** 2, 0) / Math.max(1, rates.length - 1))
  return { runs: rates.length, mean: Number(mean.toFixed(4)), standardDeviation: Number(deviation.toFixed(4)) }
}

async function selection(options) {
  const ours = describe(options.skills)
  const list = Object.entries({ ...ours, ...OTHER_SKILLS }).map(([name, text]) => `- ${name}: ${text}`).join('\n')
  const system = `You are a coding agent in a user's repository. Before you work on a request you decide which skills to load. A skill is a set of instructions; you see only its name and description:\n\n${list}\n\nReply with only a JSON array of the skill names you load for the request, [] for none. Do not do the task.`
  const jobs = repeat(selectionCases(options.split), options.repeat)
  const outcome = await runAll(jobs, options.maxUsd, async (job, budget) => {
    const { text, usd } = await ask({ prompt: job.prompt, system, model: options.model, tools: '', cwd: tmpdir(), budget })
    const chosen = JSON.parse(/\[[\s\S]*?\]/.exec(text)?.[0] ?? '[]')
    return { usd, chosen, ...gradeSelection(job, chosen, Object.keys(ours)) }
  })
  return { ...outcome, score: rateByRun(outcome.results, ({ correct }) => correct) }
}

async function codegen(options) {
  const withSkill = options.skills !== 'none'
  const jobs = repeat(TASKS.map(({ id }) => ({ id })), options.repeat)
  const outcome = await runAll(jobs, options.maxUsd, async (job, budget) => {
    const task = TASKS.find(({ id }) => id === job.id)
    const cwd = withSkill ? join(options.skills, task.skill) : mkdtempSync(join(tmpdir(), 'rfs-eval-'))
    try {
      const { text, usd, turns } = await ask({
        prompt: `${task.prompt}\n\nAnswer with complete, typed code in fenced blocks and nothing else. The project uses the current release of ${USES[task.skill]}.`,
        system: withSkill
          ? 'You are a senior frontend engineer. Before you write code, read SKILL.md in the current directory and then the rule files that match the task.'
          : 'You are a senior frontend engineer.',
        model: options.model,
        tools: withSkill ? 'Read' : '',
        cwd,
        budget,
      })
      return { usd, turns, answer: text, ...(await gradeSafely(task, text)) }
    } finally {
      if (!withSkill) rmSync(cwd, { recursive: true, force: true })
    }
  })
  return { ...outcome, ...summarizeCode(outcome.results) }
}

export function estimate(repeats = 3) {
  const cases = selectionCases('all').length
  return Object.entries(PRICES).map(([model, price]) => {
    const usd = (tokens) => Object.entries(tokens).reduce((sum, [kind, count]) => sum + (count * price[kind]) / 1e6, 0)
    const select = usd(TOKENS.selection) * cases * repeats
    const without = usd(TOKENS.codegenWithout) * TASKS.length * repeats
    const withSkill = usd(TOKENS.codegenWith) * TASKS.length * repeats
    return {
      model,
      'selection, old + new': Number((select * 2).toFixed(2)),
      'code, no skill': Number(without.toFixed(2)),
      'code, old + new skill': Number((withSkill * 2).toFixed(2)),
      total: Number((select * 2 + without + withSkill * 2).toFixed(2)),
    }
  })
}

async function main(argv) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      skills: { type: 'string', default: join(WORKSPACE, '..', 'skills') },
      split: { type: 'string', default: 'all' },
      model: { type: 'string', default: 'claude-sonnet-5-6' },
      repeat: { type: 'string', default: '3' },
      'max-usd': { type: 'string' },
      yes: { type: 'boolean', default: false },
    },
  })
  const [command, ...paths] = positionals
  if (command === 'grade') return regrade(paths)
  if (command === 'cost') {
    console.log(`${selectionCases('all').length} selection requests (${selectionCases('holdout').length} held out), ${TASKS.length} code tasks, 3 repeats, USD:`)
    console.table(estimate())
    return 0
  }
  const run = { selection, codegen }[command]
  if (!run) {
    console.error('usage: node eval/run.mjs cost | selection | codegen | grade (see the top of this file)')
    return 2
  }
  const maxUsd = Number(values['max-usd'])
  if (!values.yes || !(maxUsd > 0)) {
    console.error('This calls a paid model. Run "cost" first, then pass --max-usd <amount> --yes.')
    return 2
  }
  const options = { ...values, skills: values.skills === 'none' ? 'none' : resolve(values.skills), repeat: Number(values.repeat), maxUsd }
  const { results, ...summary } = await run(options)
  const out = join(WORKSPACE, 'eval', 'results')
  mkdirSync(out, { recursive: true })
  const file = join(out, `${command}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`)
  writeFileSync(file, JSON.stringify({ command, model: values.model, split: values.split, skills: options.skills, ...summary, results }, null, 2))
  console.log(JSON.stringify({ ...summary, errors: results.filter(({ error }) => error).length, file }, null, 2))
  return 0
}

if (process.argv[1] === import.meta.filename) process.exitCode = await main(process.argv.slice(2))
