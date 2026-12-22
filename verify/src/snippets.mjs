import { isChecked, typecheck } from './typecheck.mjs'

// "Incorrect (what goes wrong):" names the harm of code that compiles.
const namesHarm = (label) => /\(.*[a-z]{3}.*\)/i.test(label)

export async function snippetProblems(blocks) {
  const results = await typecheck(blocks.filter(isChecked))
  return results.flatMap(({ skill, path, line, kind, label, errors }) => {
    const at = `${skill}/${path}`
    if (kind === 'incorrect') {
      return errors.length || namesHarm(label) ? [] : [`${at}:${line} "Incorrect" block compiles and its label names no harm`]
    }
    return errors.map((error) => `${at}:${error.line} TS${error.code} ${error.message.slice(0, 220)}`)
  })
}
