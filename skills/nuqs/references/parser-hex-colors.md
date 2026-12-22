---
title: Use parseAsHex for Color Values
impact: LOW
impactDescription: a color in the URL reads as hexadecimal, not as a decimal number
tags: parser, parseAsHex, colors, hexadecimal
---

## Use parseAsHex for Color Values

For a numeric color in the URL, `parseAsHex` writes hexadecimal digits. The state stays a number.

**Incorrect (`?color=16711680` tells the reader nothing):**

```tsx
'use client'
import { useQueryState, parseAsInteger } from 'nuqs'

export default function ColorPicker() {
  const [color, setColor] = useQueryState(
    'color',
    parseAsInteger.withDefault(0xff0000)
  )

  const hexString = color.toString(16).padStart(6, '0')

  return (
    <input
      type="color"
      value={`#${hexString}`}
      onChange={e => setColor(parseInt(e.target.value.slice(1), 16))}
    />
  )
}
```

**Correct (hex in URL):**

```tsx
'use client'
import { useQueryState, parseAsHex } from 'nuqs'

export default function ColorPicker() {
  const [color, setColor] = useQueryState(
    'color',
    parseAsHex.withDefault(0xff0000)
  )
  // URL: ?color=ff0000, state: 16711680

  const hexString = color.toString(16).padStart(6, '0')

  return (
    <input
      aria-label="Color"
      type="color"
      value={`#${hexString}`}
      onChange={e => setColor(parseInt(e.target.value.slice(1), 16))}
    />
  )
}
```

The parser drops leading zero bytes: blue (`0x0000ff`) is `?color=ff`. Keep the `padStart(6, '0')` when you build a CSS color.

Reference: [nuqs parseAsHex](https://nuqs.dev/docs/parsers/built-in#hexadecimal)
