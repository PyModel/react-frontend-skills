import { fireEvent, render, screen } from '@testing-library/react'
import { memo, useDeferredValue, useMemo, useState } from 'react'
import { expect, test } from 'vitest'
import { rows, rowsWithoutBreak, slowRowWork } from './input-delay'

// Renders of the slow child for one keystroke, with the query each render saw.
function rendersFor(wrap: boolean) {
  const seen: string[] = []
  const Plain = ({ query }: { query: string }) => {
    seen.push(query)
    return <p>{query}</p>
  }
  const Results = wrap ? memo(Plain) : Plain
  function Page() {
    const [query, setQuery] = useState('a')
    const deferred = useDeferredValue(query)
    return (
      <>
        <input value={query} onChange={(e) => setQuery(e.target.value)} />
        <Results query={deferred} />
      </>
    )
  }
  const view = render(<Page />)
  seen.length = 0
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'ab' } })
  view.unmount()
  return seen
}

test('without memo the slow child also renders in the urgent pass, with the old query', () => {
  expect(rendersFor(false)).toEqual(['a', 'ab'])
})

test('with memo the urgent pass skips the slow child', () => {
  expect(rendersFor(true)).toEqual(['ab'])
})

const Row = ({ row }: { row: string }) => (slowRowWork(), <li>{row}</li>)
const SplitRows = ({ query }: { query: string }) => <ul data-query={query}>{rows.map((row) => <Row key={row} row={row} />)}</ul>
const OneFilter = ({ query }: { query: string }) => <p data-query={query}>{useMemo(() => rows.filter(() => (slowRowWork(), true)).length, [query])}</p>
const MemoSplitRows = memo(SplitRows)
const MemoOneFilter = memo(OneFilter)

function search(Results: typeof SplitRows, defer: boolean) {
  return function Search() {
    const [query, setQuery] = useState('')
    const deferred = useDeferredValue(query)
    return <><input value={query} onChange={(e) => setQuery(e.target.value)} /><Results query={defer ? deferred : query} /></>
  }
}

test.each([
  ['no deferral', search(MemoSplitRows, false)],
  ['deferred rows without memo', search(SplitRows, true)],
  ['one deferred filter call in useMemo', search(MemoOneFilter, true)],
])('input waits for all the work: %s', async (_name, Search) => {
  expect(await rowsWithoutBreak(<Search />)).toBe(rows.length)
})

test('input can interrupt deferred work that is split over memoized row components', async () => {
  const Search = search(MemoSplitRows, true)
  expect(await rowsWithoutBreak(<Search />)).toBeLessThan(rows.length / 4)
})
