import { render } from '@testing-library/react'
import { useState } from 'react'
import { expect, test } from 'vitest'

test('a direct call runs on every render, an initializer function runs once and gets no arguments', () => {
  let direct = 0
  const lazy: unknown[][] = []
  function Editor(_: { tick: number }) {
    useState(direct++)
    useState((...args: unknown[]) => lazy.push(args))
    return null
  }
  const view = render(<Editor tick={0} />)
  view.rerender(<Editor tick={1} />)
  view.rerender(<Editor tick={2} />)
  expect(direct).toBe(3)
  expect(lazy).toEqual([[]])
})
