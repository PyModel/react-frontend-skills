---
title: Establish a Clear Primary Action per Task Context
impact: MEDIUM
impactDescription: users see what to do next
tags: layout, cta, buttons, ux, decisions
---

## Establish a Clear Primary Action per Task Context

Give the next step of a task the primary button style, and give the alternatives a weaker one. This applies to one form, dialog or section. A dashboard can have several, one in each independent part.

**Incorrect (four equal buttons):**

```html
<section class="hero">
  <h1>Invoices without spreadsheets</h1>
  <a class="btn-primary" href="/signup">Start free trial</a>
  <a class="btn-primary" href="/demo">Book a demo</a>
  <a class="btn-primary" href="/sales">Contact sales</a>
  <a class="btn-primary" href="/pricing">View pricing</a>
</section>
```

**Correct (one primary, the others are weaker or elsewhere):**

```html
<section class="hero">
  <h1>Invoices without spreadsheets</h1>
  <a class="btn-primary" href="/signup">Start free trial</a>
  <a class="btn-link" href="/pricing">View pricing</a>
</section>
```

- Name the action: "Save invoice", not "OK" or "Submit".
- Avoid a disabled primary button. It does not say what is missing. Let the user submit, and show the errors.

Reference: [Atlassian - one primary call to action](https://atlassian.design/components/button/usage) · [GOV.UK button](https://design-system.service.gov.uk/components/button/)
