---
title: Lift State Only as High as Necessary
impact: MEDIUM
impactDescription: a keystroke renders one feature instead of the whole page
tags: fstate, lifting, locality, performance
---

## Lift State Only as High as Necessary

Keep state in the closest common parent of the components that use it. Each change renders the component with the state and everything below it.

**Incorrect (search state in the page):**

```typescript
export function ShopPage() {
  const [search, setSearch] = useState('')

  return (
    <>
      <SiteHeader />
      <SearchInput value={search} onChange={setSearch} />
      <ProductGrid search={search} />
      <SiteFooter />
    </>
  )
}
// Header and footer render again for each letter
```

**Correct (search state in the feature):**

```typescript
export function ShopPage() {
  return (
    <>
      <SiteHeader />
      <ProductSearch />
      <SiteFooter />
    </>
  )
}

function ProductSearch() {
  const [search, setSearch] = useState('')

  return (
    <>
      <SearchInput value={search} onChange={setSearch} />
      <ProductGrid search={search} />
    </>
  )
}
```

React Compiler skips the header and footer also in the first version. The second version is still better: the page has no knowledge of the search.

If the search must survive a reload or be shared, put it in the URL.

Reference: [React - sharing state between components](https://react.dev/learn/sharing-state-between-components)
