import { basename, join } from 'node:path'
import { defineConfig } from 'vitest/config'

const strict = process.env.FIXTURE_STRICT === '1'

// Runs the *.fixture files for the probes. Several of them must fail.
export default defineConfig({
  cacheDir: '../../../node_modules/.vite-fixtures',
  test: {
    include: ['*.fixture.tsx'],
    environment: 'jsdom',
    testTimeout: 1_500,
    resolveSnapshotPath: (path, extension) => join(process.env.FIXTURE_DIR ?? '', basename(path) + extension),
    globals: strict,
    restoreMocks: strict,
    mockReset: strict,
    unstubEnvs: strict,
    unstubGlobals: strict,
    expect: { requireAssertions: process.env.FIXTURE_REQUIRE_ASSERTIONS === '1' },
    setupFiles: process.env.FIXTURE_SETUP ? [process.env.FIXTURE_SETUP] : [],
  },
})
