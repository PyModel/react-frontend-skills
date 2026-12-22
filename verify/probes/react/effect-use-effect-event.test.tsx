import { render } from '@testing-library/react'
import { useEffect, useEffectEvent } from 'react'
import { expect, test } from 'vitest'

test('the Effect Event reads the latest theme and the effect does not reconnect', () => {
  let connects = 0
  let emit!: () => void
  const seen: string[] = []
  function ChatRoom({ roomId, theme }: { roomId: string; theme: string }) {
    const onMessage = useEffectEvent(() => seen.push(theme))
    useEffect(() => {
      connects++
      emit = () => onMessage()
    }, [roomId])
    return null
  }
  const view = render(<ChatRoom roomId="a" theme="light" />)
  view.rerender(<ChatRoom roomId="a" theme="dark" />)
  emit()
  expect(seen).toEqual(['dark'])
  expect(connects).toBe(1)
})
