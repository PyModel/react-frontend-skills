import { isChecked, typecheck } from './typecheck.mjs'

// "Incorrect (what goes wrong):" names the harm of code that compiles.
const namesHarm = (label) => /\(.*[a-z]{3}.*\)/i.test(label)

const FILE_COMMENT = /^\s*(?:\/\/|\/\*)\s*([\w./()[\]@-]*\/[\w.()[\]@-]+|[\w-]+\.test)\.(tsx?|mts|jsx?|mjs)\b/
const JSX = /(^|[\s(=?:&|>{])<[A-Za-z][\w.]*(\s[^<>]*)?\/>|<\/[A-Za-z][\w.]*>/

// JSX under a comment that names a .ts file: the reader gets a parse error. The type check reads
// every block as .tsx first, so it does not see this.
export function jsxInTsProblems(blocks) {
  return blocks.filter(isChecked).flatMap(({ skill, path, line, code }) => {
    let extension
    let reported = false
    return code.split('\n').flatMap((text, index) => {
      const file = FILE_COMMENT.exec(text)
      if (file) {
        extension = file[2]
        reported = false
      } else if (!reported && /^m?ts$/.test(extension ?? '') && !/^\s*(\/\/|\*)/.test(text) && JSX.test(text)) {
        reported = true
        return [`${skill}/${path}:${line + index + 1} JSX in a file that the comment names .${extension}`]
      }
      return []
    })
  })
}

export async function snippetProblems(blocks) {
  const results = await typecheck(blocks.filter(isChecked))
  return jsxInTsProblems(blocks).concat(results.flatMap(({ skill, path, line, kind, label, errors }) => {
    const at = `${skill}/${path}`
    if (kind === 'incorrect') {
      return errors.length || namesHarm(label) ? [] : [`${at}:${line} "Incorrect" block compiles and its label names no harm`]
    }
    return errors.map((error) => `${at}:${error.line} TS${error.code} ${error.message.slice(0, 220)}`)
  }))
}
