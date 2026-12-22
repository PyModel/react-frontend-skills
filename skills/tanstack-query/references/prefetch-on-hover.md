---
title: Prefetch on Hover for Perceived Speed
impact: MEDIUM
impactDescription: head start before navigation
tags: prefetch, hover, intent, perceived-performance
---

## Prefetch on Hover for Perceived Speed

Hover or keyboard focus can signal navigation intent and give a likely destination a head start. Prefetch only when the data cost, cache lifetime, and likelihood of navigation justify the request; a prefetched query may still be stale or pending when navigation occurs.

**Incorrect (the destination page fetches again: it has no staleTime):**

```tsx
import Link from 'next/link'

function ProjectLink({ projectId }: { projectId: string }) {
  const queryClient = useQueryClient()
  const prefetch = () => {
    void queryClient
      .query({ queryKey: ['project', projectId], queryFn: () => fetchProject(projectId) })
      .catch(noop)
  }

  return <Link href={`/projects/${projectId}`} onMouseEnter={prefetch}>View Project</Link>
}

function ProjectPage({ projectId }: { projectId: string }) {
  const { data } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => fetchProject(projectId),
  })
  return data ? <h1>{data.name}</h1> : <Skeleton />
}
```

**Correct (link and page share the options):**

```tsx
import { noop, queryOptions, useQuery, useQueryClient } from '@tanstack/react-query'
import Link from 'next/link'

const projectQuery = (projectId: string) =>
  queryOptions({
    queryKey: ['project', projectId],
    queryFn: () => fetchProject(projectId),
    staleTime: 60_000, // Repeated hovers and the page itself reuse the result
  })

function ProjectLink({ projectId }: { projectId: string }) {
  const queryClient = useQueryClient()
  // .catch(noop) keeps the prefetch best-effort
  const prefetch = () => void queryClient.query(projectQuery(projectId)).catch(noop)

  return (
    <Link
      href={`/projects/${projectId}`}
      onMouseEnter={prefetch}
      onFocus={prefetch} // Keyboard users
    >
      View Project
    </Link>
  )
}

function ProjectPage({ projectId }: { projectId: string }) {
  const { data } = useQuery(projectQuery(projectId))
  return data ? <h1>{data.name}</h1> : <Skeleton />
}
```

To prefetch several queries, call `queryClient.query` once for each of them in `prefetch`. They run in parallel.

Reference: [TanStack Query prefetching](https://tanstack.com/query/latest/docs/framework/react/guides/prefetching)
