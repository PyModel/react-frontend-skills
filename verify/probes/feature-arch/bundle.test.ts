// @vitest-environment node
import { build } from 'vite'
import { expect, test } from 'vitest'

const files: Record<string, string> = {
  'avatar.js': 'export const UserAvatar = () => "avatar-code"',
  'settings.js': 'export const UserSettings = () => "settings-code"',
  // Does work when it is loaded
  'chart.js': 'globalThis.charts = ["chart-registration"]; export const UserChart = () => "chart-code"',
  'star.js': 'export * from "avatar.js"; export * from "settings.js"; export * from "chart.js"',
  'named.js': 'export { UserAvatar } from "avatar.js"; export { UserSettings } from "settings.js"; export { UserChart } from "chart.js"',
  'short.js': 'export { UserAvatar } from "avatar.js"',
}

async function bundle(from: string) {
  const loaded: string[] = []
  const result = await build({
    configFile: false,
    logLevel: 'silent',
    build: { write: false, minify: false, lib: { entry: 'entry.js', formats: ['es'], fileName: 'out' } },
    plugins: [
      {
        name: 'files',
        enforce: 'pre',
        resolveId: (id: string) => (id.endsWith('entry.js') ? 'entry.js' : id in files ? id : null),
        load(id: string) {
          if (id === 'entry.js') return `import { UserAvatar } from "${from}"; export const page = UserAvatar()`
          if (id in files) loaded.push(id)
          return files[id]
        },
      },
    ],
  })
  const output = (Array.isArray(result) ? result : [result]).flatMap((part) => ('output' in part ? part.output : []))
  const code = output.map((chunk) => ('code' in chunk ? chunk.code : '')).join('')
  return { loaded: loaded.toSorted(), has: (text: string) => code.includes(text) }
}

test('import-avoid-barrel-files: export * and named exports give the same production bundle', async () => {
  for (const index of ['star.js', 'named.js']) {
    const { has } = await bundle(index)
    expect([has('avatar-code'), has('settings-code'), has('chart-code'), has('chart-registration')]).toEqual([true, false, false, true])
  }
})

test('import-avoid-barrel-files: every module behind the index is loaded; a short index avoids it', async () => {
  expect((await bundle('star.js')).loaded).toEqual(['avatar.js', 'chart.js', 'settings.js', 'star.js'])
  const short = await bundle('short.js')
  expect(short.loaded).toEqual(['avatar.js', 'short.js'])
  expect(short.has('chart-registration')).toBe(false)
})
