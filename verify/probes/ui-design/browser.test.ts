import { readFileSync } from 'node:fs'
import { createServer, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import { chromium, type Browser, type BrowserContextOptions, type Page } from '@playwright/test'
import { afterAll, beforeAll, describe, expect, onTestFinished, test, vi } from 'vitest'
import { hasBrowser, launchOptions } from '../playwright/chrome'
import { code } from './rule'

const WORDS = 'The quick brown fox jumps over the lazy dog while seven wizards quietly boxed up their old reading lamps and walked home in the rain. '.repeat(12)
const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64')

const BRAND_FONT = readFileSync(join(import.meta.dirname, '../../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2'))

// A server that can hold a response back, which shows what the browser waits for.
async function serve(html: string, answer: (path: string, response: ServerResponse) => void = () => {}) {
  const requests: string[] = []
  const server = createServer((request, response) => {
    requests.push(request.url!)
    if (request.url === '/') response.setHeader('content-type', 'text/html').end(`<!doctype html>${html}`)
    else answer(request.url!, response)
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  onTestFinished(() => {
    server.closeAllConnections()
    server.close()
  })
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/`, requests }
}
const waitFor = <T>(check: () => T | Promise<T>) => vi.waitFor(check, { timeout: 30_000 })

describe.skipIf(!hasBrowser)('ui-design claims in Chrome', { timeout: 60_000 }, () => {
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

  test('access-semantic-html: a header or footer in an article or section is no landmark', async () => {
    const page = await open('<header>1</header><main><article><header>2</header><footer>3</footer></article></main><section><header>4</header></section><footer>5</footer>')
    expect(await page.locator('body').ariaSnapshot()).toBe('- banner: "1"\n- main:\n  - article: 2 3\n- text: "4"\n- contentinfo: "5"')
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
    await page.addStyleTag({ content: ':root{color-scheme:light} @media (prefers-color-scheme:dark){input{margin:7px}}' })
    expect(await style(page, 'body', 'background-color')).toBe('rgb(255, 255, 255)')
    expect(await style(page, '#field', 'margin-top')).toBe('7px') // the media query still follows the system
  })

  test('color-not-only-indicator: ::after has no box on a text field, but it has one on a checkbox', async () => {
    const page = await open('<style>input::after{content:"";display:inline-block;height:50px;width:10px}</style><input id="text"><input id="email" type="email"><input id="check" type="checkbox">')
    const heights = await page.locator('input').evaluateAll((all) => all.map((input) => input.scrollHeight >= 50))
    expect(heights).toEqual([false, false, true])
  })

  test('cwv-minimize-cls: only an image with width and height reserves its space', async () => {
    const page = await open('<div style="width:400px"><img id="none" src="//ui-design.test/a.jpg"><img id="sized" src="//ui-design.test/b.jpg" width="800" height="600" style="max-width:100%;height:auto"></div>')
    const heights = await page.locator('img').evaluateAll((all) => all.map((image) => Math.round(image.getBoundingClientRect().height)))
    expect(heights[0]).toBeLessThan(30)
    expect(heights[1]).toBe(300)
  })

  test('cwv-minimize-cls: size-adjust changes the width of the text, and a local() font that is not installed changes nothing', async () => {
    const src = `url(data:font/woff2;base64,${BRAND_FONT.toString('base64')})`
    const page = await open(`<style>
      @font-face{font-family:Plain;src:${src}} @font-face{font-family:Adjusted;src:${src};size-adjust:110%}
      @font-face{font-family:Missing;src:local("No Such Font");size-adjust:110%}
      span{font-size:40px} #plain{font-family:Plain} #adjusted{font-family:Adjusted} #serif{font-family:serif} #missing{font-family:Missing,serif}
    </style>${['plain', 'adjusted', 'serif', 'missing'].map((id) => `<span id="${id}">Handgloves</span><br>`).join('')}`)
    await page.evaluate(() => Promise.all(['Plain', 'Adjusted'].map((family) => document.fonts.load(`40px ${family}`))))
    expect((await width(page, '#adjusted')) / (await width(page, '#plain'))).toBeCloseTo(1.1, 1)
    expect(await width(page, '#missing')).toBe(await width(page, '#serif'))
  })

  test('cwv-improve-inp: the code of the rule gives a frame before the work ends, and ignores a second click', async () => {
    // Runs both blocks with 20 parts of 25 ms. The button is clicked again in the fifth part.
    const run = async (kind: 'incorrect' | 'correct') => {
      const page = await open(`<button>go</button><script>
        const button = document.querySelector('button'), chunks = Array(20).fill([])
        let parts = 0, partsBeforeFrame, results = 0
        const showSpinner = () => requestAnimationFrame(() => { partsBeforeFrame ??= parts })
        const processChunk = () => { const end = performance.now() + 25; while (performance.now() < end); if (++parts === 5 && ${kind === 'correct'}) button.click() }
        const renderResults = () => { results++ }
        ${code('cwv-improve-inp', kind, 'javascript')}
      </script>`)
      await page.locator('button').click()
      await page.waitForFunction('results > 0 && partsBeforeFrame !== undefined')
      return page.evaluate<{ parts: number; partsBeforeFrame: number }>('({ parts, partsBeforeFrame })')
    }
    expect(await run('incorrect')).toEqual({ parts: 20, partsBeforeFrame: 20 })
    const { parts, partsBeforeFrame } = await run('correct')
    expect(parts).toBe(20)
    expect(partsBeforeFrame).toBeLessThan(20)
  })

  test('cwv-critical-css: a stylesheet blocks the paint only when its media matches', async () => {
    const paints = async (media: string) => {
      const { url, requests } = await serve(`<head><link rel="stylesheet" href="/never.css"${media}></head><body>text</body>`)
      const page = await browser.newPage()
      void page.goto(url).catch(() => {})
      await waitFor(() => expect(requests).toContain('/never.css'))
      const painted = () => page.evaluate(() => performance.getEntriesByName('first-contentful-paint').length)
      if (media) await waitFor(async () => expect(await painted()).toBe(1))
      else await page.waitForTimeout(500)
      return painted()
    }
    expect(await paints(' media="print"')).toBe(1)
    expect(await paints('')).toBe(0)
  })

  test('typo-preload-fonts: an inline @font-face still waits for the stylesheet, a preload does not', async () => {
    const requestsBeforeCss = async (preload: string) => {
      let sendCss = () => {}
      const { url, requests } = await serve(
        // In an iframe: a top-level page sometimes gets its window size, and so an early layout, before the stylesheet
        `<iframe srcdoc='<head>${preload}<style>@font-face{font-family:Brand;src:url(/brand.woff2)}</style><link rel="stylesheet" href="/styles.css"></head><body style="font-family:Brand">text</body>'></iframe>`,
        (path, response) => {
          if (path === '/styles.css') sendCss = () => response.setHeader('content-type', 'text/css').end('p{}')
          else response.end(BRAND_FONT)
        }
      )
      const page = await browser.newPage()
      void page.goto(url).catch(() => {})
      await waitFor(() => expect(requests).toContain('/styles.css'))
      if (preload) await waitFor(() => expect(requests).toContain('/brand.woff2'))
      else await page.waitForTimeout(500)
      const before = [...requests]
      sendCss()
      await waitFor(() => expect(requests).toContain('/brand.woff2'))
      return before.includes('/brand.woff2')
    }
    expect(await requestsBeforeCss('')).toBe(false)
    expect(await requestsBeforeCss('<link rel="preload" href="/brand.woff2" as="font" type="font/woff2" crossorigin>')).toBe(true)
  })

  test('typo-font-display: optional shows a late font only after the next page load', async () => {
    let sendFont = () => {}
    const { url, requests } = await serve(
      '<style>@font-face{font-family:Brand;src:url(/brand.woff2);font-display:optional} span{font:40px Brand,monospace} b{font:40px monospace}</style><span>Handgloves</span><br><b>Handgloves</b>',
      (path, response) => {
        if (path === '/brand.woff2') sendFont = () => response.setHeader('cache-control', 'max-age=3600').end(BRAND_FONT)
        else response.end()
      }
    )
    const page = await browser.newPage()
    await page.goto(url, { waitUntil: 'domcontentloaded' })
    const showsFallback = async () => (await width(page, 'span')) === (await width(page, 'b'))
    await waitFor(() => expect(requests).toContain('/brand.woff2'))
    await page.waitForTimeout(500) // the font misses the block period
    sendFont()
    await page.waitForLoadState('load')
    expect(await showsFallback()).toBe(true)
    await waitFor(async () => {
      await page.reload()
      expect(await showsFallback()).toBe(false)
    })
    expect(requests.filter((path) => path === '/brand.woff2')).toHaveLength(1) // from the cache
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

  test('cwv-responsive-images: a crop without its own size reserves the shape of the img', async () => {
    const reserved = async (html: string) => {
      const { url, requests } = await serve(`<style>img{max-width:100%;height:auto}</style>${html}`) // the images never arrive
      const page = await browser.newPage({ viewport: { width: 1300, height: 800 } })
      await page.goto(url, { waitUntil: 'domcontentloaded' })
      await waitFor(() => expect(requests).toContain('/banner-wide.avif'))
      return page.locator('img').evaluate((image) => image.getBoundingClientRect().width / image.getBoundingClientRect().height)
    }
    const picture = code('cwv-responsive-images', 'other', 'html')
    expect(await reserved(picture)).toBe(3)
    expect(await reserved(picture.replaceAll(' width="1200" height="400"', ''))).toBe(1)
  })

  test('typo-readable-line-length: 65ch holds more than 75 characters, the width in the rule does not', async () => {
    const perLine = async (measure: string, font: string) => {
      const page = await open(`<p style="font:18px/27px ${font};max-width:${measure};margin:0">${WORDS}</p>`)
      return page.locator('p').evaluate((paragraph) => paragraph.textContent!.length / (paragraph.getBoundingClientRect().height / 27))
    }
    const measure = /max-width: (\d+ch)/.exec(code('typo-readable-line-length', 'correct', 'css'))![1]!
    // Georgia and San Francisco have narrower letters next to their 0, but only a Mac has them
    for (const font of process.platform === 'darwin' ? ['Arial', 'Georgia', 'system-ui'] : ['Arial']) {
      expect(await perLine('65ch', font)).toBeGreaterThan(75)
      expect(await perLine(measure, font)).toBeGreaterThan(60)
      expect(await perLine(measure, font)).toBeLessThan(76)
    }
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
      ${code('layout-grid-system', 'incorrect', 'css')}
      .auto{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:24px;padding:0 24px}
      .plain{display:grid;grid-template-columns:1fr;width:200px} .zero{display:grid;grid-template-columns:minmax(0,1fr);width:200px} pre{margin:0}</style>
      <div class="grid"><p class="feature-card">a</p><p class="feature-card">b</p><p class="feature-card">c</p></div><div class="auto"><p>a</p><p>b</p><p>c</p></div>
      <div class="plain"><pre>${'x'.repeat(100)}</pre></div><div class="zero"><pre>${'x'.repeat(100)}</pre></div>`, { viewport: { width: 360, height: 700 } })
    expect([await width(page, '.feature-card'), await width(page, '.auto p')]).toEqual([104, 312])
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

  test('anim-gpu-properties: Tab reaches the closed drawer of the rule unless it is inert', async () => {
    const page = await open(`<style>${code('anim-gpu-properties', 'correct', 'css')}</style><nav class="drawer"><a id="link" href="#a">a</a></nav><button id="next">next</button>`)
    await page.keyboard.press('Tab')
    expect(await focused(page)).toBe('link')
    await page.setContent(`<nav class="drawer" inert><a id="link" href="#a">a</a></nav><button id="next">next</button>`)
    await page.keyboard.press('Tab')
    expect(await focused(page)).toBe('next')
  })

  test('anim-will-change: a requestAnimationFrame callback runs before the browser has seen the earlier change', async () => {
    // A transition starts only between two styles that the browser has calculated
    const page = await open('<style>p{transition:transform 100ms}</style><p>x</p>')
    const sawFirstChange = (frames: number) =>
      page.locator('p').evaluate(async (element, count) => {
        const frame = () => new Promise(requestAnimationFrame)
        let started = false
        element.ontransitionrun = () => { started = true }
        element.style.transform = 'translateX(100px)'
        for (let index = 0; index < count; index++) await frame()
        element.style.transform = ''
        await frame()
        await frame()
        return started
      }, frames)
    expect([await sawFirstChange(1), await sawFirstChange(2)]).toEqual([false, true])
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

  test('form-inline-validation: the code of the rule', async () => {
    const html = (script: string) => `<form><input id="email" type="email" required><button>send</button></form><script>
      const form = document.querySelector('form'), emailInput = document.querySelector('#email'), fields = [emailInput]
      const showValidity = (field) => field.setAttribute('aria-invalid', String(!field.validity.valid))
      ${script}
    </script>`
    const script = code('form-inline-validation', 'correct', 'javascript')
    const native = await open(html(script.replace('form.noValidate = true', '')))
    await native.locator('button').click()
    expect(await native.locator('#email').getAttribute('aria-invalid')).toBe(null) // no submit event
    const page = await open(html(script))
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
