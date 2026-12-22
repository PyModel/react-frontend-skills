---
title: Animate SVG Wrapper Instead of SVG Element
impact: LOW
impactDescription: avoids repaints in browsers that do not composite SVG animations
tags: rendering, svg, css, animation, performance
---

## Animate SVG Wrapper Instead of SVG Element

Chromium 89+ and Firefox accelerate CSS animations on SVG elements. Other and older browsers can repaint the SVG on every frame. If you support them, wrap the SVG in a `<div>` and animate the wrapper instead.

**Incorrect (animating the SVG directly - can repaint on every frame):**

```tsx
function LoadingSpinner() {
  return (
    <svg 
      className="animate-spin"
      width="24" 
      height="24" 
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeDasharray="47 16" />
    </svg>
  )
}
```

**Correct (animating wrapper div - hardware accelerated):**

```tsx
function LoadingSpinner() {
  return (
    // size-6 is the size of the icon. A wrapper of full width makes the icon orbit
    <div className="size-6 animate-spin">
      <svg 
        width="24" 
        height="24" 
        viewBox="0 0 24 24"
      >
        <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeDasharray="47 16" />
      </svg>
    </div>
  )
}
```

This applies to all CSS transforms and transitions (`transform`, `opacity`, `translate`, `scale`, `rotate`).

Reference: [Hardware-accelerated SVG animations](https://developer.chrome.com/blog/hardware-accelerated-animations)
