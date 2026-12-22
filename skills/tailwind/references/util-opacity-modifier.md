---
title: Use Slash Opacity Modifier
impact: HIGH
impactDescription: changes one color without fading the content
tags: util, opacity, modifier, colors, syntax
---

## Use Slash Opacity Modifier

Set the opacity of a color with the slash modifier on the color utility (`bg-blue-500/50`). It works with theme colors, arbitrary values and CSS variables, but not with `inherit`: `bg-inherit/50` gives an invalid color.

**Incorrect (`opacity-50` also fades the text and all children):**

```html
<div class="bg-blue-500 opacity-50">Hard to read</div>
```

**Correct (only the background is transparent):**

```html
<div class="bg-blue-500/50">Readable text</div>
<p class="text-black/75">Muted text</p>
```

**With CSS variables and arbitrary values:**

```html
<div class="bg-(--brand-color)/50">Custom property</div>
<div class="bg-blue-500/[0.42]">Arbitrary opacity</div>
```

There are no `bg-opacity-*` or `text-opacity-*` utilities. In your own CSS, use `--alpha(var(--color-blue-500) / 50%)`.

Reference: [Adjusting opacity](https://tailwindcss.com/docs/colors#adjusting-opacity)
