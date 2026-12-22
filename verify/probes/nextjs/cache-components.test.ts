// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium, type Browser } from '@playwright/test'
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest'
import { build, createApp, removeApp, start } from './app'

vi.setConfig({ testTimeout: 60_000, hookTimeout: 120_000 })

const packageReadingItsOwnFile = (name: string) => ({
  [`node_modules/${name}/package.json`]: JSON.stringify({ name, version: '1.0.0', main: 'index.js' }),
  [`node_modules/${name}/data.txt`]: 'data',
  [`node_modules/${name}/index.js`]: `const path = require('node:path')
    module.exports = () => require('node:fs').readFileSync(path.join(__dirname, ['data', 'txt'].join('.')), 'utf8')`,
})

const ID_PROPS = '{ params }: { params: Promise<{ id: string }> }'

const iconPackage = (name: string) => ({
  [`node_modules/${name}/package.json`]: JSON.stringify({ name, version: '1.0.0', main: 'index.js', type: 'module' }),
  [`node_modules/${name}/index.js`]: "export * from './used.js'\nexport * from './icon.js'",
  [`node_modules/${name}/used.js`]: `export const used = () => 'MARKER_USED_${name}'`,
  [`node_modules/${name}/icon.js`]: `const create = (label) => Object.assign(() => null, { label })\nexport const Icon = create('MARKER_ICON_${name}')`,
})

// A dynamic route with an image. `own`: the image file exports generateStaticParams. `page`: only page.tsx does.
const ogRoute = (name: string, { cached = false, own = false, page = false }) => {
  const list = "export const generateStaticParams = () => [{ id: 'a' }]"
  return {
    [`app/og/${name}/[id]/page.tsx`]: `import { Suspense } from 'react'
      ${page ? list : ''}
      async function Item(${ID_PROPS}) { return <p>{(await params).id}</p> }
      export default function Page(props: { params: Promise<{ id: string }> }) { return <Suspense fallback={null}><Item {...props} /></Suspense> }`,
    [`app/og/${name}/[id]/opengraph-image.tsx`]: `import { ImageResponse } from 'next/og'
      import { cacheLife } from 'next/cache'
      import { hit } from '@/lib/count'
      ${own ? list : ''}
      async function getPost(id: string) { ${cached ? "'use cache'; cacheLife('days');" : ''} hit('og-${name}-' + id); await new Promise((done) => setTimeout(done, 5)); return { title: id } }
      export default async function Image(${ID_PROPS}) {
        const post = await getPost((await params).id)
        return new ImageResponse(<div style={{ display: 'flex' }}>{post.title}</div>, { width: 1200, height: 630 })
      }`,
  }
}

// A link to a page whose content waits for a later navigation stage.
const stageRoute = (name: string, stage: 'prefetch' | 'navigation', prefetch: string, cached: boolean) => ({
  [`app/stage/${name}/page.tsx`]: `import Link from 'next/link'
    export default function Page() { return <Link href="/stage/${name}/1" prefetch={${prefetch}}>go</Link> }`,
  [`app/stage/${name}/[id]/page.tsx`]: `import { Suspense } from 'react'
    import { cacheLife, ${stage} } from 'next/cache'
    async function read(id: string) { ${cached ? "'use cache'; cacheLife('hours');" : ''} await new Promise((done) => setTimeout(done, 5)); return 'MARKER_LATER ' + id }
    async function Later(${ID_PROPS}) { await ${stage}(); return <p>{await read((await params).id)}</p> }
    export default function Page(props: { params: Promise<{ id: string }> }) { return <Suspense fallback={<p>wait</p>}><Later {...props} /></Suspense> }`,
})

