---
title: Set Meaningful Coverage Targets
impact: LOW
impactDescription: coverage finds code that no test runs, and says nothing about the assertions
tags: strat, coverage, thresholds, metrics
---

## Set Meaningful Coverage Targets

Read the coverage report to find untested code, and ask whether that worries you. As a goal, a number leads to tests without value. If you want a gate, protect the modules where a bug is expensive.

**Incorrect (a global 100% rewards tests of getters):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { coverage: { thresholds: { 100: true } } },
})
```

**Correct (strict where it matters, and every source file is in the report):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      thresholds: {
        'src/billing/**': { branches: 90, perFile: true },
      },
    },
  },
})
```

- Without `coverage.include`, a file that no test imports is not in the report.
- Branch coverage shows a missing `else`. Line coverage does not.
- To check whether the assertions notice bugs, see [strat-mutation-testing](strat-mutation-testing.md).

Reference: [Test Coverage, Martin Fowler](https://martinfowler.com/bliki/TestCoverage.html), [Vitest coverage](https://vitest.dev/config/coverage)
