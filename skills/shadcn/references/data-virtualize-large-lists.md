---
title: Virtualize Large Lists and Tables
impact: MEDIUM-HIGH
impactDescription: the DOM holds the visible rows instead of every row
tags: data, virtualization, tanstack-virtual, performance, lists
---

## Virtualize Large Lists and Tables

When a scrolling list renders so many rows that mounting or scrolling is slow, render only the rows in view with TanStack Virtual. Measure first: pagination or `content-visibility: auto` is simpler and is often enough.

**Incorrect (10,000 logs mount 10,000 rows):**

```tsx
function LogViewer({ logs }: { logs: LogEntry[] }) {
  return (
    <div className="h-150 overflow-auto">
      {logs.map((log) => (
        <LogRow key={log.id} log={log} />
      ))}
    </div>
  )
}
```

**Correct (the visible rows and a small overscan):**

```tsx
import { useVirtualizer } from "@tanstack/react-virtual"

function LogViewer({ logs }: { logs: LogEntry[] }) {
  const scrollRef = useRef<HTMLDivElement>(null)

  const virtualizer = useVirtualizer({
    count: logs.length,
    getScrollElement: () => scrollRef.current,
    // Stable: a new function makes the virtualizer rebuild the layout of every row in each render
    getItemKey: useCallback((index: number) => logs[index]!.id, [logs]),
    estimateSize: () => 40,
    overscan: 5,
  })

  return (
    <div ref={scrollRef} className="h-150 overflow-auto">
      <div className="relative" style={{ height: virtualizer.getTotalSize() }}>
        {virtualizer.getVirtualItems().map((item) => (
          <div
            key={item.key}
            ref={virtualizer.measureElement}
            data-index={item.index}
            className="absolute top-0 left-0 w-full"
            style={{ transform: `translateY(${item.start}px)` }}
          >
            <LogRow log={logs[item.index]!} />
          </div>
        ))}
      </div>
    </div>
  )
}
```

- `measureElement` with `data-index` replaces the estimate with the real height, so rows can wrap.
- The browser's page search and "select all" find only the mounted rows. Offer your own search.
- For a chat, use shadcn's `MessageScroller`, which owns the scroll position.

Reference: [TanStack Virtual](https://tanstack.com/virtual/latest/docs/framework/react/react-virtual)
