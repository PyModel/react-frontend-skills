---
title: Import from the Dedicated Entrypoints
impact: MEDIUM
impactDescription: graphql is missing from the root, and one import style keeps handler files consistent
tags: setup, imports, entrypoints, esm
---

## Import from the Dedicated Entrypoints

MSW documents one entrypoint per namespace. The root `'msw'` still re-exports `http`, `HttpResponse`, `ws`, `sse` and the utilities, but it does not export `graphql`, so a root import of it fails.

**Incorrect (graphql from the root):**

```typescript
import { graphql, http, HttpResponse } from 'msw'
```

**Correct (one entrypoint per namespace):**

```typescript
import { http, HttpResponse } from 'msw/http'
import { graphql } from 'msw/graphql'
import { ws } from 'msw/ws'
import { sse } from 'msw/sse'
import { delay } from 'msw/utils/delay'
import { bypass } from 'msw/utils/bypass'
import { passthrough } from 'msw/utils/passthrough'

// Setup APIs
import { setupServer } from 'msw/node'
import { setupWorker } from 'msw/browser'
```

**Notes:**

- Only these come from the root: `getResponse`, `matchRequestUrl`, and types such as `RequestHandler`, `AnyHandler` and `DefaultBodyType`.
- `msw/graphql` imports the `graphql` package, an optional peer dependency. Install it in the project.
- MSW is ESM-only; the test runner must be able to load ESM packages.

Reference: [MSW 3 imports](https://mswjs.io/docs/migrations/2.x-to-3.x#imports)
