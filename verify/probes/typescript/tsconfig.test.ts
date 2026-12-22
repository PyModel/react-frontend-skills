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
  test('include: the default exclude covers node_modules, outDir and dot folders, not coverage; an own exclude drops outDir', () => {
    const files = { 'src/a.ts': a, 'dist/o.ts': a, 'coverage/c.ts': a, 'node_modules/x/i.ts': a, '.cache/h.ts': a }
    expect(project({ ...files, 'tsconfig.json': { compilerOptions: { outDir: 'dist' }, include: ['**/*'] } }).listed()).toEqual(['coverage/c.ts', 'src/a.ts'])
    expect(project({ ...files, 'tsconfig.json': { compilerOptions: { outDir: 'dist' }, include: ['**/*'], exclude: ['coverage'] } }).listed()).toEqual(['dist/o.ts', 'src/a.ts'])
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
      'tsconfig.json': { compilerOptions: { module: 'esnext', rootDir: '.', outDir: 'out', verbatimModuleSyntax: true }, include: ['*.ts'] },
    })
    tsc()
    expect(readFileSync(join(dir, 'out/inline.js'), 'utf8')).toContain('./db')
    expect(readFileSync(join(dir, 'out/top.js'), 'utf8')).not.toContain('./db')
  })

  test('removed options are errors', () => {
    const options = [{ target: 'es5' }, { moduleResolution: 'node10' }, { moduleResolution: 'classic' }, { module: 'amd' }, { baseUrl: '.' }, { outFile: 'x.js' }, { downlevelIteration: true }, { esModuleInterop: false }, { alwaysStrict: false }]
    for (const option of options) {
      expect(project({ 'a.ts': a, 'tsconfig.json': { compilerOptions: { noEmit: true, ...option }, include: ['*.ts'] } }).codes(), JSON.stringify(option)).not.toEqual([])
    }
  })

  test('the package root exposes no compiler API', async () => {
    expect(Object.keys((await import('typescript')).default).sort()).toEqual(['version', 'versionMajorMinor'])
  })
})
