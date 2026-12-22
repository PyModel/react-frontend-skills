---
title: Colocate Styles with Components
impact: LOW-MEDIUM
impactDescription: a deleted component leaves no unused CSS behind
tags: fcomp, styles, colocation, css, css-modules
---

## Colocate Styles with Components

Put the styles of a component next to it, or in it. In a central stylesheet nobody knows which rules are still in use, and a class name can collide with another feature.

**Incorrect (a second folder tree for styles):**

```
src/
├── styles/components/
│   ├── user-card.css
│   └── post-list.css
└── features/user/components/user-card.tsx
```

**Correct (CSS Modules, class names are local to the file):**

```
src/features/user/components/
├── user-card.module.css
└── user-card.tsx
```

```typescript
import styles from './user-card.module.css'

export function UserCard({ user }: { user: User }) {
  return <h2 className={styles.name}>{user.name}</h2>
}
```

**Correct (Tailwind, the styles are in the component):**

```typescript
export function UserCard({ user }: { user: User }) {
  return <h2 className="text-lg font-semibold">{user.name}</h2>
}
```

The design tokens, the reset and the base styles are global. Import them once in the app layer.

Reference: [Vite - CSS Modules](https://vite.dev/guide/features#css-modules) · [Next.js - CSS](https://nextjs.org/docs/app/getting-started/css)