describe('build errors', () => {
  test('route segment config is rejected with cacheComponents', async () => {
    const dir = createApp('segment', 'cacheComponents: true, partialPrefetching: true,', {
      'app/page.tsx': `export const dynamic = 'force-static'
        export const revalidate = 60
        export const fetchCache = 'auto'
        export const dynamicParams = true
        export const experimental_ppr = true
        export default function Page() { return null }`,
      'app/edge/page.tsx': `export const runtime = 'edge'
        export default function Page() { return null }`,
      'app/og/opengraph-image.tsx': `export const runtime = 'edge'
        export default function Image() { return new Response('') }`,
    })
    const { code, output } = await build(dir)
    removeApp(dir)
    expect(code).toBe(1)
    for (const name of ['dynamic', 'revalidate', 'fetchCache', 'dynamicParams', 'runtime', 'experimental_ppr']) {
      expect(output).toContain(`Route segment config "${name}" is not compatible with \`nextConfig.cacheComponents\``)
    }
    expect(output).toMatch(/og\/opengraph-image/)  })

  test('a webpack function fails the default build, unless a turbopack key hides it', async () => {
    const page = { 'app/page.tsx': 'export default function Page() { return null }' }
    const failing = createApp('webpack', '', { ...page, 'next.config.ts': 'export default { webpack: (config: unknown) => config }' })
    const { code, output } = await build(failing)
    removeApp(failing)
    expect(code).toBe(1)
    expect(output).toMatch(/using Turbopack, with a `webpack` config and no `turbopack` config/)

    // createApp sets a `turbopack` key, which turns the same mistake into a silent no-op.
    const ignored = createApp('ignored', 'webpack: () => { throw new Error("webpack ran") },', page)
    const second = await build(ignored)
    removeApp(ignored)
    expect(second.code).toBe(0)
  })

  test('awaiting params outside Suspense fails the build', async () => {
    const dir = createApp('params', 'cacheComponents: true, partialPrefetching: true,', {
      'app/page.tsx': 'export default function Page() { return null }',
      'app/item/[id]/page.tsx': `export default async function Page(${ID_PROPS}) {
        const { id } = await params
        return <p>{id}</p>
      }`,
    })
    const { code, output } = await build(dir)
    removeApp(dir)
    expect(code).toBe(1)
    expect(output).toContain('Route "/item/[id]": Next.js encountered uncached or runtime data during prerendering')
  })
})

describe('build errors of single routes', () => {
  const fails = async (files: Record<string, string>) => {
    const dir = createApp('single', 'cacheComponents: true, partialPrefetching: true,', files)
    const { code, output } = await build(dir)
    removeApp(dir)
    expect(code).toBe(1)
    return output
  }

  test('a slot without default.tsx, once the segment has a child route', async () => {
    const files = {
      'app/dashboard/layout.tsx': 'export default (props: Record<string, React.ReactNode>) => <>{props.children}{props.stats}</>',
      'app/dashboard/page.tsx': 'export default () => null',
      'app/dashboard/@stats/page.tsx': 'export default () => null',
    }
    expect(await fails({ ...files, 'app/dashboard/settings/page.tsx': 'export default () => null' })).toMatch(/@stats.*default/s)
  })

  test('the current time in a Client Component outside Suspense', async () => {
    const output = await fails({
      'app/clock.tsx': `'use client'
        export const Clock = () => <time suppressHydrationWarning>{new Date().toLocaleTimeString()}</time>`,
      'app/page.tsx': `import { Clock } from './clock'
        export default function Page() { return <Clock /> }`,
    })
    expect(output).toMatch(/Route "\/".*new Date\(\)/s)
  })

  test('a random value in a Client Component outside Suspense', async () => {
    const output = await fails({
      'app/dice.tsx': "'use client'\nexport const Dice = () => <p>{Math.random()}</p>",
      'app/page.tsx': "import { Dice } from './dice'\nexport default function Page() { return <Dice /> }",
    })
    expect(output).toMatch(/Route "\/".*Math\.random\(\)/s)
  })

  test('cookies() outside Suspense, so only a component below Suspense makes a route dynamic without an error', async () => {
    const output = await fails({
      'app/page.tsx': `import { cookies } from 'next/headers'
        async function Avatar() { return <p>{(await cookies()).get('user')?.value}</p> }
        export default function Page() { return <Avatar /> }`,
    })
    expect(output).toContain('Route "/": Next.js encountered uncached or runtime data during prerendering')
  })

  test('the current time in a Server Component', async () => {
    const output = await fails({
      'app/page.tsx': 'export default async function Page() { return <time>{new Date().toISOString()}</time> }',
    })
    expect(output).toMatch(/Route "\/".*new Date\(\)/s)
  })

  test('cookies() below ensureStatic = navigation, even inside Suspense', async () => {
    const output = await fails({
      'app/page.tsx': `import { Suspense } from 'react'
        import { cookies } from 'next/headers'
        export const ensureStatic = 'navigation'
        async function Avatar() { return <p>{(await cookies()).get('user')?.value}</p> }
        export default function Page() { return <Suspense fallback={null}><Avatar /></Suspense> }`,
    })
    expect(output).toContain('on a route that must be fully static')
  })
})

