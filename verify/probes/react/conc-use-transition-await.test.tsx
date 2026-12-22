import { act, cleanup, render, screen } from '@testing-library/react'
import { startTransition, Suspense, use, useState } from 'react'
import { afterEach, expect, test } from 'vitest'

afterEach(cleanup)
const pending = new Promise<string>(() => {})
const Next = () => <p>{use(pending)}</p>

// A Transition keeps revealed content; any other update shows the fallback.
async function navigateAfterAwait(rewrap: boolean) {
  let go!: () => void
  function App() {
    const [next, setNext] = useState(false)
    go = () => setNext(true)
    return <Suspense fallback={<p>spinner</p>}>{next ? <Next /> : <p>home</p>}</Suspense>
  }
  cleanup()
  render(<App />)
  await act(async () => {
    startTransition(async () => {
      await Promise.resolve()
      if (rewrap) startTransition(go)
      else go()
    })
  })
  return screen.queryByText('spinner') !== null
}

test('a state update after an await is not a Transition unless it is wrapped again', async () => {
  expect(await navigateAfterAwait(false)).toBe(true)
  expect(await navigateAfterAwait(true)).toBe(false)
})
