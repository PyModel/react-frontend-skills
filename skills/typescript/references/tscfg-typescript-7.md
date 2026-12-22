---
title: Configure tsconfig for TypeScript 7
impact: CRITICAL
impactDescription: explicit rootDir and types, supported module settings, and the right package for tools that load the compiler
tags: tscfg, typescript-7, tsconfig, compiler, compiler-api
---

## Configure tsconfig for TypeScript 7

TypeScript 7 is the native compiler. Set `rootDir` and `types` yourself, choose `module` by who loads the output, and know which package your tools import.

Defaults to know:

- `strict: true`, `module: "esnext"`, `target: "es2026"` (the newest stable ECMAScript version)
- `rootDir: "./"`: with sources in `src`, an emitting build fails with TS5011 until you set it
- `types: []`: no `@types` package is global until you list it
- `noUncheckedSideEffectImports: true`: an unresolved `import './styles.css'` is an error

**Correct (bundler application):**

```json
{
  "compilerOptions": {
    "module": "preserve",
    "moduleResolution": "bundler",
    "rootDir": "./src",
    "types": ["vite/client"],
    "noEmit": true
  },
  "include": ["src"]
}
```

**Correct (Node.js application):**

```json
{
  "compilerOptions": {
    "module": "nodenext",
    "rootDir": "./src",
    "outDir": "./dist",
    "types": ["node"]
  },
  "include": ["src"]
}
```

Removed options, never set them: `target: "es5"`, `moduleResolution: "node"`/`"node10"`/`"classic"`, `module` `amd`/`umd`/`system`/`none`, `baseUrl`, `outFile`, `downlevelIteration`, and `esModuleInterop`, `allowSyntheticDefaultImports` or `alwaysStrict` set to `false`. Write `paths` entries relative to the tsconfig.

In checked JavaScript, JSDoc takes TypeScript syntax: `@type {(text: string) => void}` for a function and `typeof value` for the type of a value. `function(string): void` is a syntax error, and `@enum` declares no type.

### Tools that load the compiler

`import ts from 'typescript'` gives only the version number in TypeScript 7. A tool that still calls `ts.createProgram`, such as typescript-eslint in its default setup, `vue-tsc`, `@astrojs/check` or an older framework plugin, needs the TypeScript 6 API under the `typescript` name. Install both:

```json
{
  "devDependencies": {
    "@typescript/native": "npm:typescript@^7.1.2",
    "typescript": "npm:@typescript/typescript6@^6.0.2"
  }
}
```

`npx tsc` is then TypeScript 7, `npx tsc6` is TypeScript 6, and `import 'typescript'` is the TypeScript 6 API. Run `npx tsc --version` once to confirm it. Without such tools, install `typescript` alone.

### Your own compiler scripts

Write new scripts against the TypeScript 7 API: `typescript/sync` (or `typescript/async`) for programs and the checker, `typescript/ast` for nodes, `typescript/fs` for in-memory files. The compiler runs in a separate process, so release every handle with `using`.

```typescript
import { API, formatDiagnosticsWithColorAndContext } from 'typescript/sync'

using api = new API()
const { fileNames, options } = api.parseCommandLine(['src/index.ts', '--noEmit'])
using program = api.createProgram(fileNames, options)

const diagnostics = [
  ...program.getSyntacticDiagnostics(),
  ...program.getSemanticDiagnostics(),
]
console.log(formatDiagnosticsWithColorAndContext(diagnostics, api))
```

### Vue, Svelte, Astro and MDX files

TypeScript 7.1 checks embedded files through a content mapper package, listed in the top-level `contentMappers` array of the tsconfig. Mappers are external code, so the command line needs `npx tsc --noEmit --runExternalCode`. Several mappers are still pre-releases; keep the framework's own checker until its documentation says otherwise.

### Parallelism

Four type checkers run by default. Raise `--checkers` for a large program on a machine with free cores and memory, and lower it on a small CI runner. `--builders` sets how many referenced projects `tsc --build` builds at once, and the two numbers multiply. Use one fixed `--checkers` value in every environment, because a different value can rarely change the reported errors.

Reference: [TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) · [TypeScript 7.1](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/)
