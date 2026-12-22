---
title: Enable Incremental Compilation
impact: MEDIUM
impactDescription: later runs re-check only changed files and the files that depend on them
tags: tscfg, incremental, tsconfig, compilation, caching
---

## Enable Incremental Compilation

`incremental` stores project state in a `.tsbuildinfo` file. The next `tsc` run uses it to find the smallest set of files to check and emit again. It is off by default, except in `composite` projects.

Keep the build info inside `outDir`. If it lives elsewhere, a clean script that deletes only `dist` leaves it behind, and the next `tsc` run considers everything up to date and emits nothing.

**Incorrect (build info survives `rm -rf dist`, so the next build emits no files):**

```json
{
  "compilerOptions": {
    "rootDir": "src",
    "outDir": "dist",
    "incremental": true
  },
  "include": ["src"]
}
```

**Correct (build info is deleted together with the output):**

```json
{
  "compilerOptions": {
    "rootDir": "src",
    "outDir": "dist",
    "incremental": true,
    "tsBuildInfoFile": "dist/.tsbuildinfo"
  },
  "include": ["src"]
}
```

**Correct (type check only, a bundler emits):**

```json
{
  "compilerOptions": {
    "noEmit": true,
    "incremental": true,
    "tsBuildInfoFile": "node_modules/.cache/tsbuildinfo"
  },
  "include": ["src"]
}
```

In CI, incremental builds help only when the job restores the build info from a cache.

Reference: [TypeScript Performance Wiki](https://github.com/microsoft/TypeScript/wiki/Performance#incremental-project-emit) · [tsBuildInfoFile](https://www.typescriptlang.org/tsconfig/#tsBuildInfoFile)
