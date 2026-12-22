import { chromium, type Browser } from '@playwright/test'
import { afterAll, beforeAll, expect, test, vi } from 'vitest'
import { build, createApp, removeApp, start } from '../nextjs/app'

// @vitest-environment node
vi.setConfig({ testTimeout: 90_000, hookTimeout: 150_000 })

const layout = `import { NuqsAdapter } from 'nuqs/adapters/next/app'
  export default function Layout({ children }: { children: React.ReactNode }) {
    return <html><body><NuqsAdapter>{children}</NuqsAdapter></body></html>
  }`
const search = `'use client'
  import { useQueryState } from 'nuqs'
  export function Search() { const [q] = useQueryState('q'); return <p>client {q}</p> }`
const CACHE_COMPONENTS = 'cacheComponents: true'

async function fails(options: string, files: Record<string, string>) {
  const dir = createApp('nuqs-fail', options, { 'app/layout.tsx': layout, 'app/search.tsx': search, ...files })
  const { code, output } = await build(dir)
  removeApp(dir)
  expect(code).not.toBe(0)
  return output
}

for (const options of ['', CACHE_COMPONENTS]) {
  test(`useQueryState outside Suspense fails the build (${options || 'default'})`, async () => {
    const output = await fails(options, { 'app/page.tsx': "'use client'\n" + "import { Search } from './search'\nexport default function Page() { return <Search /> }" })
    expect(output).toMatch(/suspense/i)
  })
}

test('useQueryState in a Server Component fails the build', async () => {
  const output = await fails('', { 'app/page.tsx': "import { useQueryState } from 'nuqs'\nexport default function Page() { const [q] = useQueryState('q'); return <p>{q}</p> }" })
  expect(output).toMatch(/useQueryState.*(client|server)/is)
})

test('parsers imported from nuqs in a server file fail the build', async () => {
  const output = await fails('', {
    'app/params.ts': "import { parseAsInteger } from 'nuqs'\nexport const parsers = { page: parseAsInteger.withDefault(1) }",
    'app/page.tsx': "import { createLoader } from 'nuqs/server'\nimport { parsers } from './params'\nconst load = createLoader(parsers)\nexport default async function Page({ searchParams }) { return <p>{(await load(searchParams)).page}</p> }",
  })
  expect(output).toMatch(/withDefault|parseAsInteger/)
})

test('createSearchParamsCache is not exported by nuqs', async () => {
  const output = await fails('', { 'app/page.tsx': "import { createSearchParamsCache } from 'nuqs'\nexport default function Page() { return <p>{String(createSearchParamsCache({}))}</p> }" })
  expect(output).toMatch(/createSearchParamsCache/)
})

test('awaiting searchParams at the top of a page fails the build with Cache Components', async () => {
  const output = await fails(CACHE_COMPONENTS, {
    'app/page.tsx': "import { createLoader, parseAsInteger } from 'nuqs/server'\nconst load = createLoader({ page: parseAsInteger.withDefault(1) })\nexport default async function Page({ searchParams }) { return <p>{(await load(searchParams)).page}</p> }",
  })
  expect(output).toMatch(/Suspense/)
})

