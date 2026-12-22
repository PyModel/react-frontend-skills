// @vitest-environment node
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { build, createApp, removeApp, start } from '../nextjs/app'
import { hasBrowser } from './chrome'
import { runPlaywright } from './run'

const files = {
  'app/layout.tsx': `import Link from 'next/link'
    import { HydrationMarker, Sidebar } from './client'
    export default function Layout({ children }: { children: React.ReactNode }) {
      return <html lang="en"><body>
        <Sidebar />
        <nav><Link href="/settings">Settings</Link> <Link href="/products/1">Widget</Link></nav>
        {children}
        <HydrationMarker />
      </body></html>
    }`,
  'app/client.tsx': `'use client'
    import { useEffect, useState, useSyncExternalStore } from 'react'
    export function Sidebar() {
      const [collapsed, setCollapsed] = useState(false)
      return <aside data-testid="sidebar" className={collapsed ? 'collapsed' : ''}>
        <button onClick={() => setCollapsed(!collapsed)}>Collapse Sidebar</button>
      </aside>
    }
    export function HydrationMarker() {
      useEffect(() => { document.documentElement.dataset.hydrated = 'true' }, [])
      return null
    }
    const subscribe = () => () => {}
    export function Menu() {
      const [open, setOpen] = useState(false)
      const hydrated = useSyncExternalStore(subscribe, () => true, () => false)
      return <>
        <button onClick={() => setOpen(true)}>Open menu</button>
        <button disabled={!hydrated} onClick={() => setOpen(true)}>Gated</button>
        {open && <p>Menu open</p>}
      </>
    }`,
  'app/page.tsx': 'export default function Page() { return <h1>Home</h1> }',
  'app/menu/page.tsx': `import { Menu } from '../client'
    export default function Page() { return <Menu /> }`,
  'app/settings/page.tsx': `export default function Page() {
      return <><h1>Settings</h1><label>Email <input name="email" /></label></>
    }`,
  'app/api/stock/route.ts': `import { connection } from 'next/server'
    export async function GET() {
      await connection()
      return Response.json({ stock: 12 })
    }`,
  'app/products/[id]/page.tsx': `import { Suspense } from 'react'
    import { headers } from 'next/headers'
    async function Stock() {
      const host = (await headers()).get('host')
      const { stock } = await fetch('http://' + host + '/api/stock', { cache: 'no-store' }).then((r) => r.json())
      await new Promise((done) => setTimeout(done, 500))
      return <p>{stock} in stock</p>
    }
    export default function Page() {
      return <><h1>Product</h1><Suspense fallback={<p>Checking stock...</p>}><Stock /></Suspense></>
    }`,
  'app/contact/actions.ts': `'use server'
    export type State = { sent?: boolean; error?: string; city?: string }
    export async function send(_: State, data: FormData): Promise<State> {
      return data.get('name') ? { sent: true } : { error: 'Name is required', city: String(data.get('city')) }
    }`,
  'app/contact/form.tsx': `'use client'
    import { useActionState } from 'react'
    import { useFormStatus } from 'react-dom'
    import { send } from './actions'
    function Submit() {
      const { pending } = useFormStatus()
      return <button disabled={pending}>{pending ? 'Sending...' : 'Send Message'}</button>
    }
    export function ContactForm() {
      const [state, action] = useActionState(send, {})
      return <form action={action}>
        <label>Name <input name="name" /></label>
        <label>Email <input name="email" /></label>
        <label>City <input name="city" defaultValue={state.city} /></label>
        {state.error && <p>{state.error}</p>}
        {state.sent && <p>Message sent successfully</p>}
        <Submit />
      </form>
    }`,
  'app/contact/page.tsx': `import { ContactForm } from './form'
    export default function Page() { return <ContactForm /> }`,
}

describe.skipIf(!hasBrowser)('a production build with Cache Components', () => {
  let dir: string
  let server: Awaited<ReturnType<typeof start>>

  beforeAll(async () => {
    dir = createApp('playwright', 'cacheComponents: true, partialPrefetching: true, experimental: { exposeTestingApiInProductionBuild: true },', files)
    const { code, output } = await build(dir)
    expect(code, output).toBe(0)
    server = await start(dir)
  }, 120_000)
  afterAll(() => {
    server?.stop()
    if (dir) removeApp(dir)
  })

  test('the rules in fixtures/next/rules.spec.ts hold', { timeout: 110_000 }, () => {
    const { tests, errors } = runPlaywright('next/playwright.config.ts', [], { BASE_URL: server.url })
    expect(errors).toEqual([])
    expect(Object.entries(tests).filter(([, { status }]) => status !== 'expected')).toEqual([])
    expect(Object.keys(tests).length).toBeGreaterThan(8)
  })
})
