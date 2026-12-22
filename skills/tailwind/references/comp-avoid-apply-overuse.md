---
title: Avoid Overusing @apply
impact: MEDIUM-HIGH
impactDescription: keeps styles in the markup and avoids a parallel set of class names
tags: comp, apply, abstraction, maintainability, css
---

## Avoid Overusing @apply

`@apply` copies the declarations of each utility into your own class. Using it for whole components brings back the class names and separate files that utilities remove. Extract a component or a partial instead.

**Incorrect (over-abstraction):**

```css
/* Recreating traditional CSS with extra steps */
@utility card {
  @apply bg-white rounded-lg shadow-md p-6 border border-gray-200;
}

@utility card-header {
  @apply text-xl font-bold text-gray-900 mb-4;
}

@utility card-body {
  @apply text-gray-600 leading-relaxed;
}
/* Now you have to manage class names AND jump between files */
```

**Correct (utility-first with components):**

```tsx
import type { ReactNode } from "react";

// The component is the abstraction
function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-md">
      <h2 className="mb-4 text-xl font-bold text-gray-900">{title}</h2>
      <div className="leading-relaxed text-gray-600">{children}</div>
    </section>
  );
}
```

**When `@apply` is appropriate:**
- Overriding the styles of a third-party library whose markup you can't change
- A small class for a single element, such as `btn`, in a project whose templates have no components

Reference: [Managing duplication](https://tailwindcss.com/docs/styling-with-utility-classes#managing-duplication)
