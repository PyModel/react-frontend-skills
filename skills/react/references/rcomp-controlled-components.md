---
title: Choose Controlled vs Uncontrolled Appropriately
impact: LOW-MEDIUM
impactDescription: correct data flow, proper form handling
tags: comp, controlled, uncontrolled, forms
---

## Choose Controlled vs Uncontrolled Appropriately

A controlled input gets its `value` from React state. An uncontrolled input keeps its value in the DOM, and you read it on submit. Choose based on whether the UI must react to every change.

**Incorrect (state and a render per keystroke for a value read only on submit):**

```typescript
function SimpleForm() {
  const [name, setName] = useState('')

  return (
    <form action={() => saveName(name)}>
      <label>Name <input value={name} onChange={e => setName(e.target.value)} /></label>
      <button>Submit</button>
    </form>
  )
}
```

**Correct (uncontrolled when only the submitted value matters):**

```typescript
function SimpleForm() {
  return (
    <form action={formData => saveName(String(formData.get('name')))}>
      <label>Name <input name="name" /></label>
      <button>Submit</button>
    </form>
  )
}
// The action resets the field to defaultValue: in an edit form, pass the saved value
```

**Correct (controlled when the UI reacts to every keystroke):**

```typescript
function ValidatedForm() {
  const [email, setEmail] = useState('')
  const isValid = email.includes('@')
  const showError = email !== '' && !isValid

  return (
    <form action={() => saveEmail(email)}>
      <label>
        Email
        <input value={email} onChange={e => setEmail(e.target.value)} aria-invalid={showError} />
      </label>
      {showError && <span role="status">Enter a valid email</span>}
      <button disabled={!isValid}>Submit</button>
    </form>
  )
}
// Always pass a string: value={undefined} makes the input uncontrolled
```

**Decision guide:**
| Need | Use |
|------|-----|
| Submit-only validation | Uncontrolled |
| Real-time validation | Controlled |
| Conditional UI based on value | Controlled |
| Programmatic value changes | Controlled |
