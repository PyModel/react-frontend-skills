import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, expect, test, vi } from 'vitest'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

test('a quantity kept as a number turns into NaN; kept as text it can be empty and edited', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  function AsNumber() {
    const [quantity, setQuantity] = useState(1)
    return <input value={quantity} onChange={(e) => setQuantity(+e.target.value)} />
  }
  render(<AsNumber />)
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '1a' } })
  expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('NaN')
  expect(error).toHaveBeenCalled()
  error.mockClear()

  function AsText() {
    const [quantity, setQuantity] = useState('1')
    return <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(e.target.value)} />
  }
  render(<AsText />)
  const input = screen.getByRole<HTMLInputElement>('spinbutton')
  for (const value of ['', '12']) {
    fireEvent.change(input, { target: { value } })
    expect(input.value).toBe(value)
  }
  expect(error).not.toHaveBeenCalled()
})
