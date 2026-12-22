---
title: Generate Dynamic OpenGraph Images
impact: LOW-MEDIUM
impactDescription: each shared link shows a preview of its own page
tags: meta, opengraph, image, social
---

## Generate Dynamic OpenGraph Images

Use `opengraph-image.tsx` to generate a social preview image for each page. Next.js adds the `og:image` tags. On a dynamic route it draws the image again for every request, unless this file exports `generateStaticParams` and the data is cached.

**Incorrect (`runtime = 'edge'` is deprecated, and a build error with Cache Components):**

```tsx
// app/blog/[slug]/opengraph-image.tsx
import { ImageResponse } from 'next/og'

export const runtime = 'edge'

export default function Image() {
  return new ImageResponse(<div>My blog</div>)
}
```

**Correct (drawn once per post, then served from the cache):**

```tsx
// app/blog/[slug]/opengraph-image.tsx
import { ImageResponse } from 'next/og'

export const alt = 'Blog post cover'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// The image needs its own: generateStaticParams in page.tsx does not cover it
export async function generateStaticParams() {
  const posts = await getPosts()
  return posts.map(({ slug }) => ({ slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPost(slug) // 'use cache' inside

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          padding: 40,
          color: 'white',
          backgroundColor: '#1a1a1a',
        }}
      >
        <h1 style={{ fontSize: 60 }}>{post.title}</h1>
        <p style={{ fontSize: 30 }}>{post.author}</p>
      </div>
    ),
    size
  )
}
```

- An unlisted slug is drawn on its first request, then cached.
- Set `metadataBase` in the root layout. Without it, a self-hosted app writes a `localhost` URL into `og:image`.
- `ImageResponse` supports flexbox and a subset of CSS, not grid. A `div` with more than one child needs `display: 'flex'`.
- For a default image, put a static `app/opengraph-image.png` in the root segment. The most specific segment wins.
- `openGraph.images` in `metadata` or `generateMetadata` overrides these files.

Reference: [OpenGraph Images](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image)
