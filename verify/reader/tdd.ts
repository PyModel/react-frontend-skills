// Typed stand-ins for the reader's own code in skills/tdd. No library names, no `any`.
export interface User { id: string; name: string }
export declare function validateEmail(email: string): { valid: true } | { valid: false; reason: string }
export declare function registerUser(input: { email: string; password: string }, deps: { sendEmail(to: string, template: string): void }): Promise<{ email: string; emailVerified: boolean }>
export declare function parseConfig(text: string): Record<string, unknown>
export declare class UserStore {
  private cache: Map<string, User>
  constructor(fetchUser: (id: string) => Promise<User>)
  get(id: string): Promise<User>
}
export declare const userService: {
  create(input: { name: string }): Promise<{ id: string; name: string; createdAt: Date }>
  getById(id: string): Promise<{ id: string; name: string; createdAt: Date } | null>
  delete(id: string): Promise<void>
}
export declare function divide(a: number, b: number): number
export declare class Cart {
  items: { name: string; price: number }[]
  add(item: { name: string; price: number }): void
  checkout(): Order
}
export declare class Order {
  status: 'pending' | 'paid'
  total: number
  constructor(input: { total: number })
  pay(): void
}
export declare function paginate<T>(items: T[], options: { page: number; pageSize: number }): { items: T[]; totalPages: number }
export declare const EXPRESS_FACTOR: number
export declare function calculateShipping(input: { type: 'standard' | 'express'; basePrice: number }): number
export type SendEmail = (mail: { to: string; subject: string }) => Promise<void>
export declare const smtp: { send: SendEmail }
export declare const inbox: { subjects(address: string): Promise<string[]> }
export declare function register(input: { email: string; name: string }, deps: { sendEmail: SendEmail }): Promise<void>
export declare function createCart(items?: string[]): { items: string[]; add(item: string): void; remove(item: string): void }
export declare function createToken(): { expiresAt: number }
export declare function shuffle<T>(items: T[], random?: () => number): T[]
export declare function checkout(ids: string[], deps: { getPrice(id: string): Promise<number>; charge(amount: number): Promise<void> }): Promise<void>
export interface Line { name: string; price: number; quantity: number }
export interface Invoice { id: string; customer: string; currency: string; lines: Line[]; discount: number; createdAt: Date; dueDate?: Date }
export declare function calculateTotal(invoice: Invoice): number
export declare function validateCheckout(input: { cart: { items: string[] }; customer: { name: string; email: string }; address: { street: string; city: string; zip: string } }): string[]
export interface Member { id: string; active: boolean; permissions: string[] }
export declare function createMember(overrides?: Partial<Member>): Member
export declare function deletePost(id: string, member: Member): Promise<void>
export declare const db: { users: { insert(row: { id: string; email: string }): Promise<void>; findByEmail(email: string): Promise<{ id: string; email: string } | null> } }
export interface Purchase { lines: Line[]; discount?: { code: string; percent: number }; shipping?: { method: 'standard' | 'express'; address: { city: string; zip: string } } }
export declare function createPurchase(overrides?: Partial<Purchase>): Purchase
export declare function calculatePrice(purchase: Purchase): number
export declare function filterActive<T extends { active: boolean }>(items: T[]): T[]
export declare function withdraw(amount: number): void
export declare function getAccount(id: string): Promise<{ id: string }>
export declare class ValidationError extends Error { field: string }
export interface Entry { lines: { debit: number; credit: number }[] }
export declare function bookPayment(amount: number): Entry
export declare function formatPrice(amount: number, currency: string): string
export declare function renderInvoiceEmail(input: { customer: string; total: number }): string
export declare function createInvoice(overrides?: Partial<Invoice>): Invoice
export declare function isOverdue(invoice: Invoice): boolean
export declare function UserProfile(props: { id: string }): null
export declare function renderAndCheckProfile(name: string, admin: boolean, loading: boolean): Promise<void>
export declare function fetchUser(id: string): Promise<User>
export declare const queue: { add(mail: { to: string }): void }
export declare function countMails(to: string): Promise<number>
export declare function subscribe(listener: (message: string) => void): void
export declare function publish(message: string): void
export declare function createDraft(options?: { send(value: string): Promise<void> }): { saved: string; save(value: string): Promise<void> }
export declare function connect(database: string): Promise<void>
export declare function POST(request: Request): Promise<Response>
export declare function jsonRequest(path: string, body: Record<string, string>): Request
export declare function createUser(input: { email: string }): Promise<{ id: string; email: string }>