describe('running app', () => {
  let dir: string
  let server: Awaited<ReturnType<typeof start>>
  let browser: Browser

  beforeAll(async () => {
    dir = createApp('main', "cacheComponents: true, partialPrefetching: true, serverExternalPackages: ['external'], experimental: { optimizePackageImports: ['listed'] },", {
      'lib/count.ts': `const counts: Record<string, number> = ((globalThis as any).__counts ??= {})
        export const hit = (name: string) => (counts[name] = (counts[name] ?? 0) + 1)
        export const all = () => counts`,
      'app/page.tsx': `import Link from 'next/link'
        export default function Page() { return <Link href="/photo/1">photo</Link> }`,
      'app/links/page.tsx': `import Link from 'next/link'
        export default function Page() {
          return Array.from({ length: 20 }, (_, i) => <Link key={i} href={'/post/' + i}>{i} </Link>)
        }`,
      'app/full-links/page.tsx': `import Link from 'next/link'
        export default function Page() {
          return Array.from({ length: 20 }, (_, i) => <Link key={i} href={'/post/' + i} prefetch={true}>{i} </Link>)
        }`,
      'app/api/item/[id]/route.ts': `import { hit, all } from '@/lib/count'
        export async function GET(_: Request, ${ID_PROPS}) {
          const { id } = await params
          if (id === 'counts') return Response.json(all())
          hit('fetch-' + id)
          return Response.json({ id })
        }`,

      ...ogRoute('plain', {}),
      ...ogRoute('data-only', { cached: true }),
      ...ogRoute('params-only', { own: true }),
      ...ogRoute('page-params', { cached: true, page: true }),
      ...ogRoute('both', { cached: true, own: true }),
      'app/avatar/page.tsx': `import { Suspense } from 'react'
        import { cookies } from 'next/headers'
        async function Avatar() { return <p>{(await cookies()).get('user')?.value ?? 'nobody'}</p> }
        export default function Page() { return <Suspense fallback={null}><Avatar /></Suspense> }`,
      ...stageRoute('prefetch-cached', 'prefetch', 'true', true),
      ...stageRoute('prefetch-uncached', 'prefetch', 'true', false),
      ...stageRoute('navigation-true', 'navigation', 'true', true),
      ...stageRoute('navigation-cached', 'navigation', '"navigation"', true),
      ...stageRoute('navigation-uncached', 'navigation', '"navigation"', false),
      'app/nested/page.tsx': `import { Suspense } from 'react'
        import { connection } from 'next/server'
        import { hit, all } from '@/lib/count'
        async function Comments() { await connection(); hit('comments'); return <p>comments</p> }
        async function Body() { await connection(); await new Promise((done) => setTimeout(done, 200)); return <p>{'started ' + (all().comments ?? 0)}</p> }
        export default function Page() { return <Suspense fallback={null}><Body /><Suspense fallback={null}><Comments /></Suspense></Suspense> }`,

      // notFound() status codes
      'app/streamed/[id]/page.tsx': `import { Suspense } from 'react'
        import { connection } from 'next/server'
        import { notFound } from 'next/navigation'
        async function Item({ params }: { params: Promise<{ id: string }> }) {
          await params
          await connection()
          notFound()
        }
        export default function Page(${ID_PROPS}) {
          return <Suspense fallback={<p>loading</p>}><Item params={params} /></Suspense>
        }`,
      'app/blocked/[id]/page.tsx': `import { connection } from 'next/server'
        import { notFound } from 'next/navigation'
        export const instant = false
        export default async function Page(${ID_PROPS}) {
          await params
          await connection()
          notFound()
        }`,

      'app/known/[id]/page.tsx': `import { notFound } from 'next/navigation'
        export const generateStaticParams = () => [{ id: 'listed' }, { id: 'missing' }]
        export default async function Page(${ID_PROPS}) {
          const { id } = await params
          if (id !== 'listed') notFound()
          return <p>known {id}</p>
        }`,

      // Intercepted modal
      'app/gallery/layout.tsx': `export default function Layout({ children, modal }: Record<string, React.ReactNode>) { return <>{children}{modal}</> }`,
      'app/gallery/page.tsx': `import Link from 'next/link'
        export default function Page() { return <><h1>gallery</h1><Link href="/gallery/photo/1">photo</Link></> }`,
      'app/gallery/@modal/default.tsx': 'export default function Default() { return null }',
      'app/gallery/@modal/(.)photo/[id]/modal.tsx': `'use client'
        import { useRouter } from 'next/navigation'
        import { useLayoutEffect, useRef } from 'react'
        export function Modal({ children }: { children: React.ReactNode }) {
          const router = useRouter()
          const ref = useRef<HTMLDialogElement>(null)
          useLayoutEffect(() => {
            const dialog = ref.current
            dialog?.showModal()
            return () => dialog?.close()
          }, [])
          return <dialog ref={ref} aria-label="Photo" onCancel={() => router.back()}><button onClick={() => router.back()}>close</button>{children}</dialog>
        }`,
      'app/gallery/@modal/(.)photo/[id]/page.tsx': `import { Suspense } from 'react'
        import { Modal } from './modal'
        import { Photo } from '../../../photo/[id]/photo'
        export default function Page(props: { params: Promise<{ id: string }> }) {
          return <Modal><Suspense fallback={null}><Photo {...props} /></Suspense></Modal>
        }`,
      'app/gallery/photo/[id]/photo.tsx': `export async function Photo({ params }: { params: Promise<{ id: string }> }) { return <p>photo {(await params).id}</p> }`,
      'app/gallery/photo/[id]/page.tsx': `import { Suspense } from 'react'
        import { Photo } from './photo'
        export default function Page(props: { params: Promise<{ id: string }> }) {
          return <><h1>full page</h1><Suspense fallback={null}><Photo {...props} /></Suspense></>
        }`,

      // Request memoization
      'lib/data.ts': `import { cache } from 'react'
        import { headers } from 'next/headers'
        import { hit } from '@/lib/count'
        export const viaFetch = async (id: string, cache: RequestCache) => {
          const host = (await headers()).get('host')
          return (await fetch('http://' + host + '/api/item/' + id, { cache })).json()
        }
        export const viaDb = async (id: string) => hit('db-' + id)
        export const viaCachedDb = cache(async (id: string) => hit('cached-db-' + id))`,
      'app/memo/[id]/page.tsx': `import { viaFetch, viaDb, viaCachedDb } from '@/lib/data'
        export const instant = false
        export async function generateMetadata(${ID_PROPS}) {
          const { id } = await params
          await Promise.all([viaFetch(id, 'no-store'), viaDb(id), viaCachedDb(id)])
          return { title: 'memo ' + id }
        }
        async function Part({ id }: { id: string }) {
          await Promise.all([viaFetch(id, 'force-cache'), viaDb(id), viaCachedDb(id)])
          return <p>part</p>
        }
        export default async function Page(${ID_PROPS}) {
          const { id } = await params
          return <><Part id={id} /><Part id={id} /></>
        }`,
      'app/relative/page.tsx': `import { connection } from 'next/server'
        export const instant = false
        export default async function Page() {
          await connection()
          try { await fetch('/api/item/1'); return <p>relative ok</p> } catch (error) { return <p>{String(error)}: {String((error as Error).cause)}</p> }
        }`,

      // Error boundaries
      'app/flaky/page.tsx': `import { connection } from 'next/server'
        import { hit } from '@/lib/count'
        export const instant = false
        export default async function Page() {
          await connection()
          if (hit('flaky') === 1) throw new Error('first render fails')
          return <p>recovered</p>
        }`,
      'app/flaky/error.tsx': `'use client'
        export default function ErrorPage({ retry, reset }: { retry: () => void; reset: () => void }) {
          return <><button onClick={() => reset()}>reset</button><button onClick={() => retry()}>retry</button></>
        }`,
      'app/boundary/boundary.tsx': `'use client'
        import { catchError } from 'next/error'
        export const Caught = catchError(() => <p>next fallback</p>)`,
      'app/boundary/[kind]/page.tsx': `import { Suspense } from 'react'
        import { connection } from 'next/server'
        import { notFound } from 'next/navigation'
        import { ErrorBoundary } from 'react-error-boundary'
        import { Caught } from '../boundary'
        async function Missing() { await connection(); notFound(); return null }
        async function Page({ params }: { params: Promise<{ kind: string }> }) {
          const { kind } = await params
          const child = <Suspense fallback={<p>loading</p>}><Missing /></Suspense>
          return kind === 'library'
            ? <ErrorBoundary fallback={<p>library fallback</p>}>{child}</ErrorBoundary>
            : <Caught>{child}</Caught>
        }
        export default function Outer(props: { params: Promise<{ kind: string }> }) {
          return <Suspense fallback={null}><Page {...props} /></Suspense>
        }`,
      'app/not-found.tsx': 'export default function NotFound() { return <p>not-found page</p> }',

      // Bundling
      'lib/utils/index.ts': "export * from './used'\nexport * from './unused'\nexport * from './effect'",
      'lib/utils/used.ts': "export const used = () => 'MARKER_USED_MODULE'",
      'lib/utils/unused.ts': "export const unused = () => 'MARKER_UNUSED_MODULE'",
      'lib/utils/effect.ts': "(globalThis as any).effect = 'MARKER_SIDE_EFFECT'\nexport const effect = 1",
      'app/barrel/view.tsx': `'use client'
        import { used } from '@/lib/utils'
        export function View() { return <button onClick={() => alert(used())}>go</button> }`,
      'app/barrel/page.tsx': `import { View } from './view'
        export default function Page() { return <View /> }`,
      'app/lazy/heavy.tsx': `'use client'
        export default function Heavy() { return <p>MARKER_LAZY_MODULE</p> }`,
      'app/lazy/view.tsx': `'use client'
        import { useState } from 'react'
        import dynamic from 'next/dynamic'
        const Heavy = dynamic(() => import('./heavy'))
        export function View() {
          const [open, setOpen] = useState(false)
          return <><button onClick={() => setOpen(true)}>open</button>{open && <Heavy />}</>
        }`,
      'app/lazy/page.tsx': `import { View } from './view'
        export default function Page() { return <View /> }`,

      ...iconPackage('listed'),
      ...iconPackage('unlisted'),
      'app/icons/view.tsx': `'use client'
        import { used as first } from 'listed'
        import { used as second } from 'unlisted'
        export function View() { return <button onClick={() => alert(first() + second())}>go</button> }`,
      'app/icons/page.tsx': `import { View } from './view'
        export default function Page() { return <View /> }`,

      ...packageReadingItsOwnFile('bundled'),
      ...packageReadingItsOwnFile('external'),
      'app/api/packages/route.ts': `import { connection } from 'next/server'
        import bundled from 'bundled'
        import external from 'external'
        const attempt = (read: () => string) => { try { return read() } catch (error) { return (error as NodeJS.ErrnoException).code } }
        export async function GET() {
          await connection()
          return Response.json({ bundled: attempt(bundled), external: attempt(external) })
        }`,

      // Metadata files
      'app/uncached/sitemap.ts': `import { hit } from '@/lib/count'
        async function getUrls() { hit('sitemap'); await new Promise((done) => setTimeout(done, 5)); return [{ url: 'https://example.com/a' }] }
        export default async function sitemap() { return getUrls() }`,
      'app/cached/sitemap.ts': `import { cacheLife } from 'next/cache'
        import { hit } from '@/lib/count'
        async function getUrls() { 'use cache'; cacheLife('days'); hit('cached-sitemap'); await new Promise((done) => setTimeout(done, 5)); return [{ url: 'https://example.com/a' }] }
        export default async function sitemap() { return getUrls() }`,
      'app/products/sitemap.ts': `export async function generateSitemaps() { return [{ id: 0 }, { id: 1 }] }
        export default async function sitemap(props: { id: Promise<string> }) {
          const id = await props.id
          return [{ url: 'https://example.com/products/' + typeof id + '-' + id }]
        }`,
      'app/meta/[id]/page.tsx': `import { Suspense } from 'react'
        async function Item({ params }: { params: Promise<{ id: string }> }) { return <p>{(await params).id}</p> }
        export async function generateMetadata(${ID_PROPS}) { return { title: 'item ' + (await params).id, openGraph: { images: ['https://example.com/a.png'] } } }
        export default function Page(props: { params: Promise<{ id: string }> }) {
          return <Suspense fallback={null}><Item {...props} /></Suspense>
        }`,
      'app/post/[slug]/page.tsx': `import { Suspense } from 'react'
        async function Post({ params }: { params: Promise<{ slug: string }> }) { return <p>{(await params).slug}</p> }
        export default function Page(props: { params: Promise<{ slug: string }> }) {
          return <Suspense fallback={null}><Post {...props} /></Suspense>
        }`,
      'app/post/[slug]/opengraph-image.tsx': `import { ImageResponse } from 'next/og'
        export const size = { width: 1200, height: 630 }
        export const contentType = 'image/png'
        export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
          const { slug } = await params
          return new ImageResponse(<div style={{ display: 'flex' }}>{slug}</div>, size)
        }`,

      // Network boundary
      'proxy.ts': `import { NextResponse, type NextRequest } from 'next/server'
        import { cpus } from 'node:os'
        export function proxy(request: NextRequest) {
          const response = NextResponse.redirect(new URL('/login', request.url))
          response.headers.set('x-cpus', String(cpus().length))
          return response
        }
        export const config = { matcher: '/dashboard/:path*' }`,

      // State of a page that navigation hides
      'app/menu/menu.tsx': `'use client'
        import { useLayoutEffect, useState } from 'react'
        export function Kept() { const [open, setOpen] = useState(false); return <><button onClick={() => setOpen(!open)}>kept</button>{open && <p>kept open</p>}</> }
        export function Reset() {
          const [open, setOpen] = useState(false)
          useLayoutEffect(() => () => setOpen(false), [])
          return <><button onClick={() => setOpen(!open)}>reset</button>{open && <p>reset open</p>}</>
        }`,
      'app/menu/page.tsx': `import Link from 'next/link'
        import { Kept, Reset } from './menu'
        export default function Page() { return <><Kept /><Reset /><Link href="/menu/other">other</Link></> }`,
      'app/menu/other/page.tsx': `import Link from 'next/link'
        export default function Page() { return <><h1>other page</h1><Link href="/menu">back to menu</Link></> }`,
      'app/fresh-time/page.tsx': `import { Suspense } from 'react'
        import { io } from 'next/cache'
        async function GeneratedAt() { await io(); return <time>{new Date().toISOString()}</time> }
        export default function Page() { return <Suspense fallback={null}><GeneratedAt /></Suspense> }`,

      // Request data in a cached scope
      'app/cached-cookies/page.tsx': `import { Suspense } from 'react'
        import { connection } from 'next/server'
        import { cookies } from 'next/headers'
        async function read() { 'use cache'; return (await cookies()).get('id')?.value ?? 'none' }
        async function Value() {
          await connection()
          try { return <p>value {await read()}</p> } catch { return <p>cached scope threw</p> }
        }
        export default function Page() { return <Suspense fallback={null}><Value /></Suspense> }`,
    })
    const result = await build(dir)
    if (result.code !== 0) throw new Error(result.output)
    server = await start(dir)
    browser = await chromium.launch({ channel: 'chrome' }) // the installed Chrome, so no browser download
  })

  afterAll(async () => {
    await browser?.close()
    server?.stop()
    if (dir) removeApp(dir)
  })

  const get = (path: string) => fetch(server.url + path, { redirect: 'manual' })
  const counts = async () => (await get('/api/item/counts')).json()

  test('notFound() at request time keeps status 200 and adds noindex, even with instant = false', async () => {
    for (const path of ['/streamed/1', '/blocked/1']) {
      const response = await get(path)
      expect(response.status).toBe(200)
      expect(await response.text()).toContain('content="noindex"')
    }
  })

  test('generateStaticParams allows a top-level await of params', async () => {
    const status = async (id: string) => (await get('/known/' + id)).status
    expect([await status('listed'), await status('missing'), await status('unlisted')]).toEqual([200, 404, 200])
    await expect.poll(() => status('unlisted'), { timeout: 5000 }).toBe(404) // prerendered by the first visit
  })

  test('an intercepted route opens as a modal on navigation and as a page on reload', async () => {
    const page = await browser.newPage()
    await page.goto(server.url + '/gallery')
    await page.getByRole('link', { name: 'photo' }).click()
    await page.getByRole('dialog').getByText('photo 1').waitFor({ timeout: 5000 })
    expect(new URL(page.url()).pathname).toBe('/gallery/photo/1')
    expect(await page.locator('h1', { hasText: 'gallery' }).count()).toBe(1) // still mounted, inert behind the dialog
    expect(await page.evaluate(() => document.activeElement?.closest('dialog')?.matches(':modal'))).toBe(true)
    await page.keyboard.press('Escape')
    await expect.poll(() => new URL(page.url()).pathname, { timeout: 5000 }).toBe('/gallery')
    await page.getByRole('link', { name: 'photo' }).click() // reachable again, so no closed dialog blocks the page
    await page.getByRole('dialog').getByText('photo 1').waitFor({ timeout: 5000 })
    await page.getByRole('button', { name: 'close' }).click()
    await expect.poll(() => page.getByRole('dialog').count(), { timeout: 5000 }).toBe(0)
    await page.goto(server.url + '/gallery/photo/1')
    await page.getByRole('heading', { name: 'full page' }).waitFor({ timeout: 5000 })
    expect(await page.getByRole('dialog').count()).toBe(0)
    await page.close()
  })

  const pagePrefetches = async (path: string) => {
    const page = await browser.newPage()
    const prefetches: string[] = []
    page.on('request', (request) => {
      if (request.headers()['next-router-prefetch'] && request.url().includes('/post/')) prefetches.push([new URL(request.url()).pathname, request.headers()['next-router-prefetch'], request.headers()['next-router-segment-prefetch']].join(' '))
    })
    await page.goto(server.url + path)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(500)
    await page.close()
    return prefetches
  }

  test('twenty links to one route share one shell prefetch, prefetch={true} adds one per link', async () => {
    // A few links race to learn the route tree; the shell itself is fetched once.
    const shells = (requests: string[]) => requests.filter((request) => request.includes('__PAGE__')).length
    const perLink = (requests: string[]) => new Set(requests.filter((request) => / 2 /.test(request))).size
    const [plain, full] = [await pagePrefetches('/links'), await pagePrefetches('/full-links')]
    expect([shells(plain), perLink(plain)]).toEqual([1, 0])
    expect([shells(full), perLink(full)]).toEqual([1, 20])
  })

  test('fetch is memoized per request, other calls only with cache()', async () => {
    await (await get('/memo/a')).text()
    const seen = await counts() // the first visit to a new param also renders its prerender
    expect(seen['fetch-a']).toBe(1)
    expect(seen['db-a']).toBe(3 * seen['cached-db-a'])
  })

  test('a relative URL throws in a Server Component', async () => {
    expect(await (await get('/relative')).text()).toContain('Failed to parse URL')
  })

  test('retry() refetches a failed Server Component, reset() does not', async () => {
    const page = await browser.newPage()
    await page.goto(server.url + '/flaky')
    await page.getByRole('button', { name: 'reset' }).click()
    await page.waitForTimeout(500)
    expect(await page.getByText('recovered').count()).toBe(0)
    await page.getByRole('button', { name: 'retry' }).click()
    await page.getByText('recovered').waitFor({ timeout: 5000 })
    await page.close()
  })

  test('catchError lets notFound() through, a library boundary swallows it', async () => {
    const page = await browser.newPage()
    await page.goto(server.url + '/boundary/library')
    await page.getByText('library fallback').waitFor({ timeout: 5000 })
    await page.goto(server.url + '/boundary/next')
    await page.getByText('not-found page').waitFor({ timeout: 5000 })
    await page.close()
  })

  const scripts = async (path: string) => {
    const html = await (await get(path)).text()
    const sources = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(([, src]) => src)
    return (await Promise.all(sources.map(async (src) => (await get(src)).text()))).join('\n')
  }

  test('a production build drops unused side-effect-free modules behind a barrel', async () => {
    const code = await scripts('/barrel')
    expect(code).toContain('MARKER_USED_MODULE')
    const files = readdirSync(join(dir, '.next', 'static'), { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.js'))
    const all = files.map((file) => readFileSync(join(dir, '.next', 'static', file), 'utf8')).join('\n')
    expect(all).not.toContain('MARKER_UNUSED_MODULE')
    expect(all).toContain('MARKER_SIDE_EFFECT')
    expect(all).toContain('MARKER_LAZY_MODULE')
  })

  test('next/dynamic keeps unrendered code out of the initial scripts', async () => {
    expect(await scripts('/lazy')).not.toContain('MARKER_LAZY_MODULE')
  })

  test('serverExternalPackages keeps __dirname pointing at the package', async () => {
    expect(await (await get('/api/packages')).json()).toEqual({ bundled: 'ENOENT', external: 'data' })
  })

  test('generateSitemaps serves one file per id, and id is a string', async () => {
    expect(await (await get('/products/sitemap/1.xml')).text()).toContain('https://example.com/products/string-1')
    expect((await get('/products/sitemap.xml')).status).toBe(404) // no index file
  })

  test('request-time generateMetadata streams next to request-time content, and social tags are filled in', async () => {
    const response = await get('/meta/7')
    const html = await response.text()
    expect(response.status).toBe(200)
    expect(html).toContain('<title>item 7</title>')
    expect(html).toMatch(/property="og:title" content="item 7"/)
    expect(html).toMatch(/name="twitter:title" content="item 7"/)
    expect(html).toMatch(/name="twitter:card" content="summary_large_image"/)
    expect(html).toMatch(/name="twitter:image" content="https:\/\/example.com\/a.png"/)
    const titleIsInHead = (page: string) => page.indexOf('<title>item') < page.indexOf('</head>')
    const crawler = await fetch(server.url + '/meta/8', { headers: { 'user-agent': 'facebookexternalhit/1.1' } })
    expect([titleIsInHead(html), titleIsInHead(await crawler.text())]).toEqual([false, true])
  })

  test('opengraph-image needs no runtime export', async () => {
    const html = await (await get('/post/hello')).text()
    const path = /property="og:image" content="[^"]*?(\/post\/hello\/opengraph-image[^"]*)"/.exec(html)?.[1]
    const image = await get(path!)
    expect([image.status, image.headers.get('content-type')]).toEqual([200, 'image/png'])
  })

  test('an image on a dynamic route is cached only with its own generateStaticParams and cached data', async () => {
    const calls = async (name: string, id: string) => {
      const html = await (await get(`/og/${name}/${id}`)).text()
      const { origin, pathname, search } = new URL(/property="og:image" content="([^"]+)"/.exec(html)![1]!)
      expect(origin).toMatch(/^http:\/\/localhost/) // no metadataBase
      const states: (string | null)[] = []
      for (let i = 0; i < 3; i++) {
        const image = await get(pathname + search)
        await image.arrayBuffer()
        states.push(image.headers.get('x-nextjs-cache'))
      }
      return [(await counts())[`og-${name}-${id}`] ?? 0, states[2]]
    }
    expect(await calls('plain', 'a')).toEqual([3, null])
    expect(await calls('params-only', 'a')).toEqual([3, null])
    expect(await calls('data-only', 'a')).toEqual([1, null]) // one query, but the image is drawn each time
    expect((await calls('page-params', 'a'))[1]).toBeNull()
    expect(await calls('both', 'a')).toEqual([0, 'HIT'])
    expect(await calls('both', 'unlisted')).toEqual([1, 'HIT'])
  })

  test('a sitemap runs an uncached query on every request, and a cached one at build time', async () => {
    for (const path of ['/uncached', '/cached']) for (let i = 0; i < 3; i++) await (await get(path + '/sitemap.xml')).text()
    const seen = await counts()
    expect([seen.sitemap, seen['cached-sitemap'] ?? 0]).toEqual([3, 0])
  })

  test('a cookie read below Suspense passes the build and renders per request', async () => {
    const response = await fetch(server.url + '/avatar', { headers: { cookie: 'user=ada' } })
    expect(await response.text()).toContain('ada')
  })

  test('a deferred stage is prefetched only when its data is cached', async () => {
    const page = await browser.newPage()
    const prefetched = async (name: string) => {
      const bodies: Promise<string>[] = []
      const collect = (response: Response) => { if (response.url().includes(`/stage/${name}/1`)) bodies.push(response.text().catch(() => '')) }
      type Response = import('@playwright/test').Response
      page.on('response', collect)
      await page.goto(`${server.url}/stage/${name}`)
      await page.waitForLoadState('networkidle')
      await page.waitForTimeout(500)
      page.off('response', collect)
      expect(bodies.length).toBeGreaterThan(0)
      return (await Promise.all(bodies)).some((body) => body.includes('MARKER_LATER'))
    }
    expect(await prefetched('prefetch-cached')).toBe(true)
    expect(await prefetched('prefetch-uncached')).toBe(false)
    expect(await prefetched('navigation-true')).toBe(false)
    expect(await prefetched('navigation-cached')).toBe(true)
    expect(await prefetched('navigation-uncached')).toBe(false)
    await page.close()
  })

  test('a nested Suspense boundary does not delay the start of its content', async () => {
    expect(await (await get('/nested')).text()).toContain('started 1') // the comments started while the body waited
  })

  test('optimizePackageImports drops unused modules that run code at the top level', async () => {
    const files = readdirSync(join(dir, '.next', 'static'), { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.js'))
    const all = files.map((file) => readFileSync(join(dir, '.next', 'static', file), 'utf8')).join('\n')
    expect(['USED_listed', 'USED_unlisted', 'ICON_listed', 'ICON_unlisted'].map((name) => all.includes('MARKER_' + name))).toEqual([true, true, false, true])
  })

  test('proxy runs on Node.js and only for its matcher', async () => {
    const response = await get('/dashboard/settings')
    expect(response.status).toBe(307)
    expect(Number(response.headers.get('x-cpus'))).toBeGreaterThan(0)
    expect((await get('/')).status).toBe(200)
  })

  test('a hidden page keeps its state, unless a layout effect cleanup resets it', async () => {
    const page = await browser.newPage()
    await page.goto(server.url + '/menu')
    await page.getByRole('button', { name: 'kept' }).click()
    await page.getByRole('button', { name: 'reset' }).click()
    await page.getByText('reset open').waitFor({ timeout: 5000 })
    await page.getByRole('link', { name: 'other' }).click()
    await page.getByRole('heading', { name: 'other page' }).waitFor({ timeout: 5000 })
    expect(await page.getByText('kept open').count()).toBe(1) // hidden, still in the DOM
    await page.getByRole('link', { name: 'back to menu' }).click()
    await page.getByText('kept open').waitFor({ timeout: 5000 })
    expect(await page.getByText('reset open').count()).toBe(0)
    await page.close()
  })

  test('io() gives a fresh time per request', async () => {
    const time = async () => /<time>([^<]+)/.exec(await (await get('/fresh-time')).text())?.[1]
    const first = await time()
    expect(first).toBeTruthy()
    expect(await time()).not.toBe(first)
  })

  test('cookies() throws inside use cache', async () => {
    expect(await (await get('/cached-cookies')).text()).toContain('cached scope threw')
  })
})
