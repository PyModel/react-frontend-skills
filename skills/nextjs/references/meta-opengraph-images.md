---
title: Generate Dynamic OpenGraph Images
impact: LOW-MEDIUM
impactDescription: each shared link shows a preview of its own page
tags: meta, opengraph, image, social
---

## Generate Dynamic OpenGraph Images

Use `opengraph-image.tsx` to generate a social preview image for each page. Next.js adds the `og:image` tags, and serves the generated image from its cache unless it reads request data.

**Incorrect (`runtime = 'edge'` is deprecated, and a build error with Cache Components):**

```tsx
// app/blog/[slug]/opengraph-image.tsx
import { ImageResponse } from 'next/og'

export const runtime = 'edge'

export default function Image() {
  return new ImageResponse(<div>My blog</div>)
}
```

**Correct (dynamic OG image generation):**

```typescript
// app/blog/[slug]/opengraph-image.tsx
import { ImageResponse } from 'next/og'

export const alt = 'Blog post cover'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image({
  params
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = await getPost(slug)

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          backgroundColor: '#1a1a1a',
          color: 'white',
          padding: '40px'
        }}
      >
        <h1 style={{ fontSize: '60px', textAlign: 'center' }}>
          {post.title}
        </h1>
        <p style={{ fontSize: '30px', color: '#888' }}>
          {post.author} · {post.readTime} min read
        </p>
      </div>
    ),
    { ...size }
  )
}
```

- `ImageResponse` supports flexbox and a subset of CSS, not grid. A `div` with more than one child needs `display: 'flex'`.
- For a default image, put a static `app/opengraph-image.png` in the root segment. The most specific segment wins.
- `openGraph.images` in `metadata` or `generateMetadata` overrides these files.

Reference: [OpenGraph Images](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image)
