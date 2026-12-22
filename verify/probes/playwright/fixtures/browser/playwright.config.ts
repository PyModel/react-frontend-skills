import { defineConfig } from '@playwright/test'
import { launchOptions } from '../../chrome'

const port = process.env.PORT
export default defineConfig({
  fullyParallel: true,
  timeout: 15_000,
  use: { baseURL: `http://localhost:${port}`, ...launchOptions },
  webServer: { command: 'node ../app.mjs', url: `http://localhost:${port}`, env: { PORT: port! } },
})
