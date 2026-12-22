// @vitest-environment node
import { chromium } from '@playwright/test'
import { expect, test } from 'vitest'
import { cssFor } from '../tailwind/classes.mjs'
import { hasBrowser, launchOptions } from '../playwright/chrome'

test.skipIf(!hasBrowser)('rendering-animate-svg-wrapper: the icon turns in place only when the wrapper has its size', async () => {
  const browser = await chromium.launch(launchOptions)
  const page = await browser.newPage()
  const css: string = await cssFor('size-6')
  const centers = async (className: string) => {
    await page.setContent(`<!doctype html><style>${css}</style><div style="width: 600px"><div id="wrapper" class="${className}"><svg width="24" height="24" viewBox="0 0 24 24"></svg></div></div>`)
    const center = (turn: number) => page.evaluate((degrees) => {
      document.getElementById('wrapper')!.style.rotate = `${degrees}deg`
      const box = document.querySelector('svg')!.getBoundingClientRect()
      return [Math.round(box.x + box.width / 2), Math.round(box.y + box.height / 2)]
    }, turn)
    return [await center(0), await center(180)]
  }
  const [start, half] = await centers('size-6')
  expect(half).toEqual(start)
  const [wideStart, wideHalf] = await centers('')
  expect(wideHalf[0] - wideStart[0]).toBeGreaterThan(500)
  await browser.close()
})
