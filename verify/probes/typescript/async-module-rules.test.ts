// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { build } from 'vite'
import { afterAll, describe, expect, test, vi } from 'vitest'

const created: string[] = []
afterAll(() => created.forEach((dir) => rmSync(dir, { recursive: true, force: true })))
function folder(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'mods-'))
  created.push(dir)
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true })
    writeFileSync(join(dir, name), content)
  }
  return dir
}

async function ticks(run: () => Promise<unknown>) {
  let count = 0
  let settled = false
  void run().then(() => { settled = true })
  while (!settled) {
    await null
    count++
  }
  return count
}

describe('async-return-await', () => {
  const fail = async (): Promise<string> => { throw new Error('down') }
  test('catch runs only when the returned promise is awaited', async () => {
    const without = async () => { try { return fail() } catch { return 'fallback' } }
    const awaited = async () => { try { return await fail() } catch { return 'fallback' } }
    await expect(without()).rejects.toThrow('down')
    await expect(awaited()).resolves.toBe('fallback')
  })
  test('a using resource is disposed before the returned promise settles, unless it is awaited', async () => {
    const run = async (awaited: boolean) => {
      const log: string[] = []
      const work = async () => { await null; log.push('work') }
      const scope = async () => {
        using _resource = { [Symbol.dispose]: () => { log.push('dispose') } }
        if (awaited) return await work()
        return work()
      }
      await scope()
      return log
    }
    expect(await run(false)).toEqual(['dispose', 'work'])
    expect(await run(true)).toEqual(['work', 'dispose'])
  })
  test('return await settles no later than return in an async function, and keeps the stack frame', async () => {
    const promise = () => Promise.resolve(1)
    expect(await ticks(async () => await promise())).toBeLessThan(await ticks(async () => promise()))
    const inner = async () => { await null; throw new Error('x') }
    async function viaAwait() { return await inner() }
    async function viaReturn() { return inner() }
    expect((await viaAwait().catch((error: Error) => error) as Error).stack).toContain('viaAwait')
    expect((await viaReturn().catch((error: Error) => error) as Error).stack).not.toContain('viaReturn')
  })
})

describe('async-defer-await', () => {
  const settle = <T,>(ms: number, value: T, fail = false) => new Promise<T>((resolve, reject) => setTimeout(() => (fail ? reject(value) : resolve(value)), ms))
  test('a promise started early and awaited late is an unhandled rejection; Promise.all handles it', async () => {
    const seen = vi.fn()
    const previous = process.listeners('unhandledRejection')
    process.removeAllListeners('unhandledRejection')
    process.on('unhandledRejection', seen)
    try {
      const late = async () => { const settings = settle(1, 'late', true); await settle(30, 'user'); return settings }
      await expect(late()).rejects.toBe('late')
      expect(seen).toHaveBeenCalledTimes(1)
      await expect(Promise.all([settle(30, 'user'), settle(1, 'all', true)])).rejects.toBe('all')
      const preloaded = async () => { const load = settle(1, 'preload', true); void load.catch(() => {}); await settle(30, 'user'); return load }
      await expect(preloaded()).rejects.toBe('preload')
      await settle(40, null)
      expect(seen).toHaveBeenCalledTimes(1)
    } finally {
      process.removeAllListeners('unhandledRejection')
      previous.forEach((listener) => process.on('unhandledRejection', listener))
    }
  })
})

describe('async-avoid-loop-await', () => {
  test('mapWithLimit keeps the order and never exceeds the limit', async () => {
    async function mapWithLimit<T, R>(items: readonly T[], limit: number, run: (item: T) => Promise<R>): Promise<R[]> {
      const results: R[] = []
      const queue = items.entries()
      const worker = async () => {
        for (const [index, item] of queue) results[index] = await run(item)
      }
      await Promise.all(Array.from({ length: limit }, worker))
      return results
    }
    let active = 0
    let peak = 0
    const result = await mapWithLimit([5, 1, 4, 2, 3, 1, 2], 3, async (ms) => {
      peak = Math.max(peak, ++active)
      await new Promise((resolve) => setTimeout(resolve, ms))
      active--
      return ms * 10
    })
    expect(result).toEqual([50, 10, 40, 20, 30, 10, 20])
    expect(peak).toBe(3)
  })
})

describe('module-avoid-circular-dependencies', () => {
  const files = {
    'api.mjs': "import { DEFAULT_TIMEOUT } from './config.mjs'\nexport const API_URL = '/api'\nexport const client = { url: API_URL, timeout: DEFAULT_TIMEOUT }",
    'config.mjs': "import { API_URL } from './api.mjs'\nexport const DEFAULT_TIMEOUT = 5000\nexport const healthCheck = { url: `${API_URL}/health` }",
  }
  test('the cycle throws, and the error depends on the entry', () => {
    const load = (entry: string) => spawnSync(process.execPath, [join(folder(files), entry)], { encoding: 'utf8' }).stderr
    expect(load('api.mjs')).toContain("ReferenceError: Cannot access 'API_URL' before initialization")
    expect(load('config.mjs')).toContain("ReferenceError: Cannot access 'DEFAULT_TIMEOUT' before initialization")
  })
})

describe('module-avoid-barrel-imports', () => {
  const files = {
    'index.html': '<script type="module" src="/main.ts"></script>',
    'utils/index.ts': "export * from './date'\nexport * from './crypto'",
    'utils/date.ts': 'export const formatDate = (date: Date) => date.toISOString()',
    'utils/crypto.ts': "const table = new Map<string, string>()\nfor (const key of ['CRYPTO_TABLE']) table.set(key, key)\nglobalThis.addEventListener('load', () => console.log(table))\nexport const hash = (key: string) => table.get(key)",
  }
  const bundle = async (specifier: string) => {
    const loaded: string[] = []
    const root = folder({ ...files, 'main.ts': `import { formatDate } from '${specifier}'\ndocument.title = formatDate(new Date())` })
    const result = await build({
      root,
      configFile: false,
      logLevel: 'silent',
      build: { write: false, minify: false },
      plugins: [{ name: 'loaded', transform: (_code, id) => { if (id.includes('/utils/')) loaded.push(id.replace(/^.*\/utils\//, '')) } }],
    })
    const code = [result].flat().flatMap((item) => ('output' in item ? item.output : [])).map((item) => (item.type === 'chunk' ? item.code : '')).join('')
    return { loaded: loaded.sort(), keepsCrypto: code.includes('CRYPTO_TABLE') }
  }
  test('the barrel loads every module and keeps the one with top-level work', { timeout: 60_000 }, async () => {
    expect(await bundle('./utils')).toEqual({ loaded: ['crypto.ts', 'date.ts', 'index.ts'], keepsCrypto: true })
    expect(await bundle('./utils/date')).toEqual({ loaded: ['date.ts'], keepsCrypto: false })
  })
})
