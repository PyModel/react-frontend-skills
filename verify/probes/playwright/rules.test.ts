// @vitest-environment node
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { hasBrowser } from './chrome'
import { freePort, runPlaywright } from './run'

test.skipIf(!hasBrowser)('the browser rules in fixtures/browser/rules.spec.ts hold', { timeout: 110_000 }, async () => {
  const { tests, errors } = runPlaywright('browser/playwright.config.ts', [], { PORT: String(await freePort()) })
  expect(errors).toEqual([])
  expect(Object.entries(tests).filter(([, { status }]) => status !== 'expected')).toEqual([])
  expect(Object.keys(tests).length).toBeGreaterThan(20)
})

describe('the runner', { timeout: 60_000 }, () => {
  const run = (projects: string[], env: Record<string, string> = {}) =>
    runPlaywright('runner/playwright.config.ts', projects.map((name) => `--project=${name}`), env)

  function withLog<T>(body: (path: string) => T) {
    const dir = mkdtempSync(join(tmpdir(), 'playwright-log-'))
    try {
      const path = join(dir, 'log')
      const result = body(path)
      return { result, lines: readFileSync(path, 'utf8').trim().split('\n') }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }

  test('perf-retries: a flaky test exits 0 unless failOnFlakyTests is set', () => {
    const lenient = run(['plain-retries'])
    expect(lenient.tests['passes on retry']).toMatchObject({ status: 'flaky', attempts: 2 })
    expect(lenient.exitCode).toBe(0)
    expect(run(['plain-retries'], { FAIL_ON_FLAKY: '1' }).exitCode).toBe(1)
  })

  test('perf-retries: a condition retries only the matching error', () => {
    const { tests } = run(['retries'])
    expect(tests['crash message']).toMatchObject({ status: 'flaky', attempts: 3 })
    expect(tests['assertion failure']).toMatchObject({ status: 'unexpected', attempts: 1 })
  })

  test('perf-retries and debug-trace-viewer: only retain-on-first-failure keeps the failed attempt of a flaky test', () => {
    const traces = (mode: string) => run(['trace'], { TRACE: mode }).tests['passes on retry'].traces
    expect(traces('on-first-retry')).toEqual([0, 1])
    expect(traces('retain-on-first-failure')).toEqual([1, 0])
  })

  test('arch-parallel-execution: tests with one lock never overlap, others do', () => {
    const { lines } = withLog((path) => run(['locks'], { LOCK_LOG: path }))
    const locked = lines.filter((line) => line.endsWith('locked'))
    expect(locked).toEqual(['start locked', 'end locked', 'start locked', 'end locked'])
    expect(lines.indexOf('start free')).toBeLessThan(lines.lastIndexOf('end locked'))
  })

  test('wait-soft-assertions, arch-cleanup-state, arch-page-object-model', () => {
    const { result, lines } = withLog((path) => run(['errors'], { LOCK_LOG: path }))
    expect(result.tests['soft assertions'].errors).toHaveLength(2)
    expect(result.tests['fixture teardown after a failure'].status).toBe('unexpected')
    expect(lines).toEqual(['teardown'])
    expect(result.tests['class field'].errors[0]).toContain('Cannot read properties of undefined')
    expect(result.tests.constructor.status).toBe('expected')
  })

  test('perf-browser-selection and next-baseurl-config: default: false and project servers', async () => {
    const all = withLog((path) => run([], { LOCK_LOG: path })).result
    expect(Object.keys(all.tests)).toContain('locked a')
    expect(Object.keys(all.tests)).not.toContain('off by default')
    expect(run(['off-by-default']).tests['off by default'].status).toBe('expected')
    expect(Object.keys(runPlaywright('runner/playwright.config.ts', ['--project=*', '--list']).tests)).toContain('off by default')
    expect(run(['server'], { PORT: String(await freePort()) }).tests['uses the project server'].status).toBe('expected')
  })

  test('next-server-components: the second web server starts when the first is ready', async () => {
    const { tests, errors } = run(['two-servers'], { PORT: String(await freePort()), SECOND_PORT: String(await freePort()) })
    expect(errors).toEqual([])
    expect(tests['uses the project server'].status).toBe('expected')
  })

  test('perf-reuse-server: without reuse an occupied URL is an error, with reuse the server is used', async () => {
    const port = String(await freePort())
    const server = spawn(process.execPath, [join(import.meta.dirname, 'fixtures/app.mjs')], { env: { ...process.env, PORT: port } })
    try {
      await expect.poll(() => fetch(`http://localhost:${port}`).then((response) => response.ok, () => false)).toBe(true)
      expect(run(['server'], { PORT: port }).errors.join()).toContain('is already used')
      expect(run(['server'], { PORT: port, REUSE: '1' }).exitCode).toBe(0)
    } finally {
      server.kill()
    }
  })
})
