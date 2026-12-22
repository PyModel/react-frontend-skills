---
title: Diagnose Common nuqs Errors
impact: LOW-MEDIUM
impactDescription: maps each message to its cause
tags: debug, errors, troubleshooting, common-issues, suspense
---

## Diagnose Common nuqs Errors

nuqs errors carry a code and a link, such as `See https://nuqs.dev/NUQS-404`. Find the cause here before you change code.

| Message or symptom | Cause | Fix |
|--------------------|-------|-----|
| `nuqs requires an adapter to work with your framework` (404) | No `NuqsAdapter` above the component | [setup-nuqs-adapter](setup-nuqs-adapter.md), in tests [debug-testing](debug-testing.md) |
| `useSearchParams() should be wrapped in a suspense boundary` or, with Cache Components, ``encountered URL data `useSearchParams()` in a Client Component outside of `<Suspense>` `` in `next build` | A hook in a prerendered page without `<Suspense>` | [setup-use-client](setup-use-client.md) |
| `Empty search params cache` (500) | `get()` before `parse()`, in a layout, or inside `'use cache'` | [server-parse-before-get](server-parse-before-get.md) |
| `Multiple adapter contexts detected` (303), `Multiple versions of the library are loaded` (409) | Two versions of nuqs or React in one app | `npm ls nuqs react`, then keep one version |
| `Max safe URL length exceeded` (414) | More than 2,000 characters in the URL | Move large state out of the URL |
| `URL update rate-limited by the browser` (429) | Too many URL updates in a short time; Safari has the lowest limit | A longer throttle: [perf-throttle-updates](perf-throttle-updates.md) |
| The URL changes, the server-rendered content does not | `shallow: true` is the default | [server-shallow-false](server-shallow-false.md) |
| The input keeps its text after a clear | `value={null}` | [state-controlled-inputs](state-controlled-inputs.md) |
| The state has the wrong type or default | Two parsers for one key | [setup-shared-parsers](setup-shared-parsers.md) |

**Incorrect (a silent fallback hides the cause):**

```tsx
import { searchParamsCache } from '@/lib/search-params'

export function ResultsHeader() {
  let query = ''
  try {
    query = searchParamsCache.get('q')
  } catch {
    // "Empty search params cache"
  }
  return <h1>Results for {query}</h1>
}
```

**Correct (the message names the missing step: call `parse()` above this component):**

```tsx
import type { SearchParams } from 'nuqs/server'
import { searchParamsCache } from '@/lib/search-params'

export async function Search({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await searchParamsCache.parse(searchParams)
  return <ResultsHeader />
}

function ResultsHeader() {
  return <h1>Results for {searchParamsCache.get('q')}</h1>
}
```

Reference: [nuqs Troubleshooting](https://nuqs.dev/docs/troubleshooting)
