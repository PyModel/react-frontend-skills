---
title: Implement Internationalized Error Messages
impact: MEDIUM
impactDescription: each user gets messages in their language, also with concurrent requests on a server
tags: error, i18n, localization, internationalization, server
---

## Implement Internationalized Error Messages

Zod has built-in locales for its default messages. In a browser there is one user, so set the locale once with `z.config()`. A server handles many users at once and `z.config()` is global: pass the locale to each parse instead.

**Incorrect (one request changes the language of all others):**

```typescript
import { z } from 'zod'
import { en, fr } from 'zod/locales'

const locales = { en, fr }
const signupSchema = z.object({ email: z.email() })

export async function POST(request: Request) {
  z.config(locales[localeOf(request)]())
  const result = signupSchema.safeParse(await request.json().catch(() => null))
  return Response.json({ issues: result.error?.issues }, { status: result.success ? 200 : 400 })
}
```

**Correct (the locale belongs to the parse call):**

```typescript
import { z } from 'zod'
import { en, fr } from 'zod/locales'

const messages = { en: en().localeError, fr: fr().localeError }
const signupSchema = z.object({ email: z.email() })

export async function POST(request: Request) {
  const error = messages[localeOf(request)]
  const result = signupSchema.safeParse(await request.json().catch(() => null), { error })
  return Response.json({ issues: result.error?.issues }, { status: result.success ? 200 : 400 })
}
```

**In the browser,** load only the active locale before the first parse:

```typescript
const { default: fr } = await import('zod/v4/locales/fr.js')
z.config(fr())
```

**With your own translations,** pass a function. It receives the issue and returns the text, or `undefined` to keep the default:

```typescript
const errorFor = (t: Translate) => (issue: z.core.$ZodRawIssue) => {
  if (issue.input === undefined) return t('validation.required')
  if (issue.code === 'too_small') return t('validation.tooSmall', { minimum: issue.minimum })
  return undefined
}

const result = signupSchema.safeParse(input, { error: errorFor(t) })
```

**Rules for this to work:**
- Do not write text in the schema. `.min(1, 'Name is required')` has priority over the locale and over `{ error }`.
- Message functions can run late, when `error` is first read. Keep them pure, and do not call `z.config()` between `safeParse()` and the read.

Reference: [Zod - Internationalization](https://zod.dev/error-customization#internationalization)
