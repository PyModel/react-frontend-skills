---
title: Generate Sitemaps Dynamically
impact: MEDIUM
impactDescription: search engines find every public page, including new ones
tags: meta, sitemap, seo, crawling
---

## Generate Sitemaps Dynamically

Generate the sitemap from the same data as your pages, so new pages are listed without a manual edit. Set `lastModified` to the date the content really changed; search engines stop trusting a date that changes on every request.

**Incorrect (static sitemap missing dynamic routes):**

```xml
<!-- public/sitemap.xml -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
  </url>
  <url>
    <loc>https://example.com/about</loc>
  </url>
</urlset>
<!-- Missing all product pages! -->
```

**Correct (dynamic sitemap.ts):**

```typescript
// app/sitemap.ts
import type { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts()
  const posts = await getPosts()

  const productUrls = products.map((product) => ({
    url: `https://example.com/products/${product.slug}`,
    lastModified: product.updatedAt,
  }))

  const postUrls = posts.map((post) => ({
    url: `https://example.com/blog/${post.slug}`,
    lastModified: post.updatedAt,
  }))

  return [
    { url: 'https://example.com' },
    ...productUrls,
    ...postUrls,
  ]
}
```

Google ignores `priority` and `changeFrequency`. Next.js prerenders `sitemap.ts` when nothing in it runs per request, so give the queries a cache lifetime (`'use cache'` with `cacheLife`, or `fetch` with `next.revalidate`); otherwise the list can stay as it was at build time.

**One sitemap holds at most 50,000 URLs. Split a larger one with `generateSitemaps`:**

```typescript
// app/products/sitemap.ts → /products/sitemap/0.xml, /products/sitemap/1.xml, …
import type { MetadataRoute } from 'next'

const PAGE_SIZE = 50_000

export async function generateSitemaps() {
  const total = await countProducts()
  return Array.from({ length: Math.ceil(total / PAGE_SIZE) }, (_, id) => ({ id }))
}

export default async function sitemap(props: {
  id: Promise<string>
}): Promise<MetadataRoute.Sitemap> {
  const page = Number(await props.id)
  const products = await getProductsPage(page, PAGE_SIZE)
  return products.map((product) => ({
    url: `https://example.com/products/${product.slug}`,
    lastModified: product.updatedAt,
  }))
}
```

Next.js creates no index file for the parts. List each one in `robots.ts`.

Reference: [sitemap.xml](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap) · [generateSitemaps](https://nextjs.org/docs/app/api-reference/functions/generate-sitemaps) · [Google: build a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
