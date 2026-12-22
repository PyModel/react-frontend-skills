import { render } from '@testing-library/react'
import { Fragment, type FragmentInstance, useLayoutEffect, useRef } from 'react'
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

test('observeUsing covers children added later until unobserveUsing, which releases every child', () => {
  const log: string[] = []
  const observer = {
    observe: (el: Element) => log.push(`+${el.id}`),
    unobserve: (el: Element) => log.push(`-${el.id}`),
  } as unknown as IntersectionObserver
  function Group({ ids, on }: { ids: string[]; on: boolean }) {
    const ref = useRef<FragmentInstance>(null)
    useLayoutEffect(() => {
      const group = ref.current
      if (!on) return
      group?.observeUsing(observer)
      return () => group?.unobserveUsing(observer)
    }, [on])
    return <Fragment ref={ref}>{ids.map((id) => <div key={id} id={id} />)}</Fragment>
  }
  const view = render(<Group ids={['a']} on />)
  view.rerender(<Group ids={['a', 'b']} on />)
  expect(log).toEqual(['+a', '+b'])
  view.rerender(<Group ids={['a', 'b']} on={false} />)
  view.rerender(<Group ids={['a', 'b', 'c']} on={false} />)
  expect(log).toEqual(['+a', '+b', '-a', '-b'])
})
