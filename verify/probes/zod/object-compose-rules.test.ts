// @vitest-environment node
import { describe, expect, test } from 'vitest'
import { z } from 'zod'

const issues = (result: { error?: z.ZodError }) => result.error?.issues.map((issue) => [issue.path.join('.'), issue.message]) ?? []

describe('object rules', () => {
  test('object-discriminated-unions: a union has one issue without a path', () => {
    const options = [z.object({ channel: z.literal('email'), address: z.email() }), z.object({ channel: z.literal(['push', 'sms']), token: z.string() })] as const
    expect(issues(z.union(options).safeParse({ channel: 'email' }))).toEqual([['', 'Invalid input']])
    const tagged = z.discriminatedUnion('channel', options)
    expect(issues(tagged.safeParse({ channel: 'email' }))).toEqual([['address', 'Invalid input: expected string, received undefined']])
    expect(tagged.parse({ channel: 'sms', token: 't' })).toEqual({ channel: 'sms', token: 't' })
    expect(z.discriminatedUnion('kind', [tagged.options[0].extend({ kind: z.null() }), z.object({ kind: z.enum(['a', 'b']) })]).safeParse({ kind: 'b' }).success).toBe(true)
  })

  test('object-strict-vs-strip: unknown keys, one level only', () => {
    expect(z.object({ retries: z.number().optional() }).parse({ retires: 5 })).toEqual({})
    expect(issues(z.strictObject({ retries: z.number().optional() }).safeParse({ retires: 5 }))).toEqual([['', 'Unrecognized key: "retires"']])
    expect(z.strictObject({ a: z.object({ b: z.string() }) }).parse({ a: { b: '1', c: 2 } })).toEqual({ a: { b: '1' } })
    expect(z.looseObject({ id: z.string() }).parse({ id: '1', x: 2 })).toEqual({ id: '1', x: 2 })
    expect(z.object({ id: z.string() }).catchall(z.string()).safeParse({ id: '1', x: 2 }).success).toBe(false)
  })

  test('object-partial-for-updates: defaults, exactPartial, depth, refinements', () => {
    const base = z.object({ title: z.string(), status: z.enum(['draft', 'published']).default('draft') })
    expect(base.partial().parse({ title: 'New' })).toEqual({ title: 'New', status: 'draft' })
    const update = z.object({ name: z.string().min(1), role: z.string() }).pick({ name: true }).partial()
    expect([update.safeParse({ name: '' }).success, update.parse({ name: 'Ada', role: 'editor' })]).toEqual([false, { name: 'Ada' }])
    expect(z.object({ title: z.string() }).partial().safeParse({ title: undefined }).success).toBe(true)
    expect(z.object({ title: z.string() }).exactPartial().safeParse({ title: undefined }).success).toBe(false)
    const nested = z.object({ address: z.object({ city: z.string() }) })
    expect([nested.partial().safeParse({ address: {} }).success, z.deepPartial(nested).safeParse({ address: {} }).success]).toEqual([false, true])
    expect(() => nested.refine(() => true).partial()).toThrow()
  })

  test('object-pick-omit: omit keeps later fields, pick does not; unknown keys and refinements throw', () => {
    const user = z.object({ name: z.string(), hash: z.string(), isAdmin: z.boolean() })
    const input = { name: 'Ada', isAdmin: true }
    expect(user.omit({ hash: true }).parse(input)).toEqual(input)
    expect(user.pick({ name: true }).parse(input)).toEqual({ name: 'Ada' })
    expect(() => user.pick({ nmae: true } as never).shape).toThrow()
    expect(() => user.refine(() => true).pick({ name: true })).toThrow()
  })

  test('object-extend-for-composition: policy, refinements, spread', () => {
    const strict = z.strictObject({ a: z.string() })
    expect(strict.extend({ b: z.string() }).safeParse({ a: '1', b: '2', c: 3 }).success).toBe(false)
    expect(z.object({ ...strict.shape }).safeParse({ a: '1', c: 3 }).success).toBe(true)
    const refined = z.object({ a: z.string() }).refine(() => false, 'refined')
    expect(() => refined.extend({ a: z.string() })).toThrow('safeExtend')
    expect(issues(refined.safeExtend({ b: z.string() }).safeParse({ a: '1', b: '2' }))).toEqual([['', 'refined']])
    expect(z.object({ ...refined.shape }).safeParse({ a: '1' }).success).toBe(true)
  })

  test('object-optional-vs-nullable: the table', () => {
    const accepts = (value: z.ZodType) => [{}, { a: undefined }, { a: null }].map((input) => z.object({ a: value }).safeParse(input).success)
    expect(accepts(z.string().optional())).toEqual([true, true, false])
    expect(accepts(z.string().exactOptional())).toEqual([true, false, false])
    expect(accepts(z.string().nullable())).toEqual([false, false, true])
    expect(accepts(z.string().nullish())).toEqual([true, true, true])
  })
})

describe('compose rules', () => {
  test('compose-intersection: with a union it works, with two transforms it throws', () => {
    const method = z.discriminatedUnion('method', [z.object({ method: z.literal('card'), token: z.string() }), z.object({ method: z.literal('invoice'), vatId: z.string() })])
    expect(z.object({ id: z.string() }).and(method).parse({ id: '1', method: 'card', token: 't' })).toEqual({ id: '1', method: 'card', token: 't' })
    const left = z.object({ a: z.string().transform((value) => value.length) })
    const right = z.object({ a: z.string() })
    expect(() => left.and(right).safeParse({ a: 'x' })).toThrow('Unmergable intersection')
  })

  test('compose-lazy-recursive: getters work, deep input throws out of safeParse', () => {
    const category = z.object({ name: z.string(), get children() { return z.array(category) } })
    expect(category.parse({ name: 'a', children: [{ name: 'b', children: [] }] }).children[0]?.name).toBe('b')
    expect(category.pick({ name: true }).parse({ name: 'a' })).toEqual({ name: 'a' })
    const text = '{"name":"a","children":['.repeat(5000) + ']}'.repeat(5000)
    const input: unknown = JSON.parse(text)
    expect(() => category.safeParse(input)).toThrow(RangeError)
    expect(z.json().safeParse({ a: [1, null] }).success).toBe(true)
  })

  test('compose-preprocess: hand-written conversions accept bad values', () => {
    expect(z.preprocess((value) => String(value).trim(), z.string().min(1)).parse(undefined)).toBe('undefined')
    const age = z.preprocess((value: string | undefined) => (value === '' ? undefined : value), z.coerce.number<string | undefined>().int().min(0).optional())
    expect([age.parse(''), age.parse(undefined), age.parse('42'), age.safeParse('x').success]).toEqual([undefined, undefined, 42, false])
  })

  test('compose-pipe: the second schema checks the new value and only runs after the first', () => {
    const cents = z.string().trim().regex(/^\d+(\.\d{1,2})?$/, 'format').transform((text) => Math.round(Number(text) * 100)).pipe(z.int().max(1_000_000, 'max'))
    expect([cents.parse('19.99'), issues(cents.safeParse('12abc')), issues(cents.safeParse('10001'))]).toEqual([1999, [['', 'format']], [['', 'max']]])
    const list = z.string().transform((text) => text.split(',').map((part) => part.trim())).pipe(z.array(z.email()))
    expect(issues(list.safeParse('ada@example.com, bad'))).toEqual([['1', 'Invalid email address']])
    expect(z.coerce.number().min(1).safeParse('').success).toBe(false)
  })
})
