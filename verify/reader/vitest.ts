// Typed stand-ins for the reader's own code in the vitest skill's snippets.
import type { ReactElement } from 'react'

export interface User {
  id: number
  name: string
  email: string
}

export interface OrderItem {
  productId: string
  name: string
  price: number
  quantity: number
}

export interface Order {
  id: string
  customerId: string
  items: OrderItem[]
  status: 'pending' | 'paid' | 'shipped'
  createdAt: Date
}

export declare const api: {
  createUser(input: Partial<User>): Promise<User>
  getUser(id: number): Promise<User>
}
export declare function fetchUser(id: number): Promise<User>
export declare function debounce(callback: () => void, ms: number): () => void
export declare function calculateTotal(order: Order): number
export declare function parse(input: string): unknown

export declare class ValidationError extends Error {}

export declare function Counter(): ReactElement
export declare function LoginForm(): ReactElement
export declare function UserList(): ReactElement
export declare function Button(props: { children: string; disabled?: boolean }): ReactElement
export declare function Dashboard(props: { user: User }): ReactElement
export declare const testUser: User
export declare function useTheme(): 'light' | 'dark'
export declare function getTheme(): 'light' | 'dark'
export declare function serialize(user: Partial<User>): unknown
export declare function createOrder(input: { item: string }): { id: string; createdAt: Date; item: string }
export declare function applyDiscount(price: number, percent: number): number
export declare function formatPrice(amount: number, currency: string): string
export declare function findActiveUsers(): User[]
export declare function forEachUser(visit: (user: User) => void): void
export declare function save(target: EventTarget): void
export declare class Account {
  name: string
  email: string
  constructor(name: string, email: string)
  updateEmail(email: string): void
}
