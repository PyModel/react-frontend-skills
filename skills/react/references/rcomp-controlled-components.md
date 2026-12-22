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
  const [name, setName] = useState('John')

  return (
    <form action={() => saveName(name)}>
      <input value={name} onChange={e => setName(e.target.value)} />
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
      <input name="name" defaultValue="John" />
      <button>Submit</button>
    </form>
  )
}
```

**Correct (controlled when the UI reacts to every keystroke):**

```typescript
function ValidatedForm() {
  const [email, setEmail] = useState('')
  const isValid = email.includes('@')

  return (
    <form>
      <input
        value={email}
        onChange={e => setEmail(e.target.value)}
        className={isValid ? '' : 'error'}
      />
      {!isValid && <span>Enter valid email</span>}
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
| Third-party form library | Check library docs |
| Maximum simplicity | Uncontrolled |
| Programmatic value changes | Controlled |
