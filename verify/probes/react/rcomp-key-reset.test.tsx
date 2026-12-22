import { render, screen } from '@testing-library/react'
import { useEffect, useLayoutEffect, useState } from 'react'
import { expect, test } from 'vitest'

const committed: string[] = []
function Editor({ bio, sync }: { bio: string; sync: boolean }) {
  const [draft, setDraft] = useState(bio)
  useLayoutEffect(() => {
    committed.push(draft)
  })
  useEffect(() => {
    if (sync) setDraft(bio)
  }, [bio, sync])
  return <p>{draft}</p>
}

test('without a key the draft survives a prop change', () => {
  const view = render(<Editor bio="one" sync={false} />)
  view.rerender(<Editor bio="two" sync={false} />)
  expect(screen.getByText('one')).toBeTruthy()
})

test('an effect commits the stale draft before it resets; a key does not', () => {
  const view = render(<Editor bio="one" sync />)
  committed.length = 0
  view.rerender(<Editor bio="two" sync />)
  expect(committed).toEqual(['one', 'two'])
  view.unmount()
  const keyed = render(<Editor key="1" bio="one" sync={false} />)
  committed.length = 0
  keyed.rerender(<Editor key="2" bio="two" sync={false} />)
  expect(committed).toEqual(['two'])
})
