// @vitest-environment node
import { describe, expect, test, vi } from 'vitest'
import { z } from 'zod'

const messages = (result: { success: boolean; error?: z.ZodError }) => result.error?.issues.map((issue) => [issue.path.join('.'), issue.message]) ?? []

describe('schema rules', () => {
  test('schema-use-primitives-correctly', () => {
    expect(z.number().safeParse(NaN).success || z.number().safeParse(Infinity).success).toBe(false)
    expect(z.int().safeParse(1e20).success).toBe(false)
    const shaped = '00000000-0000-9000-1000-000000000001'
    expect([z.uuid().safeParse(shaped).success, z.guid().safeParse(shaped).success]).toEqual([false, true])
    expect(z.date().safeParse('2026-01-01').success).toBe(false)
    expect(z.object({ a: z.unknown() }).safeParse({}).success).toBe(false)
  })

  test('schema-avoid-optional-abuse: omit(id) lets a client set the role, pick does not', () => {
    const user = z.object({ id: z.uuid(), name: z.string().min(1), role: z.enum(['admin', 'user']) })
    const input = { id: 'x', name: 'Ada', role: 'admin' }
    expect(user.omit({ id: true }).parse(input)).toEqual({ name: 'Ada', role: 'admin' })
    expect(user.pick({ name: true }).parse(input)).toEqual({ name: 'Ada' })
    expect(user.pick({ name: true }).partial().parse({})).toEqual({})
  })

  test('schema-string-validations: scheme, order, code points, datetime', () => {
    expect(z.url().safeParse('javascript:alert(1)').success).toBe(true)
    expect(z.httpUrl().safeParse('javascript:alert(1)').success).toBe(false)
    expect(z.httpUrl().safeParse('http://localhost:3000').success).toBe(false)
    expect(z.url({ protocol: /^https?$/ }).safeParse('http://localhost:3000').success).toBe(true)
    expect(z.string().min(1).trim().safeParse('   ').success).toBe(true)
    expect(z.string().trim().min(1).safeParse('   ').success).toBe(false)
    expect(z.email().trim().safeParse(' ada@example.com ').success).toBe(false)
    expect(z.string().trim().toLowerCase().pipe(z.email()).parse('  Ada@Example.com ')).toBe('ada@example.com')
    const website = z.httpUrl('Enter an http or https URL').or(z.literal('')).optional()
    expect([z.httpUrl().optional().safeParse('').success, website.parse(''), messages(website.safeParse('ada'))]).toEqual([false, '', [['', 'Enter an http or https URL']]])
    expect(z.string().max(1).safeParse('\u{1F600}').success).toBe(true)
    expect(z.string().max(1).safeParse('\u{1F468}\u200D\u{1F469}').success).toBe(false)
    expect(z.iso.datetime().safeParse('2020-01-01T06:15Z').success).toBe(false)
    expect(z.iso.datetime({ precision: -1 }).safeParse('2020-01-01T06:15Z').success).toBe(true)
    expect(z.iso.datetime().safeParse('2020-01-01T06:15:00+02:00').success).toBe(false)
    expect(z.iso.datetime({ offset: true }).safeParse('2020-01-01T06:15:00+02:00').success).toBe(true)
    expect(z.string().transform((s) => s.replace(/\s+/g, '').toUpperCase()).pipe(z.iban()).parse('de89 3704 0044 0532 0130 00')).toBe('DE89370400440532013000')
  })

  test('schema-use-enums: message, exclude, objects', () => {
    const status = z.enum(['pending', 'shipped'])
    expect(messages(status.safeParse('pendng'))).toEqual([['', 'Invalid option: expected one of "pending"|"shipped"']])
    expect(status.exclude(['shipped']).options).toEqual(['pending'])
    expect(z.enum({ Low: 'low', High: 'high' } as const).options).toEqual(['low', 'high'])
  })

  test('schema-coercion-for-form-data: booleans and empty input', () => {
    expect(z.coerce.boolean().parse('false')).toBe(true)
    expect(z.stringbool().default(false).parse('false')).toBe(false)
    expect(z.stringbool().default(false).parse(undefined)).toBe(false)
    expect(['true', '1', 'yes', 'on', 'y', 'enabled', 'TRUE'].every((value) => z.stringbool().parse(value))).toBe(true)
    expect(['false', '0', 'no', 'off', 'n', 'disabled'].some((value) => z.stringbool().parse(value))).toBe(false)
    expect(z.stringbool().safeParse('maybe').success).toBe(false)
    expect([z.coerce.number().parse(''), z.coerce.number().parse(null), z.coerce.number().safeParse(undefined).success]).toEqual([0, 0, false])
    expect([z.coerce.string().parse(''), z.coerce.string().parse(null), z.coerce.string().parse(undefined)]).toEqual(['', 'null', 'undefined'])
    expect([z.coerce.date().safeParse('').success, z.coerce.date().parse(null).getTime(), z.coerce.date().safeParse(undefined).success]).toEqual([false, 0, false])
    const price = z.string().trim().min(1, 'Price is required').pipe(z.coerce.number<string>().min(0))
    expect([messages(price.safeParse('')), price.parse('0')]).toEqual([[['', 'Price is required']], 0])
  })
})

