---
title: Use Conditional Retry Based on Error Type
impact: HIGH
impactDescription: shows permanent errors at once instead of after three retries
tags: error, retry, conditional, http-status
---

## Use Conditional Retry Based on Error Type

A 404 or 403 fails again in the same way, so each retry only delays the message. Retry transient errors: network failures, 5xx, 408 (timeout) and 429 (rate limit).

**Incorrect (retries everything):**

```typescript
useQuery({
  queryKey: ['user', userId],
  queryFn: () => fetchUser(userId),
  retry: 3, // The default: "not found" appears after 1s + 2s + 4s of backoff
})
```

**Correct (stop at permanent client errors):**

```typescript
const TRANSIENT_4XX = [408, 429]

function shouldRetry(failureCount: number, error: Error) {
  const isPermanent =
    error instanceof ApiError &&
    error.status >= 400 &&
    error.status < 500 &&
    !TRANSIENT_4XX.includes(error.status)
  return !isPermanent && failureCount < 3
}

useQuery({
  queryKey: ['user', userId],
  queryFn: () => fetchUser(userId),
  retry: shouldRetry,
})
```

**Throw a typed error (`fetch` does not reject on 4xx and 5xx):**

```typescript
class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function fetchUser(id: string): Promise<User> {
  const response = await fetch(`/api/users/${encodeURIComponent(id)}`)
  if (!response.ok) throw new ApiError(response.status, `Request failed: ${response.status}`) // statusText is empty on HTTP/2
  return response.json()
}
```

**Set it once for all queries:**

```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // The server does not retry by default. Keep that: 1s + 2s + 4s of backoff would delay the page
      retry: (failureCount, error) => typeof window !== 'undefined' && shouldRetry(failureCount, error),
    },
  },
})
```

Reference: [Query Retries](https://tanstack.com/query/latest/docs/framework/react/guides/query-retries)
