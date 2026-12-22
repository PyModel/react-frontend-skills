---
title: Know Common MSW Issues and Fixes
impact: LOW
impactDescription: maps each frequent symptom to the rule that fixes it
tags: debug, troubleshooting, issues, fixes, reference
---

## Know Common MSW Issues and Fixes

Start with the symptom in the table. If none fits, find the failing step with [debug-verify-interception](debug-verify-interception.md).

**Incorrect (an unset variable makes the path "undefined/user", which matches only a client with the same mistake):**

```typescript
import { http, HttpResponse } from 'msw/http'

export const handlers = [
  http.get(`${process.env.API_URL}/user`, () => HttpResponse.json({ name: 'John' })),
]
```

**Correct (set the variable for tests, next to the runner):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    env: { API_URL: 'https://api.example.com' },
  },
})
```

| Symptom | Cause and fix |
|---------|---------------|
| Handler never matches in Node.js | Relative path without a `location`: [handler-absolute-urls](handler-absolute-urls.md) |
| Handler ignores the query in its path | [match-query-params](match-query-params.md) |
| Another handler answers | [match-handler-order](match-handler-order.md) |
| `Failed to parse URL` | The client sends a relative URL and there is no `location`: give the client a base URL |
| Request hangs under fake timers | [test-fake-timers-config](test-fake-timers-config.md) |
| Data from an earlier test | Client cache: [test-clear-request-cache](test-clear-request-cache.md). Override: [test-reset-handlers](test-reset-handlers.md) |
| Element not found right after render | [test-async-utilities](test-async-utilities.md) |
| Cookies missing in Node.js | [advanced-cookies-auth](advanced-cookies-auth.md) |
| `TextEncoder` or `Request` `is not defined` in Jest | [test-jsdom-environment](test-jsdom-environment.md) |

Reference: [MSW debugging runbook](https://mswjs.io/docs/runbook)
