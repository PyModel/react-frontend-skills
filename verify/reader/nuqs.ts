// Typed stand-ins for the reader's own code in the nuqs snippets. No library names here.
import type { ReactNode } from 'react'
import { createLoader, createSearchParamsCache, parseAsInteger, parseAsString } from 'nuqs/server'

export const searchParams = {
  q: parseAsString.withDefault(''),
  category: parseAsString.withDefault(''),
  page: parseAsInteger.withDefault(1),
}
export const loadSearchParams = createLoader(searchParams)
export const searchParamsCache = createSearchParamsCache(searchParams)

export interface Coordinates { latitude: number; longitude: number; zoomLevel: number }

export declare function Results(props: { query: string; page: number }): ReactNode
export declare function ResultsList(props: { query: string }): ReactNode
export declare function ExpensiveSidebar(): ReactNode
export declare function StoreMap(props: Coordinates): ReactNode
export declare function AppRoutes(): ReactNode
export declare function App(): ReactNode
export declare function search(query: string): Promise<{ id: string }[]>
export declare const analytics: { track(event: string, data: Record<string, string | null>): void }
