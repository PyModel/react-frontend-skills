---
title: Avoid Suspense Fallback Thrashing
impact: HIGH
impactDescription: revealed content stays visible while the next content loads
tags: conc, suspense, fallback, transitions
---

## Avoid Suspense Fallback Thrashing

When an update suspends inside a boundary that already shows content, React replaces that content with the fallback. Mark the update as a Transition to keep the previous content visible while the next content loads.

**Incorrect (fallback replaces the page when the next one suspends):**

```typescript
function App() {
  const [page, setPage] = useState('home')

  return (
    <div>
      <nav>
        <button onClick={() => setPage('home')}>Home</button>
        <button onClick={() => setPage('about')}>About</button>
      </nav>
      <Suspense fallback={<Spinner />}>
        {page === 'home' ? <Home /> : <About />}
      </Suspense>
    </div>
  )
}
// Spinner replaces the current page while the next one loads
```

**Correct (transition keeps previous content):**

```typescript
import { useState, useTransition, Suspense } from 'react'

function App() {
  const [page, setPage] = useState('home')
  const [isPending, startTransition] = useTransition()

  function navigate(newPage: string) {
    startTransition(() => {
      setPage(newPage)
    })
  }

  return (
    <div>
      <nav style={{ opacity: isPending ? 0.7 : 1 }}>
        <button onClick={() => navigate('home')}>Home</button>
        <button onClick={() => navigate('about')}>About</button>
      </nav>
      <Suspense fallback={<Spinner />}>
        {page === 'home' ? <Home /> : <About />}
      </Suspense>
    </div>
  )
}
// Previous page stays visible while new page loads
```

**Benefits:**
- The previous content remains visible, so the fallback causes no layout shift
- `isPending` gives immediate feedback (opacity)

A new Suspense boundary inside the next page still shows its own fallback; a Transition only protects content that is already revealed.
