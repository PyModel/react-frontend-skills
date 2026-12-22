---
title: Use React Hook Form with shadcn/ui Forms
impact: HIGH
impactDescription: every field gets a linked label, an invalid state and an announced error
tags: form, react-hook-form, validation, field, integration
---

## Use React Hook Form with shadcn/ui Forms

Build a form from React Hook Form's `Controller` and shadcn's `Field` components. `data-invalid` on `Field` colors the label, `aria-invalid` marks the control, and `FieldError` renders the message with `role="alert"`; link it with `aria-describedby`. `FormField`, `FormItem` and `FormMessage` are not part of the current styles: their `form` registry item installs no file.

**Incorrect (placeholder instead of label, and the error is not linked or announced):**

```tsx
function LoginForm() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!email.includes("@")) setError("Invalid email")
  }

  return (
    <form onSubmit={handleSubmit}>
      <Input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" />
      {error && <p className="text-red-500">{error}</p>}
      <Button type="submit">Log in</Button>
    </form>
  )
}
```

**Correct (Controller, Field and FieldError):**

```tsx
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const loginSchema = z.object({
  email: z.email({ error: "Enter a valid email address" }),
})

function LoginForm() {
  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "" },
  })

  return (
    // Without noValidate the browser stops an invalid type="email" with its own bubble, and no FieldError shows
    <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Email</FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="email"
                autoComplete="email"
                aria-invalid={fieldState.invalid}
                aria-describedby={fieldState.invalid ? "email-error" : undefined}
              />
              {fieldState.invalid && <FieldError id="email-error" errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Button type="submit">Log in</Button>
      </FieldGroup>
    </form>
  )
}
```

`Select`, `Checkbox`, `Switch` and `RadioGroup` do not take a spread `field`. Pass `value` and `onValueChange`, or `checked` and `onCheckedChange`.

Reference: [shadcn/ui - React Hook Form](https://ui.shadcn.com/docs/forms/react-hook-form)
