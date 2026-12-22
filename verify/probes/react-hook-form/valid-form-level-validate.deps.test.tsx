import { useEffect } from 'react'
import { expect, test, vi } from 'vitest'
import { useForm } from 'react-hook-form'
import { fireEvent, render } from '@testing-library/react'
import { settle, type } from './harness'

type Values = { password: string; confirm: string }

test('an error from setError in an effect does not stop the submit', async () => {
  const onValid = vi.fn()
  function Form() {
    const { register, watch, setError, handleSubmit } = useForm<Values>({ defaultValues: { password: '', confirm: '' } })
    const [password, confirm] = watch(['password', 'confirm'])
    useEffect(() => { if (password !== confirm) setError('confirm', { message: 'No match' }) }, [password, confirm, setError])
    return <form onSubmit={handleSubmit(onValid)}><input {...register('password')} /><input {...register('confirm')} /></form>
  }
  const view = render(<Form />)
  await type(view.container.querySelectorAll('input')[0], 'a')
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  expect(onValid).toHaveBeenCalledTimes(1)
})

test('a field validate stops the submit, and deps clears its error when the other field changes', async () => {
  for (const deps of ['confirm', undefined] as const) {
    const onValid = vi.fn()
    function Form() {
      const { register, handleSubmit, formState: { errors } } = useForm<Values>({ defaultValues: { password: 'a', confirm: 'ab' } })
      return (
        <form onSubmit={handleSubmit(onValid)}>
          <input {...register('password', { deps })} />
          <input {...register('confirm', { validate: (value, values) => value === values.password || 'No match' })} />
          <p>{errors.confirm?.message ?? 'none'}</p>
        </form>
      )
    }
    const view = render(<Form />)
    await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
    expect(onValid).not.toHaveBeenCalled()
    expect(view.container.querySelector('p')!.textContent).toBe('No match')
    await type(view.container.querySelectorAll('input')[0], 'ab')
    expect(view.container.querySelector('p')!.textContent).toBe(deps ? 'none' : 'No match')
    view.unmount()
  }
})
