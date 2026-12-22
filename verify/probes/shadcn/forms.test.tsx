import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, type UseFormReturn } from 'react-hook-form'
import { afterEach, expect, test } from 'vitest'
import { z } from 'zod'

afterEach(cleanup)
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 10))
const settle = (run: () => void = () => {}) => act(async () => { run(); await wait() })
const type = (element: Element, value: string) => settle(() => { fireEvent.input(element, { target: { value } }) })
const blur = (element: Element) => settle(() => { fireEvent.blur(element) })

type Values = { name: string }
const schema = z.object({ name: z.string().min(3, { error: 'short' }) })
let form: UseFormReturn<Values>

function Form({ mode, onSubmit = () => {} }: { mode?: 'onBlur' | 'onTouched' | 'onSubmit'; onSubmit?: () => void | Promise<void> }) {
  form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: '' }, mode })
  const { errors, isSubmitted } = form.formState
  return <form onSubmit={form.handleSubmit(onSubmit)}><input {...form.register('name')} /><p>{errors.name?.message ?? 'none'}</p><i>{String(isSubmitted)}</i></form>
}
const input = () => screen.getByRole<HTMLInputElement>('textbox')
const shown = () => document.querySelector('p')!.textContent
const submit = () => settle(() => { fireEvent.submit(document.querySelector('form')!) })

test('before the first submit, onBlur keeps the error while the user corrects it; onTouched clears it', async () => {
  const run = async (mode: 'onBlur' | 'onTouched') => {
    const { unmount } = render(<Form mode={mode} />)
    await type(input(), 'a')
    const typing = shown()
    await blur(input())
    const left = shown()
    await type(input(), 'abcd')
    const corrected = shown()
    unmount()
    return [typing, left, corrected]
  }
  expect(await run('onBlur')).toEqual(['none', 'short', 'short'])
  expect(await run('onTouched')).toEqual(['none', 'short', 'none'])
})

test('a manual error is lost when mode onBlur runs the resolver on blur; the default mode keeps it', async () => {
  const run = async (mode: 'onBlur' | 'onSubmit') => {
    const { unmount } = render(<Form mode={mode} />)
    await type(input(), 'taken')
    await settle(() => form.setError('name', { type: 'server', message: 'taken' }))
    await blur(input())
    const message = shown()
    unmount()
    return message
  }
  expect(await run('onBlur')).toBe('none')
  expect(await run('onSubmit')).toBe('taken')
})

test('handleSubmit drops a manual error; an error set in onSubmit stays', async () => {
  let calls = 0
  render(<Form onSubmit={() => { calls++; if (calls === 2) form.setError('name', { type: 'server', message: 'taken' }) }} />)
  await type(input(), 'taken')
  await settle(() => form.setError('name', { type: 'server', message: 'taken' }))
  await submit()
  expect([calls, shown()]).toEqual([1, 'none'])
  await submit()
  expect([calls, shown()]).toEqual([2, 'taken'])
})

test.each([['sync', () => form.reset()], ['async', async () => { await wait(); form.reset() }]] as const)('reset() inside a %s onSubmit clears the values and the submitted state', async (_, onSubmit) => {
  render(<Form onSubmit={onSubmit} />)
  await type(input(), 'valid')
  await submit()
  await settle(() => {})
  expect([input().value, document.querySelector('i')!.textContent]).toEqual(['', 'false'])
  await type(input(), 'a')
  expect(shown()).toBe('none')
})

test('reset(saved) makes the saved values the new defaults, so the form is not dirty', async () => {
  render(<Form onSubmit={() => form.reset({ name: 'saved' })} />)
  void form.formState.isDirty
  await type(input(), 'valid')
  expect(form.getFieldState('name').isDirty || form.formState.isDirty).toBe(true)
  await submit()
  expect([input().value, form.formState.isDirty]).toEqual(['saved', false])
})
