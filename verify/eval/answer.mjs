// Turns the answer of a model into files and type-checks them as one small project.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { IMPLICIT_ANY, isExcerptNoise, isProjectModule, isSyntaxError, UNRESOLVED_NAME } from '../src/classification.mjs'
import { setupFile } from '../src/exports.mjs'
import { runTsc, WORKSPACE } from '../src/typecheck.mjs'

const PATH = String.raw`((?:[\w@()[\].-]+/)*[\w@()[\].-]+\.(?:tsx?|jsx?|mts|mjs|css|json))`
const PATH_COMMENT = new RegExp(String.raw`^\s*(?://|/\*+|\{/\*|#|<!--)\s*(?:file(?:name)?:\s*)?${PATH}(?=\s*(?:$|[:*,(–—-]))`, 'i')
const PATH_BEFORE_FENCE = new RegExp(String.raw`(?:^|[\s\x60*#])${PATH}[\x60*:]*\s*$`)
const EXTENSIONS = { typescript: 'ts', javascript: 'js' }
const LINKED = /\.(tsx?|jsx?|mts|mjs)$/
const IS_JAVASCRIPT = /\.(jsx?|mjs)$/

// Next.js adds types such as `fetch(url, { next })` through next-env.d.ts.
const NEXT_SKILLS = new Set(['nextjs', 'nuqs', 'shadcn', 'vercel-react-best-practices'])

// The path comes from a model, so it must not leave the directory of the check.
const safePath = (path) => {
  const parts = path.split('/').filter((part) => part && part !== '.')
  return parts.includes('..') ? undefined : parts.join('/')
}

// One file per path comment; a fence without a path becomes `block-N`.
export function answerFiles(answer) {
  const files = []
  const lines = answer.split('\n')
  let fence
  let before = ''
  for (const line of lines) {
    if (!fence) {
      const open = /^\s*(`{3,}|~{3,})(\w*)/.exec(line)
      if (open) {
        const lang = open[2].toLowerCase()
        fence = { marker: open[1], ext: EXTENSIONS[lang] ?? (lang || 'txt') }
        files.push({ path: PATH_BEFORE_FENCE.exec(before)?.[1], ext: fence.ext, code: [] })
      } else if (line.trim()) before = line
      continue
    }
    // A closing fence has the same character and at least the same length, and no text after it.
    const close = line.trim()
    if (close.length >= fence.marker.length && close === fence.marker[0].repeat(close.length)) {
      fence = undefined
      before = ''
      continue
    }
    const path = PATH_COMMENT.exec(line)?.[1]
    if (path) {
      const current = files.at(-1)
      const started = current.code.some((text) => text.trim() && !/^\s*['"]use \w+['"];?\s*$/.test(text))
      if (!started) current.path = path
      // A path under other comment lines is a note, such as the assumed signature of a function.
      else if (!current.code.at(-1).trim()) files.push({ path, ext: fence.ext, code: [] })
    }
    files.at(-1).code.push(line)
  }
  const seen = new Map()
  return files.map(({ path, ext, code }, index) => {
    const name = (path && safePath(path)) ?? `block-${index + 1}.${ext}`
    const count = seen.get(name) ?? 0
    seen.set(name, count + 1)
    // A second version of a file is checked next to the first one, not instead of it.
    return { path: count ? `again-${count}/${name}` : name, code: code.join('\n') }
  })
}

// Strings, templates and regular expressions are kept, because they can contain `//`.
const REGEXP = String.raw`(?<=(?:[(,=:[!&|?{};]|=>|\breturn)\s*)/(?![*/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+/[a-z]*`
const KEPT_OR_COMMENT = new RegExp(
  String.raw`("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\x60(?:\\.|[^\x60\\])*\x60|${REGEXP})|//[^\n]*|/\*[\s\S]*?\*/`,
  'g'
)
export const withoutComments = (code) => code.replace(KEPT_OR_COMMENT, (_, kept = '') => kept)

// What the patterns of a task are matched on: the paths and the code, without comments, and with a
// call chain on one line.
export const answerText = (files) =>
  files.map(({ path, code }) => `${path}\n${withoutComments(code).replace(/\s*\n\s*(\??\.\w)/g, '$1')}`).join('\n\n')

// The errors in the files of one answer. Modules and names of the reader's project are `any`.
export async function answerErrors(files, skill) {
  mkdirSync(join(WORKSPACE, '.cache'), { recursive: true })
  const dir = mkdtempSync(join(WORKSPACE, '.cache', 'answer-'))
  try {
    let checked = files.filter(({ path }) => LINKED.test(path))
    if (checked.length === 0) return { errors: [], unknownPackages: [] }
    for (const { path, code } of checked) {
      mkdirSync(dirname(join(dir, path)), { recursive: true })
      writeFileSync(join(dir, path), `${code}\n${path.endsWith('.d.ts') ? '' : 'export {}\n'}`)
    }
    writeFileSync(join(dir, 'answer-setup.ts'), `${NEXT_SKILLS.has(skill) ? '/// <reference types="next" />\n' : ''}${setupFile(skill)}`)
    writeFileSync(join(dir, 'canary.ts'), "export const canary: number = 'not a number'\n")
    const options = { allowJs: true, checkJs: true, paths: { '@/*': ['./*', './src/*'], '~/*': ['./*', './src/*'] } }
    const include = ['ts', 'tsx', 'mts', 'js', 'jsx', 'mjs'].map((ext) => `**/*.${ext}`)

    // One file that does not parse switches off the type checks of all files, so it is reported and
    // removed first.
    const errors = []
    let diagnostics = await runTsc(dir, include, options)
    const broken = new Set(diagnostics.filter(({ code }) => isSyntaxError(code)).map(({ file }) => file))
    if (broken.size) {
      errors.push(...diagnostics.filter(({ file, code }) => broken.has(file) && isSyntaxError(code)))
      for (const file of broken) rmSync(join(dir, file))
      diagnostics = await runTsc(dir, include, options)
    }
    if (!diagnostics.some(({ file, code }) => file === 'canary.ts' && code === 2322)) {
      throw new Error('tsc skipped semantic checks: the planted type error was not reported')
    }
    const missing = diagnostics.filter(({ code }) => code === 2307 || code === 2882)
    const packages = missing.map(({ message }) => /'([^']+)'/.exec(message)?.[1] ?? '').filter((name) => !isProjectModule(name))
    const isExcerpt = missing.length > 0 || diagnostics.some(({ code }) => UNRESOLVED_NAME.has(code))
    errors.push(
      ...diagnostics.filter(
        ({ file, code, message }) =>
          file !== 'canary.ts' &&
          !missing.some((item) => item.file === file && item.code === code) &&
          !UNRESOLVED_NAME.has(code) &&
          !isExcerptNoise(code) &&
          !(IS_JAVASCRIPT.test(file) && IMPLICIT_ANY.has(code)) &&
          // The parameter has no type, or the value the type `{}`, only because the code around it is
          // the reader's or in a fence without a path.
          !(isExcerpt && (IMPLICIT_ANY.has(code) || message.includes("type '{}'")))
      )
    )
    return { errors: errors.map(({ file, line, code, message }) => `${file}:${line} TS${code} ${message}`), unknownPackages: [...new Set(packages)] }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
