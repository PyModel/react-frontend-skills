import { expect, test, vi } from 'vitest'
import { useForm } from 'react-hook-form'
import { fireEvent, render } from '@testing-library/react'
import { settle, type } from './harness'

const submitAfterHiding = async (shouldUnregister: boolean) => {
  const onValid = vi.fn()
  function Form({ business }: { business: boolean }) {
    const { register, handleSubmit } = useForm<{ name: string; company?: string }>({ defaultValues: { name: 'Ada' } })
    return (
      <form onSubmit={handleSubmit(onValid)}>
        <input {...register('name')} />
        {business && <input {...register('company', { shouldUnregister })} />}
      </form>
    )
  }
  const view = render(<Form business />)
  await type(view.container.querySelectorAll('input')[1], 'ACME')
  view.rerender(<Form business={false} />)
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  view.unmount()
  return onValid.mock.calls[0][0]
}

test('a hidden field is still submitted unless it unregisters', async () => {
  expect(await submitAfterHiding(false)).toEqual({ name: 'Ada', company: 'ACME' })
  expect(await submitAfterHiding(true)).toEqual({ name: 'Ada' })
})
