---
title: Group Tests with describe
impact: LOW
impactDescription: the failure message shows the path, such as "UserService > create > rejects a short password"
tags: org, describe, nesting, grouping, test-structure
---

## Group Tests with describe

Use one `describe` per function or feature when a file covers several. A hook inside it applies only to its tests. Keep one or two levels. A deeper tree usually means that the module does too much, so split the file.

**Incorrect (which function rejects the invalid email?):**

```typescript
import { it } from 'vitest'

it('works with valid data', () => {})
it('rejects an invalid email', () => {})
it('rejects an invalid email 2', () => {})
```

**Correct (one group per function):**

```typescript
import { beforeEach, describe, it } from 'vitest'

describe('createUser', () => {
  it('saves a valid user', () => {})
  it('rejects an invalid email', () => {})
})

describe('updateUser', () => {
  beforeEach(() => {
    // only for the update tests
  })

  it('changes the email', () => {})
  it('rejects an invalid email', () => {})
})
```

Run one group with `npx vitest run users.test.ts -t 'updateUser > rejects'`. An argument without `-t` filters file paths, not test names.

Reference: [Grouping with describe](https://vitest.dev/guide/learn/testing-in-practice#grouping-with-describe), [Test filtering](https://vitest.dev/guide/filtering)
