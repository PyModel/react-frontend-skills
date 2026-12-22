---
title: Use Setup Files for Shared Configuration
impact: MEDIUM
impactDescription: matchers, cleanup and the mock server are the same in every test file
tags: env, setupFiles, globalSetup, configuration, testing-library
---

## Use Setup Files for Shared Configuration

`setupFiles` run before each test file, in the same process as the tests. Put matchers, cleanup and the MSW server there. For work that must run once per run, such as starting a database, use `globalSetup`.

**Incorrect (each file repeats the setup, and one forgets it):**

```typescript
// UserList.test.tsx
import '@testing-library/jest-dom/vitest'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { server } from './mocks/node'

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
```

**Correct (one setup file):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'node', include: ['src/**/*.test.ts'] } },
      {
        test: {
          name: 'dom',
          include: ['src/**/*.test.tsx'],
          environment: 'jsdom',
          setupFiles: ['./vitest.setup.ts'],
        },
      },
    ],
  },
})
```

```typescript
// vitest.setup.ts
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { server } from './mocks/node'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  cleanup()
  server.resetHandlers()
})
afterAll(() => server.close())
```

- Keep setup files small. Their cost is paid for every test file and shows as `setup` in the `Duration` line.
- Import the matchers from `@testing-library/jest-dom/vitest`. The entry without `/vitest` needs a global `expect`.
- Import as little of your own code as possible. A module that the setup file loaded stays cached with its real dependencies, so a `vi.mock` of one of them in a test file has no effect on it.

Reference: [Vitest setupFiles](https://vitest.dev/config/setupfiles), [globalSetup](https://vitest.dev/config/globalsetup)
