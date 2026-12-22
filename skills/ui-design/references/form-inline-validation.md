---
title: Validate a Field When the User Leaves It
impact: MEDIUM
impactDescription: users see an error near the field, but not while they still type
tags: form, validation, inline, ux, errors
---

## Validate a Field When the User Leaves It

An error during the first typing is premature: the value is not complete yet. An error only after the submit makes the user go back. Validate on blur, check again on each change while an error is visible, and validate everything on submit.

**Incorrect (the email is "wrong" from the first letter):**

```javascript
emailInput.addEventListener('input', () => {
  showValidity(emailInput)
})
```

**Correct (late for a new error, early for its removal):**

```javascript
// Without this, the browser shows its own bubble and sends no submit event for an invalid form
form.noValidate = true

emailInput.addEventListener('blur', () => {
  // An empty field is not an error before the submit
  if (emailInput.value !== '') showValidity(emailInput)
})

emailInput.addEventListener('input', () => {
  if (emailInput.getAttribute('aria-invalid') === 'true') showValidity(emailInput)
})

form.addEventListener('submit', (event) => {
  if (form.checkValidity()) return
  event.preventDefault()
  fields.forEach(showValidity)
  fields.find((field) => !field.validity.valid)?.focus()
})
```

With React Hook Form, `mode: "onTouched"` is the nearest. It also reports an empty required field on blur, and after the first blur it validates each change. `mode: "onBlur"` keeps the error visible until the next blur. For styles only, `:user-invalid` matches after the user has interacted with the field.

A short form can validate only on submit. That is the default of React Hook Form and of the GOV.UK pattern.

Reference: [Baymard - inline validation](https://baymard.com/blog/inline-form-validation) · [NN/g - errors in forms](https://www.nngroup.com/articles/errors-forms-design-guidelines/)
