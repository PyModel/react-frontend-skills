import { defineConfig } from '@playwright/test'

const port = process.env.PORT
const secondPort = process.env.SECOND_PORT
const webServer = { command: 'node ../app.mjs', url: `http://localhost:${port}`, env: { PORT: port ?? '' }, reuseExistingServer: process.env.REUSE === '1' }

export default defineConfig({
  fullyParallel: true,
  workers: 2,
  failOnFlakyTests: process.env.FAIL_ON_FLAKY === '1',
  projects: [
    { name: 'retries', testMatch: 'retries.spec.ts', retries: [{ count: 0 }, { count: 2, condition: /browser crashed/ }] },
    { name: 'plain-retries', testMatch: 'flaky.spec.ts', retries: 1 },
    { name: 'trace', testMatch: 'flaky.spec.ts', retries: 1, default: false, use: { trace: process.env.TRACE as 'on-first-retry' } },
    { name: 'locks', testMatch: 'locks.spec.ts' },
    { name: 'errors', testMatch: 'errors.spec.ts' },
    { name: 'off-by-default', testMatch: 'off.spec.ts', default: false },
    {
      name: 'two-servers',
      testMatch: 'server.spec.ts',
      default: false,
      webServer: [
        { ...webServer, env: { PORT: port ?? '', DELAY: '1500' } },
        { command: 'node ../app.mjs', url: `http://localhost:${secondPort}`, env: { PORT: secondPort ?? '', NEEDS: webServer.url } },
      ],
      use: { baseURL: `http://localhost:${secondPort}` },
    },
    { name: 'server', testMatch: 'server.spec.ts', default: false, webServer, use: { baseURL: `http://localhost:${port}` } },
  ],
})
