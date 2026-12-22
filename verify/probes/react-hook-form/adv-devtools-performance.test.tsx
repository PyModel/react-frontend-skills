import { lazy, Suspense } from 'react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { useForm } from 'react-hook-form'
import { render, screen } from '@testing-library/react'
import './harness'

type Values = { email: string }

test('Enter in the filter of a DevTool inside the form submits the form; next to the form it does not', async () => {
  const user = userEvent.setup()
  const DevTool = lazy(() => import('react-hook-form/devtools').then((module) => ({ default: module.DevTool<Values> })))
  for (const inside of [true, false]) {
    const onValid = vi.fn()
    function Form() {
      const { control, register, handleSubmit } = useForm<Values>({ defaultValues: { email: '' } })
      const tool = <Suspense fallback={null}><DevTool control={control} /></Suspense>
      return <><form onSubmit={handleSubmit(onValid)}><input {...register('email')} /><button>Save</button>{inside && tool}</form>{!inside && tool}</>
    }
    const view = render(<Form />)
    await user.click(await screen.findByLabelText('Show dev panel'))
    await user.type(await screen.findByLabelText('Filter fields'), 'e{Enter}')
    expect(onValid).toHaveBeenCalledTimes(inside ? 1 : 0)
    view.unmount()
    localStorage.clear() // It stores that the panel is open
    sessionStorage.clear()
  }
})
