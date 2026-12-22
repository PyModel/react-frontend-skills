---
title: Include Only Necessary Segments
impact: LOW-MEDIUM
impactDescription: a feature shows what it has, not a template of empty folders
tags: struct, segments, minimal, pragmatic
---

## Include Only Necessary Segments

Create `api/`, `hooks/`, `stores/` or `utils/` when the feature has files for it. Start with files in the feature folder.

**Incorrect (generated from a template):**

```
src/features/theme/
├── api/              # Empty
├── components/
│   └── theme-toggle.tsx
├── hooks/
│   └── use-theme.ts
├── stores/           # Empty
├── types/
│   └── index.ts      # One type
└── utils/            # Empty
```

**Correct (the files that exist):**

```
src/features/theme/
├── index.ts
├── theme-toggle.tsx
└── use-theme.ts
```

When a second or third file of the same kind arrives, make the folder.

Reference: [Bulletproof React - project structure](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md)
