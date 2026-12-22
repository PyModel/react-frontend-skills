---
title: Use Semantic HTML Elements
impact: CRITICAL
impactDescription: assistive technology gets landmarks, headings and working links from the markup
tags: access, semantic, html, screen-readers
---

## Use Semantic HTML Elements

A `div` tells a screen reader nothing. Semantic elements expose landmarks and headings that users jump between, and links and buttons bring focus and keyboard support.

**Incorrect (no landmarks, no headings, links that Tab cannot reach):**

```html
<div class="header">
  <div class="nav-item" onclick="goHome()">Home</div>
</div>
<div class="main">
  <div class="title">Welcome</div>
  <div class="content">Article content here...</div>
</div>
```

**Correct (the element says what the content is):**

```html
<header>
  <nav aria-label="Main">
    <a href="/">Home</a>
    <a href="/about">About</a>
  </nav>
</header>
<main>
  <article>
    <h1>Welcome</h1>
    <p>Article content here...</p>
  </article>
</main>
```

- `<nav>`, `<main>`, `<aside>` and `<search>` are landmarks. `<header>` and `<footer>` are landmarks only outside `<main>`, `<article>` and `<section>`.
- Use one visible `<main>`, and give each `<nav>` its own label if there is more than one.
- `<a href>` goes somewhere. `<button>` does something.
- `<section>` is a landmark only when it has an accessible name.

Reference: [WAI page regions](https://www.w3.org/WAI/tutorials/page-structure/regions/) · [WCAG 2.2 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html)
