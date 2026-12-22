// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, expectTypeOf, test } from 'vitest'
import { z } from 'zod'
import { fr } from 'zod/locales'

afterEach(() => { z.config({ customError: undefined }) })
const messages = (result: { error?: z.ZodError }) => result.error?.issues.map((issue) => issue.message) ?? []

describe('type rules', () => {
  test('type-input-vs-output: defaults, transforms and coercion have two types', () => {
    const schema = z.object({ at: z.iso.datetime().transform((value) => new Date(value)), kind: z.enum(['a', 'b']).default('a') })
    expectTypeOf<z.input<typeof schema>>().toEqualTypeOf<{ at: string; kind?: 'a' | 'b' | undefined }>()
    expectTypeOf<z.output<typeof schema>>().toEqualTypeOf<{ at: Date; kind: 'a' | 'b' }>()
    const loose = z.coerce.number()
    const typed = z.coerce.number<string>()
    expectTypeOf<z.input<typeof loose>>().toEqualTypeOf<unknown>()
    expectTypeOf<z.input<typeof typed>>().toEqualTypeOf<string>()
  })

  test('type-branded-types: a brand has no runtime part', () => {
    const schema = z.uuid()
    expect(schema.brand<'UserId'>()).toBe(schema)
  })

  test('type-enable-strict-mode: null and optional access compile only without strict', { timeout: 60_000 }, () => {
    const verify = resolve(import.meta.dirname, '../..')
    const dir = mkdtempSync(join(verify, 'probes/zod/tmp-'))
    try {
      writeFileSync(join(dir, 'a.ts'), "import { z } from 'zod'\nconst schema = z.object({ name: z.string(), nick: z.string().optional() })\ntype User = z.infer<typeof schema>\nexport const user: User = { name: null }\nexport const upper = (u: User) => u.nick.toUpperCase()\n")
      const run = (strict: string) => {
        const args = ['node_modules/typescript/lib/tsc.js', '--noEmit', '--strict', strict, '--module', 'nodenext', '--target', 'es2024', '--skipLibCheck', join(dir, 'a.ts')]
        return [...spawnSync(process.execPath, args, { cwd: verify, encoding: 'utf8' }).stdout.matchAll(/TS\d+/g)].map(([code]) => code)
      }
      expect(run('true')).toEqual(['TS2322', 'TS18048'])
      expect(run('false')).toEqual([])
    } finally {
      rmSync(dir, { recursive: true })
    }
  })
})

describe('error rules', () => {
  test('error-custom-messages: defaults, schema message against check message, precedence', () => {
    const schema = z.object({ email: z.email(), password: z.string().min(8), age: z.number().min(18) })
    expect(messages(schema.safeParse({ email: 'bad', password: '123', age: 15 }))).toEqual(['Invalid email address', 'Too small: expected string to have >=8 characters', 'Too small: expected number to be >=18'])
    const password = z.string('Enter a password').min(8, 'Use at least 8 characters')
    expect([messages(password.safeParse(undefined)), messages(password.safeParse('')), messages(password.safeParse(5))]).toEqual([['Enter a password'], ['Use at least 8 characters'], ['Enter a password']])
    // The schema message is also the text of a check without its own message
    expect(messages(z.string('Enter a password').min(8).safeParse('abc'))).toEqual(['Enter a password'])
    z.config({ customError: () => 'global' })
    expect(messages(z.string().safeParse(1))).toEqual(['global'])
    expect(messages(z.string().safeParse(1, { error: () => 'per parse' }))).toEqual(['per parse'])
    expect(messages(z.string('schema').safeParse(1, { error: () => 'per parse' }))).toEqual(['schema'])
  })

  test('error-use-flatten and error-path-for-nested', () => {
    const schema = z.object({ items: z.array(z.object({ quantity: z.number().positive('Must be positive') })) })
    const { error } = schema.safeParse({ items: [{ quantity: 1 }, { quantity: -1 }] })
    expect(z.flattenError(error!).fieldErrors).toEqual({ items: ['Must be positive'] })
    expect(z.flattenError(error!, (issue) => issue.code).fieldErrors).toEqual({ items: ['too_small'] })
    expect(z.treeifyError(error!).properties?.items?.items?.[1]?.properties?.quantity?.errors).toEqual(['Must be positive'])
    expect(z.core.toDotPath(error!.issues[0]!.path)).toBe('items[1].quantity')
    expect(z.prettifyError(error!)).toContain('at items[1].quantity')
  })

  test('error-i18n: a locale per parse, schema text wins, messages are built at read time', () => {
    const french = { error: fr().localeError }
    expect(messages(z.email().safeParse('x', french))).toEqual(['adresse e-mail invalide'])
    expect(messages(z.string().safeParse(1))).toEqual(['Invalid input: expected string, received number'])
    expect(messages(z.string().min(1, 'Name is required').safeParse('', french))).toEqual(['Name is required'])
    const result = z.string().safeParse(1)
    z.config({ customError: () => 'set after the parse' })
    expect(messages(result)).toEqual(['set after the parse'])
  })

  test('error-avoid-throwing-in-refine: errors escape safeParse, chained checks all report', () => {
    expect(() => z.string().refine(() => { throw new Error('boom') }).safeParse('x')).toThrow('boom')
    expect(() => z.string().transform(() => { throw new Error('boom') }).safeParse('x')).toThrow('boom')
    const json = z.string().transform((text, ctx) => {
      try { return JSON.parse(text) as unknown } catch { ctx.addIssue({ code: 'custom', message: 'Not valid JSON' }); return z.NEVER }
    })
    expect([json.parse('[1]'), messages(json.safeParse('{'))]).toEqual([[1], ['Not valid JSON']])
    const config = json.pipe(z.object({ theme: z.string() }))
    expect([config.parse('{"theme":"dark"}'), messages(config.safeParse('{')), config.safeParse('{}').error?.issues[0]?.path]).toEqual([{ theme: 'dark' }, ['Not valid JSON'], ['theme']])
    expect(messages(z.string().min(8, 'length').regex(/[A-Z]/, 'upper').regex(/[0-9]/, 'digit').safeParse('weak'))).toEqual(['length', 'upper', 'digit'])
  })
})
