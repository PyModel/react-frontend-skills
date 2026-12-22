---
title: Stream Server Components for Progressive Loading
impact: HIGH
impactDescription: the shell is sent before any data is ready, and each section appears on its own
tags: server, streaming, suspense, progressive-loading
---

## Stream Server Components for Progressive Loading

Split data-intensive Server Components and wrap them in Suspense to stream HTML progressively. The shell and the fast sections appear while slow ones still load.

**Incorrect (all-or-nothing rendering):**

```typescript
// app/page.tsx
export default async function Page() {
  const user = await fetchUser()
  const posts = await fetchPosts()
  const analytics = await fetchAnalytics() // slow

  return (
    <div>
      <Header user={user} />
      <PostList posts={posts} />
      <Analytics data={analytics} />
    </div>
  )
}
// Nothing renders until analytics completes.
// With Cache Components, next build rejects this page: uncached data outside <Suspense>.
```

**Correct (progressive streaming):**

```typescript
// app/page.tsx
import { Suspense } from 'react'

export default function Page() {
  return (
    <div>
      <Suspense fallback={<HeaderSkeleton />}>
        <Header />
      </Suspense>
      <Suspense fallback={<PostsSkeleton />}>
        <PostList />
      </Suspense>
      <Suspense fallback={<AnalyticsSkeleton />}>
        <Analytics />
      </Suspense>
    </div>
  )
}

// Each component fetches its own data
async function Header() {
  const user = await fetchUser()
  return <header>{user.name}</header>
}

async function PostList() {
  const posts = await fetchPosts()
  return <ul>{posts.map((post) => <li key={post.id}>{post.title}</li>)}</ul>
}

async function Analytics() {
  const data = await fetchAnalytics()
  return <AnalyticsChart data={data} />
}
// Each section appears when its own data is ready
```

React can group fallbacks that resolve close together, so sections do not always appear one by one.

Reference: [Streaming](https://nextjs.org/docs/app/guides/streaming)
