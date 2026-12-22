import { existsSync, readFileSync } from 'node:fs'
import { expect, test as base } from '@playwright/test'

const test = base.extend<{}, { workerUrl: string }>({
  workerUrl: [
    async ({ browser }, use) => {
      const page = await browser.newPage()
      const result = await page.goto('/').then(() => page.url(), (error: Error) => error.message)
      await page.close()
      await use(result)
    },
    { scope: 'worker' },
  ],
})

const gate = () => Promise.withResolvers<void>()

test.describe('loc', () => {
  test('loc-label-selectors: getByLabel matches substrings', async ({ page }) => {
    await page.goto('/register')
    await expect(page.getByLabel('Password')).toHaveCount(2)
    await expect(page.getByLabel('Password').fill('x', { timeout: 1000 })).rejects.toThrow('strict mode violation')
    await page.getByLabel('Password', { exact: true }).fill('x')
  })

  test('loc-chained-locators: an ambiguous click throws instead of taking the first match', async ({ page }) => {
    await page.goto('/list')
    await expect(page.getByRole('button', { name: 'Add' }).click()).rejects.toThrow('strict mode violation')
    await page.getByRole('region', { name: 'Featured' }).getByRole('button', { name: 'Add' }).click()
    await expect(expect(page.locator('p')).toContainText('One')).rejects.toThrow('strict mode violation')
  })

  test('loc-chained-locators: visible() and within()', async ({ page }) => {
    await page.goto('/menu')
    await expect(page.locator('button').visible()).toHaveId('shown')
    await expect(page.locator('button').filter({ visible: false })).toHaveCount(1)
    await page.goto('/table')
    await expect(page.getByRole('cell').nth(2)).toHaveText('Apple')
    await expect(page.getByRole('cell').nth(2).within(page.getByRole('row'))).toHaveText(['Apple', 'Banana'])
  })

  test('loc-frame-locator: main-frame locators, selector-less search and its ambiguity', async ({ page }) => {
    await page.goto('/frames')
    await expect(page.getByRole('button', { name: 'Play' })).toHaveCount(0)
    await page.frameLocator('iframe').first().getByRole('button', { name: 'Play' }).click()
    await page.frameLocator().getByRole('button', { name: 'Play' }).click()
    await expect(page.frameLocator().getByRole('button', { name: 'Ok' }).click({ timeout: 2000 })).rejects.toThrow(/frame/)
  })

  test('loc-avoid-xpath: XPath does not pierce shadow roots, CSS and roles do', async ({ page }) => {
    await page.goto('/shadow')
    await expect(page.getByRole('button', { name: 'Inside' })).toBeVisible()
    await expect(page.locator('button')).toHaveCount(1)
    await expect(page.locator('//button')).toHaveCount(0)
  })

  test('loc-role-selectors and loc-text-selectors: names and text match substrings, exact narrows', async ({ page }) => {
    await page.setContent('<h1>Welcome to our platform</h1><p>Welcome</p><input type="email" aria-label="Email"><input type="search" aria-label="Find">')
    await expect(page.getByText('welcome')).toHaveCount(2)
    await expect(page.getByText('Welcome', { exact: true })).toHaveCount(1)
    await expect(page.getByRole('heading', { name: 'platform' })).toHaveCount(1)
    await expect(page.getByRole('textbox', { name: 'Email' })).toHaveCount(1)
    await expect(page.getByRole('searchbox', { name: 'Find' })).toHaveCount(1)
  })
})

