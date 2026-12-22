import { appendFileSync } from 'node:fs'
import { expect, test as base, type Page } from '@playwright/test'

const test = base.extend<{ record: string }>({
  record: async ({}, use) => {
    await use('id')
    appendFileSync(process.env.LOCK_LOG!, 'teardown\n')
  },
})

class FieldPage {
  readonly submit = this.page.getByRole('button')
  constructor(private readonly page: Page) {}
}
class ConstructorPage {
  readonly submit
  constructor(page: Page) {
    this.submit = page.getByRole('button')
  }
}

test('soft assertions', () => {
  expect.soft(1).toBe(2)
  expect.soft(3).toBe(4)
})
test('fixture teardown after a failure', ({ record }) => expect(record).toBe('other'))
test('class field', () => void new FieldPage({ getByRole: () => 'locator' } as unknown as Page))
test('constructor', () => void new ConstructorPage({ getByRole: () => 'locator' } as unknown as Page))
