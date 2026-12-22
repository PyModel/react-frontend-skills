import { act, render, screen } from '@testing-library/react'
import { memo, startTransition, Suspense, use, useState, useTransition } from 'react'
import { expect, test } from 'vitest'
import { rows, rowsWithoutBreak, slowRowWork } from './input-delay'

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

type Results = { query: string; rows: string[] }
const Row = ({ row }: { row: string }) => (slowRowWork(), <li>{row}</li>)
const SlowList = ({ results }: { results: Results }) => <ul data-query={results.query}>{results.rows.map((row) => <Row key={row} row={row} />)}</ul>
const FastList = ({ results }: { results: Results }) => <p data-query={results.query}>{results.rows.length}</p>

function search(List: typeof SlowList, slowFilter: boolean) {
  return function Search() {
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<Results>({ query: '', rows })
    const [isPending, begin] = useTransition()
    function handleSearch(value: string) {
      setQuery(value)
      begin(() => setResults({ query: value, rows: rows.filter(() => (slowFilter && slowRowWork(), true)) }))
    }
    return <><input value={query} onChange={(e) => handleSearch(e.target.value)} />{isPending && 'pending'}<List results={results} /></>
  }
}

test.each([
  ['a slow list without memo renders in the urgent pass too', search(SlowList, false)],
  ['a slow filter runs inside the event handler', search(memo(FastList), true)],
])('a transition does not keep input responsive: %s', async (_name, Search) => {
  expect(await rowsWithoutBreak(<Search />)).toBe(rows.length)
})

test('a transition keeps input responsive when the slow list is memoized', async () => {
  const Search = search(memo(SlowList), false)
  expect(await rowsWithoutBreak(<Search />)).toBeLessThan(rows.length / 4)
})
