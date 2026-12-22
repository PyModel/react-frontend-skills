// @vitest-environment node
import { build } from 'vite'
import { msw } from 'msw/vite'
import { afterAll, beforeAll, expect, it, vi } from 'vitest'

// Vitest sets NODE_ENV=test, which would keep import.meta.env.DEV true.
beforeAll(() => void vi.stubEnv('NODE_ENV', 'production'))
afterAll(() => void vi.unstubAllEnvs())

async function bundle(code: string, mode: 'auto' | 'worker-only' = 'auto') {
  const result = await build({
    configFile: false,
    logLevel: 'silent',
    build: { write: false, target: 'esnext', rollupOptions: { input: 'entry' } },
    plugins: [
      msw({ mode }),
      { name: 'entry', resolveId: (id) => (id === 'entry' ? id : undefined), load: (id) => (id === 'entry' ? code : undefined) },
    ],
  })
  const { output } = (Array.isArray(result) ? result[0] : result) as { output: { fileName: string }[] }
  return output.map(({ fileName }) => fileName)
}
const enable = "const { network } = await import('virtual:msw'); await network.enable()"

it('a DEV guard removes the network and the worker from a production build', async () => {
  expect(await bundle(`if (import.meta.env.DEV) { ${enable} }`)).toHaveLength(1)
})

it('an unguarded import ships both', async () => {
  const files = await bundle(enable)
  expect(files).toContain('mockServiceWorker.js')
  expect(files.length).toBeGreaterThan(2)
})

it('worker-only mode always emits the worker', async () => {
  expect(await bundle('document.title = "app"', 'worker-only')).toContain('mockServiceWorker.js')
})
