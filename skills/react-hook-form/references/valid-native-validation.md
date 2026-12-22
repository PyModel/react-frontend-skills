---
title: Consider Native Validation for Simple Forms
impact: LOW-MEDIUM
impactDescription: the browser shows the messages, without error markup
tags: valid, native-validation, browser, accessibility
---

## Consider Native Validation for Simple Forms

With `shouldUseNativeValidation: true`, React Hook Form still runs your rules, up to the first invalid field, and gives that message to the browser. The browser shows it in its own bubble at the field and moves the focus there. This saves error markup, not validation work. Each rule needs a message string.

**Incorrect (no message: the form does not submit, and the user sees nothing):**

```tsx
function NewsletterForm() {
  const { register, handleSubmit } = useForm({
    defaultValues: { email: '' },
    shouldUseNativeValidation: true,
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input type="email" aria-label="Email" {...register('email', { required: true })} />
      <button>Subscribe</button>
    </form>
  )
}
```

**Correct (each rule has a message):**

```tsx
function NewsletterForm() {
  const { register, handleSubmit } = useForm({
    defaultValues: { email: '' },
    shouldUseNativeValidation: true,
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input type="email" aria-label="Email" {...register('email', { required: 'Enter your email address' })} />
      <button>Subscribe</button>
    </form>
  )
}
```

**When NOT to use:**
- The design needs its own error style: the browser draws the bubble
- `mode: 'onBlur'` or `'onTouched'`: only `onSubmit` and `onChange` are supported
- Controlled components without a real input: the browser needs a DOM element to report on

Reference: [useForm - shouldUseNativeValidation](https://react-hook-form.com/docs/useform)
