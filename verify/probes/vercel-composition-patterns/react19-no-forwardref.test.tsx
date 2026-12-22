import { render } from '@testing-library/react'
import { createContext, createRef, type Ref, use } from 'react'
import { expect, test } from 'vitest'

test('a function component receives ref as a prop', () => {
  const Input = ({ ref, ...props }: { ref?: Ref<HTMLInputElement>; id: string }) => <input ref={ref} {...props} />
  const ref = createRef<HTMLInputElement>()
  render(<Input ref={ref} id="a" />)
  expect(ref.current?.id).toBe('a')
})

test('use() reads context inside a condition and a loop', () => {
  const Theme = createContext('dark')
  const Probe = ({ on }: { on: boolean }) => <p>{on ? [1, 2].map(() => use(Theme)).join() : 'off'}</p>
  const view = render(<Probe on={false} />)
  view.rerender(<Probe on />)
  expect(view.container.textContent).toBe('dark,dark')
})
