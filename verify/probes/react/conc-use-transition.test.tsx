import { act, render, screen } from '@testing-library/react'
import { startTransition, Suspense, use, useState } from 'react'
import { expect, test } from 'vitest'

const never = new Promise<string>(() => {})
const Slow = ({ promise }: { promise?: Promise<string> }) => <p>{promise ? use(promise) : 'idle'}</p>

test('a suspended transition does not hold up an unrelated one; one callback commits together', async () => {
  let api!: { setSlow: (p: Promise<string>) => void; setFast: (s: string) => void; setPair: (s: string) => void }
  function App() {
    const [slow, setSlow] = useState<Promise<string>>()
    const [fast, setFast] = useState('old')
    const [pair, setPair] = useState('old')
    api = { setSlow, setFast, setPair }
    return (
      <>
        <Suspense fallback="loading">
          <Slow promise={slow} />
        </Suspense>
        <b data-testid="fast">{fast}</b>
        <b data-testid="pair">{pair}</b>
      </>
    )
  }
  render(<App />)
  await act(async () => {
    startTransition(() => {
      api.setSlow(never)
      api.setPair('new')
    })
  })
  await act(async () => {
    startTransition(() => api.setFast('new'))
  })
  expect(screen.getByTestId('fast').textContent).toBe('new')
  expect(screen.getByTestId('pair').textContent).toBe('old')
  expect(screen.getByText('idle')).toBeTruthy()
})

test('the callback itself runs synchronously', () => {
  const order: string[] = []
  startTransition(() => {
    order.push('inside')
  })
  order.push('after')
  expect(order).toEqual(['inside', 'after'])
})
