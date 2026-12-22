---
title: Format Content for Scanning
impact: MEDIUM
impactDescription: users find the relevant part without reading everything
tags: layout, scanning, reading, headings, ux
---

## Format Content for Scanning

Most users scan a page. In a block of plain text they read the first lines, then only the start of the lines below, which looks like an F. NN/g calls this pattern bad for users and businesses: they miss what is at the right and further down. Do not design for the F. Prevent it with formatting.

**Incorrect (a wall of text, with the important fact at the end of a line):**

```html
<h2>Shipping</h2>
<p>
  We work with several carriers and always try to send your order as fast as we can. Orders that we
  receive on a weekday are normally packed on the same day, if they arrive before 14:00. Delivery
  takes two days in most regions, and it is free above $50. You can return items for 30 days.
</p>
```

**Correct (headings and short points that start with the key words):**

```html
<h2>Shipping and returns</h2>
<h3>Two-day delivery in most regions</h3>
<ul>
  <li><strong>Same-day packing</strong> for orders before 14:00 on weekdays</li>
  <li><strong>Free shipping</strong> above $50</li>
</ul>
<h3>30 days to return</h3>
<p>Start a return from your order page.</p>
```

- Put the most important point in the first two paragraphs.
- Write headings that say what the section contains.
- Start headings, list items and links with the words that carry the information.

Reference: [NN/g - F-shaped pattern](https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/)
