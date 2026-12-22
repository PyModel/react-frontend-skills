---
title: Flatten API to Reduce Waterfalls
impact: HIGH
impactDescription: one round trip instead of one per dependent query
tags: prefetch, api-design, waterfalls, architecture
---

## Flatten API to Reduce Waterfalls

When queries depend on each other (`getUserByName` → `getProjectsByUser`), consider an endpoint that combines them. No client-side technique can start the second request before the first one returns.

**Incorrect (two round trips from the browser):**

```tsx
function UserProjects({ username }: { username: string }) {
  const { data: user } = useQuery({
    queryKey: ['user', { username }],
    queryFn: () => getUserByName(username),
  })

  // Must wait for the user ID
  const { data: projects } = useQuery({
    queryKey: ['projects', user?.id],
    queryFn: user ? () => getProjectsByUser(user.id) : skipToken,
  })

  return projects ? <ProjectList projects={projects} /> : <Skeleton />
}
```

**Correct (the backend joins user and projects):**

```tsx
function UserProjects({ username }: { username: string }) {
  const { data: projects } = useQuery({
    queryKey: ['projects', { username }],
    queryFn: () => getProjectsByUsername(username), // GET /api/projects?username=...
  })

  return projects ? <ProjectList projects={projects} /> : <Skeleton />
}
```

**When the backend cannot join, move the chain to your own server:**

```typescript
// app/api/projects/route.ts - the two calls run close to the data
export async function GET(request: Request) {
  const username = new URL(request.url).searchParams.get('username')
  if (!username) return Response.json({ error: 'username is required' }, { status: 400 })

  const user = await getUserByName(username)
  // Anyone can call this endpoint: canReadProjects is your own authorization check
  if (!(await canReadProjects(request, user.id))) return Response.json({ error: 'Forbidden' }, { status: 403 })

  return Response.json(await getProjectsByUser(user.id))
}
```

A combined endpoint adds coupling and server work. Measure the end-to-end latency, and keep resources separate when they need separate caching.

Reference: [Request Waterfalls](https://tanstack.com/query/latest/docs/framework/react/guides/request-waterfalls)
