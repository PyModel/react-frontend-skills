---
title: Export Through Public API Only
impact: HIGH
impactDescription: files inside a feature can move or change without a change in its users
tags: import, public-api, encapsulation, index
---

## Export Through Public API Only

Each feature has an `index.ts` that names what other layers can use. Everything that is not in it is internal.

**Incorrect (the page depends on the folder structure of the feature):**

```typescript
// src/app/pages/user-page.tsx
import { UserProfile } from '@/features/user/components/user-profile'
import { formatUserName } from '@/features/user/utils/format-user-name'
```

**Correct (named exports in the index):**

```typescript
// src/features/user/index.ts
export { UserProfile } from './components/user-profile'
export { useUser } from './hooks/use-user'
export type { User } from './types'
// formatUserName is internal and is not exported
```

```typescript
// src/app/pages/user-page.tsx
import { UserProfile, type User } from '@/features/user'
```

**Inside the feature,** import the file with a relative path. An import from the own index makes a cycle.

**Enforce it** with a core ESLint rule:

```javascript
// eslint.config.js, in rules
export const publicApiRules = {
  'no-restricted-imports': ['error', {
    patterns: [{ regex: '(^|/)features/[^/]+/(?!server$|testing/).+', message: 'Import from the index of the feature.' }],
  }],
}
```

**In Next.js,** a module for the server and one for the client must not be in the same index. Add a second entry, `features/user/server.ts`. The pattern allows it, and the test data in `testing/`.

An index has a cost: it loads all modules that it names. Bulletproof React therefore imports the files directly. Keep the index short, or do the same for a feature with heavy modules (see `import-avoid-barrel-files`).

Reference: [FSD - public API](https://feature-sliced.design/docs/reference/public-api)
