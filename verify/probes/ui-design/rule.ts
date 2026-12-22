import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { codeBlocks } from '../../src/extract.mjs'

export const rule = (name: string) => readFileSync(join(import.meta.dirname, '../../../skills/ui-design/references', `${name}.md`), 'utf8')

// The code that agents copy, so that a probe cannot pass on a better version of it
export function code(name: string, kind: 'incorrect' | 'correct' | 'other', lang: string, number = 0): string {
  const found = codeBlocks(rule(name)).filter((block) => block.kind === kind && block.lang === lang)[number]
  if (!found) throw new Error(`${name} has no ${kind} ${lang} block ${number}`)
  return found.code
}
