import { render } from '@testing-library/react'
import { useEffect } from 'react'
import { expect, test } from 'vitest'

test('an object dependency reconnects once per render; it does not loop', () => {
  let connects = 0
  function ChatRoom({ roomId }: { roomId: string }) {
    const options = { roomId }
    useEffect(() => {
      connects++
    }, [options])
    return null
  }
  const view = render(<ChatRoom roomId="a" />)
  expect(connects).toBe(1)
  view.rerender(<ChatRoom roomId="a" />)
  view.rerender(<ChatRoom roomId="a" />)
  expect(connects).toBe(3)
})

test('a primitive dependency keeps the connection', () => {
  let connects = 0
  function ChatRoom({ roomId }: { roomId: string }) {
    useEffect(() => {
      connects++
    }, [roomId])
    return null
  }
  const view = render(<ChatRoom roomId="a" />)
  view.rerender(<ChatRoom roomId="a" />)
  expect(connects).toBe(1)
})
