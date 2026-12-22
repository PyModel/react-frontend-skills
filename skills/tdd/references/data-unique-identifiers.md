---
title: Use Unique Identifiers Per Test
impact: MEDIUM
impactDescription: test files run in parallel, so a fixed id in a shared database collides
tags: data, identifiers, isolation, uniqueness, database
---

## Use Unique Identifiers Per Test

Tests that share a database or another service must not use the same keys. Create the keys in the test. In-memory data that each test creates does not need this.

**Incorrect (two files that use "user-1" break each other):**

```typescript
import { expect, it } from 'vitest'

it('finds a user by email', async () => {
  await db.users.insert({ id: 'user-1', email: 'a@example.com' })
  expect(await db.users.findByEmail('a@example.com')).toMatchObject({ id: 'user-1' })
})
```

**Correct (new keys for each run):**

```typescript
import { expect, it } from 'vitest'

it('finds a user by email', async () => {
  const id = crypto.randomUUID()
  const email = `${id}@example.com`
  await db.users.insert({ id, email })
  expect(await db.users.findByEmail(email)).toMatchObject({ id })
})
```

- Do not build ids from `Date.now()` alone. Two workers can get the same millisecond.
- Do not assert on totals such as "the table has one row". Other tests add rows too.
- The rows stay in the database. Clean up, or run each test in a transaction and roll it back.

Reference: [Eradicating Non-Determinism in Tests, Martin Fowler](https://martinfowler.com/articles/nonDeterminism.html), [Vitest: parallelism](https://vitest.dev/guide/parallelism)
