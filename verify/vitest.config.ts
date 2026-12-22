import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['probes/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    // Some probes start Chrome, a nested Vitest run or `next build`, so leave cores for those.
    maxWorkers: '50%',
    testTimeout: 60_000,
    hookTimeout: 120_000,
  },
})
