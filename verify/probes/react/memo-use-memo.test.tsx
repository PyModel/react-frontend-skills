import { render } from '@testing-library/react'
import { useMemo } from 'react'
import { expect, test } from 'vitest'

test('useMemo recalculates only when a dependency changes', () => {
  let calls = 0
  function Chart({ data }: { data: number[]; tick: number }) {
    return <p>{useMemo(() => (calls++, data.length), [data])}</p>
  }
  const data = [1]
  const view = render(<Chart data={data} tick={0} />)
  view.rerender(<Chart data={data} tick={1} />)
  expect(calls).toBe(1)
  view.rerender(<Chart data={[1]} tick={1} />)
  expect(calls).toBe(2)
})
