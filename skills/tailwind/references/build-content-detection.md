---
title: Leverage Automatic Content Detection
impact: CRITICAL
impactDescription: eliminates manual configuration, prevents missing utilities
tags: build, content, detection, configuration, scanning
---

## Leverage Automatic Content Detection

Tailwind CSS v4 finds template files on its own and scans them as plain text. Write every class name in full, and use `@source` only for files outside the standard detection scope.

**Incorrect (redundant paths, and class names that never appear in the source):**

```css
/* styles.css */
@import "tailwindcss";

/* Redundant - these paths are auto-detected */
@source "../src/**/*.{js,ts,jsx,tsx}";
@source "../app/**/*.tsx";
```

```tsx
// The scanner never sees "bg-red-600", so no CSS is generated for it
function Button({ color, children }: { color: string; children: React.ReactNode }) {
  return <button className={`bg-${color}-600`}>{children}</button>;
}
```

**Correct (complete class names, `@source` only for external packages):**

```css
/* styles.css */
@import "tailwindcss";

/* A package in node_modules that ships Tailwind classes */
@source "../node_modules/@my-company/ui-lib";
```

```tsx
const colors = {
  red: "bg-red-600 hover:bg-red-500",
  blue: "bg-blue-600 hover:bg-blue-500",
};

function Button({ color, children }: { color: keyof typeof colors; children: React.ReactNode }) {
  return <button className={colors[color]}>{children}</button>;
}
```

**Classes that only exist at runtime**, such as names from a CMS: list them with `@source inline("bg-red-600")`.

**Not scanned by default:**
- Files in `.gitignore`, `node_modules`, binary files and package manager lock files. Register the ones you need with `@source`.
- CSS files. Tailwind reads only variable names from them, also when you register them.

Scanning starts at the current working directory, or at Vite's `root` with the Vite plugin. In a monorepo that builds from the root, set the base path: `@import "tailwindcss" source("../src");`.

Reference: [Detecting classes in source files](https://tailwindcss.com/docs/detecting-classes-in-source-files)
