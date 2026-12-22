import type { graphql } from 'msw/graphql'
// Typed stand-ins for the reader's own code in the msw snippets.
import type { ReactElement } from 'react'
import type { RequestHandler } from 'msw'
import type { SetupServer } from 'msw/node'
import type { SetupWorker } from 'msw/browser'

export interface User {
  id: string
  name: string
  email: string
  createdAt: string
  updatedAt: string
}

export declare const api: ReturnType<typeof graphql.link>
export declare const mockUsers: User[]
export declare const mockProducts: { id: string; category: string; price: number }[]
export declare const mockItems: { id: string; tags: string[] }[]

export declare const handlers: RequestHandler[]
export declare const server: SetupServer
export declare const worker: SetupWorker
export declare function UserProfile(props: { userId?: string }): ReactElement
export declare function UserList(): ReactElement
export declare function Dashboard(): ReactElement
export declare function CreateUserForm(): ReactElement
export declare function HomePage(): ReactElement
export declare function DataFetcher(): ReactElement
export declare function App(): ReactElement
export declare function createUser(input: { name: string; email: string }): Promise<User>
