// The numbers in the color and type rules, calculated.
import { expect, test } from 'vitest'
import { code, rule } from './rule'

const luminance = (hex: string) => {
  const [red, green, blue] = [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16) / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
  return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!
}
const contrast = (one: string, two: string) => {
  const [light, dark] = [luminance(one), luminance(two)].sort((a, b) => b - a)
  return (light! + 0.05) / (dark! + 0.05)
}

test('the contrast function gives 21:1 for black on white', () => expect(contrast('#000000', '#ffffff')).toBeCloseTo(21))

test('every ratio in color-contrast-ratio is the calculated one', () => {
  const pairs = [...rule('color-contrast-ratio').matchAll(/color: (#\w{6}); \/\* ([\d.]+):1.*\*\/\s*background: (#\w{6})/g)]
  expect(pairs).toHaveLength(6)
  // 2.85 is written as 2.8, so that a rounded number never looks better than the real one
  for (const [, text, ratio, background] of pairs) expect(Math.abs(contrast(text!, background!) - Number(ratio))).toBeLessThan(0.06)
})

test('the light and dark pairs of color-semantic-palette and color-dark-mode pass 4.5:1', () => {
  const tokens = (name: string) => Object.fromEntries([...rule(name).matchAll(/--color-([\w-]+): light-dark\((#\w{6}), (#\w{6})\)/g)].map(([, token, light, dark]) => [token, [light!, dark!]]))
  const palette = tokens('color-semantic-palette')
  const page = tokens('color-dark-mode')
  for (const mode of [0, 1]) {
    for (const [text, background] of [[palette.text, palette.surface], [palette.error, palette.surface], [palette['on-action'], palette.action], [page.text, page.bg], [page['text-muted'], page.bg]])
      expect(contrast(text![mode]!, background![mode]!)).toBeGreaterThan(4.5)
  }
})

// At browser zoom z a viewport of w device pixels is w / z CSS pixels wide, and each CSS pixel is z times as large.
const size = (min: number, base: number, vw: number, max: number) => (device: number, zoom: number) => zoom * Math.min(max, Math.max(min, base + (vw * device) / zoom / 100))
const reaches200 = (font: (device: number, zoom: number) => number) =>
  [320, 640, 1024, 1280, 1920, 3840].every((device) => [1.1, 1.25, 1.5, 2, 3, 4, 5].some((zoom) => font(device, zoom) >= 2 * font(device, 1)))

test('resp-fluid-typography: with max <= 2.5 * min the text reaches 200%, vw alone never grows', () => {
  const clamps = [...code('resp-fluid-typography', 'correct', 'css').matchAll(/clamp\(([\d.]+)rem, ([\d.]+)rem \+ ([\d.]+)vw, ([\d.]+)rem\)/g)].map((match) => match.slice(1).map(Number))
  expect(clamps).toHaveLength(2)
  for (const [min, base, vw, max] of clamps) expect(reaches200(size(min! * 16, base! * 16, vw!, max! * 16))).toBe(true)
  expect(reaches200(size(16, 0, 5, 96))).toBe(false)
  expect(size(0, 0, 4, Infinity)(1280, 5)).toBeCloseTo(size(0, 0, 4, Infinity)(1280, 1))
  const [min, base, vw, max] = clamps[0]!
  const h1 = size(min! * 16, base! * 16, vw!, max! * 16)
  expect([h1(320, 1), h1(1280, 1)]).toEqual([24, 48])
})
