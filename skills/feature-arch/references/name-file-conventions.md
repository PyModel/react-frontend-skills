---
title: Use Consistent File Naming Conventions
impact: LOW-MEDIUM
impactDescription: an import that works on a Mac also works in CI
tags: name, files, conventions, kebab-case, eslint
---

## Use Consistent File Naming Conventions

Use kebab-case for every file and folder, also for components and hooks. File systems on macOS and Windows normally ignore upper and lower case, and Linux does not. If you rename `userProfile.tsx` to `UserProfile.tsx` on a Mac, git sees no change, and the new import fails in CI. With lower case only, this cannot happen.

**Incorrect (each file type and each author has a style):**

```
src/features/user/
├── components/
│   ├── UserProfile.tsx
│   ├── user-avatar.tsx
│   └── userBadge.tsx
└── hooks/useUser.ts
```

**Correct (one style, exports keep their usual case):**

```
src/features/user/
├── components/
│   ├── user-avatar.tsx      # export function UserAvatar
│   ├── user-badge.tsx
│   └── user-profile.tsx
└── hooks/use-user.ts        # export function useUser
```

**Enforce it** with `eslint-plugin-check-file`:

```javascript
// eslint.config.js, in rules
export const fileNameRules = {
  // The option allows names such as user-card.test.tsx
  'check-file/filename-naming-convention': ['error', { '**/*.{ts,tsx}': 'KEBAB_CASE' }, { ignoreMiddleExtensions: true }],
}
```

In an existing project, keep the style that it has. A mixed style is worse than either one. The shadcn/ui CLI also creates kebab-case files.

Reference: [Bulletproof React - project standards](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-standards.md)
