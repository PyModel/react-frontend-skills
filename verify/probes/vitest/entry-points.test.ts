import { readFileSync } from 'node:fs'
import { describe, expect, it, test } from 'vitest'
import * as vitest from 'vitest'

it('has no sequential modifier; concurrent: false is the opt-out', () => {
  expect(test).not.toHaveProperty('sequential')
  expect(describe).not.toHaveProperty('sequential')
})

it('exports the documented entry points', async () => {
  const { exports, peerDependencies } = JSON.parse(readFileSync('node_modules/vitest/package.json', 'utf8'))
  expect(Object.keys(exports)).toEqual(expect.arrayContaining(['.', './config', './node', './runtime', './browser']))
  expect(peerDependencies).toHaveProperty('vite')
  expect(vitest).toHaveProperty('TestRunner')
  expect(vitest).not.toHaveProperty('bench')
  expect(await import('vitest/runtime')).toHaveProperty('builtinEnvironments')
})

it('worker ids start at 1', () => {
  expect(Number(process.env.VITEST_POOL_ID)).toBeGreaterThanOrEqual(1)
  expect(Number(process.env.VITEST_WORKER_ID)).toBeGreaterThanOrEqual(1)
})
