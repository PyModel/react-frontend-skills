---
title: Configure MSW for Vitest Browser Mode
impact: MEDIUM
impactDescription: starts the worker once per test file; a second worker.start() throws in MSW 3
tags: advanced, vitest, browser, worker, testing
---

## Configure MSW for Vitest Browser Mode

Browser Mode tests run in a real page, so use `setupWorker`. Start the worker in a file-scoped fixture and reset its handlers after each test. A test-scoped fixture that calls `worker.start()` fails from the second test on, because MSW 3 throws when the worker is already started.

**Incorrect (the second test fails with "the worker is already started"):**

```typescript
import type { SetupWorker } from 'msw/browser'
import { test as testBase } from 'vitest'

export const test = testBase.extend<{ worker: SetupWorker }>({
  worker: [
    async ({}, use) => {
      await worker.start()
      await use(worker)
      worker.resetHandlers()
    },
    { auto: true },
  ],
})
```

**Correct (one start per file, reset after each test):**

```typescript
// test-extend.ts
import { test as testBase } from 'vitest'
import { worker } from './mocks/browser'

export const test = testBase
  .extend('startedWorker', { auto: true, scope: 'file' }, async ({}, { onCleanup }) => {
    await worker.start({ onUnhandledFrame: 'error' })
    onCleanup(() => worker.stop())
    return worker
  })
  .extend('worker', { auto: true }, ({ startedWorker }, { onCleanup }) => {
    onCleanup(() => startedWorker.resetHandlers())
    return startedWorker
  })

// dashboard.test.tsx - with `import { test } from './test-extend'`
import { http, HttpResponse } from 'msw/http'
import { expect } from 'vitest'
import { page } from 'vitest/browser'

test('shows an error when the user cannot be loaded', async ({ worker }) => {
  worker.use(
    http.get('/api/user', () => new HttpResponse(null, { status: 500 }))
  )

  await render(<Dashboard />) // from vitest-browser-react
  await expect.element(page.getByText('Error loading')).toBeVisible()
})
```

**Correct (Vitest config; the msw plugin serves the worker script):**

```typescript
// vitest.config.ts
import { playwright } from '@vitest/browser-playwright'
import { msw } from 'msw/vite'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [msw({ mode: 'worker-only' })],
  test: {
    browser: {
      enabled: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
    },
  },
})
```

- Keep `auto: true`, so tests that do not name the fixture are mocked too.
- Reset in a fixture, not in a `test.afterEach()` of the shared file: with `isolate: false` that hook runs for the first test file only.
- In the browser, `onUnhandledFrame: 'error'` answers an unhandled request with a 500 response.

**When NOT to use this pattern:**
- Tests in the `node`, `jsdom` or `happy-dom` environment use `setupServer` (see [setup-lifecycle-hooks](setup-lifecycle-hooks.md))

Reference: [MSW Vitest integration](https://mswjs.io/guides/integrations/vitest)
