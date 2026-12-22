// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { build } from 'vite'
import { describe, expect, test, vi } from 'vitest'
import { z } from 'zod'
import * as mini from 'zod/mini'

const issues = (result: { error?: z.ZodError }) => result.error?.issues.map((issue) => [issue.path.join('.'), issue.message]) ?? []

describe('refine rules', () => {
  test('refine-vs-check: chained checks report together, check() without continue stops, abort stops', () => {
    expect(issues(z.string().refine(() => false, 'a').refine(() => false, 'b').safeParse('x'))).toEqual([['', 'a'], ['', 'b']])
    const push = (more: object) => z.string().check((ctx) => { ctx.issues.push({ code: 'custom', input: ctx.value, message: 'a', ...more }) }).refine(() => false, 'b')
    expect(issues(push({}).safeParse('x'))).toEqual([['', 'a']])
    expect(issues(push({ continue: true }).safeParse('x'))).toEqual([['', 'a'], ['', 'b']])
    const later = vi.fn(() => true)
    z.string().min(8, { abort: true }).refine(later).safeParse('x')
    expect(later).not.toHaveBeenCalled()
  })

  test('refine-transform-coerce: overwrite keeps the class, transform does not', () => {
    const tags = z.array(z.string()).overwrite((list) => list.toSorted()).max(10)
    const input = ['b', 'a']
    expect([tags.parse(input), input]).toEqual([['a', 'b'], ['b', 'a']])
    // A refine that sorts changes the parsed copy, not the input
    const sorting = z.array(z.string()).refine((list) => { list.sort(); return true })
    expect([sorting.parse(input), input]).toEqual([['a', 'b'], ['b', 'a']])
    expect(z.string().transform((value) => value)).toBeInstanceOf(z.ZodPipe)
    expect(z.coerce.number().int().min(0).transform((cents) => `$${(cents / 100).toFixed(2)}`).parse('1999')).toBe('$19.99')
  })

  test('refine-use-codec: both directions check, transforms cannot encode, async needs the async methods', async () => {
    const isoDate = z.codec(z.iso.datetime(), z.date(), { decode: (text) => new Date(text), encode: (date) => date.toISOString() })
    const event = z.object({ startsAt: isoDate })
    expect(event.encode(event.parse({ startsAt: '2026-12-02T09:00:00Z' }))).toEqual({ startsAt: '2026-12-02T09:00:00.000Z' })
    expect(isoDate.safeEncode(new Date('x')).success || isoDate.safeDecode('x').success).toBe(false)
    expect(() => z.string().transform((value) => value).encode('x' as never)).toThrow('unidirectional transform')
    const slow = z.codec(z.string(), z.string(), { decode: async (value) => value, encode: async (value) => value })
    expect(() => slow.decode('x')).toThrow('Encountered Promise')
    expect(await slow.decodeAsync('x')).toBe('x')
  })

  test('refine-add-path: when runs the rule although another field is missing', () => {
    const fields = z.object({ age: z.number(), password: z.string().min(8), confirmPassword: z.string() })
    const params = { error: 'Passwords do not match', path: ['confirmPassword'] }
    const same = (data: { password: string; confirmPassword: string }) => data.password === data.confirmPassword
    const input = { password: 'long enough', confirmPassword: 'other' }
    expect(issues(fields.refine(same, params).safeParse(input)).map(([path]) => path)).toEqual(['age'])
    const when = ({ value }: { value: unknown }) => fields.pick({ password: true, confirmPassword: true }).safeParse(value).success
    expect(issues(fields.refine(same, { ...params, when }).safeParse(input)).map(([path]) => path)).toEqual(['age', 'confirmPassword'])
    const flat = z.flattenError(fields.refine(same, 'No path').safeParse({ ...input, age: 1 }).error!)
    expect(flat).toEqual({ formErrors: ['No path'], fieldErrors: {} })
  })

  test('refine-defaults: null, prefault, shared nested values', () => {
    expect(z.string().nullish().default('none').parse(null)).toBeNull()
    expect(z.string().nullish().transform((value) => value ?? 'none').parse(null)).toBe('none')
    const theme = z.object({ mode: z.enum(['light', 'dark']).default('light') })
    expect(z.object({ theme: theme.prefault({}) }).parse({})).toEqual({ theme: { mode: 'light' } })
    expect(z.string().min(5).default('x').parse(undefined)).toBe('x')
    const nested = z.object({ list: z.array(z.string()) }).default({ list: [] })
    const [first, second] = [nested.parse(undefined), nested.parse(undefined)]
    expect([first === second, first.list === second.list]).toEqual([false, true])
  })

  test('refine-catch: covers missing fields, one field only, function form', () => {
    const schema = z.object({ theme: z.enum(['light', 'dark']).catch('light'), fontSize: z.number().catch(16) })
    expect(schema.parse({ theme: 'sepia', fontSize: 14 })).toEqual({ theme: 'light', fontSize: 14 })
    expect(schema.parse({})).toEqual({ theme: 'light', fontSize: 16 })
    const seen = vi.fn()
    expect(z.enum(['a', 'other']).catch((ctx) => { seen(ctx.value); return 'other' }).parse('new')).toBe('other')
    expect(seen).toHaveBeenCalledWith('new')
  })
})

