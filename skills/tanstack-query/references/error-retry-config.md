---
title: Configure Retry with Exponential Backoff
impact: MEDIUM
impactDescription: balances recovery against the time until the user sees the error
tags: error, retry, backoff, configuration
---

## Configure Retry with Exponential Backoff

By default a failed query retries 3 times with exponential backoff in the browser, and not at all on the server. The user sees the error only after the last retry. Configure `retry` and `retryDelay` by how long the user can wait.

**Default behavior:**

```typescript
// Retries 3 times with exponential backoff (1s, 2s, 4s)
// The error shows after 4 requests and 7 seconds of waiting
useQuery({
  queryKey: ['data'],
  queryFn: fetchData,
  // retry: 3 (default)
  // retryDelay: attempt => Math.min(1000 * 2 ** attempt, 30000) (default)
})
```

**Fast-fail for user-initiated actions:**

```typescript
// User clicks search - don't make them wait
useQuery({
  queryKey: ['search', term],
  queryFn: () => searchUsers({ q: term }),
  retry: 1,              // One retry only
  retryDelay: 500,       // Quick retry
})
```

**Patient retry for background data:**

```typescript
// Dashboard widget - can wait for recovery
useQuery({
  queryKey: ['analytics'],
  queryFn: fetchAnalytics,
  retry: 5, // With the default backoff the last request goes out after 31 seconds
})
```

**Custom backoff strategies:**

```typescript
// attempt is 0 for the first retry
const linear = (attempt: number) => (attempt + 1) * 1000 // 1s, 2s, 3s

// Random jitter spreads the retries of many clients after an outage
const jittered = (attempt: number) =>
  Math.min(1000 * 2 ** attempt, 30_000) + Math.random() * 1000

useQuery({
  queryKey: ['analytics'],
  queryFn: fetchAnalytics,
  retryDelay: jittered, // Or linear, or a number for a fixed delay
})
```

**Global defaults (mutations do not retry unless you set it):**

```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // The default backoff stays: 1s, 2s. A global value also applies on the server,
      // where the default is 0, so a failed prefetch would delay the page
      retry: typeof window === 'undefined' ? 0 : 2,
    },
  },
})
```

Reference: [Query Retries](https://tanstack.com/query/latest/docs/framework/react/guides/query-retries)
