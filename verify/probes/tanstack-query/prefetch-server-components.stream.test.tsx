// @vitest-environment node
import * as React from 'react'
import { renderToReadableStream } from 'react-dom/server'
import { expect, test } from 'vitest'

test('below Suspense, the response starts with the fallback and the data follows in the same HTML', async () => {
  const data = new Promise<string>((resolve) => setTimeout(() => resolve('Apollo'), 50))
  const Project = () => <h1>{React.use(data)}</h1>
  const stream = await renderToReadableStream(<main><React.Suspense fallback={<p>skeleton</p>}><Project /></React.Suspense></main>)
  const chunks: string[] = []
  const decoder = new TextDecoder()
  for await (const chunk of stream) chunks.push(decoder.decode(chunk))
  expect(chunks[0]).toContain('skeleton')
  expect(chunks[0]).not.toContain('Apollo')
  expect(chunks.join('')).toContain('Apollo')
})
