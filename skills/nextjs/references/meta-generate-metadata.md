---
title: Use generateMetadata for Dynamic Metadata
impact: MEDIUM
impactDescription: each page gets its own title, description and social preview
tags: meta, generateMetadata, seo, dynamic
---

## Use generateMetadata for Dynamic Metadata

Export `generateMetadata` when the title or description depends on route parameters or fetched data. Use the static `metadata` object for everything else; a route segment can export only one of the two.

**Incorrect (every product has the same title in search results):**

```tsx
// app/product/[id]/page.tsx
export const metadata = {
  title: 'Product',
  description: 'View product details',
}
```

**Correct (metadata per product):**

```tsx
// lib/data.ts
import { cache } from 'react'

// generateMetadata and the page both call this: one query per request
export const getProduct = cache(async (id: string) => {
  return db.product.findUnique({ where: { id } })
})

// app/product/[id]/page.tsx
import type { Metadata } from 'next'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const product = await getProduct(id)
  if (!product) return { title: 'Product not found' }

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      images: [{ url: product.image, width: 1200, height: 630, alt: product.name }],
    },
  }
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductView params={params} />
    </Suspense>
  )
}
```

- Next.js fills missing `openGraph` and `twitter` titles, descriptions and images from the fields above, so do not repeat them.
- Set `metadataBase` in the root layout so relative image URLs resolve.
- For dynamically rendered pages Next.js streams the metadata after the first HTML. Crawlers that cannot run JavaScript get it in `<head>`.

Reference: [generateMetadata](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)
