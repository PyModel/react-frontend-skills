---
title: Choose Imports or Globals Once
impact: LOW
impactDescription: without globals, libraries that hook into afterEach by themselves do nothing
tags: env, globals, configuration, imports, testing-library, types
---

## Choose Imports or Globals Once

By default `describe`, `it`, `expect` and `vi` must be imported. Keep that in new projects: every file shows where its functions come from. Two libraries behave differently without globals, so configure them in the setup file.

**Incorrect (without `globals: true`, the first line throws "expect is not defined"):**

```typescript
// vitest.setup.ts
import '@testing-library/jest-dom'
```

**Correct (explicit imports):**

```typescript
// vitest.setup.ts
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Testing Library registers this itself only when afterEach is a global
afterEach(cleanup)
```

**Alternative (globals, for a project that already uses them):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { globals: true },
})
```

```json
{
  "compilerOptions": { "types": ["vitest/globals"] }
}
```

If `describe is not defined` appears only when you run Vitest from a subfolder, the config was not loaded. Vitest does not look for it in parent directories; pass `--config`.

Reference: [Vitest globals](https://vitest.dev/config/globals)
