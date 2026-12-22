import { existsSync } from 'node:fs'
import { chromium } from '@playwright/test'

// `npm ci` does not download Playwright's browsers. GitHub's runners and most desktops have Google Chrome.
export const launchOptions = existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' }

export const hasBrowser = await chromium.launch(launchOptions).then(
  (browser) => browser.close().then(() => true),
  () => false
)
