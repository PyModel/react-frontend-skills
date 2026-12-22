---
title: Use Passive Event Listeners for Scrolling Performance
impact: MEDIUM
impactDescription: eliminates scroll delay caused by event listeners
tags: client, event-listeners, scrolling, performance, touch, wheel
---

## Use Passive Event Listeners for Scrolling Performance

Add `{ passive: true }` to touch and wheel event listeners to enable immediate scrolling. Browsers normally wait for listeners to finish to check if `preventDefault()` is called, causing scroll delay. On `window`, `document`, `document.documentElement` and `body`, browsers already treat them as passive by default (Safari only the touch events). On any other element they do not.

**Incorrect (the browser waits for both handlers before it scrolls):**

```typescript
useEffect(() => {
  const element = carouselRef.current
  if (!element) return

  const handleTouch = (e: TouchEvent) => console.log(e.touches[0].clientX)
  const handleWheel = (e: WheelEvent) => console.log(e.deltaY)
  
  element.addEventListener('touchstart', handleTouch)
  element.addEventListener('wheel', handleWheel)
  
  return () => {
    element.removeEventListener('touchstart', handleTouch)
    element.removeEventListener('wheel', handleWheel)
  }
}, [])
```

**Correct (scrolling starts immediately):**

```typescript
useEffect(() => {
  const element = carouselRef.current
  if (!element) return

  const handleTouch = (e: TouchEvent) => console.log(e.touches[0].clientX)
  const handleWheel = (e: WheelEvent) => console.log(e.deltaY)
  
  element.addEventListener('touchstart', handleTouch, { passive: true })
  element.addEventListener('wheel', handleWheel, { passive: true })
  
  return () => {
    element.removeEventListener('touchstart', handleTouch)
    element.removeEventListener('wheel', handleWheel)
  }
}, [])
```

**Use passive when:** tracking/analytics, logging, any listener that doesn't call `preventDefault()`.

**Don't use passive when:** implementing custom swipe gestures, custom zoom controls, or any listener that needs `preventDefault()`. Pass `{ passive: false }` explicitly if you attach such a listener to `window`, `document`, `document.documentElement` or `body`.
