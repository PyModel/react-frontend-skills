---
title: Give Each Test the Environment It Needs
impact: MEDIUM
impactDescription: a DOM is created for every test file, also for files that test plain functions
tags: env, environment, projects, jsdom, happy-dom, docblock
---

## Give Each Test the Environment It Needs

`node` is the default environment and costs the least. Add a DOM only where a test renders. Use `projects` for a rule that covers many files, and a comment for a single file.

**Incorrect (every test file gets a DOM):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { environment: 'jsdom' },
})
```

**Correct (by file type):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'node', include: ['src/**/*.test.ts'], environment: 'node' } },
      { test: { name: 'dom', include: ['src/**/*.test.tsx'], environment: 'jsdom' } },
    ],
  },
})
```

**Correct (one file):**

```typescript
// src/hooks/useTheme.test.ts
// @vitest-environment jsdom
import { renderHook } from '@testing-library/react'
import { expect, it } from 'vitest'

it('starts with the light theme', () => {
  const { result } = renderHook(() => useTheme())
  expect(result.current).toBe('light')
})
```

Inline projects inherit the root `test` options, and arrays are added together. A root `include` runs in every project, and root `setupFiles` run for `node` tests too. Keep those arrays in the projects, or set `extends: false` on a project that must start clean.

Reference: [Vitest environment](https://vitest.dev/guide/environment), [Projects](https://vitest.dev/guide/projects#configuration)
