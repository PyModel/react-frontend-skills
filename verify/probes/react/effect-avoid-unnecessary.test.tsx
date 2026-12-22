import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useEffect, useLayoutEffect, useState } from 'react'
import { afterEach, expect, test } from 'vitest'

afterEach(cleanup)

test('derived state in an effect commits a stale value first; a render calculation does not', () => {
  const commits = { effect: [] as string[], render: [] as string[] }
  function InEffect({ first }: { first: string }) {
    const [full, setFull] = useState(`${first} L`)
    useEffect(() => setFull(`${first} L`), [first])
    useLayoutEffect(() => void commits.effect.push(full))
    return null
  }
  function InRender({ first }: { first: string }) {
    const full = `${first} L`
    useLayoutEffect(() => void commits.render.push(full))
    return null
  }
  const view = render(<><InEffect first="A" /><InRender first="A" /></>)
  view.rerender(<><InEffect first="B" /><InRender first="B" /></>)
  expect(commits.effect).toEqual(['A L', 'A L', 'B L'])
  expect(commits.render).toEqual(['A L', 'B L'])
})

test('a purchase tracked in an effect fires again when product changes; the event handler tracks once', () => {
  const tracked = { effect: 0, handler: 0 }
  function Buy({ product }: { product: object }) {
    const [added, setAdded] = useState(false)
    useEffect(() => {
      if (added) tracked.effect++
    }, [added, product])
    return <button onClick={() => { tracked.handler++; setAdded(true) }}>Buy</button>
  }
  const view = render(<Buy product={{ id: 1 }} />)
  fireEvent.click(screen.getByRole('button'))
  view.rerender(<Buy product={{ id: 1 }} />)
  expect(tracked).toEqual({ effect: 2, handler: 1 })
})
