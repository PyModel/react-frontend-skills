---
title: Separate App Layer from Features
impact: HIGH
impactDescription: only one layer knows all features, so the features do not have to know each other
tags: struct, app-layer, providers, routing
---

## Separate App Layer from Features

The app layer owns the route tree, the providers, the global error handling and the pages that combine features. A feature exports components and hooks and does not decide at which URL they appear.

**Incorrect (the feature owns a part of the route tree):**

```typescript
// src/features/user/user-routes.tsx
import { Route, Routes } from 'react-router'

export function UserRoutes() {
  return (
    <Routes>
      <Route path="/profile" element={<UserProfile userId="me" />} />
      <Route path="/settings" element={<UserSettings />} />
    </Routes>
  )
}
```

**Correct (the app layer maps URLs to pages):**

```typescript
// src/app/router.tsx
import { createBrowserRouter } from 'react-router'

export const router = createBrowserRouter([
  {
    Component: AppLayout,
    ErrorBoundary: AppError,
    children: [
      { path: '/users/:userId', Component: UserPage },
      { path: '/checkout', lazy: { Component: async () => (await import('./pages/checkout-page')).CheckoutPage } },
    ],
  },
])
```

```
src/app/
├── main.tsx            # Render, providers
├── router.tsx
├── app-layout.tsx
└── pages/              # Combine features
    ├── checkout-page.tsx
    └── user-page.tsx
```

In Next.js, the `app/` directory is this layer. Keep `page.tsx` and `layout.tsx` thin and import the features.

Reference: [FSD layers - App](https://feature-sliced.design/docs/reference/layers#app) · [React Router - route object](https://reactrouter.com/start/data/route-object)
