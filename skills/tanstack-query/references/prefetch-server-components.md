---
title: Prefetch in Server Components
impact: HIGH
impactDescription: the data arrives with the HTML instead of after hydration
tags: prefetch, server-components, ssr, next.js
---

## Prefetch in Server Components

In the Next.js App Router, prefetch in a Server Component and pass the dehydrated cache to the client. The request starts on the server instead of after the JavaScript has loaded.

**Incorrect (the request starts only after hydration):**

```tsx
// app/projects/[id]/page.tsx
'use client'

import { use } from 'react'

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data } = useQuery({
    queryKey: ['project', id],
    queryFn: () => fetchProject(id),
  })

  return data ? <h1>{data.name}</h1> : <Skeleton />
}
```

**Correct (prefetch in Server Component):**

```tsx
// app/projects/[id]/page.tsx
import { Suspense } from 'react'
import { dehydrate, HydrationBoundary, noop, QueryClient } from '@tanstack/react-query'

type Props = { params: Promise<{ id: string }> }

// With Cache Components, an await at the top of the page fails next build
export default function ProjectPage({ params }: Props) {
  return (
    <Suspense fallback={<Skeleton />}>
      <Project params={params} />
    </Suspense>
  )
}

async function Project({ params }: Props) {
  const { id } = await params
  const queryClient = new QueryClient() // One per request

  // Parallel; a query that fails is not dehydrated, and the client fetches it
  await Promise.all([
    queryClient.query(projectQueries.detail(id)).catch(noop),
    queryClient.query(projectQueries.members(id)).catch(noop),
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProjectDetails projectId={id} />
    </HydrationBoundary>
  )
}
```

```tsx
// components/ProjectDetails.tsx
'use client'

export function ProjectDetails({ projectId }: { projectId: string }) {
  const { data } = useQuery(projectQueries.detail(projectId))

  // Undefined only when the prefetch failed
  return data ? <h1>{data.name}</h1> : <Skeleton />
}
```

Set a `staleTime` above 0 in the client's default options (see `cache-client-lifetime`). With the default of 0, the browser fetches the hydrated data again on mount.

**Stream slow data instead of blocking the page:**

```tsx
void queryClient.query(projectQueries.activity(id)).catch(noop) // No await

const state = dehydrate(queryClient, {
  // Send the pending query too; read it with useSuspenseQuery inside a Suspense boundary
  shouldDehydrateQuery: (query) =>
    defaultShouldDehydrateQuery(query) || query.state.status === 'pending',
})
```

Reference: [Advanced Server Rendering](https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr)
