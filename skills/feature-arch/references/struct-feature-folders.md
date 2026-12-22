---
title: Organize by Feature, Not Technical Type
impact: HIGH
impactDescription: one folder holds all files that a change to a feature touches
tags: struct, organization, feature-folders, scalability
---

## Organize by Feature, Not Technical Type

With top-level folders for `components/`, `hooks/` and `api/`, a small change to comments touches four folders, and no folder shows which code belongs together. Group the code by product feature. Use technical folders only inside a feature.

**Incorrect (each feature is spread over all folders):**

```
src/
├── components/
│   ├── post-card.tsx
│   └── comment-list.tsx
├── hooks/
│   ├── use-post.ts
│   └── use-comments.ts
└── api/
    ├── posts.ts
    └── comments.ts
```

**Correct (one folder for each feature, plus shared and app):**

```
src/
├── app/                      # Routes, providers, composition
├── features/
│   ├── post/
│   │   ├── api/get-post.ts
│   │   ├── components/post-card.tsx
│   │   ├── hooks/use-post.ts
│   │   └── index.ts          # Public API
│   └── comment/
│       ├── api/get-comments.ts
│       ├── components/comment-list.tsx
│       └── index.ts
└── shared/
    └── components/button.tsx
```

To remove a feature, delete its folder and the places in `app/` that use it. A small application with a few screens does not need this structure yet.

Reference: [Bulletproof React - project structure](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md) · [FSD slices](https://feature-sliced.design/docs/reference/slices-segments)
