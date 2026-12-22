import { act, fireEvent, render, screen } from '@testing-library/react'
import { useActionState } from 'react'
import { expect, test } from 'vitest'

type State = { error?: string; email?: string }
const reject = async (_: State, data: FormData): Promise<State> => ({ error: 'invalid', email: String(data.get('email')) })

function Form({ keep }: { keep: boolean }) {
  const [state, action] = useActionState(reject, {})
  return (
    <form action={action}>
      <input name="email" defaultValue={keep ? state.email : undefined} />
      {state.error && <p>{state.error}</p>}
      <button>Send</button>
    </form>
  )
}

async function submit(keep: boolean) {
  const view = render(<Form keep={keep} />)
  const input = screen.getByRole<HTMLInputElement>('textbox')
  fireEvent.change(input, { target: { value: 'nope' } })
  await act(async () => fireEvent.click(screen.getByRole('button')))
  expect(screen.getByText('invalid')).toBeTruthy()
  const { value } = input
  view.unmount()
  return value
}

test('returning an error resets uncontrolled fields; defaultValue from state keeps them', async () => {
  expect(await submit(false)).toBe('')
  expect(await submit(true)).toBe('nope')
})
