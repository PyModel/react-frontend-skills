---
title: Avoid Large Unions of Object Types
impact: MEDIUM
impactDescription: members are compared pairwise when a union is reduced
tags: type, unions, compilation, performance, base-types
---

## Avoid Large Unions of Object Types

An argument is compared with the members of a union parameter, and removing redundant members compares them pairwise. A union of dozens of object types can become a real compile-time cost. When a function needs only the common fields, accept a base interface.

**Incorrect (each call is checked against every member):**

```typescript
interface ClickEvent { type: 'click'; at: Date; x: number }
interface KeyEvent { type: 'key'; at: Date; key: string }
interface ScrollEvent { type: 'scroll'; at: Date; delta: number }

// ...and dozens more members
type AppEvent = ClickEvent | KeyEvent | ScrollEvent

function logEvent(event: AppEvent): void {
  console.log(event.type, event.at)
}
```

**Correct (one comparison with the base type):**

```typescript
interface BaseEvent { type: string; at: Date }

interface ClickEvent extends BaseEvent { type: 'click'; x: number }
interface KeyEvent extends BaseEvent { type: 'key'; key: string }
interface ScrollEvent extends BaseEvent { type: 'scroll'; delta: number }

function logEvent(event: BaseEvent): void {
  console.log(event.type, event.at)
}
```

**Unions to keep:**
- Unions of string or number literals (`'draft' | 'published'`): cheap, even with hundreds of members
- Discriminated unions where the code switches on the tag and needs exhaustiveness

**Template literal unions multiply.** Each placeholder multiplies the member count, and past 100,000 members the compiler stops with TS2590:

```typescript
type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'

// @ts-expect-error TS2590: the union type is too complex to represent
type SixDigitCode = `${Digit}${Digit}${Digit}${Digit}${Digit}${Digit}`

// Check long patterns at runtime and brand the result instead
declare const brand: unique symbol
type VerifiedCode = string & { readonly [brand]: 'VerifiedCode' }
```

Reference: [TypeScript Performance Wiki](https://github.com/microsoft/TypeScript/wiki/Performance#preferring-base-types-over-unions)
