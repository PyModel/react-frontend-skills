import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['probes/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    // Some probes start Chrome or run `next build`.
    testTimeout: 60_000,
    hookTimeout: 120_000,
  },
})
