---
title: Maintain Logical Heading Hierarchy
impact: HIGH
impactDescription: screen reader users can move from heading to heading and understand the structure
tags: access, headings, hierarchy, navigation, wcag
---

## Maintain Logical Heading Hierarchy

Screen reader users move through a page by its headings. Choose the level from the structure, not from the font size, and do not skip a level on the way down.

**Incorrect (levels chosen by size, and a heading that is not one):**

```html
<h1>Company Website</h1>
<h3>Our Products</h3>
<h5>Pricing</h5>
<div class="section-title">Services</div>
<!-- "Services" is missing from the list of headings -->
```

**Correct (each level is one step below its parent):**

```html
<h1>Company Website</h1>

<h2>Our Products</h2>
<h3>Enterprise</h3>
<h4>Pricing</h4>
<h3>Small Business</h3>

<h2>Services</h2>
```

- It is correct to go up more than one level, for example from `h4` to the `h2` of the next section.
- WAI advises against skipped levels, but a skipped level alone is not a WCAG failure. Text that looks like a heading and is not marked up as one is a failure of 1.3.1.
- For a different size, change the CSS and keep the level.

Reference: [WAI headings tutorial](https://www.w3.org/WAI/tutorials/page-structure/headings/) · [WCAG 2.2 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html)
