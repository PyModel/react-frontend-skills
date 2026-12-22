import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const READER_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'reader')

// Where a snippet that omits its imports gets each name from, most specific package first. The
// order matters: `test` is Playwright's in the playwright skill and Vitest's in the vitest skill.
const BY_SKILL = {
  msw: ['msw', 'msw/node', 'msw/browser', 'vitest', '@testing-library/react', '@tanstack/react-query', 'react'],
  nextjs: ['react', 'next/cache', 'next/navigation', 'next/headers', 'next/server', 'next/link:default:Link', 'next/image:default:Image', 'next/script:default:Script', 'next/dynamic:default:dynamic', 'next', 'zod'],
  nuqs: ['nuqs', 'react', 'next/navigation', 'next/link:default:Link'],
  playwright: ['@playwright/test'],
  react: ['react', 'react-dom'],
  'react-hook-form': ['react-hook-form', 'react', 'zod', '@hookform/resolvers/zod'],
  shadcn: ['react', 'react-hook-form', 'zod', '@hookform/resolvers/zod', 'class-variance-authority', 'clsx', 'tailwind-merge', '@tanstack/react-table'],
  tailwind: ['react'],
  'tanstack-query': ['@tanstack/react-query', 'react', 'react-dom'],
  tdd: ['vitest', '@testing-library/react', 'react'],
  typescript: ['react', 'vitest'],
  'ui-design': ['react', 'next/image:default:Image', 'next/link:default:Link'],
  'feature-arch': ['react', '@tanstack/react-query', 'react-router', 'vitest', '@testing-library/react', 'zod'],
  'vercel-composition-patterns': ['react'],
  'vercel-react-best-practices': ['react', 'react-dom', 'next/server', 'next/headers', 'next/navigation', 'next/dynamic:default:dynamic', 'zod'],
  vitest: ['vitest', '@testing-library/react', 'react', 'vitest/config'],
  zod: ['zod', 'react-hook-form', '@hookform/resolvers/zod', 'react'],
}

// Without these, `React.useThing()` would resolve to an `any` stub and pass.
const NAMESPACE_IMPORTS = { React: 'react', ReactDOM: 'react-dom' }

// Candidate imports for a name in a skill, in priority order.
export function candidates(skill, name) {
  if (NAMESPACE_IMPORTS[name]) return [{ module: NAMESPACE_IMPORTS[name], name, statement: `import * as ${name} from '${NAMESPACE_IMPORTS[name]}'` }]
  return (BY_SKILL[skill] ?? []).flatMap((candidate) => {
    const [module, form, local] = candidate.split(':')
    if (form !== 'default') return [{ module, name, statement: `import { ${name} } from '${module}'` }]
    return local === name ? [{ module, name, statement: `import ${name} from '${module}'` }] : []
  })
}

export const packageSkills = () => Object.keys(BY_SKILL)

// Matchers such as `toBeInTheDocument` come from the reader's test setup file, not the snippet.
const JEST_DOM_SKILLS = new Set(['feature-arch', 'msw', 'react-hook-form', 'shadcn', 'tanstack-query', 'tdd', 'vitest'])
export const setupFile = (skill) => (JEST_DOM_SKILLS.has(skill) ? "import '@testing-library/jest-dom/vitest'\n" : 'export {}\n')

// Names that also exist as DOM globals, so tsc resolves them to the wrong thing instead of
// reporting them. A block that uses one without declaring or importing it means the library's.
const DOM_SHADOWED = ['screen']

export function shadowedImports(block) {
  return DOM_SHADOWED.filter(
    (name) =>
      new RegExp(`(?<![.\\w])${name}\\.(get|find|query|debug|log)`).test(block.code) &&
      !new RegExp(`(import|const|let|var|function)\\b[^;=]*\\b${name}\\b`).test(block.code)
  ).flatMap((name) => candidates(block.skill, name).filter(({ module }) => module === '@testing-library/react'))
}

// reader/<skill>.ts holds typed stand-ins for the reader's own code (`fetchUser`, `User`). They
// replace `any` stubs, so the library calls around them are checked for real. Never put a name
// there that a snippet presents as a library export.
export function readerImports(block) {
  const path = join(READER_DIR, `${block.skill}.ts`)
  if (!existsSync(path)) return []
  const names = [...readFileSync(path, 'utf8').matchAll(/^export (?:declare )?(?:abstract )?(?:async )?(?:const|let|function|class|type|interface|enum) ([A-Za-z_$][\w$]*)/gm)].map((match) => match[1])
  return [...new Set(names)]
    .filter((name) => {
      const word = name.replace(/\$/g, '\\$&')
      const used = new RegExp(`(?<![.\\w$'"\`-])${word}(?![\\w$'"\`-]|\\s*:)`).test(block.code)
      const declared = new RegExp(`\\b(import|const|let|var|function|class|type|interface|enum|namespace)\\b[^;=()\\n]*(?<![\\w$])${word}(?![\\w$])`).test(block.code)
      return used && !declared
    })
    .map((name) => ({ name, module: `reader/${block.skill}.ts`, statement: `import { ${name} } from '${path}'` }))
}
