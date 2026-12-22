import { render } from '@testing-library/react'
import { createContext, memo, type ReactNode, useContext, useMemo } from 'react'
import { expect, test } from 'vitest'

const App = createContext({ user: 'u', theme: 'light' })
const Theme = createContext('light')

test('useMemo around the selected value does not stop the re-render; a separate context does', () => {
  const renders = { selector: 0, split: 0 }
  const Selector = memo(function Selector() {
    const { theme } = useContext(App)
    renders.selector++
    return useMemo(() => theme, [theme])
  })
  const Split = memo(function Split() {
    renders.split++
    return useContext(Theme)
  })
  const tree = (user: string): ReactNode => (
    <App value={{ user, theme: 'light' }}>
      <Theme value="light">
        <Selector />
        <Split />
      </Theme>
    </App>
  )
  const view = render(tree('a'))
  view.rerender(tree('b'))
  expect(renders).toEqual({ selector: 2, split: 1 })
})

test('a new object value re-renders consumers although its fields are equal; useMemo keeps it stable', () => {
  const count = (stable: boolean) => {
    let renders = 0
    const Consumer = memo(function Consumer() {
      useContext(App)
      renders++
      return null
    })
    function Provider({ children }: { tick: number; children: ReactNode }) {
      const memoized = useMemo(() => ({ user: 'u', theme: 'dark' }), [])
      return <App value={stable ? memoized : { user: 'u', theme: 'dark' }}>{children}</App>
    }
    const view = render(<Provider tick={0}><Consumer /></Provider>)
    view.rerender(<Provider tick={1}><Consumer /></Provider>)
    return renders
  }
  expect(count(false)).toBe(2)
  expect(count(true)).toBe(1)
})
