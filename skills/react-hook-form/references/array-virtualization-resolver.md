---
title: Validate Virtualized Field Arrays with a Resolver
impact: MEDIUM
impactDescription: catches invalid rows that are not mounted
tags: array, useFieldArray, virtualization, resolver
---

## Validate Virtualized Field Arrays with a Resolver

A virtualizer unmounts the rows outside the viewport. With the default `shouldUnregister: false` their values stay in the form, with or without `FormProvider`. But rules passed to `register` run only for mounted inputs, so an invalid row that the user scrolled away passes validation. Validate the values with a schema resolver.

**Incorrect (rows outside the viewport skip `required`):**

```tsx
function QuantityRow({ register, index }: { register: UseFormRegister<InventoryValues>; index: number }) {
  return <input aria-label={`SKU ${index + 1}`} {...register(`items.${index}.sku`, { required: 'Enter a SKU' })} />
}
```

**Correct (the schema checks every row):**

```tsx
import { useVirtualizer } from '@tanstack/react-virtual'

const schema = z.object({
  items: z.array(z.object({ sku: z.string().min(1, 'Enter a SKU') })),
})
type InventoryValues = z.infer<typeof schema>

function InventoryForm({ items }: { items: InventoryValues['items'] }) {
  const parentRef = useRef<HTMLDivElement>(null)
  const { control, register, handleSubmit, formState: { errors } } = useForm<InventoryValues>({
    resolver: zodResolver(schema),
    defaultValues: { items },
  })
  const { fields } = useFieldArray({ control, name: 'items' })
  const virtualizer = useVirtualizer({
    count: fields.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 48,
  })

  // Focus cannot reach an unmounted input: scroll to the first invalid row
  const onInvalid = (errors: FieldErrors<InventoryValues>) => {
    const index = fields.findIndex((_, i) => errors.items?.[i])
    if (index !== -1) virtualizer.scrollToIndex(index)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)}>
      <div ref={parentRef} style={{ height: 480, overflow: 'auto' }}>
        <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
          {virtualizer.getVirtualItems().map(({ index, start }) => {
            const error = errors.items?.[index]?.sku
            return (
              <div key={fields[index]?.id} style={{ position: 'absolute', top: 0, transform: `translateY(${start}px)` }}>
                <input aria-label={`SKU ${index + 1}`} aria-invalid={!!error} {...register(`items.${index}.sku`)} />
                {error && <span role="alert">{error.message}</span>}
              </div>
            )
          })}
        </div>
      </div>
      <button>Save</button>
    </form>
  )
}
```

Reference: [Virtualized lists](https://react-hook-form.com/advanced-usage/virtualized-lists)
