---
title: Provide Custom Error Messages
impact: HIGH
impactDescription: the user reads what to do instead of "expected string to have >=8 characters"
tags: error, messages, user-experience, validation
---

## Provide Custom Error Messages

The default messages describe the check, not the action: `Too small: expected string to have >=8 characters`. Set the text that the user sees with the `error` parameter. It accepts a string, or a function that receives the issue.

**Incorrect (technical messages in the form):**

```typescript
import { z } from 'zod'

const signupSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
  age: z.number().min(18),
})

signupSchema.safeParse({ email: 'bad', password: '123', age: 15 })
// Invalid email address
// Too small: expected string to have >=8 characters
// Too small: expected number to be >=18
```

**Correct (each message says what to do):**

```typescript
import { z } from 'zod'

const signupSchema = z.object({
  email: z.email({
    error: (issue) => (issue.input === undefined ? 'Enter your email address' : 'Enter a valid email address'),
  }),
  password: z.string('Enter a password').min(8, 'Use at least 8 characters'),
  age: z.number('Enter your age').min(18, 'You must be at least 18 years old'),
})
```

The message on a check (`.min(8, '...')`) is for that check only. The message on the schema (`z.string('...')`) is for a missing value or a wrong type, and also for each check without its own message: `z.string('Enter a password').min(8)` says "Enter a password" for `'abc'`. An empty string is not a missing value: it fails `.min(1)`.

**For consistent wording in the whole application,** set one error function at startup. Return `undefined` to keep the default message:

```typescript
z.config({
  customError: (issue) => {
    if (issue.input === undefined) return 'This field is required'
    if (issue.code === 'too_small' && issue.origin === 'string') {
      return `Use at least ${issue.minimum} characters`
    }
    return undefined
  },
})
```

A message on the schema has priority over one passed to `safeParse(data, { error })`, and that one has priority over `customError`. For more than one language, see `error-i18n`.

Reference: [Zod - Customizing errors](https://zod.dev/error-customization)
