import { execFile } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { IMPLICIT_ANY, isExcerptNoise, isProjectModule, isSyntaxError, UNRESOLVED_NAME } from './classification.mjs'
import { candidates, readerImports, setupFile, shadowedImports } from './exports.mjs'

export const WORKSPACE = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const TSC = join(WORKSPACE, 'node_modules', 'typescript', 'lib', 'tsc.js')
const CHECKED_LANGS = new Set(['ts', 'tsx', 'typescript', 'js', 'jsx', 'javascript'])
const MAX_PASSES = 16
const CANARY = 'canary.ts'

export const isChecked = (block) => CHECKED_LANGS.has(block.lang)

// How a snippet can be read, tried in order until one parses. Wrappers stay on the snippet's own
// lines so diagnostics keep their line numbers.
const FORMS = [
  { ext: 'tsx', open: '', close: '' },
  { ext: 'ts', open: '', close: '' }, // `<T>(value: T) => …` parses only outside .tsx
  { ext: 'tsx', open: ';(<>', close: '</>);' }, // sibling elements
  { ext: 'tsx', open: ';({', close: '});' }, // object members
  { ext: 'tsx', open: 'class Excerpt {', close: '}' }, // class members
]

const fileOf = (entry) =>
  `${entry.block.skill}__${entry.block.path.replace(/^.*\//, '').replace(/\.md$/, '')}__${entry.block.number}.${FORMS[entry.form].ext}`

export async function runTsc(dir, include, options = {}) {
  writeFileSync(
    join(dir, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        strict: true,
        target: 'esnext',
        module: 'preserve',
        moduleResolution: 'bundler',
        jsx: 'react-jsx',
        lib: ['esnext', 'dom', 'dom.iterable', 'webworker.importscripts'],
        types: ['node'],
        allowImportingTsExtensions: true,
        noEmit: true,
        skipLibCheck: true,
        ...options,
      },
      include,
    })
  )
  const result = await new Promise((settle, reject) => {
    execFile(process.execPath, [TSC, '-p', dir, '--pretty', 'false'], { cwd: dir, maxBuffer: 256 * 1024 * 1024 }, (error, stdout, stderr) => {
      // A numeric code is tsc's exit status; anything else means it never ran.
      if (error && typeof error.code !== 'number') reject(error)
      else settle({ status: error?.code ?? 0, stdout, stderr })
    })
  })
  const diagnostics = []
  for (const line of result.stdout.split('\n')) {
    const match = /^(.+?)\((\d+),(\d+)\): error TS(\d+): (.*)$/.exec(line)
    if (match) {
      diagnostics.push({ file: match[1], line: Number(match[2]), column: Number(match[3]), code: Number(match[4]), message: match[5] })
    } else if (/^error TS/.test(line)) throw new Error(`tsc configuration error: ${line}`)
  }
  if (result.status !== 0 && diagnostics.length === 0) {
    throw new Error(`tsc exited ${result.status} without diagnostics: ${(result.stdout + result.stderr).slice(0, 500)}`)
  }
  return diagnostics
}