describe('parse rules', () => {
  test('parse-async-for-async-refinements: sync methods throw, pipe skips the lookup', async () => {
    const lookup = vi.fn(async () => true)
    expect(() => z.email().refine(lookup).safeParse('ada@example.com')).toThrow('Encountered Promise during synchronous parse')
    lookup.mockClear()
    await z.email().refine(lookup).safeParseAsync('abc')
    expect(lookup).toHaveBeenCalledTimes(1)
    lookup.mockClear()
    await z.email().pipe(z.string().refine(lookup)).safeParseAsync('abc')
    expect(lookup).not.toHaveBeenCalled()
  })

  test('parse-handle-all-issues: every field, but no object refine while a field is missing', () => {
    const schema = z.object({ email: z.email(), password: z.string().min(8) })
    expect(messages(schema.safeParse({ email: 'ada', password: '123' }))).toHaveLength(2)
    // Issues without a field are in formErrors only
    const expected = ['Invalid input: expected object, received null']
    expect(z.flattenError(schema.safeParse(null).error!)).toEqual({ formErrors: expected, fieldErrors: {} })
    expect(z.flattenError(z.strictObject({ a: z.string() }).safeParse({ a: 'x', b: 1 }).error!)).toEqual({ formErrors: ['Unrecognized key: "b"'], fieldErrors: {} })
    const refined = schema.refine(() => false, 'cross-field')
    expect(messages(refined.safeParse({ email: 'ada' })).flat()).not.toContain('cross-field')
    expect(messages(refined.safeParse({ email: 'ada', password: '123' })).flat()).toContain('cross-field')
  })

  test('parse-avoid-double-validation: transformed output fails its own schema', () => {
    const schema = z.object({ quantity: z.string().transform(Number).pipe(z.number().int().positive()) })
    expect(messages(schema.safeParse(schema.parse({ quantity: '2' })))).toEqual([['quantity', 'Invalid input: expected string, received number']])
  })

  test('parse-validate-early: an empty PORT is 0 without a minimum', () => {
    expect(z.coerce.number().int().default(3000).parse('')).toBe(0)
    const env = z.object({ DATABASE_URL: z.url(), PORT: z.coerce.number().int().min(1).default(3000) })
    expect(env.parse({ DATABASE_URL: 'postgres://user@localhost:5432/app' }).PORT).toBe(3000)
    expect(messages(env.safeParse({ DATABASE_URL: 'postgres://user@localhost:5432/app', PORT: '' })).map(([path]) => path)).toEqual(['PORT'])
  })

  test('parse-never-trust-json: undefined from invalid JSON fails an object or array schema', () => {
    expect(z.array(z.string()).safeParse(undefined).success).toBe(false)
  })

  test('parse-validate-for-boolean-checks: no parsed value, async needs validateAsync', async () => {
    const query = z.object({ page: z.string().transform(Number) })
    const input: unknown = { page: '2' }
    if (!query.validate(input)) throw new Error('expected valid input')
    expect(input.page + 1).toBe('21')
    const name = z.string().refine(async (value) => value !== 'taken')
    expect(() => name.validate('alice')).toThrow('Encountered Promise')
    expect([await name.validateAsync('alice'), await name.validateAsync('taken')]).toEqual([true, false])
  })
})
