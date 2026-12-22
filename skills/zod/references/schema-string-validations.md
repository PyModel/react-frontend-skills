---
title: Apply String Validations at Schema Definition
impact: HIGH
impactDescription: rejects empty, oversized and malformed strings at the boundary
tags: schema, string, validation, url, trim
---

## Apply String Validations at Schema Definition

`z.string()` accepts an empty string and a 10 MB string. Set the length and the format where you define the schema. String formats are top-level schemas: `z.email()`, `z.httpUrl()`, `z.uuid()`.

Validation does not make a value safe for HTML or SQL. Encode the output and use parameterized queries as well.

**Incorrect (all of these values pass):**

```typescript
import { z } from 'zod'

const commentSchema = z.object({
  author: z.string(),
  email: z.string(),
  content: z.string(),
  website: z.url().optional(), // any scheme, also javascript:
})

commentSchema.parse({
  author: '   ',
  email: 'invalid',
  content: 'x'.repeat(10_000_000),
  website: 'javascript:alert(1)',
})
```

**Correct (length, format and scheme are checked):**

```typescript
import { z } from 'zod'

const commentSchema = z.object({
  author: z.string().trim().min(1, 'Author is required').max(100, 'Author name is too long'),
  email: z.email('Enter a valid email address'),
  content: z.string().trim().min(1, 'Comment cannot be empty').max(5000, 'Comment is too long'),
  website: z.httpUrl('Enter an http or https URL').optional(),
})
```

`z.httpUrl()` needs a domain name and rejects `http://localhost:3000`. To allow local hosts, use `z.url({ protocol: /^https?$/ })`.

**Order matters.** Methods run from left to right: `.min(1).trim()` accepts `'   '`, `.trim().min(1)` does not. A format schema checks before a chained transform runs, so normalize first and then `pipe`:

```typescript
const emailSchema = z.string().trim().toLowerCase().pipe(z.email())
emailSchema.parse('  Ada@Example.com ') // 'ada@example.com'

const ibanSchema = z.string()
  .transform((value) => value.replace(/\s+/g, '').toUpperCase())
  .pipe(z.iban())
ibanSchema.parse('de89 3704 0044 0532 0130 00') // 'DE89370400440532013000'
```

**Details that surprise:**
- `min`, `max` and `length` count Unicode code points, not UTF-16 units. One visible character can be several code points; use `Intl.Segmenter` in a `refine` to limit visible characters.
- A blank form field sends `''`, which `.optional()` does not accept. Write `z.httpUrl('...').or(z.literal('')).optional()`.
- `z.iso.datetime()` requires seconds and rejects an offset. Options: `{ precision: -1 }` for minutes, `{ offset: true }` for `+02:00`.

Reference: [Zod API - Strings](https://zod.dev/api#strings) · [Zod API - URLs](https://zod.dev/api#urls)
