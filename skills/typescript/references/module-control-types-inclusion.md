---
title: List Global Type Packages Explicitly
impact: HIGH
impactDescription: only the listed packages add globals, and test globals stay out of app code
tags: module, types, tsconfig, globals, type-conflicts
---

## List Global Type Packages Explicitly

In TypeScript 7 `types` defaults to `[]`: no `@types` package adds globals until you list it. Without `"node"`, `process` is an error, unless a file imports a package such as `vite` or `next` that loads `@types/node`. List only packages that declare globals. A package that you import, such as `react`, brings its own types and needs no entry.

**Incorrect (`"*"` loads every installed `@types` package into every file):**

```json
{
  "compilerOptions": {
    "types": ["*"]
  }
}
```

Transitive packages now add globals too. Two test frameworks declare `test` twice, and `process` type-checks in browser code.

**Correct (each project lists the globals of its runtime):**

```json
// tsconfig.json: browser code
{
  "compilerOptions": {
    "types": ["vite/client"]
  }
}
```

```json
// tsconfig.node.json: scripts and config files
{
  "compilerOptions": {
    "types": ["node"]
  }
}
```

```json
// tsconfig.test.json: only when Vitest runs with `globals: true`
{
  "compilerOptions": {
    "types": ["node", "vitest/globals"]
  }
}
```

For your own ambient declarations, add the `.d.ts` file to `include` instead of a custom `typeRoots`: setting `typeRoots` replaces the default `node_modules/@types` lookup.

Reference: [types](https://www.typescriptlang.org/tsconfig/#types) · [TypeScript 7.0: default changes](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/)
