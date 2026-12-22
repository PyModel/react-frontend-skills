import { act, Component, useActionState, useOptimistic, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, test } from 'vitest'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  render = () => (this.state.failed ? 'boundary' : this.props.children)
}

function LikeButton({ likes, save }: { likes: number; save: () => Promise<void> }) {
  const [optimistic, addLike] = useOptimistic(likes, (current: number, amount: number) => current + amount)
  return (
    <form
      action={async () => {
        addLike(1)
        await save()
      }}
    >
      <button>{optimistic}</button>
    </form>
  )
}

async function like(save: (confirm: () => void) => Promise<void>) {
  let settle!: () => void
  const pending = new Promise<void>((resolve) => (settle = resolve))
  function App() {
    const [likes, setLikes] = useState(1)
    return <LikeButton likes={likes} save={() => pending.then(() => save(() => setLikes(2)))} />
  }
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container, { onCaughtError: () => {} })
  await act(async () => root.render(<Boundary><App /></Boundary>))
  await act(async () => container.querySelector('button')!.click())
  const during = container.textContent
  await act(async () => settle())
  return [during, container.textContent]
}

test('the optimistic value reverts when the action does not update its base value', async () => {
  expect(await like(async () => {})).toEqual(['2', '1'])
})

test('it stays when the base value is updated', async () => {
  expect(await like(async (confirm) => confirm())).toEqual(['2', '2'])
})

test('an error thrown in a form action replaces the UI with the nearest error boundary', async () => {
  expect(await like(async () => { throw new Error('save failed') })).toEqual(['2', 'boundary'])
})

test('the form resets after an action that returns an error, unless the value becomes defaultValue', async () => {
  function Form({ keep }: { keep: boolean }) {
    const [state, action] = useActionState(async (_: { title: string }, data: FormData) => ({ title: String(data.get('title')) }), { title: '' })
    return <form action={action}><input name="title" defaultValue={keep ? state.title : ''} /><button /></form>
  }
  const submit = async (keep: boolean) => {
    const container = document.body.appendChild(document.createElement('div'))
    await act(async () => createRoot(container).render(<Form keep={keep} />))
    const input = container.querySelector('input')!
    input.value = 'ab'
    await act(async () => container.querySelector('button')!.click())
    return input.value
  }
  expect([await submit(false), await submit(true)]).toEqual(['', 'ab'])
})
