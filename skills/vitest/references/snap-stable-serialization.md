---
title: Keep Changing Values Out of Snapshots
impact: MEDIUM
impactDescription: a date or random id in a snapshot fails the next run without a code change
tags: snap, serialization, deterministic, dates, uuids, property-matchers
---

## Keep Changing Values Out of Snapshots

Replace dates and ids with a property matcher, or fix the clock and the generator.

**Incorrect (fails on the next run):**

```typescript
import { expect, it } from 'vitest'

it('creates an order', () => {
  expect(createOrder({ item: 'Widget' })).toMatchInlineSnapshot(`
    {
      "createdAt": 2026-01-15T10:30:00.000Z,
      "id": "0b9c4c0e-9d55-4a58-8d9f-0f6a3a3f4c11",
      "item": "Widget",
    }
  `)
})
```

**Correct (match the type of the changing fields):**

```typescript
import { expect, it } from 'vitest'

it('creates an order', () => {
  expect(createOrder({ item: 'Widget' })).toMatchInlineSnapshot(
    { id: expect.any(String), createdAt: expect.any(Date) },
    `
    {
      "createdAt": Any<Date>,
      "id": Any<String>,
      "item": "Widget",
    }
  `,
  )
})
```

**Correct (fix the values, when the test is about them):**

```typescript
import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

it('stamps the order', () => {
  vi.setSystemTime(new Date('2026-01-01T00:00:00Z'))
  vi.spyOn(crypto, 'randomUUID').mockReturnValue('00000000-0000-4000-8000-000000000000')

  expect(createOrder({ item: 'Widget' })).toMatchObject({
    id: '00000000-0000-4000-8000-000000000000',
    createdAt: new Date('2026-01-01T00:00:00Z'),
  })
})
```

Reference: [toMatchInlineSnapshot](https://vitest.dev/api/expect#tomatchinlinesnapshot)
