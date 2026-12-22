---
title: Understand Hover Behavior on Touch Devices
impact: MEDIUM
impactDescription: keeps actions and feedback available without a mouse
tags: resp, hover, touch, mobile, interaction
---

## Understand Hover Behavior on Touch Devices

Tailwind wraps `hover:` in `@media (hover: hover)`, so hover styles do not apply when touch is the primary input. This prevents sticky hover states. It also means that anything only `hover:` reveals cannot be reached by touch.

**Incorrect (touch users never see the button):**

```html
<li class="group flex">
  Invoice 42
  <button class="opacity-0 group-hover:opacity-100">Delete</button>
</li>
```

**Correct (hidden only where hover exists, and visible on keyboard focus):**

```html
<li class="group flex">
  Invoice 42
  <button class="[@media(hover:hover)]:opacity-0 group-hover:opacity-100 focus-visible:opacity-100">Delete</button>
</li>
```

**Give touch its own press feedback with `active:`:**

```html
<button class="bg-blue-500 hover:bg-blue-600 active:bg-blue-700">Save</button>
```

**Generated CSS:**

```css
/* Generated CSS */
@media (hover: hover) {
  .hover\:bg-blue-600:hover {
    background-color: var(--color-blue-600);
  }
}
```

Do not use `pointer-fine:` for this: a basic stylus is fine but cannot hover. Use `pointer-coarse:` for larger targets on touch screens, for example `pointer-coarse:p-4`.

Reference: [Hover, focus and other states](https://tailwindcss.com/docs/hover-focus-and-other-states)
