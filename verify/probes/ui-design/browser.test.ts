import { chromium, type Browser, type BrowserContextOptions, type Page } from '@playwright/test'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { hasBrowser, launchOptions } from '../playwright/chrome'

const WORDS = 'The quick brown fox jumps over the lazy dog while seven wizards quietly boxed up their old reading lamps and walked home in the rain. '.repeat(12)
const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64')

describe.skipIf(!hasBrowser)('ui-design claims in Chrome', { timeout: 20_000 }, () => {
  let browser: Browser
  beforeAll(async () => {
    browser = await chromium.launch(launchOptions)
  })
  afterAll(() => browser?.close())

  async function open(html: string, options: BrowserContextOptions = {}) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, ...options })
    await page.setContent(`<!doctype html><html><body>${html}</body></html>`)
    return page
  }
  const style = (page: Page, selector: string, property: string) =>
    page.locator(selector).evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property)
  const width = (page: Page, selector: string) => page.locator(selector).first().evaluate((element) => Math.round(element.getBoundingClientRect().width))
  const focused = (page: Page) => page.evaluate(() => document.activeElement?.id)

  // Serves a page with images from a real URL, and records which images the browser asks for.
  async function openWithImages(html: string, options: BrowserContextOptions = {}) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, ...options })
    const images: string[] = []
    await page.route('**/*', (route) => {
      const { pathname } = new URL(route.request().url())
      if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: `<!doctype html><html><body>${html}</body></html>` })
      images.push(pathname.slice(1))
      return route.fulfill({ contentType: 'image/gif', body: PIXEL })
    })
    await page.goto('http://ui-design.test/', { waitUntil: 'networkidle' })
    return images
  }

  test('access-semantic-html, access-keyboard-navigation: Tab skips a div with a click handler', async () => {
    const page = await open('<div onclick="1">Option 1</div><button id="next">next</button>')
    await page.keyboard.press('Tab')
    expect(await focused(page)).toBe('next')
  })

  test('access-keyboard-navigation: a popover opens with Enter, Tab enters it, Escape closes it and restores the focus', async () => {
    const page = await open('<button id="trigger" type="button" popovertarget="links">Account</button><nav id="links" popover aria-label="Account"><a id="first" href="#p">Profile</a></nav><button>after</button>')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    expect(await page.locator('#links').isVisible()).toBe(true)
    await page.keyboard.press('Tab')
    expect(await focused(page)).toBe('first')
    await page.keyboard.press('Escape')
    expect([await page.locator('#links').isVisible(), await focused(page)]).toEqual([false, 'trigger'])
  })

  test('access-aria-labels, access-alt-text: names', async () => {
    const page = await open('<button><svg></svg></button><a href="/cart" aria-label="Shopping cart, 3 items"><svg></svg><span>9</span></a><a href="/"><img alt="Acme home page"></a><img src="x" alt="">')
    const names = (await page.locator('body').ariaSnapshot()).split('\n').filter((line) => line.startsWith('- '))
    expect(names).toEqual(['- button:', '- link "Shopping cart, 3 items":', '- link "Acme home page":'])
  })

  test('access-focus-indicators: :focus-visible is for the keyboard, and forced colors remove a shadow', async () => {
    const css = '<style>:focus-visible{outline:3px solid rgb(0,95,204)} .ring:focus-visible{outline:none;box-shadow:0 0 0 3px blue}</style>'
    let page = await open(`${css}<button id="a">a</button>`)
    await page.locator('#a').click()
    expect([await focused(page), await style(page, '#a', 'outline-style')]).toEqual(['a', 'none'])
    page = await open(`${css}<button id="a">a</button><button id="b" class="ring">b</button>`, { forcedColors: 'active' })
    await page.keyboard.press('Tab')
    expect(await style(page, '#a', 'outline-style')).toBe('solid')
    await page.keyboard.press('Tab')
    expect([await style(page, '#b', 'outline-style'), await style(page, '#b', 'box-shadow')]).toEqual(['none', 'none'])
  })

  test('access-focus-indicators: scroll-padding-top keeps the focus out of a sticky header', async () => {
    const links = Array.from({ length: 60 }, (_, index) => `<a id="link${index}" href="#x">link</a>`).join('')
    const page = await open(`<style>body{margin:0} header{position:sticky;top:0;height:80px} a{display:block;height:20px;margin:30px 0}</style><header>h</header><main>${links}</main>`)
    const covered = async () => {
      await page.locator('#link40').focus()
      let count = 0
      for (let step = 0; step < 39; step++) {
        await page.keyboard.press('Shift+Tab')
        if (await page.evaluate(() => document.activeElement!.getBoundingClientRect().bottom <= 80)) count++
      }
      return count
    }
    expect(await covered()).toBeGreaterThan(0)
    await page.addStyleTag({ content: 'html{scroll-padding-top:5rem}' })
    expect(await covered()).toBe(0)
  })

  test('color-dark-mode: color-scheme switches the inputs and light-dark()', async () => {
    const page = await open('<style>:root{--bg:light-dark(rgb(255,255,255),rgb(1,2,3))} body{background:var(--bg)}</style><input id="field">', { colorScheme: 'dark' })
    expect([await style(page, '#field', 'background-color'), await style(page, 'body', 'background-color')]).toEqual(['rgb(255, 255, 255)', 'rgb(255, 255, 255)'])
    await page.addStyleTag({ content: ':root{color-scheme:light dark}' })
    expect(await style(page, 'body', 'background-color')).toBe('rgb(1, 2, 3)')
    expect(await style(page, '#field', 'background-color')).not.toBe('rgb(255, 255, 255)')
    await page.addStyleTag({ content: ':root{color-scheme:light}' })
    expect(await style(page, 'body', 'background-color')).toBe('rgb(255, 255, 255)')
  })

  test('color-not-only-indicator: ::after on an input has no box', async () => {
    const page = await open('<style>.after::after{content:"";display:inline-block;width:50px}</style><p id="p" style="display:inline-block"></p><div id="wrap" style="display:inline-block;width:fit-content"><input id="input"></div>')
    const before = [await width(page, '#p'), await width(page, '#input')]
    await page.evaluate(() => { for (const id of ['p', 'input']) document.getElementById(id)!.className = 'after' })
    expect([await width(page, '#p'), await width(page, '#input')]).toEqual([before[0]! + 50, before[1]])
  })

  test('cwv-minimize-cls: only an image with width and height reserves its space', async () => {
    const page = await open('<div style="width:400px"><img id="none" src="//ui-design.test/a.jpg"><img id="sized" src="//ui-design.test/b.jpg" width="800" height="600" style="max-width:100%;height:auto"></div>')
    const heights = await page.locator('img').evaluateAll((all) => all.map((image) => Math.round(image.getBoundingClientRect().height)))
    expect(heights[0]).toBeLessThan(30)
    expect(heights[1]).toBe(300)
  })

  test('cwv-minimize-cls: size-adjust on a local() fallback changes the width of the text', async () => {
    const page = await open('<style>@font-face{font-family:"Brand Fallback";src:local("Arial");size-adjust:110%} span{font-size:40px} #a{font-family:Arial} #b{font-family:"Brand","Brand Fallback",serif}</style><span id="a">Handgloves</span><br><span id="b">Handgloves</span>')
    await page.evaluate(() => document.fonts.ready)
    expect((await width(page, '#b')) / (await width(page, '#a'))).toBeCloseTo(1.1, 1)
  })

  test('cwv-improve-inp: yielding between the parts gives a frame long before the work ends', async () => {
    const run = async (yielding: boolean) => {
      const page = await open(`<button>go</button><script>
        const block = (ms) => { const end = performance.now() + ms; while (performance.now() < end); }
        const yieldToMain = () => globalThis.scheduler?.yield?.() ?? new Promise((resolve) => setTimeout(resolve, 0))
        document.querySelector('button').addEventListener('click', async () => {
          const start = performance.now()
          requestAnimationFrame(() => { window.firstFrame = performance.now() - start })
          for (let part = 0; part < 20; part++) { if (${yielding}) await yieldToMain(); block(25) }
          window.done = true
        })
      </script>`)
      await page.locator('button').click()
      await page.waitForFunction('window.done && window.firstFrame')
      return page.evaluate<number>('window.firstFrame')
    }
    expect(await run(false)).toBeGreaterThan(490)
    expect(await run(true)).toBeLessThan(200)
  })

  test('cwv-lazy-load-offscreen: a lazy image far below is not requested', async () => {
    expect(await openWithImages('<img src="top.gif" loading="lazy" width="10" height="10"><div style="height:20000px"></div><img src="eager.gif"><img src="lazy.gif" loading="lazy">')).toEqual(expect.arrayContaining(['top.gif', 'eager.gif']))
    expect(await openWithImages('<div style="height:20000px"></div><img src="lazy.gif" loading="lazy">')).toEqual([])
  })

  test('cwv-responsive-images: sizes decides which file is loaded', async () => {
    const image = (sizes: string) => `<img srcset="400.gif 400w, 800.gif 800w, 1200.gif 1200w, 2000.gif 2000w" ${sizes}>`
    expect(await openWithImages(image('sizes="(min-width: 1200px) 600px, (min-width: 600px) 50vw, 100vw"'))).toEqual(['800.gif'])
    expect(await openWithImages(image(''))).toEqual(['1200.gif'])
    expect(await openWithImages(image('sizes="(min-width: 1200px) 600px, (min-width: 600px) 50vw, 100vw"'), { viewport: { width: 390, height: 800 } })).toEqual(['400.gif'])
  })

  test('typo-readable-line-length: 65ch holds more than 75 characters, 60ch about 70', async () => {
    const perLine = async (measure: string) => {
      const page = await open(`<p style="font:18px/27px Arial;max-width:${measure};margin:0">${WORDS}</p>`)
      return page.locator('p').evaluate((paragraph) => paragraph.textContent!.length / (paragraph.getBoundingClientRect().height / 27))
    }
    expect(await perLine('65ch')).toBeGreaterThan(75)
    expect(await perLine('60ch')).toBeGreaterThan(65)
    expect(await perLine('60ch')).toBeLessThan(75)
  })

  test('typo-line-height: a percentage is inherited in pixels, a number is not', async () => {
    const page = await open('<style>div{font-size:16px} h1{font-size:40px}</style><div style="line-height:150%"><h1 id="percent">x</h1></div><div style="line-height:1.5"><h1 id="number">x</h1></div>')
    expect([await style(page, '#percent', 'line-height'), await style(page, '#number', 'line-height')]).toEqual(['24px', '60px'])
  })

  test('typo-system-font-stack: a button does not inherit the font of the body', async () => {
    const page = await open('<style>body{font:20px Georgia}</style><button id="own">x</button><button id="inherit" style="font:inherit">x</button>')
    expect(await style(page, '#own', 'font-family')).not.toBe('Georgia')
    expect([await style(page, '#inherit', 'font-family'), await style(page, '#inherit', 'font-size')]).toEqual(['Georgia', '20px'])
  })

  test('resp-container-queries: the card in a narrow sidebar stays a column, and inline-size containment can collapse', async () => {
    const page = await open(`<style>
      .slot{container-type:inline-size} .card{display:flex;flex-direction:column} @container (width >= 400px){.card{flex-direction:row}}
      .old{display:flex;flex-direction:column} @media (width >= 600px){.old{flex-direction:row}}</style>
      <aside style="width:300px"><div class="slot"><div class="card" id="narrow"></div></div><div class="old" id="media"></div></aside>
      <main style="width:700px"><div class="slot"><div class="card" id="wide"></div></div></main>
      <div style="display:flex"><div class="slot" id="collapsed">text</div></div>`)
    const direction = (id: string) => style(page, id, 'flex-direction')
    expect([await direction('#narrow'), await direction('#wide'), await direction('#media')]).toEqual(['column', 'row', 'row'])
    expect(await width(page, '#collapsed')).toBe(0)
  })

  test('resp-touch-targets: a touch device matches coarse and not hover', async () => {
    const page = await open('', { hasTouch: true, isMobile: true })
    const matches = (query: string) => page.evaluate((text) => matchMedia(text).matches, query)
    expect([await matches('(hover: hover)'), await matches('(pointer: coarse)')]).toEqual([false, true])
  })

  test('resp-viewport-meta: without the tag, a phone uses a 980px layout', async () => {
    const page = await open('', { viewport: { width: 390, height: 800 }, isMobile: true })
    expect(await page.evaluate(() => document.documentElement.clientWidth)).toBe(980)
    await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">')
    expect(await page.evaluate(() => document.documentElement.clientWidth)).toBe(390)
  })

  test('layout-grid-system: 12 fixed columns on a phone, and tracks that adapt', async () => {
    const page = await open(`<style>body{margin:0}
      .fixed{display:grid;grid-template-columns:repeat(12,1fr);gap:24px;padding:0 24px} .fixed p{grid-column:span 4}
      .auto{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:24px;padding:0 24px}
      .plain{display:grid;grid-template-columns:1fr;width:200px} .zero{display:grid;grid-template-columns:minmax(0,1fr);width:200px} pre{margin:0}</style>
      <div class="fixed"><p>a</p><p>b</p><p>c</p></div><div class="auto"><p>a</p><p>b</p><p>c</p></div>
      <div class="plain"><pre>${'x'.repeat(100)}</pre></div><div class="zero"><pre>${'x'.repeat(100)}</pre></div>`, { viewport: { width: 360, height: 700 } })
    expect([await width(page, '.fixed p'), await width(page, '.auto p')]).toEqual([88, 312])
    expect(await width(page, '.plain pre')).toBeGreaterThan(200)
    expect(await width(page, '.zero pre')).toBe(200)
    await page.setViewportSize({ width: 1000, height: 700 })
    expect(await width(page, '.auto p')).toBe(301)
  })

  test('anim-reduced-motion: the global override also cuts the fade; the opt-in keeps it and drops the movement', async () => {
    let page = await open('<style>@media (prefers-reduced-motion: reduce){.toast{animation:fade-in 200ms} *{animation-duration:0.01ms !important}}</style><p class="toast">x</p>', { reducedMotion: 'reduce' })
    expect(await style(page, '.toast', 'animation-duration')).toBe('1e-05s')
    const css = '<style>.toast{animation:fade-in 200ms ease-out} @media (prefers-reduced-motion: no-preference){.toast{animation-name:fade-in,slide-in}}</style><p class="toast">x</p>'
    page = await open(css, { reducedMotion: 'reduce' })
    expect([await style(page, '.toast', 'animation-name'), await style(page, '.toast', 'animation-duration')]).toEqual(['fade-in', '0.2s'])
    page = await open(css, { reducedMotion: 'no-preference' })
    expect(await style(page, '.toast', 'animation-name')).toBe('fade-in, slide-in')
  })

  test('anim-will-change: transform becomes the containing block of a fixed child', async () => {
    const page = await open('<div id="parent" style="margin:100px;width:200px;height:200px"><i id="child" style="position:fixed;top:0">x</i></div>')
    const top = () => page.locator('#child').evaluate((child) => child.getBoundingClientRect().top)
    expect(await top()).toBe(0)
    await page.locator('#parent').evaluate((parent) => { parent.style.willChange = 'transform' })
    expect(await top()).toBe(100)
  })

  test('form-input-types: a number input drops leading zeros as a number, and the arrow keys change it', async () => {
    const page = await open('<input id="n" type="number" value="0042">')
    expect(await page.locator('#n').evaluate((input: HTMLInputElement) => input.valueAsNumber)).toBe(42)
    await page.locator('#n').focus()
    await page.keyboard.press('ArrowUp')
    expect(await page.locator('#n').inputValue()).toBe('43')
  })

  test('form-inline-validation: the listeners of the rule', async () => {
    const page = await open(`<form><input id="email" type="email" required><button>send</button></form><script>
      const form = document.querySelector('form'), emailInput = document.querySelector('#email'), fields = [emailInput]
      const showValidity = (field) => field.setAttribute('aria-invalid', String(!field.validity.valid))
      form.noValidate = true
      emailInput.addEventListener('blur', () => { if (emailInput.value !== '') showValidity(emailInput) })
      emailInput.addEventListener('input', () => { if (emailInput.getAttribute('aria-invalid') === 'true') showValidity(emailInput) })
      form.addEventListener('submit', (event) => {
        if (form.checkValidity()) return
        event.preventDefault(); fields.forEach(showValidity); fields.find((field) => !field.validity.valid)?.focus()
      })
    </script>`)
    const invalid = () => page.locator('#email').getAttribute('aria-invalid')
    await page.locator('#email').focus()
    await page.locator('#email').blur()
    expect(await invalid()).toBe(null) // empty
    await page.locator('#email').pressSequentially('ana')
    expect(await invalid()).toBe(null) // typing
    await page.locator('#email').blur()
    expect(await invalid()).toBe('true')
    await page.locator('#email').pressSequentially('@example.com')
    expect(await invalid()).toBe('false')
    await page.locator('#email').fill('')
    await page.locator('button').click()
    expect([await invalid(), await focused(page)]).toEqual(['true', 'email'])
  })
})
