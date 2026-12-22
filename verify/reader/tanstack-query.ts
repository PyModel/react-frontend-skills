// Typed stand-ins for the reader's own code that the tanstack-query snippets call.
import { infiniteQueryOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'

export interface User { id: string; name: string; email?: string; active?: boolean; isOnline?: boolean; organizationId?: string; avatarUrl?: string }
export interface UserFilters { status?: string; role?: string; page?: number }
export interface UserUpdate { name?: string; email?: string }
export interface Todo { id: string; title: string; completed: boolean; dueDate: string }
export interface TodoFilters { status?: string }
export interface Project { id: string; name: string }
export interface Post { id: string; title: string }
export interface Product { id: string; name: string }

export declare const queryClient: QueryClient
export declare const userId: string
export declare const selectedDate: Date

export declare function fetchCurrentUser(): Promise<User>
export declare function fetchUserSettings(): Promise<{ theme: string }>
export declare function fetchUser(id: string): Promise<User>
export declare function fetchUsers(): Promise<User[]>
export declare const term: string
export declare const page: number
export declare function searchUsers(filters: { q: string }): Promise<User[]>
export declare function fetchUserList(filters: UserFilters): Promise<User[]>
export declare function updateUser(user: User): Promise<User>
export declare function createTodo(todo: { title: string }): Promise<Todo>
export declare function updateTodo(todo: Todo): Promise<Todo>
export declare function patchTodo(id: string, changes: Partial<Todo>): Promise<Todo>
export declare function fetchTodo(id: string): Promise<Todo>
export declare function fetchTodos(): Promise<Todo[]>
export declare function fetchActiveTodos(): Promise<Todo[]>
export declare function fetchProjects(organizationId: string): Promise<Project[]>
export declare function fetchEvents(date: Date): Promise<{ id: string; title: string }[]>
export declare function fetchExperiments(): Promise<string[]>
export declare function fetchConfig(): Promise<{ currency: string }>
export declare function fetchNotifications(): Promise<{ id: string; text: string }[]>
export declare const jobId: string
export declare function fetchJob(id: string): Promise<{ id: string; status: 'running' | 'done' }>
export declare function fetchHeavyReport(): Promise<{ rows: number[] }>
export declare const featureFlags: { experimentsEnabled: boolean }

export interface PostPage { items: Post[]; nextCursor: number | null; prevCursor: number | null }
export declare function fetchPosts(cursor: number): Promise<PostPage>
export const postsQuery = infiniteQueryOptions({
  queryKey: ['posts'],
  queryFn: ({ pageParam }) => fetchPosts(pageParam),
  initialPageParam: 0,
  getNextPageParam: (lastPage) => lastPage.nextCursor,
})
export const flatPostsQuery = infiniteQueryOptions({
  queryKey: ['posts'],
  queryFn: ({ pageParam }) => fetchPosts(pageParam),
  initialPageParam: 0,
  getNextPageParam: (lastPage) => lastPage.nextCursor,
  select: (data) => data.pages.flatMap((page) => page.items),
})
export declare function PostCard(props: { post: Post }): ReactNode
export declare function FullPageSpinner(): ReactNode
export declare function RefreshSpinner(): ReactNode

export interface ArticleData { id: string; title: string }
export interface Comment { id: string; text: string }
export declare function fetchArticle(id: string): Promise<ArticleData>
export declare function fetchComments(articleId: string): Promise<Comment[]>
export declare function ArticleContent(props: { article: ArticleData }): ReactNode
export declare function Comments(props: { articleId: string }): ReactNode
export declare function CommentList(props: { comments: Comment[] }): ReactNode
export declare function CommentsSkeleton(): ReactNode

export interface Meeting { id: string; title: string; startsAt: string }
export declare function fetchMeetings(): Promise<Meeting[]>
export declare function fetchData(): Promise<number[]>

export declare const id: string
export declare const graphId: string
export interface FeedItem { id: string; type: 'GRAPH' | 'TEXT'; text: string }
export declare function getFeed(): Promise<FeedItem[]>
export declare function getGraphData(id: string): Promise<number[]>
export declare function fetchFeed(cursor: string | null): Promise<{ items: FeedItem[]; nextCursor: string | null }>
export declare function TextWidget(props: { item: FeedItem }): ReactNode
export const graphQuery = (id: string) => queryOptions({ queryKey: ['graph', id], queryFn: () => getGraphData(id) })

export declare function getUserByName(username: string): Promise<User>
export declare function getProjectsByUser(userId: string): Promise<Project[]>
export declare function canReadProjects(request: Request, userId: string): Promise<boolean>
export declare function getProjectsByUsername(username: string): Promise<Project[]>
export declare function fetchProject(id: string): Promise<Project>
export declare function ProjectList(props: { projects: Project[] }): ReactNode
export declare function ProjectDetails(props: { projectId: string }): ReactNode
export const projectQueries = {
  detail: (id: string) => queryOptions({ queryKey: ['project', id], queryFn: () => fetchProject(id) }),
  members: (id: string) => queryOptions({ queryKey: ['project', id, 'members'], queryFn: fetchUsers }),
  activity: (id: string) => queryOptions({ queryKey: ['project', id, 'activity'], queryFn: fetchEventsOfToday }),
}
export declare function fetchEventsOfToday(): Promise<{ id: string; title: string }[]>

export declare const userKeys: {
  all: readonly ['users']
  detail: (id: string) => readonly ['users', 'detail', string]
  list: (filters: UserFilters) => readonly ['users', 'list', UserFilters]
}

export interface Stats { visits: number }
export declare function fetchStats(): Promise<Stats>
export declare function Overview(props: { user: User; stats: Stats; notifications: { id: string; text: string }[] }): ReactNode
export declare class ApiError extends Error { constructor(status: number, message: string); status: number }
export declare function shouldRetry(failureCount: number, error: Error): boolean
export declare function fetchAnalytics(): Promise<{ visits: number }>
export declare function Profile(props: { user: User }): ReactNode
export declare function NotFound(): ReactNode
export declare function Forbidden(): ReactNode
export declare function GenericError(props: { error: Error }): ReactNode
export declare function ErrorDisplay(props: { error: Error }): ReactNode
export declare function UserError(): ReactNode
export declare function UserProfile(props: { userId: string }): ReactNode
export declare function UserProfilePage(props: { userId: string }): ReactNode
export declare function Skeleton(): ReactNode
export declare function Home(): ReactNode
