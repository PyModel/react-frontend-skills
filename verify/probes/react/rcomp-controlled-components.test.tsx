import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

afterEach(cleanup)

test('after a saved edit, a fixed defaultValue brings the old value back; the saved value keeps the new one', async () => {
  let saved = 'John'
  const Form = ({ name }: { name: string }) => (
    <form action={(data) => { saved = String(data.get('name')); view.rerender(<Form name={name === 'fixed' ? name : saved} />) }}>
      <input name="name" defaultValue={name === 'fixed' ? 'John' : name} />
      <button>save</button>
    </form>
  )
  let view = render(<Form name="fixed" />)
  const edit = async () => {
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Jane' } })
    await act(async () => fireEvent.click(screen.getByRole('button')))
    return screen.getByRole<HTMLInputElement>('textbox').value
  }
  expect(await edit()).toBe('John')
  expect(saved).toBe('Jane')
  view.unmount()
  view = render(<Form name="John" />)
  expect(await edit()).toBe('Jane')
})
