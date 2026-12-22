import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { PACKAGES } from '../../bin/packages.mjs'
import { WORKSPACE } from './typecheck.mjs'

// The exact pins in package.json are the audited baseline. Label is the package's name in the
// README table and in AGENTS.md.
export const AUDITED = [
  { skill: 'react', package: 'react', label: 'React' },
  { skill: 'nextjs', package: 'next', label: 'Next.js' },
  { skill: 'typescript', package: 'typescript', label: 'TypeScript' },
  { skill: 'tailwind', package: 'tailwindcss', label: 'Tailwind' },
  { skill: 'vitest', package: 'vitest', label: 'Vitest' },
  { skill: 'playwright', package: '@playwright/test', label: 'Playwright' },
  { skill: 'msw', package: 'msw', label: 'MSW' },
  { skill: 'tanstack-query', package: '@tanstack/react-query', label: 'TanStack Query' },
  { skill: 'react-hook-form', package: 'react-hook-form', label: 'React Hook Form' },
  { skill: 'zod', package: 'zod', label: 'Zod' },
  { skill: 'nuqs', package: 'nuqs', label: 'nuqs' },
]

const pins = () => JSON.parse(readFileSync(join(WORKSPACE, 'package.json'), 'utf8')).dependencies

export function auditedRelease(skill) {
  const entry = AUDITED.find((item) => item.skill === skill)
  return entry ? `${entry.package}@${pins()[entry.package]}` : undefined
}

// A full version of the audited major in a SKILL.md must be the pinned one.
export function skillVersionProblems(skill, text, version) {
  const [major] = version.split('.')
  const stated = text.match(new RegExp(`(?<![\\w.])${major}\\.\\d+\\.\\d+(?![\\w.]*\\d)`, 'g')) ?? []
  return stated.filter((found) => found !== version).map((found) => `${skill}/SKILL.md states ${found}, the pin is ${version}`)
}

// Every surface that states the baseline must state the pins.
export function surfaceProblems(root) {
  const versions = pins()
  const problems = []
  const readme = readFileSync(join(root, 'README.md'), 'utf8')
  const agents = /^- Current baseline .*$/m.exec(readFileSync(join(root, 'AGENTS.md'), 'utf8'))?.[0] ?? ''
  for (const { skill, package: name, label } of AUDITED) {
    const version = versions[name]
    const { audited } = PACKAGES.find((entry) => entry.skill === skill)
    if (audited !== version) problems.push(`bin/packages.mjs says ${skill} was audited at ${audited}, the pin is ${version}`)
    if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) problems.push(`verify/package.json must pin ${name} to an exact version`)
    problems.push(...skillVersionProblems(skill, readFileSync(join(root, 'skills', skill, 'SKILL.md'), 'utf8'), version))
    if (!readme.includes(`\`${name}\` ${version}`)) problems.push(`README.md baseline table does not state ${name} ${version}`)
    if (!agents.includes(`${label} ${version}`)) problems.push(`AGENTS.md baseline does not state ${label} ${version}`)
  }
  return problems
}

export async function behindRegistry() {
  const versions = pins()
  return Promise.all(
    AUDITED.map(async ({ package: name }) => {
      const response = await fetch(`https://registry.npmjs.org/${name.replace('/', '%2F')}/latest`, { signal: AbortSignal.timeout(30_000) })
      if (!response.ok) throw new Error(`npm registry answered ${response.status} for ${name}`)
      const { version: latest } = await response.json()
      return { package: name, audited: versions[name], latest, behind: latest !== versions[name] }
    })
  )
}
