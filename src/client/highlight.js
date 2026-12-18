import hljs from 'highlight.js/lib/common'
import hljsDockerfile from 'highlight.js/lib/languages/dockerfile'
import hljsProperties from 'highlight.js/lib/languages/properties'
import hljsPowerShell from 'highlight.js/lib/languages/powershell'
import { baseName, extName } from './path-utils.js'

hljs.registerLanguage('dockerfile', hljsDockerfile)
hljs.registerLanguage('properties', hljsProperties)
hljs.registerLanguage('powershell', hljsPowerShell)

/* --------------------------------------------------------------------- */
/* Syntax highlighting                                                    */
/* --------------------------------------------------------------------- */

export const HIGHLIGHT_MAX_CHARS = 300_000

export const LANGUAGE_BY_EXTENSION = {
  bash: 'bash', sh: 'bash', zsh: 'bash',
  c: 'c', h: 'c',
  cc: 'cpp', cpp: 'cpp', cxx: 'cpp', hpp: 'cpp', hh: 'cpp', hxx: 'cpp',
  cs: 'csharp',
  css: 'css', scss: 'scss', sass: 'scss', less: 'less',
  diff: 'diff', patch: 'diff',
  dockerfile: 'dockerfile',
  go: 'go', graphql: 'graphql', gql: 'graphql',
  ini: 'ini', toml: 'ini', properties: 'properties', env: 'properties',
  java: 'java', js: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'javascript',
  json: 'json', jsonc: 'json',
  kt: 'kotlin', kts: 'kotlin', lua: 'lua',
  makefile: 'makefile', mk: 'makefile',
  md: 'markdown', markdown: 'markdown', mdx: 'markdown',
  m: 'objectivec', mm: 'objectivec',
  pl: 'perl', pm: 'perl', php: 'php',
  ps1: 'powershell', ps: 'powershell',
  py: 'python', r: 'r', rb: 'ruby', rs: 'rust',
  sql: 'sql', swift: 'swift',
  ts: 'typescript', tsx: 'typescript', mts: 'typescript', cts: 'typescript',
  vb: 'vbnet', vbnet: 'vbnet',
  xml: 'xml', html: 'xml', htm: 'xml', svg: 'xml', vue: 'xml',
  yaml: 'yaml', yml: 'yaml', wasm: 'wasm',
}

export function languageForPath(filePath) {
  const name = baseName(String(filePath || '')).toLowerCase()
  if (name === 'dockerfile' || name.startsWith('dockerfile.')) return 'dockerfile'
  if (name === 'makefile' || name.startsWith('makefile.')) return 'makefile'
  return LANGUAGE_BY_EXTENSION[extName(name).slice(1)] || null
}

export function languageForHint(hint) {
  const token = String(hint || '').trim().toLowerCase().split(/\s+/)[0]
  if (!token) return null
  if (LANGUAGE_BY_EXTENSION[token]) return LANGUAGE_BY_EXTENSION[token]
  if (hljs.getLanguage(token)) return token
  return null
}

export function decodeHighlightEntities(value) {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, '&')
}

/**
 * Turn highlight.js HTML into per-line token runs. Spans can cross newlines
 * (block comments, template strings), so an open-class stack is carried
 * into every following line instead of naively splitting markup.
 */
export function parseHighlightedLines(html) {
  const lines = [[]]
  const stack = []
  let index = 0
  while (index < html.length) {
    if (html.startsWith('</span>', index)) {
      stack.pop()
      index += 7
      continue
    }
    if (html[index] === '<') {
      const end = html.indexOf('>', index)
      if (end < 0) break
      const match = /class="([^"]*)"/.exec(html.slice(index, end + 1))
      if (match) stack.push(match[1])
      index = end + 1
      continue
    }
    let next = html.indexOf('<', index)
    if (next < 0) next = html.length
    const text = decodeHighlightEntities(html.slice(index, next))
    const parts = text.split('\n')
    for (let part = 0; part < parts.length; part += 1) {
      if (part > 0) lines.push([])
      if (parts[part]) lines[lines.length - 1].push({ text: parts[part], cls: stack.join(' ') })
    }
    index = next
  }
  return lines
}

/** Highlight code into one token-run array per line, or null for plain fallback. */
export function highlightCodeLines(code, language) {
  if (!language || typeof code !== 'string' || code.length === 0) return null
  if (code.length > HIGHLIGHT_MAX_CHARS || !hljs.getLanguage(language)) return null
  try {
    const value = hljs.highlight(code, { language, ignoreIllegals: true }).value
    return parseHighlightedLines(value)
  } catch {
    return null
  }
}

/**
 * Map parsed unified-diff line objects to their highlighted tokens. Old
 * (context + deleted) and new (context + added) sides are highlighted
 * separately because the same line number may carry different text.
 */
export function highlightDiffLines(parsed, language) {
  if (!language) return null
  const oldLines = []
  const newLines = []
  for (const hunk of parsed.hunks) {
    for (const line of hunk.lines) {
      if (line.kind !== 'add') oldLines.push(line)
      if (line.kind !== 'del') newLines.push(line)
    }
  }
  const marks = new Map()
  if (oldLines.length > 0) {
    const tokens = highlightCodeLines(oldLines.map(line => line.text).join('\n'), language)
    if (tokens) oldLines.forEach((line, index) => marks.set(line, tokens[index] || null))
  }
  if (newLines.length > 0) {
    const tokens = highlightCodeLines(newLines.map(line => line.text).join('\n'), language)
    if (tokens) newLines.forEach((line, index) => marks.set(line, tokens[index] || null))
  }
  return marks.size > 0 ? marks : null
}

/**
 * Intersect syntax tokens with character-level change runs so a changed
 * fragment keeps both its token color and its deeper `.dg-word` highlight.
 */
export function mergeHighlightSegments(text, syntax, changes) {
  const tokens = syntax && syntax.length > 0 && syntax.map(part => part.text).join('') === text
    ? syntax
    : null
  const changed = changes && changes.length > 0 && changes.map(part => part.text).join('') === text
    ? changes
    : null
  if (!tokens && !changed) return null
  const boundaries = new Set([0, text.length])
  if (tokens) {
    let position = 0
    for (const part of tokens) { position += part.text.length; boundaries.add(position) }
  }
  if (changed) {
    let position = 0
    for (const part of changed) { position += part.text.length; boundaries.add(position) }
  }
  const points = Array.from(boundaries)
    .filter(value => value >= 0 && value <= text.length)
    .sort((a, b) => a - b)
  const out = []
  let tokenIndex = 0
  let tokenStart = 0
  let changeIndex = 0
  let changeStart = 0
  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index]
    const end = points[index + 1]
    if (end <= start) continue
    while (tokens && tokenIndex < tokens.length && tokenStart + tokens[tokenIndex].text.length <= start) {
      tokenStart += tokens[tokenIndex].text.length
      tokenIndex += 1
    }
    while (changed && changeIndex < changed.length && changeStart + changed[changeIndex].text.length <= start) {
      changeStart += changed[changeIndex].text.length
      changeIndex += 1
    }
    const cls = tokens && tokenIndex < tokens.length ? tokens[tokenIndex].cls : ''
    const isChanged = !!(changed && changeIndex < changed.length && changed[changeIndex].changed)
    const piece = text.slice(start, end)
    const previous = out[out.length - 1]
    if (previous && previous.cls === cls && previous.changed === isChanged) previous.text += piece
    else out.push({ text: piece, cls, changed: isChanged })
  }
  return out
}
