import { appendFileSync } from 'node:fs'
import { test } from '@playwright/test'

const log = (line: string) => appendFileSync(process.env.LOCK_LOG!, `${line}\n`)
const work = (name: string) => async () => {
  log(`start ${name}`)
  await new Promise((done) => setTimeout(done, 1500))
  log(`end ${name}`)
}

test('locked a', { lock: 'account' }, work('locked'))
test('locked b', { lock: 'account' }, work('locked'))
test('free a', work('free'))
test('free b', work('free'))
