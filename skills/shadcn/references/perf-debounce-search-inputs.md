---
title: Debounce Search and Filter Inputs
impact: MEDIUM
impactDescription: one request per pause instead of one per keystroke
tags: perf, debounce, search, filtering, api
---

## Debounce Search and Filter Inputs

When a search asks the server, wait for a pause in the typing before the request. Pass the `signal` of TanStack Query to `fetch`, so that a request that is no longer needed is canceled. Do not debounce a filter over data that is already in the browser; use `useDeferredValue` if that filter is slow.

**Incorrect (typing "react" sends five requests):**

```tsx
function UserSearch() {
  const [query, setQuery] = useState("")
  const { data: users = [] } = useQuery({
    queryKey: ["users", query],
    queryFn: () => searchUsers(query),
    enabled: query !== "",
  })

  return (
    <>
      <Input aria-label="Search users" value={query} onChange={(event) => setQuery(event.target.value)} />
      <UserList users={users} />
    </>
  )
}
```

**Correct (the input updates at once, the query follows after a pause):**

```tsx
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useDebounce } from "use-debounce"

function UserSearch() {
  const [query, setQuery] = useState("")
  const [debouncedQuery] = useDebounce(query.trim(), 300)
  const { data: users = [], error } = useQuery({
    queryKey: ["users", debouncedQuery],
    queryFn: ({ signal }) => searchUsers(debouncedQuery, { signal }),
    enabled: debouncedQuery !== "",
    // The old results stay until the new ones arrive, but not when the input is empty
    placeholderData: debouncedQuery ? keepPreviousData : undefined,
  })

  return (
    <>
      <Input
        type="search"
        aria-label="Search users"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {error && <p role="alert">The search failed.</p>}
      <UserList users={users} />
    </>
  )
}
```

Choose the delay for your backend and your users. Run the search at once for Enter and for a click on a suggestion.

Reference: [TanStack Query cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation) · [useDeferredValue](https://react.dev/reference/react/useDeferredValue)
