---
title: Colocate Test Files with Source Files
impact: LOW
impactDescription: a missing or outdated test is visible next to the file it covers
tags: org, colocation, file-structure, discoverability
---

## Colocate Test Files with Source Files

Put `format.test.ts` next to `format.ts`. Follow the existing layout in a project that uses a separate `test` folder; consistency matters more. The default `include` pattern finds both.

**Incorrect (a second tree that must follow every move and rename):**

```
src/
  components/Button.tsx
  utils/format.ts
tests/
  components/Button.test.tsx
  utils/format.test.ts
```

**Correct (tests next to the code):**

```
src/
  components/
    Button.tsx
    Button.test.tsx
  utils/
    format.ts
    format.test.ts
```

- An app build follows imports, so it never contains test files.
- A library that is built with `tsc` needs `"exclude": ["src/**/*.test.*"]` in its build tsconfig.
- Tests that cover several modules, and end-to-end tests, belong in their own folder.

Reference: [Vitest: file layout](https://vitest.dev/guide/learn/testing-in-practice#file-layout)
