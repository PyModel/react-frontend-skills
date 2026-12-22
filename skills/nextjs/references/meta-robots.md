---
title: Configure Robots for Crawl Control
impact: MEDIUM
impactDescription: keeps pages out of search results with the directive that crawlers can read
tags: meta, robots, seo, crawling
---

## Configure Robots for Crawl Control

`robots.ts` and robots metadata do different jobs:

- `robots.ts` tells crawlers which URLs not to **fetch**. A blocked URL can still appear in results when other sites link to it.
- `robots` metadata (`noindex`) keeps a page out of the **index**. The crawler must be able to fetch the page to see it.

Neither one protects data. Private pages need authentication.

**Incorrect (the block hides the `noindex`, so the URL can still be listed):**

```ts
// app/robots.ts
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', disallow: '/account/' } }
}

// app/account/page.tsx
export const metadata: Metadata = {
  robots: { index: false },
}
```

**Correct (`noindex` on a page that crawlers may fetch):**

```ts
// app/account/layout.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

// app/robots.ts
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    // Only URLs that waste crawl time and have no page to index
    rules: { userAgent: '*', disallow: ['/api/', '/search'] },
    sitemap: 'https://example.com/sitemap.xml',
  }
}
```

To keep a preview or staging deployment out of search results, send `X-Robots-Tag: noindex` for all its paths from `headers()` in `next.config.ts`, or put it behind authentication.

Reference: [robots.txt](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots) · [Google: block indexing](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
