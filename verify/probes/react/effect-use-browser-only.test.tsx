import { act } from '@testing-library/react'
import { Suspense, use, useEffect, useState } from 'react'
import { browser } from 'react-dom'
import { hydrateRoot } from 'react-dom/client'
import { renderToReadableStream } from 'react-dom/server.browser'
import { expect, test, vi } from 'vitest'

let renders = 0
function LocalTime() {
  use(browser('needs the time zone'))
  renders++
  return <p>local</p>
}
const App = () => (
  <Suspense fallback={<p>loading</p>}>
    <LocalTime />
  </Suspense>
)

test('the server sends the fallback, the client renders once without a mismatch', async () => {
  const onError = vi.fn()
  const onBrowserBailout = vi.fn()
  const stream = await renderToReadableStream(<App />, { onError, onBrowserBailout } as object)
  const html = await new Response(stream).text()
  expect(html).toContain('loading')
  expect(html).not.toContain('local<')
  expect(onError).not.toHaveBeenCalled()
  expect(onBrowserBailout.mock.calls[0]?.[0].cause).toBe('needs the time zone')

  const container = document.createElement('div')
  container.innerHTML = html
  document.body.append(container)
  const onRecoverableError = vi.fn()
  await act(async () => {
    hydrateRoot(container, <App />, { onRecoverableError })
  })
  await vi.waitFor(() => expect(container.textContent).toContain('local'))
  expect(onRecoverableError).not.toHaveBeenCalled()
  expect(renders).toBe(1)
})

test('without a Suspense boundary the server render fails', async () => {
  await expect(renderToReadableStream(<LocalTime />, { onError() {} })).rejects.toThrow()
})

test('a mounted flag sends the same placeholder and renders once more after hydration', async () => {
  let count = 0
  function Flag() {
    const [mounted, setMounted] = useState(false)
    useEffect(() => setMounted(true), [])
    count++
    return <p>{mounted ? 'local' : 'loading'}</p>
  }
  const container = document.body.appendChild(document.createElement('div'))
  container.innerHTML = await new Response(await renderToReadableStream(<Flag />)).text()
  expect(container.textContent).toBe('loading')
  count = 0
  await act(async () => void hydrateRoot(container, <Flag />))
  expect(container.textContent).toBe('local')
  expect(count).toBe(2)
})
