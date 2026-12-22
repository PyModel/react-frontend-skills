---
title: Optimize Icon Imports from Lucide
impact: LOW-MEDIUM
impactDescription: ships only the icons that the app uses
tags: perf, icons, lucide, tree-shaking, imports
---

## Optimize Icon Imports from Lucide

Import icons by name from the package entry. `lucide-react` is side-effect free, so a production build keeps only the icons that you use, and Next.js rewrites the import by default, so the dev server does not load the whole set either.

**Incorrect (ships every icon to look one up by name):**

```tsx
import { icons } from "lucide-react"

function StatusIcon({ name }: { name: keyof typeof icons }) {
  const Icon = icons[name]
  return <Icon />
}
```

**Correct (named imports, icon passed as a component):**

```tsx
import { CheckIcon, type LucideIcon } from "lucide-react"

function StatusIcon({ icon: Icon }: { icon: LucideIcon }) {
  return <Icon />
}

<StatusIcon icon={CheckIcon} />
```

**If the dev server is slow outside Next.js,** use the documented subpath: `import Check from "lucide-react/icons/check"`. The path `lucide-react/dist/esm/icons/check` is not in the package's `exports` and does not resolve.

**Another icon library in Next.js** that is not in the default list:

```ts
// next.config.ts
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  experimental: { optimizePackageImports: ["@acme/icons"] },
}

export default nextConfig
```

Use the icon library that the project configured: read `iconLibrary` from `npx shadcn@latest info`. Inside `Button`, set `data-icon="inline-start"` or `"inline-end"` on the icon and no size or margin classes, because the component sizes it.

Reference: [Next.js optimizePackageImports](https://nextjs.org/docs/app/api-reference/config/next-config-js/optimizePackageImports) · [shadcn/ui Button](https://ui.shadcn.com/docs/components/button)
