import { render } from '@testing-library/react'
import { memo, useCallback } from 'react'
import { expect, test } from 'vitest'

test('a memoized child skips the render only when its callback prop is stable', () => {
  const renders = { plain: 0, stable: 0 }
  const Child = memo(function Child({ kind }: { kind: 'plain' | 'stable'; onClick: () => void }) {
    renders[kind]++
    return null
  })
  function Parent() {
    const stable = useCallback(() => {}, [])
    return (
      <>
        <Child kind="plain" onClick={() => {}} />
        <Child kind="stable" onClick={stable} />
      </>
    )
  }
  const view = render(<Parent />)
  view.rerender(<Parent />)
  expect(renders).toEqual({ plain: 2, stable: 1 })
})
