// Ranked full-text search (BM25). A file does not need every query word, so a question in plain
// language still finds its rule; rare words count more than common ones.

const K1 = 1.2
const B = 0.75
const FIELD_WEIGHTS = { title: 4, path: 4, description: 2, content: 1 }
const PHRASE_BONUS = 1.5
// SKILL.md and _sections.md mention every rule, so they match everything a little.
const INDEX_FILE_FACTOR = 0.5

// Question words are rare in the rules, so without this list "how do I" would outweigh the topic.
const STOP_WORDS = new Set(
  `a about after all also am an and any are as at be because been before but by can could did do does doing done each
  for from get gets getting had has have having he her here him his how i if in into is it its just keep like make makes
  me my need no of off on once one or our out over own really she should so some such than that the their them then there
  these they this those to too up us use uses using very want was we were what when where which while who why will with
  without would you your`.split(/\s+/)
)

// "caching", "cached" and "caches" all index as "cach". Short words stay as they are.
function stem(word) {
  return word.length > 4 ? word.replace(/(?:ing|ed|es|s|e)$/, '') : word
}

export function searchTerms(text) {
  return (text.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).map(stem)
}

function queryTerms(query) {
  const words = query.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
  const topic = words.filter((word) => !STOP_WORDS.has(word))
  return [...new Set((topic.length ? topic : words).map(stem))]
}

function weightedTerms(file) {
  const fields = {
    title: file.title,
    path: `${file.skillName}/${file.relativePath.replace(/\.md$/, '')}`,
    description: file.description,
    content: file.content,
  }
  const counts = new Map()
  let length = 0
  for (const [field, text] of Object.entries(fields)) {
    for (const term of searchTerms(text)) {
      counts.set(term, (counts.get(term) ?? 0) + FIELD_WEIGHTS[field])
      length += FIELD_WEIGHTS[field]
    }
  }
  return { counts, length }
}

const isIndexFile = (file) => /(^|\/)(SKILL|_[^/]*)\.md$/.test(file.relativePath)

export class SearchIndex {
  constructor(files) {
    this.documents = files.map((file) => ({ file, ...weightedTerms(file) }))
    this.averageLength = this.documents.reduce((sum, { length }) => sum + length, 0) / Math.max(1, files.length)
    this.documentFrequency = new Map()
    for (const { counts } of this.documents) {
      for (const term of counts.keys()) this.documentFrequency.set(term, (this.documentFrequency.get(term) ?? 0) + 1)
    }
  }

  weight(term) {
    const frequency = this.documentFrequency.get(term) ?? 0
    return Math.log(1 + (this.documents.length - frequency + 0.5) / (frequency + 0.5))
  }

  // Files that contain at least one query term, best first.
  search(query, { skill, limit }) {
    const phrase = query.normalize('NFKC').trim().toLowerCase()
    const terms = queryTerms(query)
    const matches = []
    for (const { file, counts, length } of this.documents) {
      if (skill && file.skillName !== skill) continue
      let score = 0
      for (const term of terms) {
        const count = counts.get(term)
        if (!count) continue
        const saturation = (count * (K1 + 1)) / (count + K1 * (1 - B + (B * length) / this.averageLength))
        score += this.weight(term) * saturation
      }
      if (score === 0) continue
      if (terms.length > 1 && file.normalizedContent.includes(phrase)) score *= PHRASE_BONUS
      // A query that is just a skill's name asks for the skill itself.
      if (phrase === file.skillName && file.relativePath === 'SKILL.md') score *= 100
      else if (isIndexFile(file)) score *= INDEX_FILE_FACTOR
      matches.push({ file, score: Math.round(score * 100) / 100 })
    }
    return matches
      .sort(
        (left, right) =>
          right.score - left.score ||
          left.file.skillName.localeCompare(right.file.skillName) ||
          left.file.relativePath.localeCompare(right.file.relativePath)
      )
      .slice(0, limit)
      .map((match) => ({ ...match, line: this.bestLine(match.file, phrase, terms) }))
  }

  // Index of the line to quote: the exact phrase, else the line with the heaviest query terms.
  bestLine(file, phrase, terms) {
    const exact = file.lines.findIndex((line) => line.toLowerCase().includes(phrase))
    if (exact !== -1) return exact
    let best = 0
    let bestScore = 0
    file.lines.forEach((line, index) => {
      const present = new Set(searchTerms(line))
      const score = terms.reduce((sum, term) => sum + (present.has(term) ? this.weight(term) : 0), 0)
      if (score > bestScore) {
        best = index
        bestScore = score
      }
    })
    return best
  }
}
