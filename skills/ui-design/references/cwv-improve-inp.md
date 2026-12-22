---
title: Improve Interaction to Next Paint
impact: HIGH
impactDescription: the page answers a click, tap or key press within 200 ms
tags: cwv, inp, responsiveness, javascript, performance
---

## Improve Interaction to Next Paint

INP measures the time from an interaction to the next frame. Good is 200 ms or less. A long event handler blocks that frame. Show the feedback first, and split the rest of the work.

**Incorrect (no frame until all the work is done):**

```javascript
button.addEventListener('click', () => {
  showSpinner()
  for (const chunk of chunks) processChunk(chunk) // The spinner is not painted before this ends
  renderResults()
})
```

**Correct (gives the browser a chance to paint between the parts):**

```javascript
let isRunning = false

button.addEventListener('click', async () => {
  if (isRunning) return // Between the parts, the user can click again
  isRunning = true
  try {
    showSpinner()
    for (const chunk of chunks) {
      await yieldToMain()
      processChunk(chunk)
    }
    renderResults()
  } finally {
    isRunning = false
  }
})

// Safari does not have scheduler.yield(), so a fallback is necessary
function yieldToMain() {
  return globalThis.scheduler?.yield?.() ?? new Promise((resolve) => setTimeout(resolve, 0))
}
```

**Incorrect (each read after a write forces a new layout):**

```javascript
for (const row of rows) {
  row.style.height = `${row.scrollHeight}px`
}
```

**Correct (all reads first, then all writes):**

```javascript
const heights = rows.map((row) => row.scrollHeight)
rows.forEach((row, index) => {
  row.style.height = `${heights[index]}px`
})
```

In React, mark a slow state update with `startTransition`, so that typing and clicks can interrupt the render between two components. Move work that needs no DOM to a Web Worker.

Reference: [web.dev - optimize INP](https://web.dev/articles/optimize-inp) · [Optimize long tasks](https://web.dev/articles/optimize-long-tasks)
