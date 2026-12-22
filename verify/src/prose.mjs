import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { markdownFiles } from './extract.mjs'
import { typecheck } from './typecheck.mjs'

// API names that rules mention in prose, such as `z.deepPartial(schema)`. The snippet check does not
// see them, so a removed or invented member would survive there.
const NAMESPACES = ['z', 'vi', 'expect', 'test', 'http', 'graphql', 'sse', 'ws', 'HttpResponse', 'React', 'ReactDOM']
const INSTANCES = {
  playwright: {
    page: "import('@playwright/test').Page",
    locator: "import('@playwright/test').Locator",
    context: "import('@playwright/test').BrowserContext",
    route: "import('@playwright/test').Route",
  },
  'tanstack-query': { queryClient: "import('@tanstack/react-query').QueryClient" },
}

// Names that look like an API member and are something else.
const EXCEPTIONS = new Map([
  ['msw test.setupFiles', 'key of the Vitest config'],
  ['playwright expect.timeout', 'key of the Playwright config'],
  ['vitest test.sequential', 'the rule says that it does not exist'],
  ['zod z.extend', 'function of zod/mini'],
])

const FILE_EXTENSION = /^(tsx?|jsx?|mjs|mts|css|json|md|snap)$/

export function proseReferences(markdown, instances = {}) {
  const names = [...NAMESPACES, ...Object.keys(instances)].join('|')
  const reference = new RegExp(`(?<![\\w.$/@'"-])(${names})\\.([A-Za-z]\\w*)`, 'g')
  let fence
  return markdown.replace(/\r\n?/g, '\n').split('\n').flatMap((text, index) => {
    const marker = /^\s*(`{3,}|~{3,})/.exec(text)?.[1]
    if (marker) {
      if (!fence) fence = marker
      else if (marker[0] === fence[0] && marker.length >= fence.length) fence = undefined
      return []
    }
    if (fence) return []
    return [...text.matchAll(/`([^`]+)`/g)]
      .flatMap(([, code]) => [...code.matchAll(reference)])
      .filter(([, , member]) => !FILE_EXTENSION.test(member))
      .map(([, name, member]) => ({ line: index + 1, name, member }))
  })
}

// One block per file and per meaning, with each statement on the line of its reference. A member
// may be a value (`z.email`) or a type (`z.infer`), so it is missing only when both readings fail.
function blocksOf(skill, path, references, instances) {
  const lines = (statement) => {
    const code = []
    references.forEach((reference, index) => {
      code[reference.line - 1] = (code[reference.line - 1] ?? '') + statement(reference, index)
    })
    return Array.from(code, (text) => text ?? '').join('\n')
  }
  const base = { skill, path, line: 0, lang: 'ts', kind: 'prose', label: '' }
  return [
    { ...base, number: 'value', code: lines(({ name, member }) => (instances[name] ? `void (0 as unknown as ${instances[name]}).${member};` : `void ${name}.${member};`)) },
    { ...base, number: 'type', code: lines(({ name, member }, index) => (instances[name] ? '' : `type _${index} = ${name}.${member};`)) },
  ]
}

export async function proseProblems(skillsDir, skills, read = (skill, path) => readFileSync(join(skillsDir, skill, path), 'utf8'), files = markdownFiles) {
  const found = skills.flatMap((skill) => {
    const instances = INSTANCES[skill] ?? {}
    return files(skillsDir, skill).flatMap((path) => {
      const references = proseReferences(read(skill, path), instances)
      return references.length ? [{ skill, path, references, instances }] : []
    })
  })
  const results = await typecheck(found.flatMap(({ skill, path, references, instances }) => blocksOf(skill, path, references, instances)))
  const errorsOf = (skill, path, number) => results.find((result) => result.skill === skill && result.path === path && result.number === number).errors

  return found.flatMap(({ skill, path, references, instances }) => {
    const [values, types] = ['value', 'type'].map((number) => errorsOf(skill, path, number))
    const failsAs = (errors, { line, name, member }) =>
      errors.some((error) => error.line === line && (error.message.includes(`'${member}'`) || error.message.includes(`namespace '${name}'`)))
    return references
      .filter(({ name, member }) => !EXCEPTIONS.has(`${skill} ${name}.${member}`))
      .filter((reference) => failsAs(values, reference) && (instances[reference.name] || failsAs(types, reference)))
      .map(({ line, name, member }) => `${skill}/${path}:${line} \`${name}.${member}\` does not exist in the audited version`)
  })
}
