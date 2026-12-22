---
title: Use Correct Input Types and inputmode
impact: MEDIUM
impactDescription: phones show the keyboard that fits the data
tags: form, input-types, inputmode, mobile, html
---

## Use Correct Input Types and inputmode

The `type` and `inputmode` attributes select the keyboard on a phone. `type="email"` and `type="url"` also validate the value.

**Incorrect (a full keyboard for a code, and a spin button for a card number):**

```html
<label for="code">Code from the text message</label>
<input id="code" name="code" type="text">

<label for="card">Card number</label>
<input id="card" name="card" type="number">
```

**Correct (digits keyboard, value kept as text):**

```html
<label for="code">Code from the text message</label>
<input id="code" name="code" inputmode="numeric" autocomplete="one-time-code">

<label for="card">Card number</label>
<input id="card" name="card" inputmode="numeric" autocomplete="cc-number">
```

| Data | Use |
|---|---|
| Email, phone, web address | `type="email"`, `type="tel"`, `type="url"` |
| Code, card or account number | `inputmode="numeric"` |
| Price or other decimal | `inputmode="decimal"` |
| Quantity that a user increases or decreases | `type="number"` |
| Search field | `type="search"` with `enterkeyhint="search"` |

`type="number"` is for quantities. It removes the leading zeros when the value becomes a number, and the arrow keys change the value.

Reference: [web.dev - payment and address forms](https://web.dev/articles/payment-and-address-form-best-practices) · [MDN inputmode](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode)
