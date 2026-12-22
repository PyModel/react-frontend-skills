// @vitest-environment node
import { chromium } from '@playwright/test'
import { afterAll, beforeAll, expect, test, vi } from 'vitest'
import { build, createApp, removeApp, start } from './app'

vi.setConfig({ testTimeout: 60_000, hookTimeout: 120_000 })

// The same APIs in an app that has not enabled cacheComponents.
let dir: string
let server: Awaited<ReturnType<typeof start>>

beforeAll(async () => {
  dir = createApp('previous', '', {
    'app/page.tsx': 'export default function Page() { return null }',
    'app/item/[id]/page.tsx': `import { connection } from 'next/server'
      import { notFound } from 'next/navigation'
      export default async function Page() { await connection(); notFound() }`,
    'app/api/value/route.ts': `export async function GET() {
      return Response.json(((globalThis as any).__value = ((globalThis as any).__value ?? 0) + 1))
    }
    export const dynamic = 'force-dynamic'`,
    'app/tagged/page.tsx': `import { headers } from 'next/headers'
      import { updateTag } from 'next/cache'
      export default async function Page() {
        const host = (await headers()).get('host')
        const read = async (options: RequestInit) => (await fetch('http://' + host + '/api/value', options)).text()
        const tagged = await read({ cache: 'force-cache', next: { tags: ['value'] } })
        const tagsOnly = await read({ next: { tags: ['tags-only'] } })
        async function update() { 'use server'; updateTag('value') }
        return <form action={update}><p>tagged {tagged}</p><i>tags only {tagsOnly}</i><button>update</button></form>
      }`,
    'app/prerendered/page.tsx': `export default async function Page() {
      await fetch('data:text/plain,hello')
      return <p>rendered at {Date.now()}</p>
    }`,
    'app/og/[id]/page.tsx': 'export default function Page() { return null }',
    'app/og/[id]/opengraph-image.tsx': `import { ImageResponse } from 'next/og'
      export const generateStaticParams = () => [{ id: 'a' }]
      export default async function Image({ params }: { params: Promise<{ id: string }> }) {
        return new ImageResponse(<div style={{ display: 'flex' }}>{(await params).id}</div>, { width: 100, height: 100 })
      }`,
    'app/sitemap.ts': `async function getUrls() { await new Promise((done) => setTimeout(done, 5)); return [{ url: 'https://example.com/' + Date.now() }] }
      export default async function sitemap() { return getUrls() }`,
    'app/uncached/page.tsx': `import { headers } from 'next/headers'
      export default async function Page() {
        const host = (await headers()).get('host')
        return <p>uncached {await (await fetch('http://' + host + '/api/value')).text()}</p>
      }`,
  })
  const result = await build(dir)
  if (result.code !== 0) throw new Error(result.output)
  server = await start(dir)
})

afterAll(() => {
  server?.stop()
  if (dir) removeApp(dir)
})

const text = async (path: string, pattern: RegExp) => pattern.exec((await (await fetch(server.url + path)).text()).replaceAll('<!-- -->', ''))?.[1]

test('notFound() before streaming returns 404', async () => {
  expect((await fetch(server.url + '/item/1')).status).toBe(404)
})

test('fetch without cache options is frozen into the build unless the route reads request data', async () => {
  const renderedAt = () => text('/prerendered', /rendered at (\d+)/)
  expect(await renderedAt()).toBe(await renderedAt())
  expect(await text('/uncached', /uncached (\d+)/)).not.toBe(await text('/uncached', /uncached (\d+)/))
})

test('a sitemap with an uncached query keeps its build-time list', async () => {
  const read = () => text('/sitemap.xml', /example\.com\/(\d+)/)
  const first = await read()
  expect(first).toBeTruthy()
  expect(await read()).toBe(first)
})

test('generateStaticParams alone caches an image', async () => {
  const image = await fetch(server.url + '/og/a/opengraph-image')
  await image.arrayBuffer()
  expect([image.status, image.headers.get('x-nextjs-cache')]).toEqual([200, 'HIT'])
})

test('next.tags alone does not cache a fetch', async () => {
  const read = () => text('/tagged', /tags only (\d+)/)
  expect(await read()).not.toBe(await read())
})

test('updateTag expires tagged fetches without cacheComponents', async () => {
  const before = await text('/tagged', /tagged (\d+)/)
  expect(await text('/tagged', /tagged (\d+)/)).toBe(before)
  const browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage()
  await page.goto(server.url + '/tagged')
  await page.getByRole('button').click()
  await expect.poll(() => page.locator('p').textContent(), { timeout: 5000 }).not.toBe('tagged ' + before)
  await browser.close()
})
