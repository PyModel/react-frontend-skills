---
title: Capture Only What a Long-Lived Callback Needs
impact: MEDIUM
impactDescription: a callback that outlives its creator keeps every captured object in memory
tags: mem, closures, garbage-collection, callbacks, retention
---

## Capture Only What a Long-Lived Callback Needs

A function keeps alive each variable that it uses from the outer scope. That is harmless for a short callback. A callback that is stored for a long time (a listener, a timer, a cache entry, a returned function) keeps the whole object in memory, even when it reads one number from it.

**Incorrect (all rows stay in memory as long as the returned function exists):**

```typescript
function createImportSummary(rows: ImportRow[]): () => string {
  return () => `Imported ${rows.length} rows`
}
```

**Correct (the closure keeps a number, the rows can be collected):**

```typescript
function createImportSummary(rows: ImportRow[]): () => string {
  const count = rows.length
  return () => `Imported ${count} rows`
}
```

In V8, functions created in the same scope share their captured variables. If one of them uses `rows`, every other long-lived function from that scope keeps `rows` alive too. Create the long-lived function in its own small factory, as above.

Confirm a suspected leak with a heap snapshot (Chrome DevTools, or `node --inspect`) before you restructure code. For listeners and timers, see `mem-cleanup-event-listeners` and `mem-clear-timers`.

Reference: [MDN: Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures#performance_considerations) · [Node.js: Memory diagnostics](https://nodejs.org/en/learn/diagnostics/memory)
