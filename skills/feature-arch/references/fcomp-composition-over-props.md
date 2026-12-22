---
title: Prefer Composition Over Prop Drilling
impact: MEDIUM-HIGH
impactDescription: a layout does not change when a feature in it needs new data
tags: fcomp, composition, children, slots
---

## Prefer Composition Over Prop Drilling

A layout that passes `user` and `cart` down knows about both features. Give the layout slots, `children` or named props of type `ReactNode`, and let the page fill them.

**Incorrect (layout and header carry data that they do not use):**

```typescript
function Layout({ user, cart, children }: { user: User; cart: Cart; children: ReactNode }) {
  return (
    <>
      <Header user={user} cart={cart} />
      <main>{children}</main>
    </>
  )
}

function Header({ user, cart }: { user: User; cart: Cart }) {
  return (
    <header>
      <UserMenu user={user} />
      <CartIcon count={cart.items.length} />
    </header>
  )
}
```

**Correct (the layout has a slot):**

```typescript
function Layout({ actions, children }: { actions: ReactNode; children: ReactNode }) {
  return (
    <>
      <header>{actions}</header>
      <main>{children}</main>
    </>
  )
}

function ShopPage({ user, cart }: { user: User; cart: Cart }) {
  return (
    <Layout
      actions={
        <>
          <UserMenu user={user} />
          <CartIcon count={cart.items.length} />
        </>
      }
    >
      <ProductGrid />
    </Layout>
  )
}
```

**When the slot needs data from inside,** use a function, for example `renderRow={(user) => <UserRow user={user} />}` in a table.

One or two levels of props are fine: they show where the data goes.

Reference: [React - before you use context](https://react.dev/learn/passing-data-deeply-with-context#before-you-use-context)
