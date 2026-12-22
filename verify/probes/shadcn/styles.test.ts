import { compile } from 'tailwindcss'
import { twMerge } from 'tailwind-merge'
import { clsx } from 'clsx'
import { expect, test } from 'vitest'

const cn = (...inputs: Parameters<typeof clsx>) => twMerge(clsx(...inputs))
const css = async (source: string, classes: string[]) => (await compile(`${source}\n@tailwind utilities;`)).build(classes)

test('the stylesheet order decides between two utilities, not the order in className', async () => {
  const theme = '@theme { --spacing: 0.25rem; }'
  const first = await css(theme, ['p-6', 'p-2'])
  const second = await css(theme, ['p-2', 'p-6'])
  expect(first.indexOf('.p-2')).toBeLessThan(first.indexOf('.p-6'))
  expect(second.indexOf('.p-2')).toBeLessThan(second.indexOf('.p-6'))
})

test('cn keeps the last of two conflicting utilities and drops undefined', () => {
  expect(cn('rounded-lg p-6', 'p-2')).toBe('rounded-lg p-2')
  expect(cn('bg-card p-6', false, undefined, 'bg-primary')).toBe('p-6 bg-primary')
  expect(`p-6 ${undefined}`).toBe('p-6 undefined')
})

test('the shadcn theme maps a token to the raw variable, so the variable must hold a complete color', async () => {
  const out = await css('@theme inline { --color-background: var(--background); }', ['bg-background', 'bg-background/50'])
  expect(out).toContain('background-color: var(--background)')
  expect(out).not.toMatch(/hsl\(/)
})

// WCAG 2.2 contrast of two oklch() colors (CSS Color 4 matrices, clipped to sRGB).
type Oklch = [lightness: number, chroma: number, hue: number]
type Rgb = [number, number, number]
const linear = ([L, C, h]: Oklch): Rgb => {
  const a = C * Math.cos((h * Math.PI) / 180)
  const b = C * Math.sin((h * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const clip = (value: number) => Math.min(1, Math.max(0, value))
  return [
    clip(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    clip(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    clip(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ]
}
const ratio = (...pair: [Rgb, Rgb]) => {
  const [dark, light] = pair.map(([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b).sort((x, y) => x - y)
  return Number(((light! + 0.05) / (dark! + 0.05)).toFixed(1))
}
const contrast = (one: Oklch, two: Oklch) => ratio(linear(one), linear(two))
// A browser blends a translucent color with the surface in gamma-encoded sRGB.
const encode = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)
const decode = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const onTint = (color: Oklch, alpha: number, surface: Oklch) => {
  const back = linear(surface)
  return ratio(linear(color), linear(color).map((v, i) => decode(encode(v) * alpha + encode(back[i]!) * (1 - alpha))) as Rgb)
}

const white: Oklch = [1, 0, 0]
const gray = (lightness: number): Oklch => [lightness, 0, 0]

test('the contrast function agrees with the known extremes', () => {
  expect(contrast(gray(0), white)).toBe(21)
  expect(contrast(white, white)).toBe(1)
})

test('the generated neutral theme: muted text passes on the page, not on muted; the ring is below 3:1', () => {
  expect(contrast(gray(0.556), white)).toBe(4.7)
  expect(contrast(gray(0.556), gray(0.97))).toBe(4.3)
  expect(contrast(gray(0.708), white)).toBe(2.6)
})

test('the ratios in ally-ensure-color-contrast', () => {
  expect(contrast([0.72, 0.12, 230], white)).toBe(2.4)
  expect(contrast([0.45, 0.13, 250], white)).toBe(7.4)
  expect(contrast(gray(0.5), gray(0.97))).toBe(5.5)
  expect(contrast(gray(0.6), white)).toBe(3.9)
})

test('the generated destructive color passes on white, and fails on the 10% tint of the generated button and badge', () => {
  expect(contrast([0.577, 0.245, 27.325], white)).toBe(4.8)
  expect(onTint([0.577, 0.245, 27.325], 0.1, white)).toBe(4)
  expect(onTint([0.52, 0.21, 27.3], 0.1, white)).toBe(5.1)
})
