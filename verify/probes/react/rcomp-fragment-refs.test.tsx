import { render } from '@testing-library/react'
import { Fragment, type FragmentInstance } from 'react'
import { expect, test } from 'vitest'

const Nested = ({ id }: { id: string }) => (
  <div id={id}>
    <button id={`${id}-inner`} />
  </div>
)

test('the instance has getClientRects, not getBoundingClientRect, and looks through components', () => {
  let instance!: FragmentInstance
  const targets: string[] = []
  render(
    <Fragment ref={(value) => { if (value) instance = value }}>
      <div id="a" />
      <Nested id="b" />
    </Fragment>
  )
  expect('getClientRects' in instance).toBe(true)
  expect('getBoundingClientRect' in instance).toBe(false)
  instance.observeUsing({ observe: (el: Element) => targets.push(el.id), unobserve() {} } as unknown as IntersectionObserver)
  expect(targets).toEqual(['a', 'b'])
  instance.focus()
  expect(document.activeElement?.id).toBe('b-inner')
})
