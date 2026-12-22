import * as React from 'react'
import { expect, test, vi } from 'vitest'
import { useSuspenseQuery } from '@tanstack/react-query'
import { act, screen } from '@testing-library/react'
import { mount, newClient, wait, realClock } from './harness'

realClock()

test('enabled is a type error, and at runtime the hook overrides it and fetches anyway', async () => {
  const queryFn = vi.fn(async () => 'Ada')
  // @ts-expect-error enabled is not an option of useSuspenseQuery
  const Profile = () => <p>{useSuspenseQuery({ queryKey: ['u'], queryFn, enabled: false }).data as string}</p>
  mount(newClient(), <React.Suspense fallback="..."><Profile /></React.Suspense>)
  await screen.findByText('Ada')
  expect(queryFn).toHaveBeenCalledTimes(1)
})

test('a key change shows the fallback again unless it happens in a transition', async () => {
  for (const transition of [false, true]) {
    let setId: (id: number) => void = () => {}
    const Profile = ({ id }: { id: number }) => (
      <p>user {useSuspenseQuery({ queryKey: ['u', id], queryFn: async () => { await wait(20); return id } }).data}</p>
    )
    function Page() {
      const [id, set] = React.useState(1)
      setId = set
      return <React.Suspense fallback="loading"><Profile id={id} /></React.Suspense>
    }
    const view = mount(newClient(), <Page />)
    await screen.findByText('user 1')
    await act(async () => {
      if (transition) React.startTransition(() => setId(2))
      else setId(2)
    })
    expect(screen.queryByText('loading') === null).toBe(transition)
    await screen.findByText('user 2')
    view.unmount()
  }
})
