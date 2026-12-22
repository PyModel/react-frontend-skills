// The reader's own code that the zod rules refer to.
export interface SavedOrder { id: string }
export interface Order { id: string; total: number }
export interface UserRecord { id: string; email: string; name: string }
export declare const db: {
  users: {
    create(data: { email: string; name: string }): Promise<UserRecord>
    findByEmail(email: string): Promise<UserRecord | undefined>
  }
}
export declare function requireCustomer(request: Request): Promise<string>
export declare function priceOf(order: { productId: string; quantity: number }): Promise<number>
export declare function chargeCustomer(customerId: string, total: number): Promise<void>
export declare function saveOrder(order: object): Promise<SavedOrder>
export declare function isTaken(name: string): Promise<boolean>
export declare function localeOf(request: Request): 'en' | 'fr'
export type Translate = (key: string, values?: Record<string, unknown>) => string
export declare const t: Translate
export declare const input: unknown
export declare function sendContact(contact: object): Promise<void>
