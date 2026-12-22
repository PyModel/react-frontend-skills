import { expect, test } from '@playwright/test'

test('uses the project server', async ({ request }) => {
  expect((await request.get('/api/me')).ok()).toBe(true)
})
