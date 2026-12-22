---
title: Mock External Dependencies
impact: HIGH
impactDescription: a test that sends real email or charges a real card cannot run on every change
tags: isolate, mocking, dependencies, external-services
---

## Mock External Dependencies

Replace what is slow, unreliable or has effects outside the test: email, payment, third-party APIs. Keep your own modules real, because each replaced one is a part that the test no longer checks.

**Incorrect (sends an email on every run, and fails when the mail server is down):**

```typescript
import { expect, it } from 'vitest'

it('welcomes a new user', async () => {
  await register({ email: 'a@example.com', name: 'Alice' }, { sendEmail: smtp.send })
  expect(await inbox.subjects('a@example.com')).toContain('Welcome, Alice')
})
```

**Correct (the edge is replaced, the registration is real):**

```typescript
import { expect, it, vi } from 'vitest'

it('welcomes a new user', async () => {
  const sendEmail = vi.fn<SendEmail>().mockResolvedValue(undefined)

  await register({ email: 'a@example.com', name: 'Alice' }, { sendEmail })

  expect(sendEmail).toHaveBeenCalledWith({ to: 'a@example.com', subject: 'Welcome, Alice' })
})
```

- Give `vi.fn` the type of the real function. A fake with a wrong result then fails the type check. The arguments of `toHaveBeenCalledWith` are not type-checked.
- For HTTP, use MSW (see [perf-avoid-network-calls](perf-avoid-network-calls.md)).
- You can replace a slow database call too. Test the query itself against a real database, because a mock accepts wrong SQL.

Reference: [Vitest: when to mock](https://vitest.dev/guide/learn/testing-in-practice#when-to-mock), [Software Engineering at Google: test doubles](https://abseil.io/resources/swe-book/html/ch13.html)
