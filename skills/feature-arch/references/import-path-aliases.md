---
title: Use Consistent Path Aliases
impact: MEDIUM
impactDescription: an import shows its layer, and a file can move without new relative paths
tags: import, aliases, paths, tsconfig, vite
---

## Use Consistent Path Aliases

Use an absolute path with an alias between layers and features, and a relative path inside a feature. You then see from the path if an import crosses a boundary.

**Incorrect (relative path out of the feature):**

```typescript
// src/features/checkout/components/payment-form.tsx
import { Button } from '../../../shared/components/button'
import { useCheckout } from '@/features/checkout/hooks/use-checkout'
```

**Correct (alias to another layer, relative inside):**

```typescript
// src/features/checkout/components/payment-form.tsx
import { Button } from '@/shared/components/button'
import { useCheckout } from '../hooks/use-checkout'
```

**One alias is sufficient.** Define it in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

Next.js reads it from there. Vite and Vitest do the same with one option, so you do not have to repeat the alias:

```typescript
// vite.config.ts
import { defineConfig } from 'vite'

export default defineConfig({
  resolve: { tsconfigPaths: true },
})
```

Reference: [Vite - resolve.tsconfigPaths](https://vite.dev/config/shared-options#resolve-tsconfigpaths) · [FSD - public API](https://feature-sliced.design/docs/reference/public-api)
