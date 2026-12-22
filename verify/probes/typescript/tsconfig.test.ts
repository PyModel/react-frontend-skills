// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { afterAll, describe, expect, test } from 'vitest'

const TSC = resolve('node_modules/typescript/lib/tsc.js')
const created: string[] = []
afterAll(() => created.forEach((dir) => rmSync(dir, { recursive: true, force: true })))

function project(files: Record<string, unknown>) {
  const dir = mkdtempSync(join(tmpdir(), 'tscfg-'))
  created.push(dir)
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true })
    writeFileSync(join(dir, name), typeof content === 'string' ? content : JSON.stringify(content))
  }
  const tsc = (...args: string[]) => spawnSync(process.execPath, [TSC, ...args], { cwd: dir, encoding: 'utf8' }).stdout
  const codes = (...args: string[]) => [...tsc(...args).matchAll(/error TS(\d+)/g)].map((match) => Number(match[1]))
  const listed = (...args: string[]) =>
    tsc('--listFilesOnly', ...args).split('\n').filter((line) => line && !line.includes('/lib.')).map((line) => relative(dir, line).replace(/^.*tscfg-[^/]+\//, '')).sort()
  return { dir, tsc, codes, listed }
}

const a = 'export const a = 1'

describe.concurrent('tsconfig', { timeout: 60_000 }, () => {
  test('include: the default exclude covers node_modules, outDir and dot folders; report scripts join only with allowJs; an own exclude drops outDir', () => {
    // coverage/lcov-report/sorter.js is a file that the istanbul HTML report writes; dist holds the output of `declaration`
    const files = { 'src/a.ts': a, 'vite.config.ts': a, 'scripts/seed.ts': a, 'dist/a.d.ts': 'export declare const a = 1', 'coverage/lcov-report/sorter.js': 'var sorter = 1', 'node_modules/x/i.ts': a, '.next/types/routes.d.ts': 'export {}' }
    const list = (compilerOptions: object, exclude?: string[]) => project({ ...files, 'tsconfig.json': { compilerOptions: { outDir: 'dist', ...compilerOptions }, include: ['**/*'], exclude } }).listed()
    expect(list({})).toEqual(['scripts/seed.ts', 'src/a.ts', 'vite.config.ts'])
    expect(list({ allowJs: true })).toEqual(['coverage/lcov-report/sorter.js', 'scripts/seed.ts', 'src/a.ts', 'vite.config.ts'])
    expect(list({}, ['scripts'])).toEqual(['dist/a.d.ts', 'src/a.ts', 'vite.config.ts'])
  })

  test('types: installed @types packages stay out until they are listed, and typeRoots replaces the default lookup', () => {
    const files = { 'src/a.ts': 'export const x: string = appGlobal', 'node_modules/@types/app/index.d.ts': 'declare const appGlobal: string', 'types/own/index.d.ts': 'declare const own: string' }
    const codes = (compilerOptions: object) => project({ ...files, 'tsconfig.json': { compilerOptions: { noEmit: true, ...compilerOptions }, include: ['src'] } }).codes()
    expect(codes({})).toEqual([2304])
    expect(codes({ types: ['*'] })).toEqual([])
    expect(codes({ types: ['app'] })).toEqual([])
    expect(codes({ types: ['app'], typeRoots: ['./types'] })).toContain(2688)
  })

  test('checked JavaScript: Closure function types are a syntax error, and @enum declares no type', () => {
    const js = (source: string) => project({ 'a.js': source, 'tsconfig.json': { compilerOptions: { noEmit: true, allowJs: true, checkJs: true }, include: ['*.js'] } }).codes()
    expect(js('/** @type {(text: string) => void} */\nexport const f = (text) => { text.trim() }')).toEqual([])
    expect(js('/** @type {function(string): void} */\nexport const f = (text) => { text.trim() }')).toContain(1005)
    expect(js("/** @enum {string} */\nexport const E = { A: 'a' }\n/** @type {E} */\nexport const e = 'a'")).toEqual([2749])
    expect(js("export const E = { A: 'a' }\n/** @type {typeof E} */\nexport const e = { A: 'b' }")).toEqual([])
  })

  test('extends: exclude is inherited, so a derived test config finds no tests', () => {
    const files = { 'src/a.ts': a, 'src/a.test.ts': a, 'tests/b.test.ts': a }
    const inherited = project({ ...files, 'tsconfig.json': { include: ['src'], exclude: ['**/*.test.ts'] }, 'tsconfig.test.json': { extends: './tsconfig.json', include: ['src', 'tests'] } })
    expect(inherited.listed('-p', 'tsconfig.test.json')).toEqual(['src/a.ts'])
    const build = project({
      ...files,
      'tsconfig.json': { compilerOptions: { noEmit: true }, include: ['src', 'tests'] },
      'tsconfig.build.json': { extends: './tsconfig.json', compilerOptions: { noEmit: false, rootDir: 'src', outDir: 'dist' }, include: ['src'], exclude: ['**/*.test.ts'] },
    })
    expect(build.listed()).toEqual(['src/a.test.ts', 'src/a.ts', 'tests/b.test.ts'])
    expect(build.codes('-p', 'tsconfig.build.json')).toEqual([])
    expect([existsSync(join(build.dir, 'dist/a.js')), existsSync(join(build.dir, 'dist/a.test.js'))]).toEqual([true, false])
  })

  test('incremental: build info outside outDir makes a rebuild after "rm -rf dist" emit nothing', () => {
    const rebuilt = (extra: object) => {
      const { dir, tsc } = project({ 'src/a.ts': a, 'tsconfig.json': { compilerOptions: { rootDir: 'src', outDir: 'dist', incremental: true, ...extra }, include: ['src'] } })
      tsc()
      rmSync(join(dir, 'dist'), { recursive: true })
      tsc()
      return existsSync(join(dir, 'dist/a.js'))
    }
    expect(rebuilt({})).toBe(false)
    expect(rebuilt({ tsBuildInfoFile: 'dist/.tsbuildinfo' })).toBe(true)
  })

  test('tsc --build: build info outside dist makes a rebuild after "rm -rf dist" emit nothing', () => {
    const rebuilt = (extra: object) => {
      const { dir, tsc } = project({ 'src/a.ts': a, 'tsconfig.json': { compilerOptions: { composite: true, rootDir: 'src', outDir: 'dist', ...extra }, include: ['src'] } })
      tsc('--build')
      rmSync(join(dir, 'dist'), { recursive: true })
      tsc('--build')
      return existsSync(join(dir, 'dist/a.js'))
    }
    expect(rebuilt({})).toBe(false)
    expect(rebuilt({ tsBuildInfoFile: 'dist/.tsbuildinfo' })).toBe(true)
  })

  test('rootDir: emitting from src without it is TS5011; composite falls back to the config folder', () => {
    expect(project({ 'src/a.ts': a, 'tsconfig.json': { compilerOptions: { outDir: 'dist' }, include: ['src'] } }).codes()).toEqual([5011])
    const composite = project({ 'src/a.ts': a, 'tsconfig.json': { compilerOptions: { composite: true, outDir: 'dist' }, include: ['src'] } })
    composite.tsc('--build')
    expect([existsSync(join(composite.dir, 'dist/src/a.js')), existsSync(join(composite.dir, 'dist/src/a.d.ts'))]).toEqual([true, true])
  })

  test('skipLibCheck hides an unresolved name in a hand-written .d.ts and makes it any', () => {
    const { codes } = project({
      'order.d.ts': 'export interface Row { total: Mony }',
      'use.ts': "import type { Row } from './order'; declare const row: Row; export const n: number = row.total.anything",
      'tsconfig.json': { compilerOptions: { noEmit: true, skipLibCheck: true }, include: ['*.ts'] },
    })
    expect(codes()).toEqual([])
    expect(codes('--skipLibCheck', 'false')).toEqual([2304])
  })

  test('a published declaration file is checked only when the command names it', () => {
    const { codes } = project({ 'src/a.ts': a, 'dist/index.d.ts': 'export declare const b: Mony', 'tsconfig.json': { compilerOptions: { rootDir: 'src', outDir: 'dist' }, include: ['src'] } })
    expect(codes('--noEmit', '--skipLibCheck', 'false')).toEqual([])
    expect(codes('--noEmit', 'dist/index.d.ts')).toEqual([5112])
    expect(codes('--ignoreConfig', '--noEmit', 'dist/index.d.ts')).toEqual([2304])
  })

  test('isolatedModules and verbatimModuleSyntax report what a single-file transpiler cannot emit', () => {
    const files = {
      'types.ts': 'export interface User { id: string }',
      'index.ts': "export { User } from './types'",
      'status.d.ts': "export declare const enum S { A = 'a' }",
      'use.ts': "import { S } from './status'; console.log(S.A)",
    }
    const config = (option: string) => ({ compilerOptions: { module: 'esnext', noEmit: true, [option]: true }, include: ['*.ts'] })
    expect(project({ ...files, 'tsconfig.json': config('isolatedModules') }).codes().sort()).toEqual([1205, 2748])
    expect(project({ ...files, 'tsconfig.json': config('verbatimModuleSyntax') }).codes().sort()).toEqual([1205, 2748])
    expect(project({ 'a.ts': 'enum E { A } class C { constructor(private x: number) {} } export {}', 'tsconfig.json': config('erasableSyntaxOnly') }).codes()).toEqual([1294, 1294])
  })

  test('verbatimModuleSyntax: an inline type import keeps the module import, a top-level one is erased', () => {
    const { dir, tsc } = project({
      'db.ts': 'export interface Config { url: string }',
      'inline.ts': "import { type Config } from './db'; export const c: Config = { url: '' }",
      'top.ts': "import type { Config } from './db'; export const c: Config = { url: '' }",
      'schema.ts': 'export const userSchema = { id: 1 }',
      'card.ts': "import { userSchema } from './schema'; export const c: typeof userSchema = { id: 2 }",
      'tsconfig.json': { compilerOptions: { module: 'esnext', rootDir: '.', outDir: 'out', verbatimModuleSyntax: true }, include: ['*.ts'] },
    })
    tsc()
    expect(readFileSync(join(dir, 'out/inline.js'), 'utf8')).toContain('./db')
    expect(readFileSync(join(dir, 'out/top.js'), 'utf8')).not.toContain('./db')
    // A value that is used only in `typeof` stays imported under the flag, and is erased without it
    expect(readFileSync(join(dir, 'out/card.js'), 'utf8')).toContain('./schema')
    tsc('--verbatimModuleSyntax', 'false')
    expect(readFileSync(join(dir, 'out/card.js'), 'utf8')).not.toContain('./schema')
  })

  test('removed options are errors', () => {
    const options = [{ target: 'es5' }, { moduleResolution: 'node' }, { moduleResolution: 'node10' }, { moduleResolution: 'classic' }, { module: 'amd' }, { module: 'umd' }, { module: 'system' }, { module: 'none' }, { baseUrl: '.' }, { outFile: 'x.js' }, { downlevelIteration: true }, { esModuleInterop: false }, { allowSyntheticDefaultImports: false }, { alwaysStrict: false }]
    for (const option of options) {
      expect(project({ 'a.ts': a, 'tsconfig.json': { compilerOptions: { noEmit: true, ...option }, include: ['*.ts'] } }).codes(), JSON.stringify(option)).not.toEqual([])
    }
  })

  test('the package root exposes no compiler API', async () => {
    expect(Object.keys((await import('typescript')).default).sort()).toEqual(['version', 'versionMajorMinor'])
  })
})
