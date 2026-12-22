---
title: Pass Refs Through Composable Components
impact: HIGH
impactDescription: focus, form libraries and custom triggers need the DOM element
tags: arch, ref, refs, composition, forms
---

## Pass Refs Through Composable Components

A component that wraps a shadcn/ui component must let `ref` reach the element. React Hook Form focuses the first invalid field through it, and a popover or menu positions itself on it. `ref` is a regular prop: accept the element's props and spread them.

**Incorrect (`ref` is not a prop of SearchInput, so the parent cannot focus the input):**

```tsx
function SearchInput({ onSearch }: { onSearch: (query: string) => void }) {
  return <Input onKeyDown={(e) => e.key === "Enter" && onSearch(e.currentTarget.value)} />
}

function SearchForm() {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <>
      <SearchInput ref={inputRef} onSearch={handleSearch} />
      <Button onClick={() => inputRef.current?.focus()}>Search again</Button>
    </>
  )
}
```

**Correct (element props, including `ref`, reach the Input):**

```tsx
interface SearchInputProps extends React.ComponentProps<"input"> {
  onSearch: (query: string) => void
}

function SearchInput({ onSearch, onKeyDown, ...props }: SearchInputProps) {
  return (
    <Input
      {...props}
      onKeyDown={(e) => {
        onKeyDown?.(e) // The wrapper uses this prop too: call the caller's handler
        if (e.key === "Enter") onSearch(e.currentTarget.value)
      }}
    />
  )
}

function SearchForm() {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <>
      <SearchInput ref={inputRef} onSearch={handleSearch} aria-label="Search" />
      <Button onClick={() => inputRef.current?.focus()}>Search again</Button>
    </>
  )
}
```

Do this for every wrapper around an input, and for every component that you pass to `asChild` or `render`.

Reference: [React - ref as a prop](https://react.dev/blog/2024/12/05/react-19#ref-as-a-prop)
