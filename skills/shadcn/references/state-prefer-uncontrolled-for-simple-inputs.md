---
title: Prefer Uncontrolled Components for Simple Inputs
impact: LOW-MEDIUM
impactDescription: no state and no render per keystroke for a value that is read once
tags: state, uncontrolled, controlled, forms, simplicity
---

## Prefer Uncontrolled Components for Simple Inputs

When you need a value only on submit, let the DOM hold it. Give the input a `name` and read `FormData` in the submit handler.

**Incorrect (state and a render per keystroke for a value that is used once):**

```tsx
function SearchForm({ onSearch }: { onSearch: (query: string) => void }) {
  const [query, setQuery] = useState("")

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSearch(query)
      }}
    >
      <Input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search" />
      <Button type="submit">Search</Button>
    </form>
  )
}
```

**Correct (the form holds the value):**

```tsx
function SearchForm({ onSearch }: { onSearch: (query: string) => void }) {
  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        const query = new FormData(event.currentTarget).get("query")
        onSearch(String(query ?? ""))
      }}
    >
      <Input name="query" type="search" aria-label="Search" />
      <Button type="submit">Search</Button>
    </form>
  )
}
```

**Use a controlled input when** the value drives other UI while the user types, such as a counter, a preview or live results. For a form with validation, use React Hook Form (see `form-use-react-hook-form-integration`).

Reference: [React input](https://react.dev/reference/react-dom/components/input#reading-the-input-values-when-submitting-a-form)
