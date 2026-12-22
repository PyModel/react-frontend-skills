import { useActionState } from 'react'
import { renderToString } from 'react-dom/server'
import { expect, test } from 'vitest'

function Form({ action }: { action: (state: object, data: FormData) => object }) {
  const [, formAction] = useActionState(action, {})
  return <form action={formAction} />
}

test('a function defined on the client cannot submit without JavaScript', () => {
  expect(renderToString(<Form action={() => ({})} />)).toContain('action="javascript:throw')
})

test('a Server Function renders a form the browser can post', () => {
  const serverFunction = Object.assign(() => ({}), {
    $$FORM_ACTION: () => ({ name: '$ACTION_ID_1', method: 'POST', encType: 'multipart/form-data', data: null }),
    $$IS_SIGNATURE_EQUAL: () => false,
    bind: () => serverFunction,
  })
  const html = renderToString(<Form action={serverFunction} />)
  expect(html).not.toContain('javascript:throw')
  expect(html).toContain('method="POST"')
})
