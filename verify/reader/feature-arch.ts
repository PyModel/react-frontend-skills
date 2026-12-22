// Typed stand-ins for the reader's own code in the feature-arch skill: a shop with a blog.
// No library names here.
import { queryOptions, type QueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import type { z } from 'zod'

type Component<Props = object> = (props: Props) => ReactNode

// Domain types
export interface User { id: string; name: string; email: string }
export interface UserFilters { role?: string }
export interface Post { id: string; title: string; content: string; likes: number; authorId: string }
export interface PostComment { id: string; text: string }
export interface Product { id: string; name: string; price: number }
export interface CartLine { id: string; name: string; quantity: number; product: Product }
export interface Cart { items: CartLine[] }
export interface CheckoutItem { id: string; name: string; quantity: number }
export interface CheckoutValues { items: CheckoutItem[]; email: string }
export type CheckoutResult = { status: 'placed'; orderId: string } | { status: 'declined'; reason: string }
export interface OrderSummary { id: string; total: number }
export interface Message { id: string; text: string }

// Requests of the features
export declare function getUser(userId: string, signal?: AbortSignal): Promise<User>
export declare function getUserAudit(userId: string): Promise<{ lastLogin: string }>
export declare function getUsers(): Promise<User[]>
export declare function getUsersByIds(ids: string[]): Promise<User[]>
export declare function getPost(id: string): Promise<Post>
export declare function getPosts(): Promise<Post[]>
export declare function getComments(postId: string): Promise<PostComment[]>
export declare function getOrders(userId: string): Promise<OrderSummary[]>
export declare function getMessages(userId: string): Promise<Message[]>
export declare function likePost(postId: string): Promise<number>
export declare function submitOrder(values: CheckoutValues): Promise<{ id: string }>
export declare const userSchema: z.ZodType<User>

export declare const userKeys: {
  all: readonly ['user']
  lists: () => readonly ['user', 'list']
  detail: (userId: string) => readonly ['user', 'detail', string]
}
export const userQueries = {
  list: () => queryOptions({ queryKey: userKeys.lists(), queryFn: () => getUsers() }),
  detail: (id: string) => queryOptions({ queryKey: userKeys.detail(id), queryFn: () => getUser(id) }),
}
export const postQueries = { detail: (id: string) => queryOptions({ queryKey: ['post', 'detail', id], queryFn: () => getPost(id) }) }
export const commentQueries = { list: (postId: string) => queryOptions({ queryKey: ['comment', 'list', postId], queryFn: () => getComments(postId) }) }
export declare const queryClient: QueryClient
export declare const userId: string

// Shared helpers and the cart
export declare function send(event: { name: string; userId: string }): void
export declare function formatCurrency(value: number): string
export declare function showMessage(text: string): void
export declare function reportError(error: unknown): void
export declare function getCartTotal(lines: CartLine[]): number
export declare function useCart(): { items: CartLine[]; clearCart: () => void }
export declare function useCartLines(): CartLine[]
export declare function clearCart(): void
export declare function addToCart(line: CheckoutItem): void
export declare function useCartStore<T>(selector: (state: { lines: CartLine[] }) => T): T
export declare const paths: { userSettings: (userId: string) => string }
export declare const eventBus: {
  emit: (name: 'order:completed', payload: { orderId: string }) => void
  on: (name: 'order:completed', listener: (payload: { orderId: string }) => void) => () => void
}

// Components of the features and of the app layer
export declare const AppLayout: Component
export declare const AppError: Component
export declare const AppProviders: Component<{ children: ReactNode }>
export declare const UserPage: Component
export declare const CheckoutPage: Component
export declare const FullPageError: Component
export declare const UserProfile: Component<{ userId: string }>
export declare const UserSettings: Component
export declare const UserMenu: Component<{ user: User }>
export declare const UserList: Component<{ users: User[]; onSelect: (userId: string) => void }>
export declare const UserDetails: Component<{ user: User }>
export declare const UserAddress: Component
export declare const ProductCard: Component<{ product: Product }>
export declare const ProductGrid: Component<{ search?: string }>
export declare const PostContent: Component<{ post: Post; children?: ReactNode }>
export declare const PostCard: Component<{ post: Post; authorName: string }>
export declare const PostSkeleton: Component
export declare const ProfileSkeleton: Component
export declare const UserListSkeleton: Component
export declare const LoadError: Component<{ onRetry: () => void }>
export declare const CommentList: Component<{ comments: PostComment[] }>
export declare const LikeButton: Component<{ postId: string; initialLikes: number }>
export declare const CartIcon: Component<{ count: number }>
export declare const CheckoutSummary: <Item extends { id: string }>(
  props: { items: Item[]; total?: number; renderItem?: (item: Item) => ReactNode; address?: ReactNode }
) => ReactNode
export declare const CheckoutForm: Component<{ items?: CheckoutItem[]; onOrderPlaced?: (order: { id: string }) => void; onResult?: (result: CheckoutResult) => void }>
export declare const CheckoutStep: Component<{ step: number; onNext: () => void }>
export declare const Dashboard: Component<{ user: User; orders: OrderSummary[]; messages: Message[] }>
export declare const RecentOrders: Component<{ userId?: string }>
export declare const Inbox: Component<{ userId?: string }>
export declare const OrdersSkeleton: Component
export declare const MessagesSkeleton: Component
export declare const SiteHeader: Component
export declare const SiteFooter: Component
export declare const SearchInput: Component<{ value: string; onChange: (value: string) => void }>
