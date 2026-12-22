---
title: Use Zod for Schema Validation
impact: HIGH
impactDescription: one schema gives the validation, the messages and the TypeScript types
tags: form, zod, validation, typescript, schema
---

## Use Zod for Schema Validation

Define the form in a Zod schema and pass it to `zodResolver`. When the schema changes a type, for example `string` to `number`, the form holds the input type and `onSubmit` receives the output type.

**Incorrect (no types, and the checks run only after a submit that React Hook Form considers valid):**

```tsx
function RegistrationForm() {
  const form = useForm()

  const onSubmit = (data: any) => {
    if (!data.email?.includes("@")) form.setError("email", { message: "Invalid email" })
    if (data.age < 18) form.setError("age", { message: "Must be 18 or older" })
  }

  return <form onSubmit={form.handleSubmit(onSubmit)}>{/* ... */}</form>
}
```

**Correct (schema, resolver, input and output types):**

```tsx
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"

const registrationSchema = z.object({
  email: z.email({ error: "Enter a valid email address" }),
  // An empty input is "", which coerces to 0 and fails min()
  age: z.coerce.number<string>({ error: "Enter a number" }).min(18, { error: "You must be 18 or older" }),
  website: z.httpUrl({ error: "Enter an http or https URL" }).or(z.literal("")), // z.url() accepts javascript:
})

type RegistrationInput = z.input<typeof registrationSchema> // age: string
type RegistrationValues = z.output<typeof registrationSchema> // age: number

function RegistrationForm() {
  const form = useForm<RegistrationInput, unknown, RegistrationValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { email: "", age: "", website: "" },
  })

  const onSubmit = (data: RegistrationValues) => registerUser(data)

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <Controller
          name="age"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Age</FieldLabel>
              <Input
                {...field}
                id={field.name}
                inputMode="numeric"
                aria-invalid={fieldState.invalid}
                aria-describedby={fieldState.invalid ? "age-error" : undefined}
              />
              {fieldState.invalid && <FieldError id="age-error" errors={[fieldState.error]} />}
            </Field>
          )}
        />
        {/* email and website follow the same shape */}
        <Button type="submit">Register</Button>
      </FieldGroup>
    </form>
  )
}
```

Validate again on the server with the same schema: a client check protects nobody.

Reference: [shadcn/ui - React Hook Form](https://ui.shadcn.com/docs/forms/react-hook-form) · [Zod](https://zod.dev/api)
