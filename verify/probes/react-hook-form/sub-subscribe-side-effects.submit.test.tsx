import { useEffect, useRef } from 'react'
import { expect, test, vi } from 'vitest'
import { useForm } from 'react-hook-form'
import { fireEvent, render, waitFor } from '@testing-library/react'
import { type, wait } from './harness'

type Values = { title: string }

const DELAY = 200

const submitWithPendingSave = async (clearOnSubmit: boolean) => {
  const save = vi.fn()
  const onSubmit = vi.fn()
  function Form() {
    const { register, handleSubmit, subscribe } = useForm<Values>({ defaultValues: { title: '' } })
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
    useEffect(() => subscribe({
      formState: { values: true },
      callback: ({ values }) => {
        clearTimeout(timer.current)
        timer.current = setTimeout(() => save(values), DELAY)
      },
    }), [subscribe])
    const submit = handleSubmit((values) => {
      if (clearOnSubmit) clearTimeout(timer.current)
      onSubmit(values)
    })
    return <form onSubmit={submit}><input aria-label="Title" {...register('title')} /></form>
  }
  const view = render(<Form />)
  await type(view.getByLabelText('Title'), 'a')
  fireEvent.submit(view.container.querySelector('form')!)
  await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
  await wait(DELAY * 2)
  view.unmount()
  return save.mock.calls.length
}

test('a pending draft save runs after the submit unless the submit clears it', async () => {
  expect(await submitWithPendingSave(false)).toBe(1)
  expect(await submitWithPendingSave(true)).toBe(0)
})
