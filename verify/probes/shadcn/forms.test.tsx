import { useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, type UseFormReturn } from 'react-hook-form'
import { useDebouncedCallback, type DebouncedState } from 'use-debounce'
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

test('a manual error is lost when mode onBlur or onTouched runs the resolver on blur; the default mode keeps it', async () => {
  const run = async (mode: 'onBlur' | 'onTouched' | 'onSubmit') => {
    const { unmount } = render(<Form mode={mode} />)
    await type(input(), 'taken')
    await settle(() => form.setError('name', { type: 'server', message: 'taken' }))
    await blur(input())
    const message = shown()
    unmount()
    return message
  }
  expect(await run('onBlur')).toBe('none')
  expect(await run('onTouched')).toBe('none')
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

test('type="email" without noValidate: the browser stops the submit, so the schema error never shows', async () => {
  const emailSchema = z.object({ email: z.email({ error: 'schema error' }) })
  function EmailForm({ noValidate }: { noValidate: boolean }) {
    const { register, handleSubmit, formState } = useForm({ resolver: zodResolver(emailSchema), defaultValues: { email: 'abc' } })
    return <form noValidate={noValidate} onSubmit={handleSubmit(() => {})}><input type="email" {...register('email')} /><p>{formState.errors.email?.message ?? 'none'}</p><button>send</button></form>
  }
  const run = async (noValidate: boolean) => {
    const { unmount } = render(<EmailForm noValidate={noValidate} />)
    const blocked = new Promise<boolean>((resolve) => {
      input().addEventListener('invalid', () => resolve(true))
      document.querySelector('form')!.addEventListener('submit', () => resolve(false))
    })
    fireEvent.click(screen.getByText('send'))
    const stopped = await blocked
    if (!stopped) await screen.findByText('schema error')
    unmount()
    return stopped
  }
  expect(await run(false)).toBe(true)
  expect(await run(true)).toBe(false)
})

test('form-handle-async-validation: a pending check reports the name that the user just registered, unless onSubmit cancels it', async () => {
  let check: DebouncedState<(name: string) => void>
  function Username({ cancel }: { cancel: boolean }) {
    const [registered] = useState(() => new Set<string>())
    const { register, handleSubmit, setError, formState } = useForm({ defaultValues: { name: '' } })
    check = useDebouncedCallback((name: string) => { if (registered.has(name)) setError('name', { message: 'taken' }) }, 60_000)
    const save = ({ name }: Values) => { if (cancel) check.cancel(); registered.add(name) }
    return <form onSubmit={handleSubmit(save)}><input {...register('name', { onChange: (event: { target: { value: string } }) => check(event.target.value) })} /><p>{formState.errors.name?.message ?? 'none'}</p><i>{String(formState.isSubmitSuccessful)}</i></form>
  }
  const run = async (cancel: boolean) => {
    const { unmount } = render(<Username cancel={cancel} />)
    fireEvent.input(input(), { target: { value: 'alice' } })
    fireEvent.submit(document.querySelector('form')!)
    await screen.findByText('true')
    act(() => { check.flush() }) // The pause ends: a pending check runs now
    const message = shown()
    unmount()
    return message
  }
  expect(await run(false)).toBe('taken')
  expect(await run(true)).toBe('none')
})
