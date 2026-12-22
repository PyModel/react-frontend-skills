// @vitest-environment node
import { afterAll, describe, expect, test } from 'vitest'
import { api, check } from './check'

afterAll(() => api.close())

describe('type-interfaces-over-intersections', () => {
  const parts = 'interface A { id: string } interface B { id: number }'
  test('a conflict is an error on the interface and a silent never on the intersection', () => {
    expect(check(`${parts} interface C extends A, B {}`)).toEqual([2320])
    expect(check(`${parts} type C = A & B; declare const c: C; export const id: never = c.id`)).toEqual([])
  })
  test('an interface extends a function type but not a union or a primitive', () => {
    expect(check('type Fn = (n: number) => string; interface G extends Fn { meta: string } declare const g: G; export const s: string = g(1)')).toEqual([])
    expect(check('type U = { a: 1 } | { b: 2 }; interface G extends U { meta: string }')).toEqual([2312])
    expect(check('type S = string; interface G extends S { meta: string }')).toEqual([2312])
  })
})

describe('type-limit-recursion-depth', () => {
  const nested = (n: number) => `type Chars<S extends string> = S extends \`\${infer C}\${infer R}\` ? [C, ...Chars<R>] : []; export type X = Chars<'${'a'.repeat(n)}'>`
  const tail = (n: number) => `type Chars<S extends string, A extends string[] = []> = S extends \`\${infer C}\${infer R}\` ? Chars<R, [...A, C]> : A; export type X = Chars<'${'a'.repeat(n)}'>`
  test('a recursive call inside a tuple stops at 50 levels, a tail call at 1000', () => {
    expect(check(nested(45))).toEqual([])
    expect(check(nested(50))).not.toEqual([])
    expect(check(tail(999))).toEqual([])
    expect(check(tail(1001))).toEqual([2589])
  })
  test('recursive object types need no depth counter', () => {
    expect(check('type Json = string | number | boolean | null | Json[] | { [key: string]: Json }; export const ok: Json = { a: [1, { b: null }] }')).toEqual([])
    expect(check('type P<T> = { [K in keyof T]?: T[K] extends object ? P<T[K]> : T[K] }; interface N { value: number; next: N } export const x: P<N> = { next: { next: { next: { next: { next: { next: {} } } } } } }')).toEqual([])
  })
})

describe('type-extract-conditional-types', () => {
  test('a bare type parameter distributes over a union, T[K] does not', () => {
    const user = 'interface User { deletedAt: Date | null }'
    expect(check(`${user} type S<T> = { [K in keyof T]: T[K] extends Date ? string : T[K] }; declare const u: S<User>; export const d: string | null = u.deletedAt`)).toEqual([2322])
    expect(check(`${user} type V<T> = T extends Date ? string : T; type S<T> = { [K in keyof T]: V<T[K]> }; declare const u: S<User>; export const d: string | null = u.deletedAt`)).toEqual([])
  })
})

describe('type-avoid-large-unions', () => {
  test('template literal unions multiply until the compiler refuses at 100,000 members', () => {
    const digit = `type D = ${Array.from({ length: 10 }, (_, i) => `'${i}'`).join('|')};`
    expect(check(`${digit} export type T = \`\${D}\${D}\${D}\${D}\``)).toEqual([])
    expect(check(`${digit} export type T = \`\${D}\${D}\${D}\${D}\${D}\``)).toEqual([2590])
    const size = (count: number) => check(`type D = ${Array.from({ length: count }, (_, i) => `'${i}'`).join('|')}; type E = 'a' | 'b' | 'c'; export type T = \`\${D}\${E}\``)
    expect([size(33_333), size(33_334)]).toEqual([[], [2590]])
  })
})

describe('tscfg-strict-function-types', () => {
  test('strictFunctionTypes checks function properties and leaves methods bivariant', () => {
    const use = 'const l: L = { on: (e: MouseEvent) => {} }'
    expect(check(`interface L { on(e: Event): void } ${use}`)).toEqual([])
    expect(check(`interface L { on: (e: Event) => void } ${use}`)).toEqual([2322])
    expect(check(`interface L { on: (e: Event) => void } ${use}`, { strictFunctionTypes: false })).toEqual([])
  })
})

describe('tscfg-typescript-7', () => {
  test('an unresolved side-effect import is an error', () => {
    expect(check("import './styles.css'")).toEqual([2882])
  })
})

describe('async-explicit-return-types', () => {
  const load = 'async function load(r: Response) { if (!r.ok) return null; return r.json() }'
  test('null and response.json() collapse to Promise<any>', () => {
    expect(check(`${load} const orders = await load(new Response()); orders[0].id; export const n: number = orders.anything.at.all`)).toEqual([])
    expect(check('async function load(r: Response): Promise<string[] | null> { if (!r.ok) return null; return r.json() } export const n = (await load(new Response())).length')).toEqual([2531])
  })
})

describe('type-explicit-return-types', () => {
  test('isolatedDeclarations requires the annotation on exports', () => {
    const options = { isolatedDeclarations: true, declaration: true }
    expect(check('const load = (): Promise<number> => Promise.resolve(1); export function total() { return load() }', options)).toEqual([9013])
    expect(check('const load = (): Promise<number> => Promise.resolve(1); export function total(): Promise<number> { return load() }', options)).toEqual([])
  })
})
