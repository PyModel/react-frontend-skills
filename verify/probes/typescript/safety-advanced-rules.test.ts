// @vitest-environment node
import { afterAll, describe, expect, test } from 'vitest'
import { api, check } from './check'

afterAll(() => api.close())

describe('safety rules', () => {
  test('safety-assertion-functions: a const arrow without an annotation cannot be called as an assertion', () => {
    expect(check('function a(x: unknown): asserts x is string {} export function f(v: unknown) { a(v); return v.length }')).toEqual([])
    expect(check('const a = (x: unknown): asserts x is string => {}; export function f(v: unknown) { a(v) }')).toEqual([2775])
  })

  test('safety-const-assertions: variables widen, direct arguments do not', () => {
    const point = 'declare function moveTo(p: readonly [number, number]): void;'
    expect(check(`${point} const p = [0, 0]; moveTo(p)`)).toEqual([2345])
    expect(check(`${point} const p = [0, 0] as const; moveTo(p); moveTo([0, 0])`)).toEqual([])
    expect(check("declare function get(m: 'GET'): void; const e = { m: 'GET' }; get(e.m)")).toEqual([2345])
  })

  test('safety-exhaustive-checks: only a declared return type reports a missing case', () => {
    const union = "type S = 'a' | 'b';"
    expect(check(`${union} export function f(s: S): string { switch (s) { case 'a': return 'x' } }`)).toEqual([2366])
    expect(check(`${union} export function f(s: S): void { switch (s) { case 'a': console.log(1) } }`)).toEqual([])
    expect(check(`${union} export function f(s: S) { switch (s) { case 'a': return 'x' } }`)).toEqual([])
    expect(check(`${union} export function f(s: S) { let label: string; switch (s) { case 'a': label = 'x' } return label }`)).toEqual([2454])
    expect(check(`${union} declare function never(v: never): never; export function f(s: S): void { switch (s) { case 'a': break; default: never(s) } }`)).toEqual([2345])
  })

  test('safety-prefer-unknown-over-any: any spreads, unknown needs a check', () => {
    expect(check("export const n: number = JSON.parse('{}').a.b.c")).toEqual([])
    expect(check("const d: unknown = JSON.parse('{}'); export const n = d.a")).toEqual([18046])
    expect(check('type C<T extends (...args: unknown[]) => unknown> = T; export type X = C<(id: string) => void>')).toEqual([2344])
    expect(check('type C<T extends (...args: any[]) => unknown> = T; export type X = C<(id: string) => void>')).toEqual([])
  })

  test('safety-strict-null-checks: strict leaves indexed access unchecked', () => {
    const source = 'const items: string[] = []; const byId: Record<string, { x: number }> = {}; export const r = [items[0].length, byId.a.x]; new Map<string, string>().get("a").length'
    expect(check(source)).toEqual([2532])
    expect(check(source, { noUncheckedIndexedAccess: true })).toEqual([2532, 18048, 2532])
  })

  test('safety-use-type-guards: literal tags and undefined filters narrow without a guard', () => {
    expect(check("type R = { s: 'ok'; d: string } | { s: 'err'; m: string }; export const f = (r: R): string => (r.s === 'ok' ? r.d : r.m)")).toEqual([])
    expect(check('export const n: number[] = [1, undefined].filter((x) => x !== undefined)')).toEqual([])
    expect(check('export const lie = (v: unknown): v is { id: string } => typeof v === "object"')).toEqual([])
  })
})

describe('advanced rules', () => {
  test('advanced-branded-types: brands do not mix, and a brand is still a string', () => {
    const types = "declare const b: unique symbol; type Brand<T, N extends string> = T & { readonly [b]: N }; declare const o: Brand<string, 'O'>;"
    expect(check(`${types} export const u: Brand<string, 'U'> = o`)).toEqual([2322])
    expect(check(`${types} export const u: Brand<string, 'U'> = 'plain'`)).toEqual([2322])
    expect(check(`${types} export const s: string = o`)).toEqual([])
    expect(19.99 * 100).toBe(1998.9999999999998)
  })

  test('advanced-satisfies-operator: satisfies keeps keys, and needs as const for literal values', () => {
    const nav = "interface N { path: string } const n = [{ path: '/' }, { path: '/o' }]"
    expect(check(`${nav} satisfies N[]; export const p: '/' | '/o' = n[0].path`)).toEqual([2322])
    expect(check(`${nav} as const satisfies readonly N[]; export const p: '/' | '/o' = n[0].path`)).toEqual([])
    expect(check('const c: Record<string, number> = { red: 1 }; export const p = c.pink.toFixed()')).toEqual([])
    expect(check('const c = { red: 1 } satisfies Record<string, number>; export const p = c.pink')).toEqual([2339])
  })

  test('advanced-template-literal-types: placeholders accept an empty string and exponent notation', () => {
    expect(check("export const a: `/api/${string}` = '/api/'; export const b: `${number}px` = '1e3px'")).toEqual([])
    expect(check("export const b: `${number}px` = '100'")).toEqual([2322])
  })
})
