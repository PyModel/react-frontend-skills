---
title: Use beforeAll for Expensive One-Time Setup
impact: HIGH
impactDescription: a connection or migration in beforeEach is paid again for every test in the file
tags: setup, beforeAll, performance, database, fixtures, aroundEach
---

## Use beforeAll for Expensive One-Time Setup

Open connections and start servers once per file in `beforeAll`. Reset only the data between tests, so the tests stay independent.

**Incorrect (connects and migrates before every test):**

```typescript
import { afterEach, beforeEach, describe } from 'vitest'

describe('UserRepository', () => {
  let db: Database

  beforeEach(async () => {
    db = await Database.connect(connectionString)
    await db.migrate()
  })

  afterEach(() => db.disconnect())
})
```

**Correct (one connection, clean data):**

```typescript
import { afterAll, beforeAll, beforeEach, describe } from 'vitest'

describe('UserRepository', () => {
  let db: Database

  beforeAll(async () => {
    db = await Database.connect(connectionString)
    await db.migrate()
  })

  beforeEach(() => db.truncate('users'))
  afterAll(() => db.disconnect())
})
```

**Correct (roll back a transaction instead of truncating):**

```typescript
import { aroundEach } from 'vitest'

aroundEach(async (runTest) => {
  await db.transaction(async (transaction) => {
    await runTest()
    await transaction.rollback()
  })
})
```

- `beforeAll` runs once per file or `describe`, not once per run. For one container or server for the whole run, use `globalSetup`.
- Files run in parallel. Give each worker its own database, named with `process.env.VITEST_POOL_ID`.

Reference: [Vitest hooks](https://vitest.dev/api/hooks), [Database transaction per test](https://vitest.dev/guide/recipes/db-transaction)
