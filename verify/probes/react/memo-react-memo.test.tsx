import { fireEvent, render, screen } from '@testing-library/react'
import { memo, useState } from 'react'
import { expect, test } from 'vitest'

type Props = { id: number; onClick: () => void }
const Button = ({ onClick }: Props) => <button onClick={onClick}>add</button>

function countAfterTwoClicks(equal: (a: Props, b: Props) => boolean) {
  const Memo = memo(Button, equal)
  let count = 0
  function Parent() {
    const [n, setN] = useState(0)
    count = n
    return <Memo id={1} onClick={() => setN(n + 1)} />
  }
  const view = render(<Parent />)
  fireEvent.click(screen.getByRole('button'))
  fireEvent.click(screen.getByRole('button'))
  view.unmount()
  return count
}

test('a comparator that ignores a function prop keeps a stale handler', () => {
  expect(countAfterTwoClicks((a, b) => a.id === b.id)).toBe(1)
  expect(countAfterTwoClicks((a, b) => a.id === b.id && a.onClick === b.onClick)).toBe(2)
})

test('memo skips the render when every prop is equal', () => {
  let renders = 0
  const Card = memo(function Card(_: { id: number }) {
    renders++
    return null
  })
  const view = render(<Card id={1} />)
  view.rerender(<Card id={1} />)
  expect(renders).toBe(1)
  view.rerender(<Card id={2} />)
  expect(renders).toBe(2)
})
