---
title: Use vitest run in Scripts
impact: MEDIUM
impactDescription: plain vitest starts watch mode in a terminal, so the next command of a chained script never runs
tags: perf, ci, run-mode, watch, reporters, scripts
---

## Use vitest run in Scripts

Plain `vitest` decides for itself. It watches in an interactive terminal, and runs once in CI, under a coding agent or without a TTY, as in a git hook. Write `vitest run` wherever the command must end.

**Incorrect (`npm run release` in a terminal waits for file changes and never builds):**

```json
{
  "scripts": {
    "test": "vitest",
    "release": "npm run test && npm run build"
  }
}
```

**Correct (the command says what it does):**

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "release": "npm run test && npm run build"
  }
}
```

**Reporters in CI:** on GitHub Actions, Vitest adds the `github-actions` reporter by itself. A `reporters` option or `--reporter` replaces the default list, so add to it:

```typescript
// vitest.config.ts
import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    reporters: [...configDefaults.reporters, 'junit'],
  },
})
```

`json`, `junit` and `html` reports go to `.vitest/`, not to stdout. `vitest run --reporter=json | jq` gets no JSON. Read `.vitest/json/output.json`, or set `['json', { stdout: true }]`. Add `.vitest` to `.gitignore`.

Reference: [Vitest watch](https://vitest.dev/config/watch), [Reporters](https://vitest.dev/guide/reporters)
