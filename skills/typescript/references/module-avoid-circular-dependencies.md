---
title: Avoid Circular Dependencies
impact: HIGH
impactDescription: prevents "Cannot access before initialization" errors that depend on import order
tags: module, circular, imports, initialization, architecture
---

## Avoid Circular Dependencies

When two modules import values from each other, one of them runs before the other has finished. If it reads the import at the top level, an ES module throws `ReferenceError: Cannot access 'x' before initialization`, and a CommonJS module sees `undefined`. Whether it fails depends on which file is loaded first, so an unrelated import can break the app.

**Incorrect (works or throws, depending on which file is loaded first):**

```typescript
// api.ts
import { DEFAULT_TIMEOUT } from './config'

export const API_URL = '/api'
export const createClient = () => ({ url: API_URL, timeout: DEFAULT_TIMEOUT })

// config.ts
import { API_URL } from './api'

export const DEFAULT_TIMEOUT = 5000
export const healthCheck = { url: `${API_URL}/health` } // throws when api.ts is loaded first, not when config.ts is
```

**Correct (shared values move to a module that imports neither):**

```typescript
// constants.ts
export const API_URL = '/api'
export const DEFAULT_TIMEOUT = 5000

// api.ts
import { API_URL, DEFAULT_TIMEOUT } from './constants'

export const createClient = () => ({ url: API_URL, timeout: DEFAULT_TIMEOUT })

// config.ts
import { API_URL } from './constants'

export const healthCheck = { url: `${API_URL}/health` }
```

**Cycles between types are harmless at runtime.** `import type` is erased, so two interfaces in different files can refer to each other.

**Detect cycles:**

```bash
npx madge --circular --extensions ts,tsx src
```

`madge` also reports the harmless `import type` cycles, unless `.madgerc` sets `detectiveOptions` to `{ "ts": { "skipTypeImports": true }, "tsx": { "skipTypeImports": true } }`. In ESLint, `import-x/no-cycle` from `eslint-plugin-import-x` ignores them.

Reference: [MDN: Cyclic imports](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Module_graph#cyclic_imports) · [Node.js: Cycles](https://nodejs.org/api/modules.html#cycles)
