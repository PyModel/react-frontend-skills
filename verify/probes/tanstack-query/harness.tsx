import * as React from 'react'
import { QueryClient, QueryClientProvider, type DefaultOptions } from '@tanstack/react-query'
import { cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

// A virtual clock that moves to the next timer when nothing else runs. The order of the timers then
// depends on their delays only, not on the load of the machine. React schedules Suspense on real
// macrotasks, so a file that suspends calls realClock() and waits for conditions instead. So does a
// file in which a query must outlive an idle moment: the clock would jump to its gcTime.
let virtual = true
export const realClock = () => {
  virtual = false
}
beforeEach(() => {
  if (!virtual) return
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] })
  vi.setTimerTickMode('nextTimerAsync')
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

export const newClient = (queries: DefaultOptions['queries'] = {}) =>
  new QueryClient({ defaultOptions: { queries: { retry: false, ...queries } } })

export const mount = (client: QueryClient, ui: React.ReactNode) =>
  render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export class Boundary extends React.Component<
  { onReset?: () => void; children: React.ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <button
        onClick={() => {
          this.props.onReset?.()
          this.setState({ error: null })
        }}
      >
        retry: {this.state.error.message}
      </button>
    )
  }
}