const unresolvedName = (message) => /(?:Cannot find name|Cannot find namespace|shorthand property) '([^']+)'|'([^']+)' refers to a UMD global/.exec(message)?.slice(1).find(Boolean)

function render(entry) {
  const imports = [...entry.imports.values()].map(({ statement }) => statement)
  const stubs = [...entry.stubs].map((name) => `declare const ${name}: any; type ${name}<A = any, B = any, C = any> = any`)
  const { open, close } = FORMS[entry.form]
  return `${open}${entry.block.code}\n${close};export {}\n${[...imports, ...stubs].join('\n')}\n`
}

// Asks tsc whether each audited package exports the name, so types count and nothing executes.
// Returns `skill:name` → the first candidate import that resolves.
async function resolveImports(pairs, dir) {
  const probes = [...pairs].flatMap((pair) => {
    const [skill, name] = pair.split(':')
    return candidates(skill, name).map((candidate) => ({ pair, ...candidate }))
  })
  if (probes.length === 0) return new Map()
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  const lines = probes.map(({ statement, name }, index) =>
    statement.replace(`{ ${name} }`, `{ ${name} as _${index} }`).replace(`import ${name} from`, `import _${index} from`).replace(`* as ${name} from`, `* as _${index} from`)
  )
  writeFileSync(join(dir, 'probe.ts'), `${lines.join('\n')}\n`)
  const missing = new Set((await runTsc(dir, ['probe.ts'])).map(({ line }) => line - 1))
  const resolved = new Map()
  probes.forEach((probe, index) => {
    if (!missing.has(index) && !resolved.has(probe.pair)) resolved.set(probe.pair, probe)
  })
  return resolved
}

function sourceLine(code, line) {
  return code.split('\n')[line - 1] ?? ''
}

// True when an implicit-any diagnostic sits on an inline callback parameter rather than on a
// function the snippet declares.
function isCallbackParameter(entry, diagnostic) {
  if (entry.stubs.size === 0) return false
  const text = sourceLine(entry.block.code, diagnostic.line)
  return !/^\s*(export\s+)?(default\s+)?(async\s+)?function\b/.test(text)
}

const isReaderModule = ({ code, message }) =>
  (code === 2307 || code === 2882) && isProjectModule(/'([^']+)'/.exec(message)?.[1] ?? '')

function isDefect(entry, diagnostic) {
  if (isExcerptNoise(diagnostic.code) || isReaderModule(diagnostic)) return false
  if (IMPLICIT_ANY.has(diagnostic.code)) {
    return !/^jsx?$|^javascript$/.test(entry.block.lang) && !isCallbackParameter(entry, diagnostic)
  }
  return true
}

async function typecheckProgram(blocks, dir) {
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  const entries = blocks.map((block) => ({
    block,
    form: 0,
    parsed: true,
    imports: new Map([...readerImports(block), ...shadowedImports(block)].map((item) => [item.name, item])),
    stubs: new Set(),
    diagnostics: [],
    firstSyntaxErrors: undefined,
  }))
  const save = (entry) => writeFileSync(join(dir, fileOf(entry)), render(entry))
  entries.forEach(save)
  if (new Set(entries.map(fileOf)).size !== entries.length) throw new Error('snippet file names collide')
  writeFileSync(join(dir, 'reader-setup.ts'), setupFile(blocks[0].skill))
  writeFileSync(join(dir, CANARY), "export const canary: number = 'not a number'\n")

  for (let pass = 0; ; pass++) {
    if (pass === MAX_PASSES) throw new Error(`snippets did not settle after ${MAX_PASSES} tsc passes`)
    const diagnostics = Map.groupBy(await runTsc(dir, ['*.ts*']), ({ file }) => file)
    const active = entries.filter((entry) => entry.parsed)

    // tsc skips semantic checks for the whole program while any file has a parser error, so a
    // block that parses in no form leaves the program before the semantic passes.
    let reshaped = false
    for (const entry of active) {
      const syntax = (diagnostics.get(fileOf(entry)) ?? []).filter(({ code }) => isSyntaxError(code))
      if (syntax.length === 0) continue
      reshaped = true
      entry.firstSyntaxErrors ??= syntax
      rmSync(join(dir, fileOf(entry)))
      if (entry.form + 1 < FORMS.length) {
        entry.form++
        save(entry)
      } else {
        entry.parsed = false
        entry.diagnostics = entry.firstSyntaxErrors
      }
    }
    if (reshaped) continue

    // Without this, one unrecognised parser error would make every snippet look clean.
    if (!diagnostics.get(CANARY)?.some(({ code }) => code === 2322)) {
      throw new Error('tsc skipped semantic checks: the planted type error was not reported')
    }

    const wanted = []
    for (const entry of active) {
      entry.diagnostics = []
      for (const diagnostic of diagnostics.get(fileOf(entry)) ?? []) {
        const name = UNRESOLVED_NAME.has(diagnostic.code) ? unresolvedName(diagnostic.message) : undefined
        if (name && /^[A-Za-z_$][\w$]*$/.test(name) && !entry.imports.has(name) && !entry.stubs.has(name)) {
          wanted.push({ entry, name, pair: `${entry.block.skill}:${name}` })
        } else entry.diagnostics.push(diagnostic)
      }
    }
    if (wanted.length === 0) break
    const resolved = await resolveImports(new Set(wanted.map(({ pair }) => pair)), `${dir}-probe`)
    for (const { entry, name, pair } of wanted) {
      if (resolved.has(pair)) entry.imports.set(name, resolved.get(pair))
      else entry.stubs.add(name)
      save(entry)
    }
  }

  return entries.map((entry) => ({
    ...entry.block,
    parsed: entry.parsed,
    imports: Object.fromEntries([...entry.imports.values()].map(({ name, module }) => [name, module])),
    stubs: [...entry.stubs].sort(),
    errors: entry.diagnostics
      .filter((diagnostic) => isDefect(entry, diagnostic))
      .map(({ line, code, message }) => ({ line: entry.block.line + line, code, message })),
  }))
}

// Global declarations reach every file of a program, so a block that adds some gets its own.
const declaresGlobals = (block) => /^\s*(\/\/\/\s*<reference|declare\s+(global|module|namespace)\b)/m.test(block.code)

// Checks each skill as one program and returns the blocks in input order.
export async function typecheck(blocks) {
  // Inside the workspace so node_modules resolves; one directory per call so checks can overlap.
  mkdirSync(join(WORKSPACE, '.cache'), { recursive: true })
  const dir = mkdtempSync(join(WORKSPACE, '.cache', 'check-'))
  const programs = [
    ...Map.groupBy(blocks, (block) => (declaresGlobals(block) ? `${block.skill}-${block.path.replace(/\W+/g, '-')}-${block.number}` : block.skill)),
  ]
  const results = new Map()
  const worker = async () => {
    for (let next = programs.shift(); next; next = programs.shift()) {
      const [name, members] = next
      const checked = await typecheckProgram(members, join(dir, name))
      members.forEach((block, index) => results.set(block, checked[index]))
    }
  }
  try {
    await Promise.all(Array.from({ length: Math.max(1, Math.floor(availableParallelism() / 2)) }, worker))
  } finally {
    if (!process.env.KEEP_SNIPPETS) rmSync(dir, { recursive: true, force: true })
  }
  return blocks.map((block) => results.get(block))
}
