---
title: Use happy-dom Over jsdom When Possible
impact: MEDIUM
impactDescription: the DOM environment is created again for every test file, and happy-dom is cheaper to create
tags: perf, happy-dom, jsdom, environment, dom-testing
---

## Use happy-dom Over jsdom When Possible

Compare the `environment` share in the `Duration` line of a run. If it is large, try happy-dom. It implements less of the platform than jsdom, so run the full suite before you switch.

**Incorrect (a DOM for every file, also for plain functions):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { environment: 'jsdom' },
})
```

**Correct (happy-dom for components, node for the rest):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'node', include: ['src/**/*.test.ts'], environment: 'node' } },
      { test: { name: 'dom', include: ['src/**/*.test.tsx'], environment: 'happy-dom' } },
    ],
  },
})
```

- `npx vitest doctor` measures a jsdom suite under happy-dom when both packages are installed.
- For one file that needs the other environment, add `// @vitest-environment jsdom` as its first line.
- happy-dom has `ResizeObserver`, `IntersectionObserver` and `scrollIntoView`; jsdom 31 does not.
- Layout, navigation and real browser behavior need Browser Mode, not another DOM emulation.

Reference: [Vitest: test environments](https://vitest.dev/guide/improving-performance#test-environments)
