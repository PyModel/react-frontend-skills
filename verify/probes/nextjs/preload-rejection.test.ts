// @vitest-environment node
import { expect, test, vi } from 'vitest'

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

// The parent starts the item request, awaits its own check, and only then does the child read the same promise.
async function render(preload: (item: Promise<string>) => void) {
  const item = wait(1).then((): string => { throw new Error('item failed') })
  preload(item)
  await wait(30)
  return item
}

test('server-preload-pattern: a preload without a handler is an unhandled rejection; with catch the child still gets the error', async () => {
  const seen = vi.fn()
  const previous = process.listeners('unhandledRejection')
  process.removeAllListeners('unhandledRejection')
  process.on('unhandledRejection', seen)
  try {
    await expect(render((item) => void item)).rejects.toThrow('item failed')
    expect(seen).toHaveBeenCalledTimes(1)
    await expect(render((item) => void item.catch(() => {}))).rejects.toThrow('item failed')
    expect(seen).toHaveBeenCalledTimes(1)
  } finally {
    process.removeAllListeners('unhandledRejection')
    previous.forEach((listener) => process.on('unhandledRejection', listener))
  }
})