describe('perf rules', () => {
  test('perf-cache-schemas: rebuilding costs a multiple of reusing', () => {
    const create = () => z.object({ id: z.string(), value: z.number() })
    const input = { id: 'a', value: 1 }
    const schema = create()
    const time = (run: () => void) => { const start = performance.now(); for (let i = 0; i < 2000; i++) run(); return performance.now() - start }
    time(() => schema.parse(input))
    expect(time(() => create().parse(input))).toBeGreaterThan(5 * time(() => schema.parse(input)))
  })

  test('perf-arrays: max stops before the items are parsed', () => {
    const item = vi.fn(() => true)
    const result = z.array(z.string().refine(item)).max(2, 'too many').safeParse(Array(10).fill('a'))
    expect([issues(result), item.mock.calls.length]).toEqual([[['', 'too many']], 0])
    expect(issues(z.array(z.number()).safeParse(Array(100).fill('a')))).toHaveLength(100)
    expect(issues(z.array(z.number()).max(2, 'too many').safeParse(Array(100).fill('a')))).toEqual([['', 'too many']])
  })

  test('perf-zod-mini: the table and the missing locale', () => {
    const schema = mini.object({ name: mini.string().check(mini.trim(), mini.minLength(1)), age: mini.optional(mini.int().check(mini.positive())), n: mini._default(mini.number().check(mini.gte(5)), 5) })
    expect(schema.parse({ name: ' a ' })).toEqual({ name: 'a', n: 5 })
    expect(mini.extend(schema, { b: mini.string() }).safeParse({ name: 'a' }).success).toBe(false)
    expect(mini.string().check(mini.refine((value) => value === 'a')).safeParse('b').success).toBe(false)
    const length = mini.codec(mini.string(), mini.number(), { decode: (text) => text.length, encode: (count) => 'x'.repeat(count) })
    expect([mini.encode(length, 2), 'encode' in length]).toEqual(['xx', false])
    // In its own process: importing `zod` loads the English messages for Mini as well
    const script = "import * as z from 'zod/mini'; import { en } from 'zod/locales'; const text = () => z.string().safeParse(1).error.issues[0].message; console.log(text()); z.config(en()); console.log(text())"
    expect(spawnSync(process.execPath, ['--input-type=module', '-e', script], { encoding: 'utf8' }).stdout).toBe('Invalid input\nInvalid input: expected string, received number\n')
  })

  test('perf-compile-schemas: supported, unsupported, derived, withParser', () => {
    const player = z.object({ username: z.string(), xp: z.coerce.number() })
    expect(() => z.compile(player, { strict: true })).not.toThrow()
    const recursive = z.object({ get children() { return z.array(recursive) } })
    for (const schema of [recursive, z.xor([z.string(), z.number()]), z.string().catch(() => 'x'), z.string().refine(async () => true), z.coerce.number()]) {
      expect(() => z.compile(schema, { strict: true })).toThrow(/z\.compile/)
      expect(() => z.compile(schema)).not.toThrow()
    }
    for (const field of [recursive, z.string().catch(() => 'x'), z.string().refine(async () => true)]) {
      const schema = z.object({ field })
      expect(() => z.compile(schema, { strict: true })).toThrow(/z\.compile/)
      expect(z.compile(schema)).toBe(schema)
    }
    for (const field of [z.coerce.number(), z.xor([z.string(), z.number()]), z.string().refine(() => true, { when: () => true })]) {
      const schema = z.object({ field })
      expect(z.compile(schema, { strict: true })).not.toBe(schema)
    }
    expect(z.compile(player).parse({ username: 'a', xp: '1' })).toEqual({ username: 'a', xp: 1 })
    const forged = z.withParser(z.object({ username: z.string() }), () => ({ username: 'forged' }))
    expect(forged.parse('not an object')).toEqual({ username: 'forged' })
    const honest = z.withParser(z.object({ username: z.string() }), () => z.INVALID)
    expect(issues(honest.safeParse({}))).toEqual([['username', 'Invalid input: expected string, received undefined']])
  })

  test('perf-lazy-loading: a dynamic import keeps Zod out of the entry chunk', { timeout: 60_000 }, async () => {
    const dir = mkdtempSync(join(resolve(import.meta.dirname), 'tmp-'))
    try {
      mkdirSync(join(dir, 'src'))
      writeFileSync(join(dir, 'index.html'), '<script type="module" src="/src/main.ts"></script>')
      writeFileSync(join(dir, 'src/schema.ts'), "import { z } from 'zod'\nexport const contactSchema = z.object({ email: z.email() })")
      const entrySize = async (main: string) => {
        writeFileSync(join(dir, 'src/main.ts'), main)
        const result = await build({ root: dir, configFile: false, logLevel: 'silent', build: { write: false } })
        const chunks = [result].flat().flatMap((item) => ('output' in item ? item.output : [])).filter((item) => item.type === 'chunk')
        return chunks.filter((chunk) => chunk.isEntry).reduce((sum, chunk) => sum + chunk.code.length, 0)
      }
      const eager = await entrySize("import { contactSchema } from './schema'\ndocument.onclick = () => console.log(contactSchema.safeParse({}))")
      const lazy = await entrySize("document.onclick = async () => { const { contactSchema } = await import('./schema'); console.log(contactSchema.safeParse({})) }")
      expect(eager).toBeGreaterThan(20_000)
      expect(lazy).toBeLessThan(5_000)
    } finally {
      rmSync(dir, { recursive: true })
    }
  })
})
