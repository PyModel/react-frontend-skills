import * as React from 'react'
import { expect, test } from 'vitest'
import { useSuspenseQueries, useSuspenseQuery } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import { mount, newClient, wait, realClock } from './harness'

realClock()

const recorder = () => {
  const log: string[] = []
  const query = (name: string) => ({
    queryKey: [name],
    queryFn: async () => {
      log.push('start ' + name)
      await wait(10)
      log.push('end ' + name)
      return name
    },
  })
  return { log, query }
}

test('several useSuspenseQuery calls in one component run one after the other', async () => {
  const { log, query } = recorder()
  function Serial() {
    const a = useSuspenseQuery(query('a'))
    const b = useSuspenseQuery(query('b'))
    return <p>{a.data + b.data}</p>
  }
  mount(newClient(), <React.Suspense fallback="..."><Serial /></React.Suspense>)
  await screen.findByText('ab')
  expect(log).toEqual(['start a', 'end a', 'start b', 'end b'])
})

test('useSuspenseQueries starts them together', async () => {
  const { log, query } = recorder()
  function Parallel() {
    const [a, b] = useSuspenseQueries({ queries: [query('a'), query('b')] })
    return <p>{a.data + b.data}</p>
  }
  mount(newClient(), <React.Suspense fallback="..."><Parallel /></React.Suspense>)
  await screen.findByText('ab')
  expect(log.slice(0, 2)).toEqual(['start a', 'start b'])
})
