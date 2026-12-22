---
title: Use the @tailwindcss/cli Package
impact: HIGH
impactDescription: prevents build failures from running the wrong package
tags: build, cli, package, tooling
---

## Use the @tailwindcss/cli Package

The Tailwind CLI ships as `@tailwindcss/cli`. The `tailwindcss` package is the core library and has no executable.

**Incorrect (only the core package is installed, so npx finds no executable):**

```bash
npm install -D tailwindcss
npx tailwindcss -i input.css -o output.css
```

**Correct (CLI package):**

```bash
npm install -D tailwindcss @tailwindcss/cli
npx @tailwindcss/cli -i input.css -o output.css
```

```json
{
  "scripts": {
    "build:css": "tailwindcss -i ./src/input.css -o ./dist/output.css --minify"
  }
}
```

`@tailwindcss/cli` installs an executable named `tailwindcss`. After you install it, npm scripts and `npx tailwindcss` in that project run the CLI.

**Note:** With the Vite, Turbopack, webpack or PostCSS integration you don't need the CLI at all.

Reference: [Installing Tailwind CLI](https://tailwindcss.com/docs/installation/tailwind-cli)
