import { useEffect } from 'react'
import { expect, test } from 'vitest'
import { useForm, useWatch, type Control, type UseFormSetValue } from 'react-hook-form'
import { act, render } from '@testing-library/react'
import './harness'

type Values = { coupon: string }

test('a setValue in a mount effect is not missed, in the same component, a child or a parent', async () => {
  for (const place of ['same', 'child', 'parent'] as const) {
    const useFill = (active: boolean, setValue: UseFormSetValue<Values>) => useEffect(() => { if (active) setValue('coupon', 'SAVE') }, [active, setValue])
    function Child({ setValue }: { setValue: UseFormSetValue<Values> }) {
      useFill(place === 'child', setValue)
      return null
    }
    const Watcher = ({ control }: { control: Control<Values> }) => <p>{useWatch({ control, name: 'coupon' })}</p>
    function Form() {
      const { control, setValue } = useForm<Values>({ defaultValues: { coupon: '' } })
      const own = useWatch({ control, name: 'coupon' })
      useFill(place === 'same' || place === 'parent', setValue)
      return <><Child setValue={setValue} />{place === 'same' ? <p>{own}</p> : <Watcher control={control} />}</>
    }
    const view = render(<Form />)
    await act(async () => {})
    expect([place, view.container.querySelector('p')!.textContent]).toEqual([place, 'SAVE'])
    view.unmount()
  }
})

test('useWatch in a component that mounts later starts with the current value', () => {
  const Watcher = ({ control }: { control: Control<Values> }) => <p>{useWatch({ control, name: 'coupon' })}</p>
  let setValue: UseFormSetValue<Values>
  function Form({ show }: { show: boolean }) {
    const form = useForm<Values>({ defaultValues: { coupon: '' } })
    setValue = form.setValue
    return show ? <Watcher control={form.control} /> : null
  }
  const view = render(<Form show={false} />)
  act(() => setValue('coupon', 'LATE'))
  view.rerender(<Form show />)
  expect(view.container.textContent).toBe('LATE')
})
