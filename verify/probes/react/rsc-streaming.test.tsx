// @vitest-environment node
import { Suspense, use } from 'react'
import { renderToReadableStream } from 'react-dom/server'
import { expect, test } from 'vitest'

const later = (ms: number, text: string) => new Promise<string>((resolve) => setTimeout(resolve, ms, text))
const Part = ({ text }: { text: Promise<string> }) => <p>{use(text)}</p>

// React holds the first flush until it knows the document shell, so render one.
async function chunks(element: React.ReactNode) {
  const page = <html><body>{element}</body></html>
  const reader = (await renderToReadableStream(page)).pipeThrough(new TextDecoderStream()).getReader()
  const seen: string[] = []
  for (let part = await reader.read(); !part.done; part = await reader.read()) seen.push(part.value)
  return { first: seen[0]!, rest: seen.slice(1).join('') }
}

test('one boundary: the first bytes hold only the fallback', async () => {
  const { first, rest } = await chunks(
    <Suspense fallback={<i>spinner</i>}>
      <p>header</p>
      <Part text={later(100, 'analytics')} />
    </Suspense>
  )
  expect(first).toContain('spinner')
  expect(first).not.toContain('header')
  expect(rest).toContain('header')
})

test('granular boundaries: the shell and every ready part arrive first, slow parts follow', async () => {
  const { first, rest } = await chunks(
    <>
      <p>header</p>
      <Suspense fallback={<i>skeleton</i>}>
        <Part text={later(100, 'analytics')} />
      </Suspense>
      <p>footer</p>
    </>
  )
  expect(first).toContain('header')
  expect(first).toContain('footer')
  expect(first).toContain('skeleton')
  expect(first).not.toContain('analytics')
  expect(rest).toContain('analytics')
})
