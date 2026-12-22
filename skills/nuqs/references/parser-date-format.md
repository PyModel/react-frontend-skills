---
title: Select the Date Parser That Matches the Value
impact: HIGH
impactDescription: prevents dates that move by one day between time zones
tags: parser, parseAsTimestamp, parseAsIsoDateTime, parseAsIsoDate, dates
---

## Select the Date Parser That Matches the Value

nuqs has three `Date` parsers. They differ in what they write to the URL. For a calendar day, use `parseAsIsoDate` and stay in UTC: it reads and writes the UTC day.

**Incorrect (local midnight: east of UTC the URL gets the previous day):**

```tsx
'use client'
import { useQueryState, parseAsIsoDate } from 'nuqs'

export default function StartDate() {
  const [start, setStart] = useQueryState('start', parseAsIsoDate)

  return (
    <button onClick={() => setStart(new Date(2026, 0, 15))}>
      {start?.toLocaleDateString() ?? 'January 15'}
    </button>
  )
}
```

**Correct (a date input and a UTC format keep the same day):**

```tsx
'use client'
import { useQueryState, parseAsIsoDate } from 'nuqs'

export default function StartDate() {
  const [start, setStart] = useQueryState('start', parseAsIsoDate)
  // URL: ?start=2026-01-15

  return (
    <label>
      {start?.toLocaleDateString(undefined, { timeZone: 'UTC' }) ?? 'Start date'}
      <input
        type="date"
        value={start?.toISOString().slice(0, 10) ?? ''}
        onChange={(e) => setStart(e.target.valueAsDate)}
      />
    </label>
  )
}
```

`valueAsDate` is midnight UTC, or `null` for an empty input. `new Date('')` is an invalid date, and the parser throws a `RangeError` when it writes one.

| Parser | URL Format | Use Case |
|--------|------------|----------|
| `parseAsIsoDate` | `2026-01-15` | Calendar days, date pickers |
| `parseAsIsoDateTime` | `2026-01-15T12:00:00.000Z` | A readable moment in time |
| `parseAsTimestamp` | `1768478400000` | A moment in time for an API that uses milliseconds |

Reference: [nuqs Date Parsers](https://nuqs.dev/docs/parsers/built-in#dates--timestamps)
