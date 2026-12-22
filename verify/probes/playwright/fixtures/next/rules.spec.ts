import { instant } from '@next/playwright'
import { expect, test, type Page } from '@playwright/test'

/** Holds the client JavaScript back until the returned function is called. */
async function holdScripts(page: Page) {
  const { promise, resolve } = Promise.withResolvers<void>()
  await page.route('**/_next/static/**/*.js', async (route) => {
    await promise
    await route.continue()
  })
  return resolve
}

test('next-app-router-navigation: a link keeps layout state and does not reload the document', async ({ page }) => {
  await page.goto('/')
  const origin = await page.evaluate(() => performance.timeOrigin)
  await page.getByRole('button', { name: 'Collapse Sidebar' }).click()
  await page.getByRole('link', { name: 'Settings' }).click()
  await expect(page).toHaveURL('/settings')
  await expect(page.getByTestId('sidebar')).toHaveClass(/collapsed/)
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(origin)
})

test('next-app-router-navigation: instant() holds server data back while the callback runs', async ({ page }) => {
  await page.goto('/')
  await instant(page, async () => {
    await page.getByRole('link', { name: 'Widget' }).click()
    await expect(page.getByText('Checking stock...')).toBeVisible()
    await page.waitForTimeout(1500)
    await expect(page.getByText('12 in stock')).toBeHidden()
  })
  await expect(page.getByText('12 in stock')).toBeVisible()
})

test('next-server-components: instant() with baseURL shows the static shell of a first load', async ({ page, baseURL }) => {
  await instant(
    page,
    async () => {
      await page.goto('/products/1')
      await expect(page.getByText('Checking stock...')).toBeVisible()
    },
    { baseURL }
  )
  await expect(page.getByText('12 in stock')).toBeVisible()
})

test('next-server-components: page.route does not see a fetch from the server', async ({ page }) => {
  let hits = 0
  await page.route('**/api/stock', (route) => {
    hits++
    return route.fulfill({ json: { stock: 0 } })
  })
  await page.goto('/products/1')
  await expect(page.getByText('12 in stock')).toBeVisible()
  expect(hits).toBe(0)
})

test('next-server-actions: the action is a POST to the page, and the form resets after it', async ({ page }) => {
  const { promise, resolve } = Promise.withResolvers<void>()
  await page.route('/contact', async (route) => {
    if (route.request().method() === 'POST') await promise
    await route.continue()
  })
  await page.goto('/contact')
  await page.getByLabel('Name').fill('Ada')
  await page.getByRole('button', { name: 'Send Message' }).click()
  await expect(page.getByRole('button', { name: 'Sending...' })).toBeDisabled()
  resolve()
  await expect(page.getByText('Message sent successfully')).toBeVisible()
  await expect(page.getByLabel('Name')).toHaveValue('')
})

test('next-server-actions: the form also resets when the action returns errors', async ({ page }) => {
  await page.goto('/contact')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('City').fill('Paris')
  await page.getByRole('button', { name: 'Send Message' }).click()
  await expect(page.getByText('Name is required')).toBeVisible()
  await expect(page.getByLabel('Email')).toHaveValue('')
  await expect(page.getByLabel('City')).toHaveValue('Paris') // returned by the action for defaultValue
})

test('next-wait-hydration: a click before hydration is lost', async ({ page }) => {
  const release = await holdScripts(page)
  await page.goto('/menu', { waitUntil: 'commit' })
  await page.getByRole('button', { name: 'Open menu' }).click()
  release()
  await expect(page.locator('html')).toHaveAttribute('data-hydrated', 'true')
  await expect(page.getByText('Menu open')).toBeHidden()
  await page.getByRole('button', { name: 'Open menu' }).click()
  await expect(page.getByText('Menu open')).toBeVisible()
})

test('next-wait-hydration: a click waits for a button that is disabled until hydration', async ({ page }) => {
  const release = await holdScripts(page)
  await page.goto('/menu', { waitUntil: 'commit' })
  await expect(page.getByRole('button', { name: 'Gated' })).toBeDisabled()
  setTimeout(release, 300)
  await page.getByRole('button', { name: 'Gated' }).click()
  await expect(page.getByText('Menu open')).toBeVisible()
})

test('next-wait-hydration: a form with a Server Action accepts a submit before hydration', async ({ page }) => {
  const release = await holdScripts(page)
  await page.goto('/contact', { waitUntil: 'commit' })
  await page.getByLabel('Name').fill('Ada')
  await page.getByRole('button', { name: 'Send Message' }).click()
  release()
  await expect(page.getByText('Message sent successfully')).toBeVisible()
})

test('loc-chained-locators: Cache Components keeps the previous route in the DOM, hidden', async ({ page }) => {
  await page.goto('/contact')
  await page.getByRole('link', { name: 'Settings' }).click()
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await expect(page.getByLabel('Email')).toHaveCount(2)
  await expect(page.getByLabel('Email').visible()).toHaveCount(1)
  await expect(page.getByRole('textbox', { name: 'Email' })).toHaveCount(1)
})
