---
title: Convert Values Where React Hook Form Reads Them
impact: MEDIUM
impactDescription: prevents NaN and strings in numeric form values
tags: integ, transform, valueAsNumber, setValueAs, Controller
---

## Convert Values Where React Hook Form Reads Them

Native inputs hold strings. `register` can convert the value when it reads the input, and the input keeps the text that the user typed. Use `valueAsNumber` for a required number and `setValueAs` for everything else. Both also work with a resolver, which receives the converted value. Convert in the schema instead when a server parses the same `FormData` (see the `zod` skill).

**Incorrect (an optional number that the user empties becomes NaN):**

```tsx
function DiscountInput({ register }: { register: UseFormRegister<PriceValues> }) {
  return <input type="number" step="any" {...register('discount', { valueAsNumber: true })} />
}
```

**Correct (empty means null):**

```tsx
// setValueAs also receives the default value, so handle both types
const toNumberOrNull = (value: string | number | null) =>
  value === '' || value === null ? null : Number(value)

function DiscountInput({ register }: { register: UseFormRegister<PriceValues> }) {
  return <input type="number" step="any" {...register('discount', { setValueAs: toNumberOrNull })} />
}
```

**Correct (a controlled text input: keep the text in local state, store the number):**

```tsx
function PriceInput({ control }: { control: Control<PriceValues> }) {
  const { field } = useController({ name: 'price', control })
  const [text, setText] = useState(String(field.value ?? ''))

  return (
    <input
      inputMode="decimal"
      name={field.name}
      ref={field.ref}
      onBlur={field.onBlur}
      value={text} // Formatting field.value instead would delete the dot of "12."
      onChange={(e) => {
        setText(e.target.value)
        const number = Number(e.target.value)
        field.onChange(e.target.value === '' || Number.isNaN(number) ? null : number)
      }}
    />
  )
}
```

The local text does not follow `reset()`. Remount the input with a new `key` after a reset.

Reference: [Transform and parse](https://react-hook-form.com/advanced-usage/transform-and-parse)
