import { act, cleanup, fireEvent } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(cleanup)

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

// Lets the async validation of React Hook Form settle inside act.
export const settle = (run: () => void = () => {}) => act(async () => { run(); await wait(5) })

export const type = (element: Element, value: string) => settle(() => { fireEvent.input(element, { target: { value } }) })
