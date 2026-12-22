import { act, cleanup, render, screen } from '@testing-library/react'
import { startTransition, Suspense, use, useState } from 'react'
import { afterEach, expect, test } from 'vitest'

afterEach(cleanup)

const About = ({ page }: { page: Promise<string> }) => <p>{use(page)}</p>

function setup() {
  let go!: (page: Promise<string>) => void
  function App() {
    const [page, setPage] = useState<Promise<string>>()
    go = setPage
    return <Suspense fallback={<p>spinner</p>}>{page ? <About page={page} /> : <p>home</p>}</Suspense>
  }
  render(<App />)
  return (page: Promise<string>) => go(page)
}

test('an urgent navigation replaces revealed content with the fallback', async () => {
  const go = setup()
  await act(async () => go(new Promise(() => {})))
  expect(screen.getByText('home').style.display).toBe('none')
  expect(screen.getByText('spinner')).toBeTruthy()
})

test('a transition keeps the revealed content until the next page is ready', async () => {
  const go = setup()
  let resolve!: (value: string) => void
  const page = new Promise<string>((r) => (resolve = r))
  await act(async () => startTransition(() => go(page)))
  expect(screen.getByText('home').style.display).toBe('')
  expect(screen.queryByText('spinner')).toBeNull()
  await act(async () => resolve('about'))
  expect(screen.getByText('about')).toBeTruthy()
})
