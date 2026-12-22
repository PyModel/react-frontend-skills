---
title: Use after() for Non-Blocking Operations
impact: MEDIUM
impactDescription: faster response times
tags: server, async, logging, analytics, side-effects
---

## Use after() for Non-Blocking Operations

Use Next.js's `after()` to schedule work that should execute after a response is sent. This prevents logging, analytics, and other side effects from blocking the response.

**Incorrect (blocks response):**

```tsx
import { logUserAction } from '@/app/utils'

export async function POST(request: Request) {
  const session = await auth()
  if (!session) return new Response('Unauthorized', { status: 401 })
  await updateDatabase(request)
  
  // Logging blocks the response
  const userAgent = request.headers.get('user-agent') || 'unknown'
  await logUserAction({ userId: session.user.id, userAgent })
  
  return Response.json({ status: 'success' })
}
```

**Correct (non-blocking):**

```tsx
import { after } from 'next/server'
import { logUserAction } from '@/app/utils'

export async function POST(request: Request) {
  const session = await auth()
  if (!session) return new Response('Unauthorized', { status: 401 })
  await updateDatabase(request)
  
  // Log after response is sent. Log the user id, never the session cookie:
  // a session id in a log lets anyone who reads the log take over the session
  after(async () => {
    const userAgent = request.headers.get('user-agent') || 'unknown'
    await logUserAction({ userId: session.user.id, userAgent })
  })
  
  return Response.json({ status: 'success' })
}
```

The response can finish before the callback runs, while Next.js keeps the route alive for the returned callback Promise. Await asynchronous work inside the callback so the platform can track its completion.

**Common use cases:**

- Analytics tracking
- Request logging
- Non-user-visible cache maintenance
- Cleanup tasks

**Important notes:**

- `after()` runs even if the response fails or redirects
- Works in Server Actions, Route Handlers, Server Components, and Proxy
- In a Server Component, read `cookies()` and `headers()` before `after()` and pass the values in; the callback cannot call them there
- `after()` is best-effort and is not retried. For work that must complete, such as audit records, emails, or payments, use a background job

Reference: [https://nextjs.org/docs/app/api-reference/functions/after](https://nextjs.org/docs/app/api-reference/functions/after)
