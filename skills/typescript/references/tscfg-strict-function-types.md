---
title: Declare Callbacks as Function Properties, Not Methods
impact: MEDIUM-HIGH
impactDescription: strictFunctionTypes checks function types soundly but leaves method syntax bivariant
tags: tscfg, strict, strictFunctionTypes, variance, callbacks
---

## Declare Callbacks as Function Properties, Not Methods

`strict` is on by default and includes `strictFunctionTypes`: a callback must accept every value that the caller can pass. The check applies to function types, not to parameters declared with method syntax. A callback member written as a method is still checked bivariantly and accepts an unsafe handler. Do not turn `strict` or `strictFunctionTypes` off.

**Incorrect (method syntax accepts a handler that cannot handle every event):**

```typescript
interface Listener {
  onEvent(event: Event): void
}

const listener: Listener = {
  // Compiles, but a keyboard event has no clientX
  onEvent: (event: MouseEvent) => console.log(event.clientX.toFixed(0)),
}
```

**Correct (function property, the unsafe handler is rejected):**

```typescript
interface Listener {
  onEvent: (event: Event) => void
}

const unsafe: Listener = {
  // @ts-expect-error a MouseEvent handler cannot accept every Event
  onEvent: (event: MouseEvent) => console.log(event.clientX),
}

const listener: Listener = {
  onEvent: (event) => {
    if (event instanceof MouseEvent) console.log(event.clientX)
  },
}
```

React prop types follow the same rule: write `onSelect: (item: Item) => void`, not `onSelect(item: Item): void`.

Reference: [strictFunctionTypes](https://www.typescriptlang.org/tsconfig/#strictFunctionTypes) · [typescript-eslint method-signature-style](https://typescript-eslint.io/rules/method-signature-style/)
