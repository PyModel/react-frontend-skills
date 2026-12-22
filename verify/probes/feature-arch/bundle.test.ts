// @vitest-environment node
import { build, createServer, type Plugin } from 'vite'
import { expect, test } from 'vitest'

const files: Record<string, string> = {
  'avatar.js': 'export const UserAvatar = () => "avatar-code"',
  'settings.js': 'export const UserSettings = () => "settings-code"',
  // Does work when it is loaded
  'activity-chart.js': 'globalThis.charts = ["chart-registration"]; export const UserChart = () => "chart-code"',
  'star.js': 'export * from "avatar.js"; export * from "settings.js"; export * from "activity-chart.js"',
  'named.js': 'export { UserAvatar } from "avatar.js"; export { UserSettings } from "settings.js"; export { UserChart } from "activity-chart.js"',
  'short.js': 'export { UserAvatar } from "avatar.js"',
}

const plugin = (from: string, loaded: string[], sideEffects = true): Plugin => ({
  name: 'files',
  enforce: 'pre',
  // The bundler reads "sideEffects": false in package.json as moduleSideEffects: false
  resolveId: (id) => (id.endsWith('entry.js') ? 'entry.js' : id in files ? { id, moduleSideEffects: sideEffects } : null),
  load(id) {
    if (id === 'entry.js') return `import { UserAvatar } from "${from}"; export const page = UserAvatar()`
    if (id in files) loaded.push(id)
    return files[id]
  },
})

async function bundle(from: string, sideEffects = true) {
  const loaded: string[] = []
  const result = await build({
    configFile: false,
    logLevel: 'silent',
    build: { write: false, minify: false, lib: { entry: 'entry.js', formats: ['es'], fileName: 'out' } },
    plugins: [plugin(from, loaded, sideEffects)],
  })
  const output = (Array.isArray(result) ? result : [result]).flatMap((part) => ('output' in part ? part.output : []))
  const code = output.map((chunk) => ('code' in chunk ? chunk.code : '')).join('')
  return { loaded: loaded.toSorted(), has: (text: string) => code.includes(text) }
}

test('import-avoid-barrel-files: export * and named exports give the same production bundle', async () => {
  for (const index of ['star.js', 'named.js']) {
    const { has } = await bundle(index)
    expect([has('avatar-code'), has('settings-code'), has('chart-code'), has('chart-registration')]).toEqual([true, false, false, true])
    expect((await bundle(index, false)).has('chart-registration')).toBe(false)
  }
})

// Vitest loads modules in the same way
test('import-avoid-barrel-files: the dev server loads every module behind the index', async () => {
  const load = async (index: string) => {
    const loaded: string[] = []
    const server = await createServer({ configFile: false, logLevel: 'silent', server: { middlewareMode: true, ws: false }, plugins: [plugin(index, loaded)] })
    const { page } = await server.ssrLoadModule('entry.js')
    await server.close()
    return { page, loaded: loaded.toSorted() }
  }
  expect(await load('named.js')).toEqual({ page: 'avatar-code', loaded: ['activity-chart.js', 'avatar.js', 'named.js', 'settings.js'] })
  expect(await load('short.js')).toEqual({ page: 'avatar-code', loaded: ['avatar.js', 'short.js'] })
})

test('import-avoid-barrel-files: every module behind the index is loaded; a short index avoids it', async () => {
  expect((await bundle('star.js')).loaded).toEqual(['activity-chart.js', 'avatar.js', 'settings.js', 'star.js'])
  const short = await bundle('short.js')
  expect(short.loaded).toEqual(['avatar.js', 'short.js'])
  expect(short.has('chart-registration')).toBe(false)
})
