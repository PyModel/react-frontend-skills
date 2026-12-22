// Compiles the CSS and the class names of a skill with the audited Tailwind CSS release.
//   node probes/tailwind/classes.mjs [skill...]      exit 1 when a class or a CSS block is wrong
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { compile } from 'tailwindcss'
import { ruleFiles, skillBlocks } from '../../src/extract.mjs'

const WORKSPACE = resolve(import.meta.dirname, '../..')
const SKILLS = resolve(WORKSPACE, '../skills')
const resolver = createRequire(join(WORKSPACE, 'package.json'))
const MARKUP = new Set(['html', 'tsx', 'jsx', 'vue', 'svelte'])

// Class names that belong to the reader's own page or to a runtime toggle, never to Tailwind.
const READER_CLASSES = new Set(['dark', 'group', 'peer'])

const packageStyle = (id) => resolver.resolve(id === 'tailwindcss' ? 'tailwindcss/index.css' : id.endsWith('.css') ? id : `${id}.css`)

/** `compile()` with package stylesheets from disk and relative ones from `files`. */
export async function compileCss(css, files = {}) {
  return compile(css, {
    base: WORKSPACE,
    async loadStylesheet(id, base) {
      if (id.startsWith('.')) {
        const content = files[id]
        if (content === undefined) throw new Error(`no stand-in for ${id}`)
        return { path: id, base, content }
      }
      const path = packageStyle(id)
      return { path, base: dirname(path), content: readFileSync(path, 'utf8') }
    },
    async loadModule(id, base) {
      throw new Error(`${id} is not part of the audited workspace (${base})`)
    },
  })
}

/** The CSS for exactly these classes, without Preflight, for assertions on generated output. */
export async function cssFor(classes, theme = '') {
  const { build } = await compileCss(`@import "tailwindcss/theme" layer(theme);\n@import "tailwindcss/utilities" layer(utilities);\n${theme}`)
  return build([classes].flat().flatMap((value) => value.split(/\s+/)))
}

/** The classes for which this stylesheet generates nothing. */
export async function unknownClasses(classes, css = '@import "tailwindcss";', files) {
  const { build } = await compileCss(css, files)
  let previous = build([])
  return [...new Set(classes)].filter((name) => {
    const next = build([name])
    const known = next !== previous
    previous = next
    return !known
  })
}

// Text of class="…", className="…" and every string inside className={…}.
export function classNames(code) {
  const names = []
  const attribute = /\bclass(?:Name)?=(?:"([^"]*)"|'([^']*)'|\{)/g
  for (let match; (match = attribute.exec(code)); ) {
    const literal = match[1] ?? match[2]
    if (literal !== undefined) names.push(literal)
    else names.push(...expressionStrings(code, attribute.lastIndex))
  }
  return names.flatMap((value) => value.split(/\s+/)).filter(Boolean)
}

function expressionStrings(code, start) {
  let depth = 1
  let end = start
  while (end < code.length && depth) {
    if (code[end] === '{') depth++
    else if (code[end] === '}') depth--
    end++
  }
  // `a ${x ? "b" : "c"}` keeps "b" and "c" and drops the interpolation around them.
  const expression = code.slice(start, end - 1)
  const inner = [...expression.matchAll(/"([^"\n]*)"|'([^'\n]*)'/g)].map((match) => match[1] ?? match[2])
  const templates = [...expression.matchAll(/`([^`]*)`/g)].map((match) => match[1].replace(/\$\{[^}]*\}/g, ' '))
  return [...inner, ...templates]
}

const imports = (css) => /@(import|reference)\s+["']/.test(css)
const standalone = (css) => (imports(css) ? css : `@import "tailwindcss";\n${css}`)
const styleOf = (block) => (block.lang === 'css' ? block.code : /<style[^>]*>([\s\S]*?)<\/style>/.exec(block.code)?.[1])

// A block that shows generated output starts with this comment; it is not input for the other blocks.
const isOutput = (css) => /^\s*\/\* Generated CSS/.test(css)

/**
 * Problems of one skill: a CSS block that does not compile, or a class outside an "Incorrect" block that
 * generates no CSS. A class resolves against the CSS blocks of its own rule file.
 * `reader` maps a rule id, or `*`, to the relative stylesheets, class names and CSS the reader owns.
 */
export async function classReport(skill, reader = {}) {
  const problems = []
  const incorrect = []
  const blocks = skillBlocks(SKILLS, skill)
  let checked = 0
  for (const path of ['SKILL.md', ...ruleFiles(SKILLS, skill)]) {
    const own = blocks.filter((block) => block.path === path)
    const id = path.replace(/^.*\//, '').replace(/\.md$/, '')
    const { files = {}, classes = [], css: readerCss = '' } = { ...reader['*'], ...reader[id] }
    const context = []
    for (const block of own) {
      const css = styleOf(block)
      if (css === undefined || (block.lang !== 'css' && !/@(apply|reference|theme|import)/.test(css))) continue
      try {
        const { build } = await compileCss(standalone(css), files)
        build([])
        if (block.kind !== 'incorrect' && block.lang === 'css' && !isOutput(css)) context.push(css.replace(/@(import|reference)\s[^;]*;/g, ''))
      } catch (error) {
        const line = `${skill}/${path}:${block.line} ${error.message}`
        ;(block.kind === 'incorrect' ? incorrect : problems).push(line)
      }
    }
    const importLine = own.map((block) => /@import "tailwindcss"[^;]*;/.exec(block.kind === 'incorrect' ? '' : block.code)?.[0]).find((line) => line?.includes('prefix('))
    const sheet = [importLine ?? '@import "tailwindcss";', readerCss, ...context].join('\n')
    for (const block of own.filter((block) => MARKUP.has(block.lang))) {
      const names = classNames(block.code).filter((name) => !READER_CLASSES.has(name) && !classes.includes(name))
      checked += names.length
      const unknown = await unknownClasses(names, sheet, files)
      if (unknown.length) (block.kind === 'incorrect' ? incorrect : problems).push(`${skill}/${path}:${block.line} no CSS for: ${unknown.join(' ')}`)
    }
  }
  return { problems, incorrect, checked }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { reader } = await import('./reader.mjs')
  let failed = false
  for (const skill of process.argv.length > 2 ? process.argv.slice(2) : ['tailwind']) {
    const { problems, incorrect, checked } = await classReport(skill, reader[skill])
    for (const line of problems) console.log(line)
    for (const line of incorrect) console.log(`(incorrect block) ${line}`)
    console.log(`${skill}: ${checked} class name(s), ${problems.length} problem(s)`)
    failed ||= problems.length > 0
  }
  process.exitCode = failed ? 1 : 0
}
