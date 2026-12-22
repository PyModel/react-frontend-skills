// Every CSS block and <style> element in the Correct parts of the skill parses, and Chrome supports each declaration.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium, type Browser, type Page } from '@playwright/test'
import { transform } from 'lightningcss'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { hasBrowser, launchOptions } from '../playwright/chrome'

const dir = join(import.meta.dirname, '../../../skills/ui-design/references')
const sheets = readdirSync(dir).flatMap((file) =>
  readFileSync(join(dir, file), 'utf8')
    .split('```')
    .flatMap((block, index) => {
      if (index % 2 === 0) return []
      if (block.startsWith('css\n')) return [block.slice(4)]
      if (block.startsWith('html\n')) return [...block.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((match) => match[1]!)
      return []
    })
    .map((css, index) => ({ name: `${file} #${index + 1}`, css }))
)

test('the skill has CSS to check', () => expect(sheets.length).toBeGreaterThan(20))

test.each(sheets)('$name parses', ({ css }) => {
  const { warnings } = transform({ filename: 'block.css', code: Buffer.from(css), errorRecovery: false })
  expect(warnings).toEqual([])
})

describe.skipIf(!hasBrowser)('in Chrome', () => {
  let browser: Browser
  let page: Page
  beforeAll(async () => {
    browser = await chromium.launch(launchOptions)
    page = await browser.newPage()
  })
  afterAll(() => browser?.close())

  test.each(sheets)('$name uses only supported properties and values', async ({ css }) => {
    // The style attribute drops what the browser does not know, and never substitutes var()
    const declarations = [...css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@font-face\s*\{[^}]*\}/g, '').matchAll(/[{;]\s*([\w-]+)\s*:\s*([^;{}]+)(?=[;}])/g)].map((match) => [match[1]!, match[2]!.replace('!important', '').trim()] as const)
    const unsupported = await page.evaluate((list) => list.filter(([property, value]) => !CSS.supports(property, value)).map((pair) => pair.join(': ')), declarations)
    expect(unsupported).toEqual([])
  })
})
