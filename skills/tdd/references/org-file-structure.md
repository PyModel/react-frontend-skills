---
title: Follow Consistent Test File Structure
impact: LOW
impactDescription: you find the test of a file without a search
tags: org, file-structure, conventions, naming
---

## Follow Consistent Test File Structure

Use the layout that the project has. In a new project, put the unit test next to its source file, and put tests that cover several modules in their own folder. Use one suffix.

**Incorrect (four conventions; the last two files never run, because no pattern matches them):**

```text
src/services/userService.ts
src/services/tests/userService.spec.ts
tests/models/user.test.ts
spec/user_tests.ts
__tests__/userStuff.ts
```

**Correct (one convention):**

```text
src/
  services/
    userService.ts
    userService.test.ts
tests/
  integration/
    checkout-flow.test.ts
  e2e/
    checkout.spec.ts
```

Vitest runs files that match `**/*.{test,spec}.?(c|m)[jt]s?(x)`. Playwright also uses `.spec.ts`, so limit `include` to `src` and `tests/integration` in the Vitest config.

Reference: [Vitest: file layout](https://vitest.dev/guide/learn/testing-in-practice#file-layout), [include](https://vitest.dev/config/include)
