// @vitest-environment node
import { expect, test } from 'vitest'
import { classNames, classReport, unknownClasses } from './classes.mjs'
import { reader } from './reader.mjs'

test('every CSS block of the tailwind skill compiles and every class outside an Incorrect block generates CSS', async () => {
  const { problems, checked } = await classReport('tailwind', reader.tailwind)
  expect(problems).toEqual([])
  expect(checked).toBeGreaterThan(150)
})

test('the check finds a class that Tailwind does not know', async () => {
  expect(await unknownClasses(['flex', 'hover:scrollbar-default', 'bg-opacity-50', 'p-4', 'flex'])).toEqual(['hover:scrollbar-default', 'bg-opacity-50'])
})

test('class names are read from strings, templates and nested expressions', () => {
  const code = '<a class="a b" /><b className={cn("c", on && \'d\')} /><i className={`e ${on ? "f" : "g"} h`} />'
  expect(classNames(code).sort()).toEqual(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'])
})
