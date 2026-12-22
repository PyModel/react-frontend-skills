---
title: Use Mutation Testing to Validate Test Quality
impact: LOW
impactDescription: shows code that is covered, but whose bugs no assertion notices
tags: strat, mutation-testing, stryker, quality, coverage
---

## Use Mutation Testing to Validate Test Quality

A mutation tool changes your code, for example `*` to `/`, and runs the tests. If they stay green, no assertion checks that code. Use it on modules where a wrong result is expensive.

**Incorrect (100% coverage, and Stryker reports `price / 0.2` as survived):**

```typescript
import { expect, it } from 'vitest'

function discount(price: number, premium: boolean): number {
  return premium ? price * 0.2 : price * 0.1
}

it('calculates the discount', () => {
  expect(discount(100, true)).toBeDefined()
  expect(discount(100, false)).toBeDefined()
})
```

**Correct (every mutant is killed):**

```typescript
import { expect, it } from 'vitest'

function discount(price: number, premium: boolean): number {
  return premium ? price * 0.2 : price * 0.1
}

it.each([
  { premium: true, expected: 20 },
  { premium: false, expected: 10 },
])('premium $premium: $expected off 100', ({ premium, expected }) => {
  expect(discount(100, premium)).toBe(expected)
})
```

```bash
npm install -D @stryker-mutator/core @stryker-mutator/vitest-runner
npx stryker run --testRunner vitest --mutate "src/billing/**/*.ts,!**/*.test.ts"
```

Read the survivors one by one. A survivor is a missing test, unnecessary code, or a change without a visible effect. Do not aim for a score. A run executes the tests for every mutant, so run it on changed modules or at night.

Reference: [Stryker: Vitest runner](https://stryker-mutator.io/docs/stryker-js/vitest-runner/), [Mutant states](https://stryker-mutator.io/docs/mutation-testing-elements/mutant-states-and-metrics/)
