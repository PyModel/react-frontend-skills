// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Scanner } from '@tailwindcss/oxide'
import { describe, expect, onTestFinished, test } from 'vitest'
import { compileCss, cssFor, unknownClasses } from './classes.mjs'

const utilities = async (classes: string, theme = '') => {
  const css: string = await cssFor(classes, theme)
  return css.slice(css.indexOf('@layer utilities')).split('@property')[0]
}
const order = (css: string) => [...css.matchAll(/^  \.([\w-]+)/gm)].map((match) => match[1])
const widths = (css: string) => [...css.matchAll(/width >= ([\w.]+)/g)].map((match) => match[1])
const build = async (css: string, classes = '', files?: Record<string, string>): Promise<string> =>
  (await compileCss(css, files)).build(classes.split(' ').filter(Boolean))

describe('gen', () => {
  test('gen-avoid-theme-bloat: unused tokens cost nothing, static keeps them, a reset removes defaults', async () => {
    const tokens = (count: number) => Array.from({ length: count }, (_, index) => `--color-c${index}: red;`).join('')
    const sheet = (count: number) => `@import "tailwindcss"; @theme { ${tokens(count)} }`
    expect((await build(sheet(500), 'bg-c1')).length).toBe((await build(sheet(5), 'bg-c1')).length)
    expect(await build('@import "tailwindcss"; @theme { --color-x: red; }')).not.toContain('--color-x')
    expect(await build('@import "tailwindcss"; @theme static { --color-x: red; }')).toContain('--color-x: red')
    const reset = '@import "tailwindcss"; @theme { --color-*: initial; --color-ink: black; }'
    expect(await unknownClasses(['bg-rose-500', 'bg-ink'], reset)).toEqual(['bg-rose-500'])
    expect(await unknownClasses(['bg-white', 'bg-black', 'bg-transparent'], reset)).toEqual(['bg-white', 'bg-black'])
  })

  test('gen-avoid-theme-bloat and theme-runtime-variables: a full variable name in a scanned file is enough', async () => {
    const base = mkdtempSync(join(tmpdir(), 'tailwind-scan-'))
    onTestFinished(() => rmSync(base, { recursive: true }))
    const seen = (content: string, extension: string) => {
      writeFileSync(join(base, `file.${extension}`), content)
      return new Scanner({ sources: [{ base, pattern: `file.${extension}`, negated: false }] }).scan()
    }
    const sheet = '@import "tailwindcss"; @theme { --color-chart-1: red; }'
    const script = await build(sheet, seen('style.getPropertyValue("--color-chart-1")', 'ts').join(' '))
    expect(script).toContain('--color-chart-1: red')
    expect(await build(sheet, seen('.x { color: var(--color-chart-1); }', 'css').join(' '))).toContain('--color-chart-1: red')
    expect(await build(sheet, seen('style.getPropertyValue(`--color-chart-${index}`)', 'ts').join(' '))).not.toContain('--color-chart-1')
    expect(seen('/* italic */ .a { content: "underline"; }', 'css')).toEqual([])
  })

  test('gen-css-first-config: a brand color needs @theme', async () => {
    expect(await unknownClasses(['bg-brand-500'])).toEqual(['bg-brand-500'])
    expect(await utilities('bg-brand-500', '@theme { --color-brand-500: #06f; }')).toContain('background-color: var(--color-brand-500)')
  })

  test('gen-css-variable-syntax: brackets give an invalid declaration, text-() needs a type hint', async () => {
    expect(await utilities('bg-[--brand-color]')).toContain('background-color: --brand-color;')
    expect(await utilities('bg-(--brand-color)')).toContain('background-color: var(--brand-color);')
    expect(await utilities('text-(--heading-size)')).toContain('color: var(--heading-size);')
    expect(await utilities('text-(length:--heading-size)')).toContain('font-size: var(--heading-size);')
  })

  test('gen-dynamic-utilities: scale values', async () => {
    const css = await utilities('mt-17 w-85 grid-cols-15 grid-cols-[15] data-current:opacity-100')
    expect(css).toContain('margin-top: calc(var(--spacing) * 17)')
    expect(css).toContain('width: calc(var(--spacing) * 85)')
    expect(css).toContain('grid-template-columns: repeat(15, minmax(0, 1fr))')
    expect(css).toContain('grid-template-columns: 15;')
    expect(css).toContain('[data-current]')
    expect(await unknownClasses(['p-0.25', 'p-0.3', 'grid-cols-1.5'])).toEqual(['p-0.3', 'grid-cols-1.5'])
  })

  test('gen-utility-directive: variants exist for @utility only', async () => {
    const layered = '@import "tailwindcss"; @layer utilities { .content-auto { content-visibility: auto; } }'
    expect(await unknownClasses(['hover:content-auto'], layered)).toEqual(['hover:content-auto'])
    expect(await unknownClasses(['hover:content-auto'], '@import "tailwindcss"; @utility content-auto { content-visibility: auto; }')).toEqual([])
  })
})

