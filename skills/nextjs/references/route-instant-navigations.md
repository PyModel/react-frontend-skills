---
title: Make Navigations Instant with Stream, Cache, or Block
impact: HIGH
impactDescription: the click shows UI at once instead of waiting for the server
tags: route, navigation, instant, suspense, use-cache, cache-components, instant-insights
---

## Make Navigations Instant with Stream, Cache, or Block

> Requires `cacheComponents: true` (Next.js 16.3+). `create-next-app` enables it by default.

A navigation that awaits data on the server shows nothing new until the response arrives. With Cache Components, `next dev` reports such a route in the **Instant Insights** panel and `next build` rejects it when it cannot prerender a shell. There are three ways to resolve it:

- **Stream** with `<Suspense>`: the user sees a fallback at once, then the content.
- **Cache** with `'use cache'`: cached content becomes part of the prerendered or prefetched UI.
- **Block** with `export const instant = false`: the navigation waits for the server on purpose.

**Incorrect (`params` and data awaited outside Suspense):**

```tsx
// app/products/[id]/page.tsx
export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = await getProduct(id)
  return <ProductDetails product={product} />
}
// next build: "encountered uncached or runtime data during prerendering"
```

**Correct (stream: pass the Promise into the boundary):**

```tsx
// app/products/[id]/page.tsx
type Props = { params: Promise<{ id: string }> }

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <Product params={params} />
    </Suspense>
  )
}

async function Product({ params }: Props) {
  const { id } = await params
  return <ProductDetails product={await getProduct(id)} />
}
```

Awaiting `params` in the page and passing `id` into the boundary is not enough: the read itself blocks the shell.

**Correct (cache: the same page, with reusable data):**

```ts
// app/products/[id]/data.ts
import { cacheLife } from 'next/cache'

export async function getProduct(id: string) {
  'use cache'
  cacheLife('hours')
  return db.product.findUnique({ where: { id } })
}
// <Link prefetch={true}> can now load the product before the click
```

Keep the `<Suspense>` boundary: `params` is request data even when the query is cached.

**Correct (block: the route must show complete content only):**

```tsx
// app/blog/[slug]/page.tsx
export const instant = false

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug)
  return <Article post={post} />
}
```

**Catch regressions with the Playwright `instant` helper:**

```ts
import { expect, test } from '@playwright/test'
import { instant } from '@next/playwright'

test('the product page shows its shell immediately', async ({ page }) => {
  await page.goto('/products')

  await instant(page, async () => {
    // Only UI that needs no further server response is visible in here
    await page.getByRole('link', { name: 'Baseball Cap' }).click()
    await expect(page.getByText('Checking inventory...')).toBeVisible()
  })

  await expect(page.getByText('12 in stock')).toBeVisible()
})
```

**Notes:**

- Add `partialPrefetching: true` so the shell is on the client before the click (see [route-partial-prefetching](route-partial-prefetching.md)).
- A `<Suspense>` in a shared layout covers the first page load only. A client navigation renders below that layout, so the destination needs its own boundary.
- `next dev` does not prefetch. Check how a navigation feels with `next build` and `next start`, or pause it with the **Navigation Inspector** in Next.js DevTools.

Reference: [Ensuring instant navigations](https://nextjs.org/docs/app/guides/instant-navigation) · [instant](https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/instant)
