// Stand-ins for the reader's own stylesheets, class names and extra CSS, by skill and rule id.
const appStylesheet = '@import "tailwindcss";\n@theme { --color-brand-500: #0066ff; }'

const shadcnTheme = `@theme inline { ${['background', 'foreground', 'card', 'card-foreground', 'primary', 'primary-foreground', 'muted', 'muted-foreground', 'accent', 'destructive', 'border', 'input', 'ring', 'brand', 'brand-foreground', 'warning', 'warning-foreground']
  .map((name) => `--color-${name}: var(--${name});`)
  .join(' ')} }`

export const reader = {
  tailwind: {
    'build-css-import': { files: { './typography.css': '.prose { color: red; }' } },
    'comp-reference-directive': { files: { '../styles/main.css': appStylesheet } },
    'util-important-modifier': { classes: ['third-party-widget'] },
  },
  shadcn: { '*': { css: shadcnTheme } },
}
