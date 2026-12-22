---
title: Enforce Unidirectional Import Flow
impact: HIGH
impactDescription: prevents import cycles between the layers
tags: import, unidirectional, dependencies, architecture, eslint
---

## Enforce Unidirectional Import Flow

`app` imports from `features` and `shared`. `features` imports from `shared`. Nothing imports in the other direction. A shared module that imports a feature makes every user of `shared` depend on that feature.

**Incorrect (shared knows a feature):**

```typescript
// src/shared/utils/analytics.ts
import { getCurrentUser } from '@/features/auth'

export function trackEvent(name: string) {
  send({ name, userId: getCurrentUser().id })
}
```

**Correct (the caller passes the value):**

```typescript
// src/shared/utils/analytics.ts
export function trackEvent(name: string, properties: { userId: string }) {
  send({ name, ...properties })
}
```

**Let ESLint check it.** These zones cover this rule and `import-no-cross-feature`:

```javascript
// eslint.config.js, in rules
import { readdirSync } from 'node:fs'

const features = readdirSync('./src/features')

export const boundaryRules = {
  'import-x/no-restricted-paths': ['error', {
    zones: [
      { target: './src/shared', from: ['./src/features', './src/app'] },
      { target: './src/features', from: './src/app' },
      // Each feature can import only itself from src/features
      ...features.map((feature) => ({
        target: `./src/features/${feature}`,
        from: './src/features',
        except: [`./${feature}`],
      })),
    ],
  }],
}
```

- ESLint 10 reads only `eslint.config.*`, not `.eslintrc`. `eslint-plugin-import` does not support it. Use `eslint-plugin-import-x`.
- Set `'import-x/resolver-next': [createTypeScriptImportResolver()]` in `settings`, from `eslint-import-resolver-typescript`. Without a resolver that knows `@/`, the rule reports nothing.
- Add one wrong import to test the configuration.

Reference: [Bulletproof React - project structure](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md) · [no-restricted-paths](https://github.com/un-ts/eslint-plugin-import-x/blob/master/docs/rules/no-restricted-paths.md)
