---
title: Use Project References for Large Codebases
impact: MEDIUM
impactDescription: rebuilds only the changed project and its dependents, in parallel
tags: tscfg, project-references, monorepo, tsconfig, compilation
---

## Use Project References for Large Codebases

Project references split a codebase into projects that compile separately. A project loads the `.d.ts` output of its dependencies instead of their sources, and `tsc --build` skips every project that is up to date. Use them when one program is too large for the editor or the build, not for a small app.

**Incorrect (one program for every package):**

```json
{
  "compilerOptions": { "outDir": "dist" },
  "include": ["packages/*/src"]
}
```

**Correct (one project per package):**

```json
// packages/shared/tsconfig.json
{
  "compilerOptions": {
    "composite": true,
    "rootDir": "src",
    "outDir": "dist",
    "tsBuildInfoFile": "dist/.tsbuildinfo"
  },
  "include": ["src"]
}
```

```json
// packages/api/tsconfig.json
{
  "compilerOptions": {
    "composite": true,
    "rootDir": "src",
    "outDir": "dist",
    "tsBuildInfoFile": "dist/.tsbuildinfo"
  },
  "include": ["src"],
  "references": [{ "path": "../shared" }]
}
```

```json
// tsconfig.json (root): only references
{
  "files": [],
  "references": [
    { "path": "packages/shared" },
    { "path": "packages/api" }
  ]
}
```

```bash
npx tsc --build            # builds out-of-date projects in dependency order
npx tsc --build --verbose  # says why each project is or is not rebuilt
```

- `composite` turns on `incremental` and `declaration`. Keep the build info in `outDir`: otherwise, after `rm -rf dist`, `tsc --build` calls the project up to date and emits nothing.
- Set `rootDir`: a composite project defaults it to the config folder, and the output becomes `dist/src/index.js`.
- Add `declarationMap: true` so that "Go to Definition" opens the source instead of the `.d.ts` file.

Reference: [Project References](https://www.typescriptlang.org/docs/handbook/project-references.html) · [TypeScript Performance Wiki](https://github.com/microsoft/TypeScript/wiki/Performance#using-project-references)