let dir: string
let app: Awaited<ReturnType<typeof start>>
let browser: Browser
beforeAll(async () => {
  dir = createApp('nuqs', CACHE_COMPONENTS, {
    'app/layout.tsx': layout,
    'app/search.tsx': search,
    'app/params.ts': `import { createLoader, createSearchParamsCache, parseAsInteger, parseAsString } from 'nuqs/server'
      export const parsers = { q: parseAsString.withDefault(''), page: parseAsInteger.withDefault(1) }
      export const load = createLoader(parsers)
      export const cache = createSearchParamsCache(parsers)`,
    'app/pager.tsx': `'use client'
      import { useQueryState } from 'nuqs'
      import { parsers } from './params'
      export function Pager() { const [page] = useQueryState('page', parsers.page); return <p>{\`client page \${page + 1}\`}</p> }`,
    'app/client/page.tsx': "import { Suspense } from 'react'\nimport { Search } from '../search'\nexport default function Page() { return <Suspense fallback={null}><Search /></Suspense> }",
    'app/slider/slider.tsx': `'use client'
      import { parseAsInteger, throttle, useQueryState } from 'nuqs'
      export function Slider() {
        const [zoom, setZoom] = useQueryState('zoom', parseAsInteger.withDefault(0).withOptions({ limitUrlUpdates: throttle(500) }))
        const drag = () => { let i = 0; const id = setInterval(() => { setZoom(++i); if (i === 200) clearInterval(id) }, 20) }
        return <button onClick={drag}>{zoom}</button>
      }`,
    'app/slider/page.tsx': "import { Suspense } from 'react'\nimport { Slider } from './slider'\nexport default function Page() { return <Suspense fallback={null}><Slider /></Suspense> }",
    'app/keys/keys.tsx': `'use client'
      import { useQueryState } from 'nuqs'
      export function Owner() { const [, setQ] = useQueryState('q'); return <button onClick={() => setQ('a')}>go</button> }
      export function Other() { useQueryState('other'); window.renders = (window.renders ?? 0) + 1; return null }`,
    'app/keys/page.tsx': "import { Suspense } from 'react'\nimport { Other, Owner } from './keys'\nexport default function Page() { return <Suspense fallback={null}><Owner /><Other /></Suspense> }",
    'app/loader/page.tsx': `import { Suspense } from 'react'
      import { load } from '../params'
      import { Pager } from '../pager'
      async function Results({ params }) { const { q, page } = await params; return <><p>{\`server \${q} \${page + 1}\`}</p><Pager /></> }
      export default function Page({ searchParams }) { return <Suspense fallback={null}><Results params={load(searchParams)} /></Suspense> }`,
    'app/no-await/page.tsx': `import { Suspense } from 'react'
      import { load } from '../params'
      async function Results({ searchParams }) { const { q } = load(searchParams); await searchParams; return <p>{\`value \${q}\`}</p> }
      export default function Page({ searchParams }) { return <Suspense fallback={null}><Results searchParams={searchParams} /></Suspense> }`,
    'app/cache/page.tsx': `import { Suspense } from 'react'
      import { cache } from '../params'
      function Header() { return <h1>{\`nested \${cache.get('q')} \${cache.get('page') + 1}\`}</h1> }
      async function Results({ searchParams }) { await cache.parse(searchParams); return <Header /> }
      export default function Page({ searchParams }) { return <Suspense fallback={null}><Results searchParams={searchParams} /></Suspense> }`,
    'app/no-parse/page.tsx': `import { Suspense } from 'react'
      import { connection } from 'next/server'
      import { cache } from '../params'
      async function Header() { await connection(); let text; try { text = cache.get('q') } catch (error) { text = error.message } return <h1>{text}</h1> }
      export default function Page() { return <Suspense fallback={null}><Header /></Suspense> }`,
    'app/cached-scope/page.tsx': `import { Suspense } from 'react'
      import { cache } from '../params'
      async function Header() { 'use cache'; let text; try { text = cache.get('q') } catch (error) { text = error.message } return <h1>{text}</h1> }
      async function Results({ searchParams }) { await cache.parse(searchParams); return <Header /> }
      export default function Page({ searchParams }) { return <Suspense fallback={null}><Results searchParams={searchParams} /></Suspense> }`,
  })
  const { code, output } = await build(dir)
  expect(code, output).toBe(0)
  app = await start(dir)
  browser = await chromium.launch({ channel: 'chrome' })
})
afterAll(async () => {
  await browser?.close()
  app?.stop()
  removeApp(dir)
})
const html = async (path: string) => (await (await fetch(app.url + path)).text()).replaceAll('<!-- -->', '')

test('a client component below Suspense works', async () => {
  expect((await fetch(app.url + '/client?q=a')).status).toBe(200)
})

test('one parser file serves the loader and the client hook', async () => {
  const page = await html('/loader?q=react&page=2')
  expect(page).toContain('server react 3')
  expect(page).toContain('client page 3')
})

test('a loader result that is not awaited has undefined values', async () => {
  expect(await html('/no-await?q=react')).toContain('value undefined')
})

test('the cache gives nested Server Components the parsed values', async () => {
  expect(await html('/cache?q=react&page=2')).toContain('nested react 3')
})

test('get() without parse() throws', async () => {
  expect(await html('/no-parse?q=react')).toContain('Empty search params cache')
})

test('get() inside use cache does not see the parsed values', async () => {
  expect(await html('/cached-scope?q=react')).toContain('Empty search params cache')
})

test('the App Router adapter waits three times the throttle value', async () => {
  const page = await browser.newPage()
  await page.addInitScript(() => {
    const replace = history.replaceState
    const writes: number[] = ((window as unknown as { writes: number[] }).writes = [])
    let last = ''
    history.replaceState = function (...args) {
      // Next.js repeats the call for the same URL, so count new values only
      const zoom = String(args[2]).split('zoom=')[1]
      if (zoom && zoom !== last) writes.push(performance.now())
      last = zoom ?? last
      return replace.apply(this, args)
    }
  })
  await page.goto(app.url + '/slider')
  await page.getByRole('button').click()
  await page.waitForTimeout(4500)
  const writes = await page.evaluate(() => (window as unknown as { writes: number[] }).writes)
  await page.close()
  expect(writes.length).toBeGreaterThanOrEqual(3)
  const gaps = writes.slice(1, 3).map((time, i) => time - writes[i]!)
  for (const gap of gaps) expect(gap).toBeGreaterThan(1300) // 500 ms without the factor
})

test('in Next.js an update of one key re-renders a hook on another key', async () => {
  const page = await browser.newPage()
  await page.goto(app.url + '/keys')
  await page.getByRole('button').waitFor()
  await page.waitForTimeout(300)
  const renders = () => page.evaluate(() => (window as unknown as { renders: number }).renders)
  const before = await renders()
  await page.getByRole('button').click()
  await page.waitForURL(/q=a/)
  await page.waitForTimeout(300)
  expect(await renders()).toBeGreaterThan(before)
  await page.close()
})