describe('comp', () => {
  test('comp-smart-sorting: more properties first, by property order, unlayered CSS outside', async () => {
    const theme = '@utility button { background-color: black; color: white; padding: 8px 16px; } @utility pad { padding-inline: 1px; padding-block: 1px; }'
    const names = order(await utilities('bg-indigo-500 button p-2 pad', theme))
    expect(names.indexOf('button')).toBeLessThan(names.indexOf('bg-indigo-500'))
    expect(names.indexOf('p-2')).toBeLessThan(names.indexOf('pad'))
  })

  test('comp-reference-directive: scope is the import graph, and @reference emits nothing itself', async () => {
    const files = {
      './main.css': '@import "tailwindcss"; @import "./utilities.css";',
      './utilities.css': '@utility btn { @apply px-4; }',
      './card.css': '.card { @apply btn; }',
    }
    expect(await build('@import "tailwindcss"; @import "./card.css"; @import "./utilities.css";', '', files)).toMatch(/\.card \{\s+padding-inline/)
    await expect(build('.card { @apply btn; }')).rejects.toThrow('Cannot apply unknown utility class `btn`')
    await expect(build('@import "./utilities.css"; .card { @apply btn; }', '', files)).rejects.toThrow('Cannot apply unknown utility class `px-4`')
    const referenced = await build('@reference "./main.css"; .card { @apply btn; }', '', files)
    expect(referenced.match(/\{/g)).toHaveLength(1)
    expect((await build('@import "./main.css"; .card { @apply btn; }', '', files)).length).toBeGreaterThan(referenced.length * 10)
  })

  test('comp-container-customize: the built-in container has no centering, @utility adds to it', async () => {
    expect(await utilities('container')).not.toMatch(/margin|padding/)
    const css = await utilities('container', '@utility container { margin-inline: auto; @variant sm { padding-inline: 2rem; } }')
    expect(css).toContain('max-width: 40rem')
    expect(css).toMatch(/@media \(width >= 40rem\) \{\s+padding-inline: 2rem/)
  })
})

describe('resp', () => {
  test('resp-custom-breakpoints: px breakpoints sort before every rem breakpoint', async () => {
    const px = await utilities('2xl:block 3xl:block', '@theme { --breakpoint-3xl: 1920px; }')
    expect(widths(px)).toEqual(['1920px', '96rem'])
    const rem = await utilities('3xl:block 2xl:block', '@theme { --breakpoint-3xl: 120rem; }')
    expect(widths(rem)).toEqual(['96rem', '120rem'])
    expect(widths(await utilities('min-[900px]:block sm:block'))).toEqual(['900px', '40rem'])
  })

  test('resp-hover-capability: hover is behind a media query, active is not', async () => {
    expect(await utilities('hover:flex')).toContain('@media (hover: hover)')
    expect(await utilities('group-hover:flex')).toContain('@media (hover: hover)')
    expect(await utilities('active:flex')).not.toContain('@media')
    expect(await utilities('pointer-fine:flex')).toContain('@media (pointer: fine)')
  })

  test('resp-container-queries: container sizes differ from breakpoints', async () => {
    expect(await utilities('@lg:flex')).toContain('@container (width >= 32rem)')
    expect(await utilities('lg:flex')).toContain('@media (width >= 64rem)')
  })

  test('resp-logical-properties: logical utilities set inline properties', async () => {
    const css = await utilities('ms-4 pe-6 text-start inset-s-4 border-s-2 rounded-s-lg')
    for (const property of ['margin-inline-start', 'padding-inline-end', 'text-align: start', 'inset-inline-start', 'border-inline-start-width', 'border-start-start-radius']) expect(css).toContain(property)
  })
})

describe('theme', () => {
  test('theme-prefix-variables: classes and variables carry the prefix', async () => {
    const css = await build('@import "tailwindcss" prefix(tw); @theme { --color-primary: red; }', 'tw:hover:bg-primary bg-primary')
    expect(css).toContain('--tw-color-primary: red')
    expect(css).toContain('.tw\\:hover\\:bg-primary')
    expect(css).not.toMatch(/\.bg-primary/)
    const parts = '@layer theme, base, components, utilities; @import "tailwindcss/theme.css" layer(theme) prefix(tw); @import "tailwindcss/utilities.css" layer(utilities) prefix(tw);'
    const widget = await build(parts, 'tw:bg-red-500')
    expect(widget).toContain('var(--tw-color-red-500)')
    expect(widget).not.toContain('box-sizing')
  })

  test('theme-semantic-tokens: inline puts the referenced variable in the utility', async () => {
    expect(await utilities('bg-surface', '@theme { --color-surface: var(--surface); }')).toContain('var(--color-surface)')
    expect(await utilities('bg-surface', '@theme inline { --color-surface: var(--surface); }')).toContain('background-color: var(--surface)')
  })

  test('theme-dark-mode-class: the default variant is the media query', async () => {
    expect(await utilities('dark:flex')).toContain('prefers-color-scheme: dark')
    expect(await utilities('dark:flex', '@custom-variant dark (&:where(.dark, .dark *));')).toContain('.dark\\:flex:where(.dark, .dark *)')
  })
})

describe('util', () => {
  test('util-variant-stacking: order matters for variants that select another element', async () => {
    expect(await utilities('first:*:pt-0')).toContain(':is(.first\\:\\*\\:pt-0:first-child > *)')
    expect(await utilities('*:first:pt-0')).toContain(':is(.\\*\\:first\\:pt-0 > *):first-child')
    const conditions = (css: string) => css.match(/@media [^{]+|(?<!\\):hover/g)?.map((text) => text.trim()).sort()
    expect(conditions(await utilities('dark:hover:flex'))).toEqual(conditions(await utilities('hover:dark:flex')))
    expect(await utilities('before:hover:flex')).toMatch(/::before \{[^}]*&:hover/)
  })

  test('util-important-modifier: both forms compile to !important', async () => {
    expect(await utilities('bg-red-500!')).toContain('!important')
    expect(await utilities('!bg-red-500')).toContain('!important')
  })

  test('util-explicit-colors and util-current-scale-names: defaults', async () => {
    expect(await utilities('ring')).toMatch(/calc\(1px \+ .*currentcolor/)
    expect(await utilities('ring-3')).toContain('calc(3px +')
    expect(await utilities('outline-hidden')).toContain('@media (forced-colors: active)')
    expect(await utilities('outline-none')).not.toContain('forced-colors')
    expect(await build('@import "tailwindcss";')).toContain('color-mix(in oklab, currentcolor 50%, transparent)')
    expect(await unknownClasses(['bg-opacity-50', 'text-opacity-50'])).toEqual(['bg-opacity-50', 'text-opacity-50'])
  })

})

describe('anim', () => {
  test('anim-gradient-interpolation: oklab is the default', async () => {
    expect(await utilities('bg-linear-to-r')).toContain('to right in oklab')
    expect(await utilities('bg-linear-to-r/oklch')).toContain('to right in oklch')
    expect(await utilities('bg-linear-to-r/longer')).toContain('in oklch longer hue')
  })

  test('anim-starting-style: transition-discrete sets no duration, transition covers display and overlay', async () => {
    expect(await utilities('transition-discrete')).not.toContain('duration')
    expect(await utilities('transition')).toMatch(/transition-property: .*opacity.*translate, scale, rotate.*display.*overlay/)
  })

  test('anim-gpu-accelerated: translate utilities set translate, transition-transform includes it', async () => {
    expect(await utilities('-translate-y-1')).toContain('translate: var(--tw-translate-x)')
    expect(await utilities('transition-transform')).toContain('transition-property: transform, translate, scale, rotate')
  })

  test('anim-3d-transforms: perspective values and rotation functions', async () => {
    const css = await cssFor('perspective-dramatic perspective-near perspective-normal perspective-midrange perspective-distant rotate-x-45')
    for (const value of ['dramatic: 100px', 'near: 300px', 'normal: 500px', 'midrange: 800px', 'distant: 1200px', 'rotateX(45deg)']) expect(css).toContain(value)
  })
})

test('bundle-avoid-preprocessors: there is no --spacing-4 variable', async () => {
  expect(await build('@import "tailwindcss" theme(static);')).not.toContain('--spacing-4:')
  expect(await build('@import "tailwindcss"; .a { padding: --spacing(4); }')).toContain('calc(var(--spacing) * 4)')
})

test('build-content-detection: @source inline() generates a class that no file contains', async () => {
  expect(await build('@import "tailwindcss"; @source inline("bg-red-600");')).toContain('.bg-red-600')
})
