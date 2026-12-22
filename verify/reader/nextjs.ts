// Typed stand-ins for the reader's own code in the nextjs snippets. No library names here.
import type { ReactNode } from 'react'

export interface User { id: string; name: string; role: 'admin' | 'member' }
export interface Order { id: string; total: number }
export interface Notice { id: string; text: string }
export interface Review { id: string; text: string }
export interface Product { id: string; slug: string; name: string; description: string; image: string; updatedAt: Date; reviews: Review[] }
export interface Post { id: string; slug: string; title: string; content: string; author: string; readTime: number; authorId: string; updatedAt: Date }
export interface Photo { id: string; url: string; alt: string }
export interface Chat { id: string; name: string }
export interface Report { title: string; cards: { id: string; name: string }[] }

interface Table<Row> {
  findMany(): Promise<Row[]>
  findUnique(query: { where: { id: string } }): Promise<Row | null>
  create(query: { data: Partial<Row> }): Promise<Row>
  delete(query: { where: { id: string } }): Promise<Row>
  publish(id: string): Promise<void>
}
export declare const db: {
  posts: Table<Post>
  user: Table<User>
  item: Table<Product>
  product: Table<Product>
  likes: Table<{ postId: string }>
  session: { find(token: string | undefined): Promise<{ userId: string } | null> }
}

export declare function requireUser(): Promise<User>
export declare const PostInput: { parse(input: unknown): { title: string; content: string } }
export declare function requirePostOwner(postId: string): Promise<void>
export declare function saveLike(postId: string, userId: string): Promise<boolean>

export declare function fetchUser(): Promise<User>
export declare function fetchOrders(userId?: string): Promise<Order[]>
export declare function fetchNotifications(userId?: string): Promise<Notice[]>
export declare function fetchPosts(): Promise<Post[]>
export declare function fetchAnalytics(): Promise<Report>
export declare function fetchData(): Promise<Report>
export declare function fetchDashboardData(): Promise<Report>
export declare function fetchResults(url: string): Promise<Product[]>
export declare function getUser(id?: string): Promise<User>
export declare function getProduct(id: string): Promise<Product>
export declare function getProducts(): Promise<Product[]>
export declare function getProductsPage(page: number, size: number): Promise<Product[]>
export declare function countProducts(): Promise<number>
export declare function getPost(slug: string): Promise<Post>
export declare function getPosts(): Promise<Post[]>
export declare function getItem(id: string): Promise<Product | null>
export declare function getTeam(): Promise<User[]>
export declare function getThread(id: string): Promise<Notice[]>
export declare function getRecommendations(): Promise<Notice[]>
export declare function getDashboardForUser(userId: string | undefined): Promise<Report>
export declare function checkIsAvailable(id: string): Promise<boolean>
export declare function addToCart(productId: string, quantity: number): Promise<void>
export declare function createPost(formData: FormData): Promise<void>
export declare function logout(): Promise<void>

export declare function Dashboard(props: { user?: User; orders?: Order[]; notifications?: Notice[]; data?: Report; children?: ReactNode }): ReactNode
export declare function ProductDetails(props: { product: Product }): ReactNode
export declare function ProductList(props: { products: Product[] }): ReactNode
export declare function Reviews(props: { reviews?: Review[] }): ReactNode
export declare function Article(props: { post: Post }): ReactNode
export declare function Chart(props: { id: string }): ReactNode
export declare function AnalyticsChart(props: { data: Report }): ReactNode
export declare function TeamSection(props: { team: User[] }): ReactNode
export declare function OrderItem(props: { order: Order }): ReactNode
export declare function ThreadList(props: { items: Notice[] }): ReactNode
export declare function PhotoDialog(props: { photo: Photo; onClose: () => void }): ReactNode
export declare function PhotoDetail(props: { params: Promise<{ id: string }> }): ReactNode
