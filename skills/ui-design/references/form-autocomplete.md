---
title: Enable Browser Autocomplete with Correct Attributes
impact: MEDIUM-HIGH
impactDescription: the browser and password manager fill the field, and users type less
tags: form, autocomplete, autofill, wcag, html
---

## Enable Browser Autocomplete with Correct Attributes

Add an `autocomplete` value to each field that asks for data about the user. WCAG 1.3.5 (level AA) requires it for the purposes that the HTML standard lists. Do not switch autofill off.

**Incorrect (off, or a value for different data):**

```html
<label for="email">Email</label>
<input id="email" name="email" type="email" autocomplete="off">

<label for="address">Address</label>
<input id="address" name="address" autocomplete="name">
```

**Correct (the standard value for each field):**

```html
<label for="name">Full name</label>
<input id="name" name="name" autocomplete="name">

<label for="email">Email</label>
<input id="email" name="email" type="email" autocomplete="email">

<label for="address">Street address</label>
<textarea id="address" name="address" autocomplete="shipping street-address"></textarea>
```

**Values that are often forgotten or wrong:**

| Field | Value |
|---|---|
| Password on the sign-in form | `current-password` |
| Password on the sign-up or reset form | `new-password` |
| Code from an SMS, email or authenticator app | `one-time-code` |
| City, state or province | `address-level2`, `address-level1` |
| Card number, expiry, security code | `cc-number`, `cc-exp`, `cc-csc` |

Use one field for the full name, unless you must store the parts. In React the attribute is `autoComplete`.

Reference: [MDN autocomplete](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete) · [WCAG 2.2 Identify Input Purpose](https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose.html) · [web.dev - address forms](https://web.dev/articles/payment-and-address-form-best-practices)
