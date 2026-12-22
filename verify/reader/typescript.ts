// The reader's own code that the typescript rules refer to.
export interface Permission { name: string }
export interface Address { street: string; city: string }
export interface User { id: string; name: string; email: string; role: string; isActive: boolean; address?: Address }
export interface Profile { bio: string }
export interface EnrichedUser extends User { profile: Profile }
export interface UserProfile { id: string; name: string; createdAt: Date; permissions: Permission[] }
export interface OrderItem { productId: string; quantity: number; price: number }
export interface Order {
  id: string
  customerId: string
  status: 'pending' | 'shipped' | 'cancelled'
  priority: 'standard' | 'express'
  region: string
  items: OrderItem[]
  total: number
  createdAt: number
}
export interface Notice { id: string; text: string }
export interface Settings { theme: 'light' | 'dark'; pageSize: number }
export declare const defaultSettings: Settings
export declare const STANDARD_SHIPPING: number
export declare const userIds: string[]
export declare function parseUserProfile(data: unknown): UserProfile
export declare function parseOrders(data: unknown): Order[]
export declare function fetchUser(id: string): Promise<User>
export declare function fetchProfile(id: string): Promise<Profile>
export declare function fetchOrders(userId: string): Promise<Order[]>
export declare function fetchNotices(userId: string): Promise<Notice[]>
export declare function fetchSettings(userId: string): Promise<Settings>
export declare function fetchCourierRates(region: string): Promise<{ standard: number; express: number }>
export declare const users: User[]
export declare function sendToWarehouse(order: Order): void
export declare function sendEmail(to: string): void
export declare function recordPayment(amount: number): void
export declare function notifyCustomer(text: string): void
export interface ImportRow { id: string; cells: string[] }
export interface ReportData { title: string; rows: number[] }
export declare const orders: Order[]
export declare const items: OrderItem[]
export declare const settings: Settings
export declare function sendNotification(user: User): Promise<void>
