---
title: Place Labels Above Input Fields
impact: MEDIUM-HIGH
impactDescription: the label stays visible, connected and readable on a phone
tags: form, labels, layout, ux, accessibility
---

## Place Labels Above Input Fields

Give each field a visible label above it. The label and the field then use the full width, also on a phone. A placeholder is not a label: it disappears when the user types.

**Incorrect (placeholder as label, and a label that is not connected):**

```html
<input type="email" name="email" placeholder="Email address">

<div class="row">
  <label>Phone</label>
  <input type="tel" name="phone">
</div>
```

**Correct (visible, above, connected with `for` and `id`):**

```html
<style>
  .field {
    display: grid;
    gap: 0.5rem;
  }
</style>

<div class="field">
  <label for="email">Email address</label>
  <p id="email-hint">We send the receipt to this address.</p>
  <input id="email" name="email" type="email" autocomplete="email" aria-describedby="email-hint">
</div>
```

- Put a format example in a hint below the label, not in the placeholder.
- A click on a connected label moves the focus to the field, which makes the target larger.
- Checkboxes and radio buttons have the label after the control.
- A search field with a visible search button can use an `aria-label`.

Reference: [GOV.UK text input](https://design-system.service.gov.uk/components/text-input/) · [web.dev - sign-in forms](https://web.dev/articles/sign-in-form-best-practices)
