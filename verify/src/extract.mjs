import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const RULE_DIRS = ['references', 'rules']

const ruleDirOf = (skillsDir, skill) => RULE_DIRS.find((dir) => existsSync(join(skillsDir, skill, dir)))

const markdownIn = (dir) => readdirSync(dir).filter((file) => file.endsWith('.md')).sort()

export function skillNames(skillsDir) {
  return readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort()
}

// Every rule file of a skill, without `_sections.md` and other underscore files.
export function ruleFiles(skillsDir, skill) {
  const dir = ruleDirOf(skillsDir, skill)
  if (!dir) return []
  return markdownIn(join(skillsDir, skill, dir))
    .filter((file) => !file.startsWith('_'))
    .map((file) => `${dir}/${file}`)
}

export function markdownFiles(skillsDir, skill) {
  const dir = ruleDirOf(skillsDir, skill)
  const nested = dir ? markdownIn(join(skillsDir, skill, dir)).map((file) => `${dir}/${file}`) : []
  return ['SKILL.md', ...nested]
}

function kindOf(label) {
  if (/^incorrect\b/i.test(label)) return 'incorrect'
  if (/^correct\b/i.test(label)) return 'correct'
  return 'other'
}

const dedent = (line, width) => line.slice(Math.min(width, line.length - line.trimStart().length))

// Fenced blocks with the bold lead-in that labels them. A heading ends the previous label, so a
// block under a plain heading counts as `other`.
export function codeBlocks(markdown) {
  const blocks = []
  let label = ''
  let open
  markdown.replace(/\r\n?/g, '\n').split('\n').forEach((line, index) => {
    const fence = /^(\s*)(`{3,}|~{3,})\s*([\w+-]*)/.exec(line)
    if (open) {
      if (fence && fence[2][0] === open.fence[0] && fence[2].length >= open.fence.length && !fence[3]) {
        blocks.push({
          number: blocks.length + 1,
          line: open.line,
          lang: open.lang,
          label,
          kind: kindOf(label),
          code: open.lines.map((text) => dedent(text, open.indent)).join('\n'),
        })
        open = undefined
      } else open.lines.push(line)
      return
    }
    if (fence) {
      open = { fence: fence[2], indent: fence[1].length, lang: fence[3].toLowerCase(), line: index + 1, lines: [] }
      return
    }
    const bold = /^\s*\*\*(.+?)\*\*/.exec(line)?.[1]
    if (bold) label = bold
    else if (/^#{1,6}\s/.test(line)) label = ''
  })
  return blocks
}

export function skillBlocks(skillsDir, skill) {
  return markdownFiles(skillsDir, skill).flatMap((path) =>
    codeBlocks(readFileSync(join(skillsDir, skill, path), 'utf8')).map((block) => ({ skill, path, ...block }))
  )
}
