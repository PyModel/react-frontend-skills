import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'

export const rows = Array.from({ length: 50 }, (_, i) => `row ${i}`)
let done = 0

// The slow work for one row.
export function slowRowWork() {
  done++
  const end = performance.now() + 2
  while (performance.now() < end);
}

// Types one character and returns the largest number of rows that ran without a break before the slow
// part showed the new query in `data-query`. The next input event waits for that many rows at worst.
export async function rowsWithoutBreak(app: ReactNode) {
  const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  const previous = env.IS_REACT_ACT_ENVIRONMENT
  env.IS_REACT_ACT_ENVIRONMENT = false // act() would run the background render in one piece
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)
  let most = 0
  const shown = async (query: string) => {
    for (let found = false; !found; ) {
      done = 0
      await new Promise((resolve) => setTimeout(resolve))
      most = Math.max(most, done)
      found = container.querySelector(`[data-query="${query}"]`) !== null
    }
  }
  try {
    root.render(app)
    await shown('')
    const input = container.querySelector('input')!
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, 'x')
    done = 0
    input.dispatchEvent(new Event('input', { bubbles: true }))
    most = done
    await shown('x')
    return most
  } finally {
    root.unmount()
    container.remove()
    env.IS_REACT_ACT_ENVIRONMENT = previous
  }
}
