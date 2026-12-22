---
title: Use proxy.ts for Network Boundary Logic
impact: MEDIUM-HIGH
impactDescription: runs redirects and rewrites before rendering, on the matched paths only
tags: route, proxy, middleware, network
---

## Use proxy.ts for Network Boundary Logic

Use `proxy.ts` for redirects, rewrites and header changes before a route renders. Export a function named `proxy` (or a default export) and scope it with `config.matcher`. It runs on the Node.js runtime; exporting `runtime` from it throws.

**Incorrect (no matcher: runs for every request, including CSS, JavaScript and images):**

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  const session = await db.session.find(request.cookies.get('session')?.value)
  if (!session) return NextResponse.redirect(new URL('/login', request.url))
}
```

**Correct (matched paths, cheap check, no database):**

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  if (!request.cookies.has('session')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/settings/:path*'],
}
```

**A proxy check is not authorization.** It only improves the redirect. Verify the session where data is read and inside every Server Action: an action is a POST to the page that uses it, so moving the action to an unmatched page removes the proxy check without a warning.

`matcher` values must be constants; Next.js ignores dynamic values.

Reference: [proxy.js](https://nextjs.org/docs/app/api-reference/file-conventions/proxy) · [Data security](https://nextjs.org/docs/app/guides/data-security)
