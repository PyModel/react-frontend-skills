---
title: Verify Framework Compatibility Before Setup
impact: MEDIUM
impactDescription: finds an unsupported framework version before you write code for it
tags: setup, nextjs, version, compatibility, adapters
---

## Verify Framework Compatibility Before Setup

nuqs 2.x supports Next.js 14.2 or newer for both App and Pages Routers. Do not combine it with an unsupported router version.

| Framework/router | Supported range for nuqs 2.x |
| --- | --- |
| Next.js App or Pages Router | `next >= 14.2.0` |
| React without a router | `react >= 18.2 \|\| ^19` |
| React Router v7 | `react-router ^7` |
| React Router v8 | `react-router ^8` |
| TanStack Router (experimental, not TanStack Start) | `@tanstack/react-router ^1` |

**Incorrect (outside the peer range `next >= 14.2.0`):**

```json
{
  "dependencies": {
    "next": "13.5.0",
    "nuqs": "^2.0.0"
  }
}
```

**Correct (supported Next.js range):**

```json
{
  "dependencies": {
    "next": "^16.0.0",
    "nuqs": "^2.0.0"
  }
}
```

Inspect the installed versions rather than copying a version into `package.json`:

```bash
npm ls nuqs next react react-router
```

Then choose the adapter for the router: [setup-nuqs-adapter](setup-nuqs-adapter.md) for Next.js, [advanced-framework-adapters](advanced-framework-adapters.md) for other frameworks.

Reference: [nuqs installation and compatibility](https://nuqs.dev/docs/installation)