test.describe('wait', () => {
  test('wait-avoid-hard-waits: a response wait that starts after the click can miss the response', async ({ page }) => {
    await page.goto('/refresh')
    await page.getByRole('button').click()
    await expect(page.locator('output')).toHaveText('real')
    await expect(page.waitForResponse('/api/stats', { timeout: 1000 })).rejects.toThrow('Timeout')
    const response = page.waitForResponse('/api/stats')
    await page.getByRole('button').click()
    expect((await response).ok()).toBe(true)
  })

  test('wait-avoid-hard-waits: the clock controls a debounce', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-01-01T08:00:00') })
    await page.goto('/search')
    await page.clock.pauseAt(new Date('2026-01-01T09:00:00'))
    await page.getByLabel('Search').fill('test')
    await page.clock.runFor(299)
    await expect(page.getByTestId('results')).toBeHidden()
    await page.clock.runFor(1)
    await expect(page.getByTestId('results')).toBeVisible()
  })

  test('wait-web-first-assertions: isVisible checks once', async ({ page }) => {
    await page.goto('/late')
    expect(await page.getByText('Saved').isVisible()).toBe(false)
    await expect(page.getByText('Saved')).toBeVisible()
  })

  test('wait-action-retries: click waits for a stable element, fill does not; both wait for inert', async ({ page }) => {
    await page.goto('/moving')
    const start = Date.now()
    await page.getByLabel('Name').fill('x')
    expect(Date.now() - start).toBeLessThan(500)
    await page.getByRole('button').click()
    expect(Date.now() - start).toBeGreaterThan(600)
    await page.goto('/inert')
    await expect(page.locator('button').click({ timeout: 200 })).rejects.toThrow('Timeout')
    await page.locator('button').click()
  })

  test('next-wait-hydration: an early click is lost, a disabled button makes click wait, toPass retries', async ({ page }) => {
    await page.goto('/hydrate')
    await page.getByRole('button', { name: 'Open' }).click()
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.locator('#saved')).toBeVisible()
    await expect(page.locator('#menu')).toBeHidden()
    await page.reload()
    await expect(async () => {
      await page.getByRole('button', { name: 'Open' }).click()
      await expect(page.locator('#menu')).toBeVisible({ timeout: 200 })
    }).toPass()
  })
})

test.describe('mock', () => {
  test('mock-api-responses: a path resolves against baseURL, json sets the content type', async ({ page }) => {
    await page.route('/api/**', (route) => route.fulfill({ json: { value: 'mocked' } }))
    await page.goto('/refresh')
    const response = page.waitForResponse('/api/stats')
    await page.getByRole('button').click()
    await expect(page.locator('output')).toHaveText('mocked')
    expect((await response).headers()['content-type']).toBe('application/json')
  })

  test('mock-intercept-modify: fetch, patch and fulfill keep the other fields', async ({ page }) => {
    await page.route('/api/stats', async (route) => {
      const response = await route.fetch()
      await route.fulfill({ response, json: { ...(await response.json()), value: 'patched' } })
    })
    await page.goto('/refresh')
    const response = page.waitForResponse('/api/stats')
    await page.getByRole('button').click()
    expect(await (await response).json()).toEqual({ value: 'patched', kept: true })
  })

  test('mock-intercept-modify: a gate holds the response until the test releases it', async ({ page }) => {
    const { promise, resolve } = gate()
    await page.route('/api/stats', async (route) => {
      await promise
      await route.continue()
    })
    await page.goto('/refresh')
    await page.getByRole('button').click()
    await expect(page.locator('output')).toHaveText('')
    resolve()
    await expect(page.locator('output')).toHaveText('real')
  })

  test('mock-har-files: record, replay, override with a later route, and notFound', async ({ page, context }, testInfo) => {
    const har = testInfo.outputPath('api.har')
    const recorder = await context.browser()!.newContext()
    const recording = await recorder.newPage()
    await recording.routeFromHAR(har, { url: '**/api/stats', update: true })
    await recording.goto('/refresh')
    await recording.getByRole('button').click()
    await expect(recording.locator('output')).toHaveText('real')
    await recorder.close()
    expect(existsSync(har)).toBe(true)

    await page.routeFromHAR(har, { url: '**/api/**' })
    await page.goto('/refresh')
    await page.getByRole('button').click()
    await expect(page.locator('output')).toHaveText('real')
    expect(await page.evaluate(() => fetch('/api/me').then(() => 'ok', () => 'failed'))).toBe('failed')
    await page.route('/api/stats', (route) => route.fulfill({ json: { value: 'override' } }))
    await page.getByRole('button').click()
    await expect(page.locator('output')).toHaveText('override')

    const other = await context.newPage()
    await other.routeFromHAR(har, { url: '**/api/**', notFound: 'fallback' })
    await other.goto('/me')
    await expect(other.locator('#who')).toHaveText('guest')
  })

  test('mock-network-conditions: offline fails requests, aborting once lets a retry succeed', async ({ page, context }) => {
    await page.goto('/refresh')
    await context.setOffline(true)
    expect(await page.evaluate(() => fetch('/api/stats').then(() => 'ok', () => 'failed'))).toBe('failed')
    await context.setOffline(false)
    await page.route('/api/stats', (route) => route.abort('failed'), { times: 1 })
    expect(await page.evaluate(() => fetch('/api/stats').then(() => 'ok', () => 'failed'))).toBe('failed')
    expect(await page.evaluate(() => fetch('/api/stats').then(() => 'ok', () => 'failed'))).toBe('ok')
  })
})

