---
title: Create Reusable Form Field Components
impact: MEDIUM
impactDescription: label, invalid state and error wiring cannot differ between fields
tags: comp, form, field, reusable, composition
---

## Create Reusable Form Field Components

Put `Controller`, `Field` and the error wiring into one component per control type. A generic `control` and `name` keep the field names type-checked.

**Incorrect (each copy can forget a part: here the second field loses its error):**

```tsx
<FieldGroup>
  <Controller
    name="firstName"
    control={form.control}
    render={({ field, fieldState }) => (
      <Field data-invalid={fieldState.invalid}>
        <FieldLabel htmlFor={field.name}>First name</FieldLabel>
        <Input {...field} id={field.name} aria-invalid={fieldState.invalid} />
        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
      </Field>
    )}
  />
  <Controller
    name="lastName"
    control={form.control}
    render={({ field }) => (
      <Field>
        <FieldLabel htmlFor={field.name}>Last name</FieldLabel>
        <Input {...field} id={field.name} />
      </Field>
    )}
  />
</FieldGroup>
```

**Correct (one text field and one select field; in a Radix project remove `items`, which Radix does not have):**

```tsx
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form"

interface FormFieldProps<T extends FieldValues> {
  control: Control<T>
  name: Path<T>
  label: string
}

function TextField<T extends FieldValues>({
  control,
  name,
  label,
  ...props
}: FormFieldProps<T> & Omit<React.ComponentProps<"input">, "name" | "value" | "onChange" | "onBlur" | "ref">) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          <Input
            {...props}
            {...field}
            id={field.name}
            aria-invalid={fieldState.invalid}
            aria-describedby={fieldState.invalid ? `${field.name}-error` : undefined}
          />
          {fieldState.invalid && <FieldError id={`${field.name}-error`} errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}

function SelectField<T extends FieldValues>({
  control,
  name,
  label,
  options,
}: FormFieldProps<T> & { options: { value: string; label: string }[] }) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          {/* Without items, Base UI shows the value of the selected option, not its label */}
          <Select
            items={options}
            name={field.name}
            value={field.value}
            disabled={field.disabled}
            onValueChange={field.onChange}
          >
            <SelectTrigger
              id={field.name}
              ref={field.ref}
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid}
              aria-describedby={fieldState.invalid ? `${field.name}-error` : undefined}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          {fieldState.invalid && <FieldError id={`${field.name}-error`} errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}

function UserForm() {
  const form = useForm<UserValues>({
    resolver: zodResolver(userSchema),
    defaultValues: { firstName: "", lastName: "", role: "viewer" },
  })

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <TextField control={form.control} name="firstName" label="First name" autoComplete="given-name" />
        <TextField control={form.control} name="lastName" label="Last name" autoComplete="family-name" />
        <SelectField control={form.control} name="role" label="Role" options={roleOptions} />
        <Button type="submit">Save</Button>
      </FieldGroup>
    </form>
  )
}
```

Reference: [shadcn/ui - React Hook Form](https://ui.shadcn.com/docs/forms/react-hook-form)
