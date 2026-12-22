---
title: Create Feature-Specific Test Utilities
impact: MEDIUM
impactDescription: a test helper changes only when its feature changes
tags: test, utilities, factories, fixtures
---

## Create Feature-Specific Test Utilities

The factory for test data belongs to the feature that owns the type. Only helpers without product knowledge, such as a render function with a query client, are shared.

**Incorrect (one file knows all features and wraps every test in all providers):**

```typescript
// src/testing/utils.tsx
import { CartProvider } from '@/features/cart'
import { UserProvider } from '@/features/user'

export function renderWithEverything(ui: ReactNode) {
  return render(
    <UserProvider>
      <CartProvider>{ui}</CartProvider>
    </UserProvider>
  )
}
```

**Correct (a factory in the feature):**

```typescript
// src/features/user/testing/create-user.ts
export function createUser(overrides: Partial<User> = {}): User {
  return { id: 'user-1', name: 'Ana Silva', email: 'ana@example.com', ...overrides }
}
```

**Correct (a generic helper in shared):**

```typescript
// src/shared/testing/render-with-query.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

export function renderWithQuery(ui: ReactNode) {
  // A new client for each test, so that no test sees the cache of another one
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  // With wrapper, a rerender keeps the provider
  return render(ui, {
    wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
  })
}
```

- Use fixed values. Random data makes a failure hard to repeat.
- Do not export `testing/` from the index of the feature. The app must not load it.

Reference: [Testing Library - custom render](https://testing-library.com/docs/react-testing-library/setup#custom-render) · [TanStack Query - testing](https://tanstack.com/query/latest/docs/framework/react/guides/testing)
