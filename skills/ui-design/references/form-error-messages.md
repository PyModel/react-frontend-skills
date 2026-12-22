---
title: Write Actionable Error Messages
impact: MEDIUM-HIGH
impactDescription: users know which field is wrong and how to correct it
tags: form, errors, messages, wcag, validation
---

## Write Actionable Error Messages

Say what is wrong and how to correct it, in text, next to the field. Connect the text to the field, so that a screen reader reads both.

**Incorrect (does not say what to change, and is not connected):**

```html
<label for="password">Password</label>
<input id="password" name="password" type="password" autocomplete="new-password">
<div class="error">Invalid input</div>
```

**Correct (specific, and part of the field):**

```html
<label for="password">Password</label>
<input
  id="password"
  name="password"
  type="password"
  autocomplete="new-password"
  aria-invalid="true"
  aria-describedby="password-error"
>
<p id="password-error" class="error">Use at least 12 characters. You entered 7.</p>
```

| Instead of | Write |
|---|---|
| Invalid input | Enter a date after today, for example 14 March 2027 |
| This field is required | Enter your phone number, so that the driver can call you |
| Error 422 | We could not save the order. The delivery date is no longer available |

- Add `role="alert"` to a message that a script adds. Otherwise a screen reader stays silent until the user returns to the field.
- Keep what the user typed.
- Do not blame the user, and do not show codes.
- On a sign-in or reset form, do not say if the account exists. WCAG 3.3.3 allows this exception for security.

Reference: [WCAG 2.2 Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html) · [GOV.UK error message](https://design-system.service.gov.uk/components/error-message/) · [NN/g - errors in forms](https://www.nngroup.com/articles/errors-forms-design-guidelines/)
