---
title: Provide Meaningful Alt Text for Images
impact: CRITICAL
impactDescription: screen reader users get the information or the link target that the image carries
tags: access, alt-text, images, screen-readers, wcag
---

## Provide Meaningful Alt Text for Images

Write the text that would replace the image in this place. An informative image needs its information, an image that is a link or a button needs the action, and a decorative image needs an empty `alt`.

**Incorrect (missing or unhelpful alt text):**

```html
<!-- No alt: the image has no name at all -->
<img src="team-photo.jpg">

<!-- Empty alt on an informative image: the screen reader skips it -->
<img src="chart-q4-revenue.png" alt="">

<!-- The link is announced as "logo", not where it goes -->
<a href="/"><img src="logo.svg" alt="logo"></a>
```

**Correct (the information, the action, or empty):**

```html
<img src="ceo-portrait.jpg" alt="Sarah Chen, CEO of Acme Corp">

<a href="/"><img src="logo.svg" alt="Acme home page"></a>

<img src="divider.svg" alt="">

<!-- Complex image: short alt, and the details as visible text -->
<figure>
  <img src="chart-q4-revenue.png" alt="Q4 revenue by region, bar chart" aria-describedby="chart-details">
  <figcaption id="chart-details">
    Revenue grew from $4.2M to $5.2M. Europe grew most, and Asia did not change.
  </figcaption>
</figure>
```

Keep the text to a short phrase or a sentence, with the most important part first.

Reference: [WAI images tutorial](https://www.w3.org/WAI/tutorials/images/) · [WebAIM alternative text](https://webaim.org/techniques/alttext/)