test.describe('auth', () => {
  test('auth-api-login: request.storageState saves the login cookie', async ({ request, browser }, testInfo) => {
    const path = testInfo.outputPath('user.json')
    expect((await request.post('/api/login', { data: {} })).ok()).toBe(true)
    await request.storageState({ path })
    const context = await browser.newContext({ storageState: path })
    const page = await context.newPage()
    await page.goto('/me')
    await expect(page.locator('#who')).toHaveText('Ada')
    await context.close()
  })

  test('auth-api-login: the request fixture and the page have separate cookies, page.request shares them', async ({ request, page }) => {
    await request.post('/api/login')
    await page.goto('/me')
    await expect(page.locator('#who')).toHaveText('guest')
    await page.request.post('/api/login')
    await page.goto('/me')
    await expect(page.locator('#who')).toHaveText('Ada')
  })

  test('auth-session-storage: storageState has localStorage, IndexedDB on request, never sessionStorage', async ({ page, context }) => {
    await page.goto('/')
    await page.evaluate(async () => {
      localStorage.setItem('local', '1')
      sessionStorage.setItem('session', '1')
      await new Promise((done) => {
        const open = indexedDB.open('db')
        open.onupgradeneeded = () => open.result.createObjectStore('store').put('token', 'key')
        open.onsuccess = done
      })
    })
    expect(JSON.stringify(await context.storageState())).toContain('"local"')
    expect(JSON.stringify(await context.storageState())).not.toMatch(/session|token/)
    expect(JSON.stringify(await context.storageState({ indexedDB: true }))).toContain('token')
    await context.addInitScript((entries) => {
      for (const [key, value] of Object.entries(entries)) window.sessionStorage.setItem(key, value)
    }, { session: 'restored' })
    const other = await context.newPage()
    await other.goto('/')
    expect(await other.evaluate(() => sessionStorage.getItem('session'))).toBe('restored')
  })

  test('auth-parallel-workers: a page from a worker fixture has the configured baseURL', async ({ workerUrl, baseURL }) => {
    expect(workerUrl).toBe(`${baseURL}/`)
  })

  test.describe('with a configured storage state', () => {
    const cookie = { name: 'session', value: 'abc', domain: 'localhost', path: '/', expires: -1, httpOnly: false, secure: false, sameSite: 'Lax' as const }
    test.use({ storageState: { cookies: [cookie], origins: [] } })

    test('auth-parallel-workers: new contexts inherit it unless storageState is undefined', async ({ browser }) => {
      const who = async (options?: { storageState: undefined }) => {
        const page = await browser.newPage(options)
        await page.goto('/me')
        await expect(page.locator('#who')).not.toBeEmpty()
        const name = await page.locator('#who').textContent()
        await page.close()
        return name
      }
      expect(await who()).toBe('Ada')
      expect(await who({ storageState: undefined })).toBe('guest')
    })
  })
})

test('next-baseurl-config: toHaveURL resolves a path against baseURL', async ({ page }) => {
  await page.goto('/list')
  await expect(page).toHaveURL('/list')
})

test('assert-aria-snapshots: one node matches at any depth, several must share a parent', async ({ page }) => {
  await page.goto('/list')
  await expect(page).toMatchAriaSnapshot('- link "About"')
  await expect(page).toMatchAriaSnapshot(`
    - button "Add"
    - paragraph: Two
  `)
  await expect(expect(page).toMatchAriaSnapshot('- link "About"\n- paragraph: Two', { timeout: 300 })).rejects.toThrow()
  await expect(expect(page).toMatchAriaSnapshot('- link "Contact"', { timeout: 300 })).rejects.toThrow()
  expect(await page.getByRole('navigation').ariaSnapshot()).toContain('- link "About":')
})
