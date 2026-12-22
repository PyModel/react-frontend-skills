---
title: Fix Flaky Tests Immediately
impact: HIGH
impactDescription: people stop reading failures when some of them are false
tags: perf, flaky, retry, repeats, reliability
---

## Fix Flaky Tests Immediately

A flaky test passes and fails with the same code. Reproduce it, find what is not controlled, and fix that. A retry only hides it, and the race can also exist in production.

**Incorrect (the retry hides a race between the two saves):**

```typescript
import { expect, it } from 'vitest'

it('keeps the last value', { retry: 3 }, async () => {
  const draft = createDraft()
  void draft.save('first')
  void draft.save('second')
  await new Promise((resolve) => setTimeout(resolve, 50))
  expect(draft.saved).toBe('second')
})
```

**Correct (the test decides the order, and it is the difficult one):**

```typescript
import { expect, it } from 'vitest'

it('keeps the last value when the first request ends last', async () => {
  const first = Promise.withResolvers<void>()
  const second = Promise.withResolvers<void>()
  const requests = [first.promise, second.promise]
  const draft = createDraft({ send: () => requests.shift() ?? Promise.resolve() })

  const saves = [draft.save('first'), draft.save('second')]
  second.resolve()
  first.resolve()
  await Promise.all(saves)

  expect(draft.saved).toBe('second')
})
```

**To reproduce:**

- Repeat the test: `it('…', { repeats: 100 }, …)`. One failure fails the test.
- Change the order: `npx vitest run --sequence.shuffle`. The output prints the seed; use it again with `--sequence.seed`.

If you cannot fix it now, take the test out of the required run, and record the owner and the issue. The usual causes are shared state, time, random values, the network and missing `await`.

Reference: [Eradicating Non-Determinism in Tests, Martin Fowler](https://martinfowler.com/articles/nonDeterminism.html), [Vitest repeats](https://vitest.dev/api/test#repeats)
