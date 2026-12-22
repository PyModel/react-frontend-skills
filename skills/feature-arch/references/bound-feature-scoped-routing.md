---
title: Scope Routing to Feature Concerns
impact: MEDIUM
impactDescription: a changed URL needs one edit, and a feature works under any route
tags: bound, routing, scope, navigation, react-router
---

## Scope Routing to Feature Concerns

The app layer owns the route tree and reads the URL parameters. A feature gets ids as props. Build paths with functions from one module, so that no component contains a URL as text.

**Incorrect (the feature knows the parameter name and the URL):**

```typescript
// src/features/user/components/user-profile.tsx
import { Link, useParams } from 'react-router'

export function UserProfile() {
  const { userId } = useParams()
  // userId is string | undefined, and is always undefined under another route
  return <Link to={`/users/${userId}/settings`}>Settings</Link>
}
```

**Correct (path functions and props):**

```typescript
// src/shared/config/paths.ts
export const paths = {
  user: (userId: string) => `/users/${encodeURIComponent(userId)}`,
  userSettings: (userId: string) => `/users/${encodeURIComponent(userId)}/settings`,
}

// src/features/user/components/user-profile.tsx
export function UserProfile({ userId }: { userId: string }) {
  return <Link to={paths.userSettings(userId)}>Settings</Link>
}
```

```typescript
// src/app/pages/user-page.tsx
import { useParams } from 'react-router'

export function UserPage() {
  const { userId } = useParams()
  if (!userId) throw new Error('This page needs a :userId parameter')
  return <UserProfile userId={userId} />
}
```

Import from `react-router`. The `react-router-dom` package has no version 8. In Next.js, `page.tsx` reads `params` and passes the values, and `typedRoutes` checks the `href` of each link.

Reference: [React Router - routing](https://reactrouter.com/start/data/routing) · [Bulletproof React - paths.ts](https://github.com/alan2207/bulletproof-react/blob/master/apps/react-vite/src/config/paths.ts)
