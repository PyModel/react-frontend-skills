---
title: Follow the Test Pyramid
impact: LOW
impactDescription: a failure in a small test points to the cause, and a failure in a large one starts a search
tags: strat, pyramid, distribution, balance
---

## Follow the Test Pyramid

Write each test at the lowest level that can show the behavior. The higher the level, the fewer tests you need, and the slower and less stable each one is.

**Incorrect (each validation rule is checked in the browser):**

```text
e2e/          signup.spec.ts: empty email, invalid email, short password, wrong password, ...
integration/  (none)
unit/         (none)
```

**Correct (each level checks what only it can check):**

```text
unit/         validateSignup.test.ts: every validation rule
integration/  SignupForm.test.tsx: shows the errors, sends the request once
e2e/          signup.spec.ts: a new user can sign up and log in
```

| Question | Level |
|----------|-------|
| Is the calculation or rule correct? | Unit |
| Do the component, its state and its requests work together? | Integration, with Testing Library and MSW |
| Do the browser, server and database work together? | End-to-end, with Playwright |

- When a high-level test finds a bug, reproduce it at a lower level first.
- Delete a high-level test that repeats what lower levels already prove.
- There is no correct ratio. A frontend with little logic has more integration than unit tests.

Reference: [The Practical Test Pyramid, Ham Vocke](https://martinfowler.com/articles/practical-test-pyramid.html)
