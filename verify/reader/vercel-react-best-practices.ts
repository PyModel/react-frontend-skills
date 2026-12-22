// Typed stand-ins for the reader's own code. No library names here.
import type { RefObject } from 'react'

export declare const pageName: 'home' | 'settings'
export declare const carouselRef: RefObject<HTMLDivElement | null>
export declare function slugify(text: string): string
export declare function escapeRegex(text: string): string

export interface User { id: string; name: string; email: string; isAdmin: boolean; isTester: boolean; isActive: boolean }
export interface Cart { lines: { price: number }[]; readonly total: number }
export interface Item { id: string; name: string }
export declare function fuzzyMatch(item: Item, query: string): boolean
export declare const db: {
  user: {
    findUnique(query: { where: { id: string | number } }): Promise<User | null>
    update(query: { where: { id: string }; data: Partial<User> }): Promise<User>
    delete(query: { where: { id: string } }): Promise<User>
  }
}
