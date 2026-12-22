---
title: Use Test Context Expect in Concurrent Tests
impact: HIGH
impactDescription: the global expect cannot tell concurrent tests apart, so snapshots throw and expect.assertions() counts the wrong test
tags: async, concurrent, test.concurrent, snapshots, expect.assertions, parallel
---

## Use Test Context Expect in Concurrent Tests

Take `expect` from the test context in every concurrent test. The global `expect` keeps one "current test". After the first `await` that is often another test, so `toMatchSnapshot()` throws "cannot be used without test context" and `expect.assertions(n)` counts the assertions of all running tests.

**Incorrect (global expect in concurrent tests):**

```typescript
import { expect, test } from 'vitest'

test.concurrent('loads Alice', async () => {
  expect(await fetchUser(1)).toMatchSnapshot()
})

test.concurrent('loads Bob', async () => {
  expect(await fetchUser(2)).toMatchSnapshot()
})
```

**Correct (context expect):**

```typescript
import { test } from 'vitest'

test.concurrent('loads Alice', async ({ expect }) => {
  expect(await fetchUser(1)).toMatchSnapshot()
})

test.concurrent('loads Bob', async ({ expect }) => {
  expect(await fetchUser(2)).toMatchSnapshot()
})
```

Concurrency helps only tests that wait for something, such as I/O. Synchronous tests still run one after another.

Reference: [Vitest test.concurrent](https://vitest.dev/api/test#test-concurrent)
