---
title: Use Correct Entrypoint for Node.js
impact: HIGH
impactDescription: the setup functions exist only in msw/node and msw/browser; any other import fails
tags: setup, entrypoint, node, server, msw-node
---

## Use Correct Entrypoint for Node.js

`setupServer` is exported only from `msw/node` and `setupWorker` only from `msw/browser`. The root entrypoint exports neither, and Node.js cannot resolve `msw/browser` at all (`ERR_PACKAGE_PATH_NOT_EXPORTED`). Handler imports are covered in [setup-v3-handler-entrypoints](setup-v3-handler-entrypoints.md).

**Incorrect (the root does not export the setup functions):**

```typescript
import { setupServer } from 'msw'

const server = setupServer(...handlers)
```

**Correct (msw/node for tests, SSR and any other Node.js process):**

```typescript
// mocks/node.ts
import { setupServer } from 'msw/node'
import { handlers } from './handlers'

export const server = setupServer(...handlers)
```

**Correct (msw/browser for code that runs in a page):**

```typescript
// mocks/browser.ts
import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

export const worker = setupWorker(...handlers)
```

Keep the two calls in separate files, and import the shared `handlers` into both. A file that imports both entrypoints fails in Node.js.

Reference: [MSW Node.js integration](https://mswjs.io/guides/integrations/node)
