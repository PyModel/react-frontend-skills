import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { include: ['probes/**/*.test.{ts,tsx}'], environment: 'jsdom', passWithNoTests: true },
})
