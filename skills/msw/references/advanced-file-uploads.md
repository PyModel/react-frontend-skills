---
title: Mock File Upload Endpoints
impact: MEDIUM
impactDescription: checks that the form really sent the file, in an environment that can carry its bytes
tags: advanced, upload, file, formdata, multipart, jsdom
---

## Mock File Upload Endpoints

Read the upload with `request.formData()` and answer 400 when the file is missing, so a form that sends the wrong field fails the test.

**Incorrect (succeeds even when no file was sent):**

```typescript
http.post('/api/upload', () => {
  return HttpResponse.json({ success: true })
})
```

**Correct (the handler validates the file):**

```typescript
import { http, HttpResponse } from 'msw/http'

export const handlers = [
  http.post('/api/upload', async ({ request }) => {
    const data = await request.formData()
    const file = data.get('file')

    if (!(file instanceof File)) {
      return HttpResponse.json({ error: 'No file provided' }, { status: 400 })
    }
    if (!file.type.startsWith('image/')) {
      return HttpResponse.json({ error: 'Images only' }, { status: 415 })
    }

    return HttpResponse.json({ name: file.name, size: file.size }, { status: 201 })
  }),

  // Several files under one field name
  http.post('/api/gallery', async ({ request }) => {
    const data = await request.formData()
    const files = data.getAll('files').filter((entry) => entry instanceof File)
    return HttpResponse.json(files.map(({ name, size }) => ({ name, size })))
  }),
]
```

**Where to run the test:**

- Do not use Vitest's `jsdom` environment for uploads. In Vitest 5.1 a `FormData` body with a `File` loses its bytes and name there, or the request fails ([vitest#11587](https://github.com/vitest-dev/vitest/issues/11587)).
- happy-dom and the `node` environment send the file correctly. So does Vitest Browser Mode.
- Upload progress bars cannot be tested with the browser worker: a request handled by a Service Worker fires no `XMLHttpRequest` `progress` events.

Reference: [File uploads](https://mswjs.io/docs/http/mocking-responses/file-uploads), [Limitations](https://mswjs.io/docs/limitations)
