---
title: Use defineNetworkFixture from @msw/playwright
impact: MEDIUM
impactDescription: overrides handlers from the test process instead of serializing them into the page
tags: msw, playwright, e2e, network, fixture
---

## Use defineNetworkFixture from @msw/playwright

The official [`@msw/playwright`](https://github.com/mswjs/playwright) binding gives Playwright tests the `use()` and `resetHandlers()` API in the Node.js test process. It routes the traffic of the browser context through your handlers, so no worker script is needed.

**Incorrect (overrides cross the process boundary, so they cannot close over imports or test variables):**

```typescript
test('shows dashboard', async ({ page }) => {
  // The app must put msw on window for this
  await page.evaluate(() => {
    const { worker, http } = window.msw
    worker.use(http.get('/user', () => new Response('{}')))
  })
  await page.goto('/dashboard')
})
```

**Correct (a network fixture, and an override from the test):**

```typescript
// playwright.setup.ts
import { test as testBase } from '@playwright/test'
import { type AnyHandler } from 'msw'
import { defineNetworkFixture, type NetworkFixture } from '@msw/playwright'
import { handlers } from '../mocks/handlers.js'

interface Fixtures {
  handlers: Array<AnyHandler>
  network: NetworkFixture
}

export const test = testBase.extend<Fixtures>({
  // Initial list of the network handlers
  handlers: [handlers, { option: true }],

  network: [
    async ({ context, handlers }, use) => {
      const network = defineNetworkFixture({ context, handlers, onUnhandledFrame: 'warn' })
      await network.enable()
      await use(network)
      await network.disable()
    },
    { auto: true },
  ],
})

// dashboard.spec.ts - with `import { test } from './playwright.setup.js'`
import { http, HttpResponse } from 'msw/http'

test('displays the user dashboard', async ({ network, page }) => {
  network.use(
    http.get('/user', () =>
      HttpResponse.json({ id: 'abc-123', firstName: 'John' }),
    ),
  )

  await page.goto('/dashboard')
})
```

**Notes:**

- Install with `npm i -D msw @msw/playwright`.
- The default for unhandled requests is `'bypass'`: they reach the real network without a message.
- By default the fixture skips asset requests, and that includes URLs that end in `.json`, `.xml` or `.csv`. Pass `skipAssetRequests: false` to mock those.
- It sees only requests from the browser. Requests that your server makes while rendering need `setupServer` in that server process.
- A mocked response is sent in one piece, so streamed chunks arrive together.
- Relative `ws.link()` URLs resolve against the most recently created page in the context.
- For Vitest browser mode, do not use this package — use the plain browser integration with a test-context fixture instead (see [advanced-vitest-browser](advanced-vitest-browser.md)).

Reference: [@msw/playwright](https://github.com/mswjs/playwright)
