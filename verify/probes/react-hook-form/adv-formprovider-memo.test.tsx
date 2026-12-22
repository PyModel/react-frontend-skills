import * as React from 'react'
import { expect, test } from 'vitest'
import { FormProvider, useForm, useFormContext, useFormState } from 'react-hook-form'
import { render } from '@testing-library/react'
import { type } from './harness'

type Values = { email: string }

const childRenders = async ({ hostReads, memo }: { hostReads: boolean; memo: boolean }) => {
  let renders = 0
  function Section() {
    renders++
    return <input {...useFormContext<Values>().register('email')} />
  }
  const Child = memo ? React.memo(Section) : Section
  function Form() {
    const methods = useForm<Values>({ defaultValues: { email: '' } })
    if (hostReads) void methods.formState.isDirty
    return <FormProvider {...methods}><Child /></FormProvider>
  }
  const view = render(<Form />)
  const before = renders
  await type(view.container.querySelector('input')!, 'a')
  view.unmount()
  return renders - before
}

test('when the provider element is memoized, as React Compiler does, context formState goes stale and useFormState does not', async () => {
  const FromContext = () => <p>context {String(useFormContext<Values>().formState.isDirty)}</p>
  const FromHook = () => <p>hook {String(useFormState<Values>().isDirty)}</p>
  const Input = () => <input {...useFormContext<Values>().register('email')} />
  function Form() {
    const methods = useForm<Values>({ defaultValues: { email: '' } })
    void methods.formState.isDirty
    return React.useMemo(() => <FormProvider {...methods}><Input /><FromContext /><FromHook /></FormProvider>, [methods])
  }
  const view = render(<Form />)
  await type(view.container.querySelector('input')!, 'a')
  expect(view.container.textContent).toBe('context falsehook true')
})

test('consumers of the context re-render only when the host reads form state, and memo does not stop it', async () => {
  expect(await childRenders({ hostReads: false, memo: false })).toBe(0)
  expect(await childRenders({ hostReads: true, memo: false })).toBeGreaterThan(0)
  expect(await childRenders({ hostReads: true, memo: true })).toBeGreaterThan(0)
})
