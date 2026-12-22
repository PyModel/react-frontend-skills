import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { createServer, type AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const workspace = join(import.meta.dirname, '../..')

export const freePort = () =>
  new Promise<number>((resolve) => {
    const server = createServer().listen(0, () => {
      const { port } = server.address() as AddressInfo
      server.close(() => resolve(port))
    })
  })

interface Suite {
  suites?: Suite[]
  specs?: { title: string; tests: { status: string; results: { errors: { message: string }[]; attachments: { name: string }[] }[] }[] }[]
}

/** Runs a fixture config with the Playwright runner, because its exit code and report are under study. */
export function runPlaywright(config: string, flags: string[] = [], env: Record<string, string> = {}) {
  const output = mkdtempSync(join(tmpdir(), 'playwright-fixture-'))
  try {
    const { VITEST: _vitest, CI: _ci, GITHUB_ACTIONS: _actions, NODE_OPTIONS: _options, ...inherited } = process.env
    const child = spawnSync(
      process.execPath,
      ['node_modules/@playwright/test/cli.js', 'test', '-c', `probes/playwright/fixtures/${config}`, '--reporter=json', `--output=${output}`, ...flags],
      { cwd: workspace, encoding: 'utf8', timeout: 100_000, maxBuffer: 1 << 26, env: { ...inherited, NO_COLOR: '1', FORCE_COLOR: '0', PLAYWRIGHT_JSON_OUTPUT_NAME: '', ...env } }
    )
    const report = JSON.parse(child.stdout.slice(child.stdout.indexOf('{')) || '{}')
    const tests: Record<string, { status: string; attempts: number; errors: string[]; traces: number[] }> = {}
    const visit = (suite: Suite) => {
      for (const spec of suite.specs ?? [])
        for (const { status, results } of spec.tests)
          tests[spec.title] = { status, attempts: results.length, errors: results.flatMap((result) => result.errors.map(({ message }) => message)), traces: results.map(({ attachments }) => attachments.filter(({ name }) => name === 'trace').length) }
      suite.suites?.forEach(visit)
    }
    report.suites?.forEach(visit)
    return { exitCode: child.status, tests, errors: (report.errors ?? []).map(({ message }: { message: string }) => message), stderr: child.stderr }
  } finally {
    rmSync(output, { recursive: true, force: true })
  }
}
