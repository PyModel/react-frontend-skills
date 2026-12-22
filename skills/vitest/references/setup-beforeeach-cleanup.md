---
title: Clean Up in afterEach Hooks
impact: CRITICAL
impactDescription: storage, stubs, fake timers and rendered components stay for the next test in the file
tags: setup, afterEach, cleanup, isolation, testing-library, unstubEnvs
---

## Clean Up in afterEach Hooks

Undo in `afterEach` what a test changes outside itself. A cleanup at the end of the test body does not run when an assertion fails.

**Incorrect (a failed assertion skips the cleanup):**

```typescript
import { expect, it } from 'vitest'

it('reads the theme from storage', () => {
  localStorage.setItem('theme', 'dark')
  expect(getTheme()).toBe('dark')
  localStorage.clear()
})
```

**Correct (afterEach runs after every result):**

```typescript
import { afterEach, expect, it } from 'vitest'

afterEach(() => {
  localStorage.clear()
})

it('reads the theme from storage', () => {
  localStorage.setItem('theme', 'dark')
  expect(getTheme()).toBe('dark')
})
```

**Correct (cleanup that every file needs, in the setup file):**

```typescript
// vitest.setup.ts
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  // Testing Library unmounts by itself only with `globals: true`
  cleanup()
  vi.useRealTimers()
})
```

```typescript
// vitest.config.ts
export default defineConfig({
  test: {
    setupFiles: ['./vitest.setup.ts'],
    restoreMocks: true, // vi.spyOn
    unstubEnvs: true, // vi.stubEnv
    unstubGlobals: true, // vi.stubGlobal
  },
})
```

For a resource that one test creates, use `onTestFinished(() => server.close())` inside that test.

Reference: [Vitest hooks](https://vitest.dev/api/hooks), [Testing Library cleanup](https://testing-library.com/docs/react-testing-library/api#cleanup)
