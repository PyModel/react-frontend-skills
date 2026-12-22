// Skill → npm package(s) → major version the skill's guidance targets, and the release it was
// audited against. `detect` compares the project's install with both; `lint` checks every skill
// named here exists; `verify/` checks `audited` against its exact pins.
export const PACKAGES = [
  { skill: 'react', packages: ['react'], target: 19, audited: '19.3.1' },
  { skill: 'nextjs', packages: ['next'], target: 16, audited: '16.5.3' },
  { skill: 'typescript', packages: ['@typescript/native', 'typescript'], target: 7, audited: '7.1.2' },
  { skill: 'tailwind', packages: ['tailwindcss'], target: 4, audited: '4.3.5' },
  { skill: 'zod', packages: ['zod'], target: 4, audited: '4.6.7' },
  { skill: 'tanstack-query', packages: ['@tanstack/react-query'], target: 5, audited: '5.108.9' },
  { skill: 'react-hook-form', packages: ['react-hook-form'], target: 7, audited: '7.94.0' },
  { skill: 'nuqs', packages: ['nuqs'], target: 2, audited: '2.10.3' },
  { skill: 'msw', packages: ['msw'], target: 3, audited: '3.0.13' },
  { skill: 'vitest', packages: ['vitest'], target: 5, audited: '5.1.2' },
  { skill: 'playwright', packages: ['@playwright/test'], target: 1, audited: '1.66.1' },
]
