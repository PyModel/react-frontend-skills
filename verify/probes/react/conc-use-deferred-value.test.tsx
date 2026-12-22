import { fireEvent, render, screen } from '@testing-library/react'
import { memo, useDeferredValue, useState } from 'react'
import { expect, test } from 'vitest'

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
