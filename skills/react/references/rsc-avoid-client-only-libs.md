---
title: Avoid Client-Only Libraries in Server Components
impact: MEDIUM-HIGH
impactDescription: prevents build errors, correct component placement
tags: rsc, libraries, client-only, server
---

## Avoid Client-Only Libraries in Server Components

A Server Component cannot import a library that calls client React APIs (`createContext`, state, effects) or browser APIs at import time. Import such a library in a Client Component. A library entry that ships its own `'use client'` directive, such as `framer-motion/client`, can be rendered from a Server Component directly.

**Incorrect (client library in Server Component):**

```typescript
// page.tsx (Server Component)
import { motion } from 'framer-motion'  // ❌ Needs client-only React APIs

export default function Page() {
  return (
    <motion.div animate={{ opacity: 1 }}>
      Hello
    </motion.div>
  )
}
// next build fails: "Attempted to call createMotionComponent() from the server"
```

**Correct (client library in Client Component):**

```typescript
// components/AnimatedSection.tsx
'use client'

import { motion } from 'framer-motion'

export function AnimatedSection({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {children}
    </motion.div>
  )
}

// page.tsx (Server Component)
import { AnimatedSection } from '@/components/AnimatedSection'

export default async function Page() {
  const data = await fetchData()

  return (
    <AnimatedSection>
      <ServerContent data={data} />
    </AnimatedSection>
  )
}
```

**Typical cases that need a Client Component:** animation, charts drawn on a canvas, client state stores, form Hooks, and any component that takes an event handler or another function as a prop.

Reference: [Using third-party libraries](https://react.dev/reference/rsc/use-client#using-third-party-libraries)
