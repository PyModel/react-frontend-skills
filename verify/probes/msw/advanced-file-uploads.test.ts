// @vitest-environment node
// jsdom cannot carry File bytes through fetch in Vitest 5.1: vitest-dev/vitest#11587 and #12288.
import { afterAll, beforeAll, expect, it } from 'vitest'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'

const server = setupServer(
  http.post('*/api/upload', async ({ request }) => {
    const data = await request.formData()
    const file = data.get('file')
    return HttpResponse.json({
      contentType: request.headers.get('content-type')?.split(';')[0],
      isFile: file instanceof File,
      isString: typeof file === 'string',
      name: file && typeof file !== 'string' ? file.name : null,
      size: file && typeof file !== 'string' ? file.size : null,
      type: file && typeof file !== 'string' ? file.type : null,
      userId: data.get('userId'),
      count: data.getAll('file').length,
    })
  })
)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())

it('HttpResponse.formData() answers with multipart/form-data', async () => {
  const form = new FormData()
  form.append('field', 'value')
  const response = HttpResponse.formData(form)
  expect(response.headers.get('content-type')).toMatch(/^multipart\/form-data/)
  expect((await response.formData()).get('field')).toBe('value')
})

it('parses an uploaded File with its name, size and type', async () => {
  const body = new FormData()
  body.append('file', new File(['hello'], 'hello.png', { type: 'image/png' }))
  body.append('userId', '1')
  const result = await (await fetch('http://localhost/api/upload', { method: 'POST', body })).json()
  expect(result).toEqual({
    contentType: 'multipart/form-data',
    isFile: true,
    isString: false,
    name: 'hello.png',
    size: 5,
    type: 'image/png',
    userId: '1',
    count: 1,
  })
})
