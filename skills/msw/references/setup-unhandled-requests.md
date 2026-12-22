---
title: Configure Unhandled Request Behavior
impact: CRITICAL
impactDescription: a request without a handler is rejected instead of reaching the real network with a warning
tags: setup, unhandled, error, configuration, onUnhandledFrame
---

## Configure Unhandled Request Behavior

By default MSW prints a warning for a request or WebSocket connection that no handler matches, and then performs it. Set `onUnhandledFrame: 'error'` in tests, so a request without a mock is rejected and never calls a real API.

**Incorrect (default 'warn' performs the request for real):**

```typescript
beforeAll(() => server.listen())
```

**Correct (unhandled requests are rejected):**

```typescript
// vitest.setup.ts
import { server } from './mocks/node'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
```

**Correct (exempt one URL with a handler, keep 'error' for the rest):**

```typescript
import { http } from 'msw/http'
import { passthrough } from 'msw/utils/passthrough'

export const handlers = [
  http.get('*/static/*', () => passthrough()),
]
```

**Custom callback:**

```typescript
import { HttpNetworkFrame } from 'msw/experimental'
import { isCommonAssetRequest } from 'msw/utils/is-common-asset-request'

server.listen({
  onUnhandledFrame({ frame, defaults }) {
    // Requests and WebSocket connections both arrive here; narrow before reading frame.data
    if (frame instanceof HttpNetworkFrame && isCommonAssetRequest(frame.data.request)) {
      return // performed as-is, no message
    }
    defaults.warn()
  },
})
```

- Strategies: `'warn'` (default), `'error'`, `'bypass'`. All three ignore URLs that end in an asset extension: `.js`, `.css`, images, fonts, but also `.json`, `.txt`, `.xml` and `.csv`. A missing mock for `/data/users.json` is not reported. A callback does not skip them, so call `isCommonAssetRequest()` yourself.
- In a callback, `defaults.warn()` and `defaults.error()` only print. The request still reaches the network. Use the `'error'` strategy to block it.
- With `'error'`, `fetch` rejects in Node.js. In the browser it resolves with a 500 response. The test fails only if nothing handles that: a test of the error state passes when its mock is missing. Mock the failure explicitly there.
- A handler that matches but returns nothing is not unhandled, so `'error'` does not report it (see [handler-v2-response-syntax](handler-v2-response-syntax.md)).

**When NOT to use this pattern:**
- Local development in the browser, where `'warn'` is less disruptive

Reference: [MSW listen() - onUnhandledFrame](https://mswjs.io/api/setup-server/listen#onunhandledframe)
