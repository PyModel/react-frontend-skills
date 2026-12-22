---
title: Use vitest run in Scripts and Hooks
impact: MEDIUM
impactDescription: plain vitest starts watch mode in a terminal, so a git hook or a chained script never ends
tags: perf, ci, run-mode, watch, reporters, scripts
---

## Use vitest run in Scripts and Hooks

Plain `vitest` decides for itself. It watches in an interactive terminal, and runs once in CI or without a TTY. Write `vitest run` wherever the command must end.

**Incorrect (in a terminal, the pre-push hook waits for file changes):**

```json
{
  "scripts": {
    "test": "vitest",
    "prepush": "npm run lint && npm run test"
  }
}
```

**Correct (the command says what it does):**

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "prepush": "npm run lint && npm run test"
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
