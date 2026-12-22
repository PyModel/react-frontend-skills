---
title: Reset Modules When Testing Module State
impact: MEDIUM
impactDescription: module-level state is created once per file, so one test sees what another changed
tags: setup, modules, vi.resetModules, singletons, module-cache, stubEnv
---

## Reset Modules When Testing Module State

A module runs once per test file. To run its top level again, for example with another environment variable, call `vi.resetModules()` and import it dynamically. A static import keeps the first instance.

**Incorrect (config was already read when the test stubs the variable):**

```typescript
import { expect, it, vi } from 'vitest'
import { config } from './config'

it('uses the staging URL', () => {
  vi.stubEnv('API_URL', 'https://staging.example.com')
  expect(config.apiUrl).toBe('https://staging.example.com')
})
```

**Correct (stub, then import a fresh instance):**

```typescript
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

beforeEach(() => {
  vi.resetModules()
})

afterEach(() => {
  vi.unstubAllEnvs()
})

it('uses the staging URL', async () => {
  vi.stubEnv('API_URL', 'https://staging.example.com')
  const { config } = await import('./config')
  expect(config.apiUrl).toBe('https://staging.example.com')
})
```

- `vi.resetModules()` does not remove `vi.mock` or `vi.doMock` registrations. Use `vi.doUnmock`.
- After a reset, a class from the new instance is a different class. `instanceof` with a statically imported one is false.

**When NOT to use this pattern:**
- Code you can change: export a factory (`createConfig(env)`) and pass the value in

Reference: [vi.resetModules](https://vitest.dev/api/vi#vi-resetmodules)
