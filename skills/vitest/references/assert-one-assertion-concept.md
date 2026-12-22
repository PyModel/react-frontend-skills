---
title: Test One Behavior Per Test
impact: LOW-MEDIUM
impactDescription: a test stops at its first failed assertion, so the behaviors after it are not checked
tags: assert, organization, expect.soft, test-design
---

## Test One Behavior Per Test

Give each behavior its own test. Several assertions about one result are fine. An "and" in the test name is a sign to split it.

**Incorrect (a wrong email hides whether formatting works):**

```typescript
import { expect, it } from 'vitest'

it('creates, formats and updates a user', () => {
  const account = new Account('Alice', 'alice@test.com')
  expect(account.email).toBe('alice@test.com')
  expect(account.toString()).toBe('Alice <alice@test.com>')

  account.updateEmail('new@test.com')
  expect(account.email).toBe('new@test.com')
})
```

**Correct (one behavior each):**

```typescript
import { expect, it } from 'vitest'

it('formats as "name <email>"', () => {
  const account = new Account('Alice', 'alice@test.com')
  expect(account.toString()).toBe('Alice <alice@test.com>')
})

it('updates the email', () => {
  const account = new Account('Alice', 'alice@test.com')
  account.updateEmail('new@test.com')
  expect(account.email).toBe('new@test.com')
})
```

**Correct (several facts about one result, all reported):**

```typescript
import { expect, it } from 'vitest'

it('creates an account from the form', () => {
  const account = new Account('Alice', 'alice@test.com')
  expect.soft(account.name).toBe('Alice')
  expect.soft(account.email).toBe('alice@test.com')
})
```

`expect.soft` marks the test as failed but continues.

Reference: [Vitest: one behavior per test](https://vitest.dev/guide/learn/testing-in-practice#one-behavior-per-test), [expect.soft](https://vitest.dev/api/expect#soft)
