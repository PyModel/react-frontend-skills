---
title: Use Partial Prefetching for Reusable Route Shells
impact: HIGH
impactDescription: one prefetch per route instead of per link, instant first click
tags: route, prefetching, partial-prefetching, shell, link, navigation
---

## Use Partial Prefetching for Reusable Route Shells

> **Next.js 16.3+.** Requires `cacheComponents: true` and `partialPrefetching: true` in `next.config.ts`; the next major release enables both for every app. Leaving `partialPrefetching` unset while `cacheComponents` is on logs a warning.

With Partial Prefetching, a `<Link>` prefetches the **App Shell** of its route: the static and cached output that does not depend on the URL. The client fetches it once and reuses it for every link to that route.

```typescript
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
}

export default nextConfig
```

**Incorrect (loads the content of every visible chat):**

```tsx
export function Sidebar({ chats }: { chats: Chat[] }) {
  return (
    <nav>
      {chats.map((chat) => (
        <Link key={chat.id} href={`/chat/${chat.id}`} prefetch={true}>
          {chat.name}
        </Link>
      ))}
    </nav>
  )
}
// Twenty visible links: twenty per-link prefetches
```

**Correct (the links share one shell):**

```tsx
export function Sidebar({ chats }: { chats: Chat[] }) {
  return (
    <nav>
      {chats.map((chat) => (
        <Link key={chat.id} href={`/chat/${chat.id}`}>
          {chat.name}
        </Link>
      ))}
    </nav>
  )
}
// Twenty visible links: the /chat/[id] shell is fetched once
```

**Prefetch more than the shell for specific links:**

```tsx
// Opt a single link into deeper prefetching so the chat header
// is there on click instead of waiting for the network
<Link href={`/chat/${chat.id}`} prefetch={true}>
  {chat.name}
</Link>
```

With `<Link prefetch={true}>`, Next.js still does not render the entire route. It renders down to content that is:

- available synchronously,
- known from the URL (`params`, `searchParams`), or
- marked with `'use cache'`.

**Defer expensive work out of the shell or the prefetch:**

Two functions from `next/cache` mark where a subtree stops being part of an earlier navigation stage. Both take no arguments, return `Promise<void>`, require `cacheComponents`, and must be called outside any `'use cache'` scope and outside Client Components. Wrap the awaiting component in `<Suspense>` so a fallback renders in the earlier stage.

```tsx
import { Suspense } from 'react'
import { navigation, prefetch } from 'next/cache'

async function Thread({ id }: { id: string }) {
  await navigation() // excluded from the App Shell AND per-link prefetches
  return <ThreadList items={await getThread(id)} /> // getThread has 'use cache'
}

async function Recommendations() {
  await prefetch() // excluded from the App Shell; may load in a per-link prefetch
  return <List items={await getRecommendations()} /> // also cached
}
```

- `await navigation()`: a runtime prefetch stops here. The content renders when the user navigates, or when a `<Link prefetch="navigation">` prefetches it (below). A static prerender still includes it. Use it so `<Link prefetch={true}>` does not load an expensive tail (for example a whole message thread) for every visible link.
- `await prefetch()`: content stays out of the shared App Shell but can load in a per-link `prefetch={true}` or on navigation.
- Both are for cached data: put `'use cache'` on a function called below the await. An uncached read is never in a prefetch, with or without them.
- To enforce a stage across a whole route instead of per subtree, see [route-ensure-static](route-ensure-static.md).

**Prefetch deferred content for the one link the user will likely click:**

```tsx
// The inbox list keeps prefetch={true}, so threads behind `await navigation()`
// stay out of every list prefetch. "Next unread" also prefetches its thread.
<Link href={`/message/${nextUnreadId}`} prefetch="navigation">
  Next unread
</Link>
```

- `prefetch="navigation"` also renders the cached content below `await navigation()` when the link enters the viewport, so it is ready on click. Without Partial Prefetching it behaves like `prefetch={true}`.
- Keep it to a few likely links (next post, next unread), not lists: when the deferred content reads request data such as cookies, each prefetch is a server render for one user and one link.
- `router.prefetch(href, { kind: 'navigation' })` is the imperative form, for example on hover. The `"shell"` and `"prefetch"` values are aliases for the default and `prefetch={true}`; only `"navigation"` adds behavior.

**Notes:**

- Inspect what a shell contains with the **Navigation Inspector** in Next.js DevTools — it pauses each navigation at the shell so you can see what renders instantly versus after the network hop.
- `next dev` does not prefetch; the Inspector simulates it.
- Pair with [route-instant-navigations](route-instant-navigations.md) (Stream / Cache / Block) so each route actually has an instant shell to prefetch.

Reference: [navigation()](https://nextjs.org/docs/app/api-reference/functions/navigation#prefetching-deferred-content-for-a-likely-navigation) · [Link prefetch](https://nextjs.org/docs/app/api-reference/components/link#prefetch) · [Next.js 16.5](https://nextjs.org/blog/next-16-5#per-link-navigation-prefetching)
