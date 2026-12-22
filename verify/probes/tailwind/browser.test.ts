// @vitest-environment node
import { chromium, type Browser, type Page } from '@playwright/test'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { hasBrowser, launchOptions } from '../playwright/chrome'
import { classNames, compileCss } from './classes.mjs'

describe.skipIf(!hasBrowser)('computed styles in Chrome', () => {
  let browser: Browser
  let page: Page

  beforeAll(async () => {
    browser = await chromium.launch(launchOptions)
    page = await browser.newPage({ viewport: { width: 1200, height: 800 } })
  })
  afterAll(() => browser?.close())

  async function render(body: string, { css = '', head = '' } = {}) {
    const sheet = (await compileCss(`@import "tailwindcss";\n${css}`)).build(classNames(body))
    await page.setContent(`<!doctype html><head>${head}<style>${sheet}</style></head><body>${body}</body>`)
  }
  const style = (selector: string, property: string) =>
    page.locator(selector).evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property)

  test('bundle-split-critical-css: an unlayered copy of a utility beats the responsive one', async () => {
    const body = '<main class="p-4 md:p-8"></main>'
    await render(body)
    expect(await style('main', 'padding-top')).toBe('32px')
    await render(body, { head: '<style>.p-4{padding:1rem}</style>' })
    expect(await style('main', 'padding-top')).toBe('16px')
  })

  test('comp-smart-sorting: a utility overrides @utility button but not an unlayered .button', async () => {
    const body = '<button class="button bg-red-500"></button>'
    await render(body, { css: '@utility button { background-color: black; color: white; }' })
    expect(await style('button', 'background-color')).not.toBe('rgb(0, 0, 0)')
    await render(body, { css: '.button { background-color: black; }' })
    expect(await style('button', 'background-color')).toBe('rgb(0, 0, 0)')
  })

  test('resp-custom-breakpoints: a px breakpoint loses to a smaller rem one', async () => {
    const body = '<p class="2xl:order-4 3xl:order-6"></p>'
    await page.setViewportSize({ width: 2000, height: 800 })
    await render(body, { css: '@theme { --breakpoint-3xl: 1920px; }' })
    expect(await style('p', 'order')).toBe('4')
    await render(body, { css: '@theme { --breakpoint-3xl: 120rem; }' })
    expect(await style('p', 'order')).toBe('6')
    await page.setViewportSize({ width: 1200, height: 800 })
  })

  test('resp-container-queries: a container does not match its own container variants', async () => {
    await render('<div class="@container @lg:p-4"><p class="@lg:p-4"></p></div>')
    expect(await style('div', 'padding-top')).toBe('0px')
    expect(await style('p', 'padding-top')).toBe('16px')
  })

  test('gen-css-variable-syntax and gen-dynamic-utilities: bracket forms have no effect', async () => {
    await render('<i class="bg-[--brand]"></i><b class="bg-(--brand)"></b><u class="text-(length:--size)"></u><div class="grid grid-cols-[3]"></div>', { css: ':root { --brand: rgb(1, 2, 3); --size: 40px; }' })
    expect(await style('i', 'background-color')).toBe('rgba(0, 0, 0, 0)')
    expect(await style('b', 'background-color')).toBe('rgb(1, 2, 3)')
    expect(await style('u', 'font-size')).toBe('40px')
    expect((await style('div', 'grid-template-columns')).split(' ')).toHaveLength(1)
  })

  test('theme-semantic-tokens: only @theme inline follows a nested .dark', async () => {
    const vars = ':root { --surface: rgb(255, 255, 255); } .dark { --surface: rgb(0, 0, 0); }'
    const body = '<div class="dark"><p class="bg-surface"></p></div>'
    await render(body, { css: `${vars} @theme { --color-surface: var(--surface); }` })
    expect(await style('p', 'background-color')).toBe('rgb(255, 255, 255)')
    await render(body, { css: `${vars} @theme inline { --color-surface: var(--surface); }` })
    expect(await style('p', 'background-color')).toBe('rgb(0, 0, 0)')
  })

  test('theme-runtime-variables: overriding the variable on an ancestor changes the utility', async () => {
    await render('<div style="--color-primary: rgb(9, 9, 9)"><p class="bg-primary"></p></div>', { css: '@theme { --color-primary: red; }' })
    expect(await style('p', 'background-color')).toBe('rgb(9, 9, 9)')
  })

  test('util-current-scale-names: forced colors drop the ring, outline-hidden keeps an outline', async () => {
    await render('<input id="a" class="ring-3 outline-hidden"><input id="b" class="ring-3 outline-none">')
    await page.emulateMedia({ forcedColors: 'active' })
    expect(await style('#a', 'box-shadow')).toBe('none')
    expect(await style('#a', 'outline-style')).toBe('solid')
    expect(await style('#b', 'outline-style')).toBe('none')
    await page.emulateMedia({ forcedColors: 'none' })
  })

  test('anim-3d-transforms: rotate-x is not a CSS property', async () => {
    await render('<i class="block [rotate-x:45deg]"></i><b class="block rotate-x-45"></b>')
    expect(await style('i', 'transform')).toBe('none')
    expect(await style('b', 'transform')).toContain('matrix3d')
  })

  test('anim-starting-style: entry and exit run only with transition and transition-discrete', async () => {
    const run = async (classes: string) => {
      await render(`<div popover class="${classes}"></div>`)
      return page.locator('[popover]').evaluate(async (element: HTMLElement) => {
        const frames = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
        element.showPopover()
        await frames()
        const enter = element.getAnimations().length > 0
        element.getAnimations().forEach((animation) => animation.finish())
        element.hidePopover()
        await frames()
        return { enter, exit: getComputedStyle(element).display !== 'none' }
      })
    }
    expect(await run('transition-discrete opacity-100 starting:open:opacity-0')).toEqual({ enter: false, exit: false })
    const animated = 'opacity-0 transition duration-300 open:opacity-100 starting:open:opacity-0'
    expect(await run(animated)).toEqual({ enter: true, exit: false })
    expect(await run(`${animated} transition-discrete`)).toEqual({ enter: true, exit: true })
  })

  test('anim-gradient-interpolation: the oklch midpoint from blue to yellow is more saturated', async () => {
    const saturation = async (mode: string) => {
      const body = `<div class="h-10 w-50 bg-linear-to-r${mode} from-blue-500 to-yellow-400"></div>`
      await render(body)
      const image = (await page.locator('div').screenshot()).toString('base64')
      return page.evaluate(async (data) => {
        const picture = new Image()
        picture.src = `data:image/png;base64,${data}`
        await picture.decode()
        const canvas = Object.assign(document.createElement('canvas'), { width: picture.width, height: picture.height })
        const context = canvas.getContext('2d')!
        context.drawImage(picture, 0, 0)
        const [r, g, b] = context.getImageData(picture.width / 2, 10, 1, 1).data
        return Math.max(r, g, b) - Math.min(r, g, b)
      }, image)
    }
    expect(await saturation('')).toBeLessThan(40)
    expect(await saturation('/oklch')).toBeGreaterThan(150)
  })
})
