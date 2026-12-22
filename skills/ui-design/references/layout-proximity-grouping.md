---
title: Group Related Elements with Proximity
impact: MEDIUM
impactDescription: users see which label, field and hint belong together
tags: layout, proximity, gestalt, grouping, ux
---

## Group Related Elements with Proximity

People see elements that are close together as one group. Make the space inside a group clearly smaller than the space between groups. `gap` on two nested containers does this without margins on each element.

**Incorrect (equal space: the label could belong to the field above it):**

```css
.form label,
.form input,
.form .hint {
  display: block;
  margin-bottom: 24px;
}
```

**Correct (small gap inside the field, large gap between fields):**

```css
.form {
  display: grid;
  gap: 32px;
}

.field {
  display: grid;
  gap: 8px;
}
```

```html
<form class="form">
  <div class="field">
    <label for="name">Name</label>
    <input id="name" name="name" autocomplete="name">
  </div>
  <div class="field">
    <label for="email">Email</label>
    <input id="email" name="email" type="email" autocomplete="email">
  </div>
</form>
```

- Put a heading closer to the text below it than to the text above it.
- Check the groups again on a phone, where columns become rows.

Reference: [NN/g - proximity](https://www.nngroup.com/articles/gestalt-proximity/)
