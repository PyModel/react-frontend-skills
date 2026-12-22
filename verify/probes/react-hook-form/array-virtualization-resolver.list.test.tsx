import { useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { zodResolver } from '@hookform/resolvers/zod'
import { beforeAll, expect, test, vi } from 'vitest'
import { useFieldArray, useForm, type FieldErrors } from 'react-hook-form'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { z } from 'zod'
import { settle, wait } from './harness'

beforeAll(() => {
  // jsdom has no layout: give the scroll container a size and a working scrollTo.
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: () => 480 })
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, get: () => 480 })
  Object.defineProperty(HTMLElement.prototype, 'scrollHeight', { configurable: true, get: () => 48 * 200 })
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, get: () => 480 })
  HTMLElement.prototype.scrollTo = function (this: HTMLElement, options?: unknown) {
    this.scrollTop = (options as { top: number }).top
    this.dispatchEvent(new Event('scroll'))
  } as typeof HTMLElement.prototype.scrollTo
})

const schema = z.object({ items: z.array(z.object({ sku: z.string().min(1, 'Enter a SKU') })) })
type Values = z.infer<typeof schema>

test('a submit scrolls to an invalid row that was never mounted and shows its error at a named input', async () => {
  const onValid = vi.fn()
  function InventoryForm({ items }: { items: Values['items'] }) {
    const parentRef = useRef<HTMLDivElement>(null)
    const { control, register, handleSubmit, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { items } })
    const { fields } = useFieldArray({ control, name: 'items' })
    const virtualizer = useVirtualizer({ count: fields.length, getScrollElement: () => parentRef.current, estimateSize: () => 48 })
    const onInvalid = (invalid: FieldErrors<Values>) => {
      const index = fields.findIndex((_, i) => invalid.items?.[i])
      if (index !== -1) virtualizer.scrollToIndex(index)
    }
    return (
      <form onSubmit={handleSubmit(onValid, onInvalid)}>
        <div ref={parentRef} style={{ height: 480, overflow: 'auto' }}>
          {virtualizer.getVirtualItems().map(({ index }) => {
            const error = errors.items?.[index]?.sku
            return (
              <div key={fields[index]?.id}>
                <input aria-label={`SKU ${index + 1}`} aria-invalid={!!error} {...register(`items.${index}.sku`)} />
                {error && <span role="alert">{error.message}</span>}
              </div>
            )
          })}
        </div>
      </form>
    )
  }
  const view = render(<InventoryForm items={Array.from({ length: 200 }, (_, i) => ({ sku: i === 150 ? '' : 'sku' }))} />)
  await settle()
  expect(screen.getByLabelText('SKU 1')).toBeTruthy()
  expect(screen.queryByLabelText('SKU 151')).toBeNull()
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  await act(() => wait(100))
  expect(onValid).not.toHaveBeenCalled()
  expect(screen.getByLabelText('SKU 151').getAttribute('aria-invalid')).toBe('true')
  expect(screen.getByRole('alert').textContent).toBe('Enter a SKU')
})
