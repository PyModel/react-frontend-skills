import { expect, test } from 'vitest'

function requests() {
  let active = 0
  let peak = 0
  const load = async () => {
    peak = Math.max(peak, ++active)
    await Promise.resolve()
    active--
  }
  return { load, peak: () => peak }
}

test('sequential awaits run one request at a time, Promise.all starts all of them', async () => {
  const sequential = requests()
  await sequential.load()
  await sequential.load()
  await sequential.load()
  expect(sequential.peak()).toBe(1)
  const parallel = requests()
  await Promise.all([parallel.load(), parallel.load(), parallel.load()])
  expect(parallel.peak()).toBe(3)
})
