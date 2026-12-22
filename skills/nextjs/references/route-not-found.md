---
title: Use notFound() for Missing Resources
impact: MEDIUM
impactDescription: shows the not-found UI and keeps missing pages out of search results
tags: route, not-found, 404, error-handling
---

## Use notFound() for Missing Resources

Call `notFound()` when a dynamic resource does not exist. It renders the closest `not-found.tsx` and adds `<meta name="robots" content="noindex">`.

**Incorrect (search engines index an empty page):**

```tsx
// app/product/[id]/product.tsx
export async function Product({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = await getProduct(id)

  if (!product) return <p>Product not found</p>

  return <ProductDetails product={product} />
}
```

**Correct (interrupts rendering and shows `not-found.tsx`):**

```tsx
// app/product/[id]/product.tsx (rendered inside <Suspense> in page.tsx)
import { notFound } from 'next/navigation'

export async function Product({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = await getProduct(id)

  if (!product) notFound() // product is defined below this line

  return <ProductDetails product={product} />
}

// app/product/[id]/not-found.tsx
export default function ProductNotFound() {
  return (
    <>
      <h2>Product not found</h2>
      <Link href="/products">Browse all products</Link>
    </>
  )
}
```

**Status code:** the response is a `404` only when `notFound()` runs before the response starts. With Cache Components a request-time check runs after the shell is sent, so the status is `200` with `noindex`, even with `instant = false`. A page prerendered through `generateStaticParams` returns a real `404`; for a value it does not list, the first visit still gets `200` and later visits `404`. If clients need the status in other cases, check in `proxy.ts` with a fast lookup or return it from a Route Handler.

`notFound()` throws, so a surrounding `try/catch` swallows it. Call `unstable_rethrow(error)` first in the `catch` block.

Reference: [notFound](https://nextjs.org/docs/app/api-reference/functions/not-found) · [Status codes](https://nextjs.org/docs/app/api-reference/file-conventions/loading#status-codes)
