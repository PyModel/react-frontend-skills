---
title: Avoid Mystery Guests
impact: HIGH
impactDescription: the reason for the expected result is in another file
tags: data, mystery-guest, readability, fixtures
---

## Avoid Mystery Guests

A mystery guest is data that a test uses but does not show. Write the values that decide the result in the test itself.

**Incorrect (why is it forbidden? The answer is in users.json):**

```typescript
import { expect, it } from 'vitest'
import users from './fixtures/users.json'

it('cannot delete the post', async () => {
  await expect(deletePost('post-1', users.second)).rejects.toThrow('Forbidden')
})
```

**Correct (the missing permission is visible):**

```typescript
import { expect, it } from 'vitest'

it('needs the delete permission', async () => {
  const reader = createMember({ permissions: ['read'] })
  await expect(deletePost('post-1', reader)).rejects.toThrow('Forbidden')
})
```

A file is fine when it is the subject, such as a sample PDF for a parser. Give it a name that says what is special: `invoice-without-total.pdf`.

Reference: [Obscure Test, xUnit Patterns](http://xunitpatterns.com/Obscure%20Test.html)
