---
title: Await params and searchParams
impact: HIGH
impactDescription: avoids reading a Promise as an object, which yields undefined values at runtime
tags: server, params, searchparams, async
---

## Await params and searchParams

`params` is a Promise in pages, layouts, route handlers, `generateMetadata`, and metadata image routes; `searchParams` is a Promise in pages and `generateMetadata`. Type them as `Promise<...>` and await them. Client Components that receive them as props read them with React's `use()`; other Client Components use `useParams()`.

With Cache Components, await them in a component below `<Suspense>`. A page that awaits `params` at the top fails `next build`, unless `generateStaticParams` returns values for the route. `searchParams` always needs the boundary.

**Incorrect (`params.slug` is `undefined`: the prop is a Promise):**

```tsx
// app/blog/[slug]/page.tsx
export default async function Page({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug)
  return <Article post={post} />
}
```

**Correct (pass the Promise down, await it below the boundary):**

```tsx
// app/blog/[slug]/page.tsx
import { Suspense } from 'react'

type Props = { params: Promise<{ slug: string }> }

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Post params={params} />
    </Suspense>
  )
}

async function Post({ params }: Props) {
  const { slug } = await params
  const post = await getPost(slug)
  return <Article post={post} />
}
```

`searchParams: Promise<{ q?: string }>` follows the same shape.

**Route handlers and `generateMetadata` await directly:**

```ts
import type { Metadata } from 'next'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  return Response.json(await getItem(id))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  return { title: slug }
}
```

**Client Components unwrap with `use()`:**

```tsx
'use client'

import { use } from 'react'

export function ChartPanel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return <Chart id={id} />
}
```

`generateStaticParams` returns plain objects. An `opengraph-image` or `icon` function receives both `params` and `id` as Promises, while `generateImageMetadata` receives synchronous `params`.

After `next dev`, `next build` or `next typegen`, the global helpers `PageProps<'/blog/[slug]'>`, `LayoutProps` and `RouteContext` give these types without writing them by hand.

Reference: [Next.js page params](https://nextjs.org/docs/app/api-reference/file-conventions/page#params-optional) · [Data outside of Suspense](https://nextjs.org/docs/messages/blocking-prerender-runtime)
