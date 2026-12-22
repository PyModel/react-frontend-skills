import * as React from 'react'
import { expect, test } from 'vitest'
import { useQuery } from '@tanstack/react-query'
import { act, screen } from '@testing-library/react'
import { mount, newClient, wait } from './harness'

type User = { name: string; isOnline: boolean }

test('a component with select renders only when the selected value changes', async () => {
  const client = newClient({ staleTime: Infinity })
  client.setQueryData<User>(['u'], { name: 'Ada', isOnline: true })
  const renders = { all: 0, selected: 0 }
  const queryFn = async (): Promise<User> => ({ name: 'Ada', isOnline: true })
  const All = () => { renders.all++; return <p>{useQuery({ queryKey: ['u'], queryFn }).data?.name}</p> }
  const Selected = () => { renders.selected++; return <p>{String(useQuery({ queryKey: ['u'], queryFn, select: (user) => user.isOnline }).data)}</p> }
  mount(client, <><All /><Selected /></>)
  const before = { ...renders }
  await act(async () => { client.setQueryData<User>(['u'], { name: 'Grace', isOnline: true }); await wait(1) })
  screen.getByText('Grace')
  expect(renders).toEqual({ all: before.all + 1, selected: before.selected })
  await act(async () => { client.setQueryData<User>(['u'], { name: 'Grace', isOnline: false }); await wait(1) })
  screen.getByText('false')
  expect(renders.selected).toBe(before.selected + 1)
})
