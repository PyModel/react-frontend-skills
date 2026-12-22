import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const workspace = join(import.meta.dirname, '../..')

/** Runs one fixture file in its own Vitest process, because a failing test is the result under study. */
export function runFixture(file: string, flags: string[] = [], env: Record<string, string> = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'vitest-fixture-'))
  const report = join(dir, 'report.json')
  try {
    const { VITEST: _vitest, CI: _ci, GITHUB_ACTIONS: _actions, ...inherited } = process.env
    const child = spawnSync(
      process.execPath,
      ['node_modules/vitest/vitest.mjs', 'run', file, '--root', 'probes/vitest/fixtures', '--reporter=json', '--reporter=default', `--outputFile.json=${report}`, ...flags],
      { cwd: workspace, encoding: 'utf8', timeout: 60_000, env: { ...inherited, NO_COLOR: '1', FIXTURE_DIR: dir, ...env } }
    )
    if (!existsSync(report)) throw new Error(child.stdout + child.stderr + String(child.error ?? ''))
    const tests: Record<string, { status: string; message: string }> = {}
    for (const module of JSON.parse(readFileSync(report, 'utf8')).testResults)
      for (const test of module.assertionResults) tests[test.title] = { status: test.status, message: test.failureMessages.join('\n') }
    const snapshotFile = join(dir, file + '.fixture.tsx.snap')
    const snapshot = existsSync(snapshotFile) ? readFileSync(snapshotFile, 'utf8') : ''
    return { exitCode: child.status, output: child.stdout + child.stderr, tests, snapshot }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
