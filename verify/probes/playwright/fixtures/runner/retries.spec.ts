import { expect, test } from '@playwright/test'

test('crash message', ({}, testInfo) => {
  if (testInfo.retry < 2) throw new Error('browser crashed')
})
test('assertion failure', () => expect(1).toBe(2))
