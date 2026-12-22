---
title: Use @starting-style for Entry Animations
impact: LOW-MEDIUM
impactDescription: enter and exit animations for popovers and dialogs without JavaScript timing
tags: anim, starting-style, entry, popover, dialog
---

## Use @starting-style for Entry Animations

An element that goes from `display: none` to visible has no previous style, so a transition has nothing to start from. The `starting:` variant supplies that first style. Combine it with `transition`, which sets the properties and a duration, and with `transition-discrete`, which keeps the element displayed during the exit.

**Incorrect (`transition-discrete` alone: the duration is 0s, so nothing animates):**

```html
<div popover id="my-popover" class="opacity-100 transition-discrete starting:open:opacity-0">...</div>
```

**Correct (fades in and out):**

```html
<button popovertarget="my-popover">Open</button>

<div
  popover
  id="my-popover"
  class="opacity-0 transition transition-discrete duration-300 open:opacity-100 starting:open:opacity-0"
>
  ...
</div>
```

- Base classes (`opacity-0`): the closed state, which the exit animates to
- `open:`: the open state
- `starting:open:`: the state the entry animates from

**With scale and translate:**

```html
<div
  popover
  id="menu"
  class="
    translate-y-2 scale-95 opacity-0 transition transition-discrete duration-200
    open:translate-y-0 open:scale-100 open:opacity-100
    starting:open:translate-y-2 starting:open:scale-95 starting:open:opacity-0
  "
>
  ...
</div>
```

Reference: [Starting style](https://tailwindcss.com/docs/hover-focus-and-other-states#starting-style) · [transition-behavior](https://tailwindcss.com/docs/transition-behavior)
