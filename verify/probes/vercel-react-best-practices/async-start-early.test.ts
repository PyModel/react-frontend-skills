// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { all } from 'better-all'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

const after = <T>(ms: number, value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms))
async function elapsed(run: () => Promise<unknown>) {
  const start = Date.now()
  let end = 0
  void run().then(() => (end = Date.now() - start))
  await vi.advanceTimersByTimeAsync(10_000)
  return end
}

test('independent operations take the sum in sequence and the maximum in parallel', async () => {
  expect(await elapsed(async () => { await after(100, 1); await after(200, 2); await after(300, 3) })).toBe(600)
  expect(await elapsed(() => Promise.all([after(100, 1), after(200, 2), after(300, 3)]))).toBe(300)
})

test('partial dependencies: the profile does not wait for the config', async () => {
  const user = () => after(100, { id: 1 })
  const config = () => after(300, 'config')
  const profile = (_id: number) => after(100, 'profile')
  const waits = async () => { const [u] = await Promise.all([user(), config()]); await profile(u.id) }
  const chained = async () => { const u = user(); await Promise.all([u, config(), u.then((x) => profile(x.id))]) }
  const withLibrary = () => all({
    async user() { return user() },
    async config() { return config() },
    async profile() { return profile((await this.$.user).id) },
  })
  expect(await elapsed(waits)).toBe(400)
  expect(await elapsed(chained)).toBe(300)
  expect(await elapsed(withLibrary)).toBe(300)
})

test('a cheap guard first skips the call; an awaited flag first always pays for it', async () => {
  const getFlag = vi.fn(async () => true)
  const cheap = false
  if ((await getFlag()) && cheap) throw new Error('unreachable')
  expect(getFlag).toHaveBeenCalledTimes(1)
  if (cheap && (await getFlag())) throw new Error('unreachable')
  expect(getFlag).toHaveBeenCalledTimes(1)
})

const script = (body: string) => `
const auth = () => new Promise((r) => setTimeout(() => r({ id: 1 }), 30))
const fetchConfig = () => Promise.reject(new Error('config down'))
const fetchData = async () => 'data'
async function handler() { ${body} }
handler().catch(() => console.log('handled'))`

test('a promise that is started and awaited later can reject without a handler', () => {
  const run = (body: string) => spawnSync(process.execPath, ['-e', script(body)], { encoding: 'utf8', timeout: 10_000 })
  const late = run('const s = auth(); const c = fetchConfig(); const session = await s; return Promise.all([c, fetchData(session.id)])')
  expect(late.status).toBe(1)
  expect(late.stderr).toContain('config down')
  const joined = run('return Promise.all([fetchConfig(), auth().then((session) => fetchData(session.id))])')
  expect(joined.status).toBe(0)
  expect(joined.stdout).toContain('handled')
})
