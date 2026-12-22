---
title: Use the System Font When the Brand Does Not Need One
impact: LOW-MEDIUM
impactDescription: no font request, no hidden text and no swap
tags: typo, system-fonts, performance, loading, css
---

## Use the System Font When the Brand Does Not Need One

A system font is already on the device, so it costs no download. Use it for tools, dashboards and form controls. Keep a web font for the text where the brand matters.

**Incorrect (form controls do not inherit the font, and the page loads one for the whole UI):**

```css
body {
  font-family: "Brand", sans-serif;
}
/* Buttons and inputs still use the browser's small default font */
```

**Correct (system font for the UI, brand font for headings):**

```css
body {
  font-family: system-ui, sans-serif;
}

button,
input,
select,
textarea {
  font: inherit;
}

h1,
h2 {
  font-family: "Brand", system-ui, sans-serif;
}
```

`system-ui` gives San Francisco, Segoe UI or Roboto. A list with `-apple-system` and `BlinkMacSystemFont` is no longer necessary. For code, use `ui-monospace, monospace`. For long paragraphs, use `sans-serif`: the UI font of some systems, for example Chinese Windows, can draw Latin text badly.

Reference: [MDN font-family](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-family) · [web.dev - font best practices](https://web.dev/articles/font-best-practices)
