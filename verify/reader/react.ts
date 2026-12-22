// Typed stand-ins for the reader's own code in the react skill. No library names here.
import type { Context, ReactNode } from 'react'

export interface User { id: string; name: string; bio: string; role: 'admin' | 'member'; avatarUrl: string }
export interface Review { id: string; rating: number; text: string }
export interface Product {
  id: string
  name: string
  description: string
  category: string
  price: number
  sku: string
  inStock: boolean
  tags: string[]
  reviews: Review[]
  createdAt: Date
  updatedAt: number
}
export interface Todo { id: string; title: string; pending?: boolean }
export interface Item { id: string; name: string; price: number }
export interface Message { id: string; text: string }
export interface Stats { visits: number }
export interface DataPoint { day: string; value: number }
export interface Filter { from: string; to: string }
export type Theme = 'light' | 'dark'

export declare const db: {
  user: { findUnique(query: { where: { id: string } }): Promise<User | null> }
  messages: { create(query: { data: { email: string; message: string } }): Promise<void> }
}
export declare const contactSchema: { parse(input: unknown): { email: string; message: string } }
export declare function ResultRow(props: { item: Item; query?: string }): ReactNode
export declare function saveEmail(email: string): Promise<void>
export declare const products: Product[]
export declare const users: User[]
export declare const allItems: Item[]
export declare const ThemeContext: Context<{ button: string }>
export declare function getUser(id: string): Promise<User>
export declare function fetchUser(id?: string): Promise<User>
export declare function fetchUsers(): Promise<User[]>
export declare function fetchStats(): Promise<Stats>
export declare function filterResults(items: Item[], query: string): Item[]
export declare function searchDatabase(query: string): Item[]
export declare function addToCart(product: Product | string): void
export declare function trackPurchase(product: Product): void
export declare function showNotification(message: Message, theme: Theme): void
export declare function authenticate(email: string): Promise<{ ok: true } | { ok: false; message: string }>
export declare function createUser(user: { email: string; password: string }): Promise<void>
export declare function formatCurrency(amount: number): string
export declare function parseMarkdown(source: string): string
export declare function expensiveMatch(product: Product, filter: string): boolean
export declare function calculateRating(reviews: Review[]): number
export declare function checkInventory(productId: string): boolean
export declare function matchesFilter(point: DataPoint, filter: Filter): boolean
