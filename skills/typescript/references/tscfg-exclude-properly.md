---
title: Configure Include and Exclude Properly
impact: HIGH
impactDescription: keeps scripts and generated files out of the program, and tests inside the type check
tags: tscfg, include, exclude, tsconfig, file-discovery
---

## Configure Include and Exclude Properly

Name the source folders in `include` instead of a broad glob plus a long `exclude` list. `exclude` only filters what `include` finds: a file that is imported or listed in `types` is still part of the program.

Without an `exclude`, TypeScript already skips `node_modules`, `outDir` and folders that start with a dot. Your own `exclude` replaces that default, so `outDir` is no longer skipped.

**Incorrect (scripts and root config files join the program; with `allowJs`, coverage reports and static builds too):**

```json
{
  "compilerOptions": { "outDir": "dist" },
  "include": ["**/*"]
}
```

**Correct (only source folders):**

```json
{
  "compilerOptions": { "rootDir": "src", "outDir": "dist" },
  "include": ["src"]
}
```

**Tests:** keep them in `tsconfig.json`, because editors use that file, and exclude them only from the build:

```json
// tsconfig.json: editor and type check, tests included
{
  "compilerOptions": { "noEmit": true },
  "include": ["src", "tests"]
}
```

```json
// tsconfig.build.json: what `tsc -p tsconfig.build.json` emits
{
  "extends": "./tsconfig.json",
  "compilerOptions": { "noEmit": false, "rootDir": "src", "outDir": "dist" },
  "include": ["src"],
  "exclude": ["**/*.test.ts", "**/*.test.tsx"]
}
```

The other direction does not work: a `tsconfig.test.json` that extends a base with `"exclude": ["**/*.test.ts"]` inherits the exclude and checks no tests, unless it sets its own `exclude`.

**Diagnose:**

```bash
npx tsc --listFilesOnly   # every file of the program
npx tsc --explainFiles    # why each file is included
```

Reference: [TypeScript Performance Wiki](https://github.com/microsoft/TypeScript/wiki/Performance#specifying-files) · [exclude](https://www.typescriptlang.org/tsconfig/#exclude)
