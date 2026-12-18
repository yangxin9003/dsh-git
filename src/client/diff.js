import { diffChars } from 'diff'

/* --------------------------------------------------------------------- */
/* Unified diff parsing                                                   */
/* --------------------------------------------------------------------- */

/**
 * Parse git's unified diff output into hunks with line numbers.
 * @param {string} text
 * @returns {{ hunks: Array<any>, combined: boolean }}
 */
export function parseUnifiedDiff(text) {
  const hunks = []
  let combined = false
  let hunk = null
  let oldNo = 0
  let newNo = 0
  for (const line of String(text || '').split('\n')) {
    if (line.startsWith('@@@')) {
      combined = true
      hunk = null
      continue
    }
    if (line.startsWith('@@ ')) {
      const match = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(.*)$/.exec(line)
      if (match) {
        oldNo = Number(match[1])
        newNo = Number(match[3])
        hunk = { header: line, lines: [] }
        hunks.push(hunk)
      } else {
        hunk = null
      }
      continue
    }
    if (!hunk) continue
    if (line.startsWith('diff --git ')) { hunk = null; continue }
    const marker = line[0]
    if (marker === '\\') continue
    if (marker === ' ') {
      hunk.lines.push({ kind: 'ctx', text: line.slice(1), oldNo, newNo })
      oldNo += 1
      newNo += 1
    } else if (marker === '-') {
      hunk.lines.push({ kind: 'del', text: line.slice(1), oldNo })
      oldNo += 1
    } else if (marker === '+') {
      hunk.lines.push({ kind: 'add', text: line.slice(1), newNo })
      newNo += 1
    }
  }
  return { hunks, combined }
}

/** Turn a hunk into side-by-side rows by pairing deletion and addition runs. */
export function splitDiffHunks(hunks) {
  return hunks.map((hunk) => {
    const rows = []
    let index = 0
    while (index < hunk.lines.length) {
      const line = hunk.lines[index]
      if (line.kind === 'ctx') {
        rows.push({ left: line, right: line })
        index += 1
        continue
      }
      const deleted = []
      const added = []
      while (index < hunk.lines.length && hunk.lines[index].kind !== 'ctx') {
        if (hunk.lines[index].kind === 'del') deleted.push(hunk.lines[index])
        else added.push(hunk.lines[index])
        index += 1
      }
      const count = Math.max(deleted.length, added.length)
      for (let i = 0; i < count; i += 1) {
        rows.push({ left: deleted[i] || null, right: added[i] || null })
      }
    }
    return { header: hunk.header, rows }
  })
}

/* --------------------------------------------------------------------- */
/* Character-level highlights for changed line pairs                      */
/* --------------------------------------------------------------------- */

export function mergeSegments(segments) {
  const out = []
  for (const segment of segments) {
    if (!segment.text) continue
    const last = out[out.length - 1]
    if (last && last.changed === segment.changed) last.text += segment.text
    else out.push({ text: segment.text, changed: segment.changed })
  }
  return out
}

/**
 * Compare one deleted line with the added line on the same split row.
 * jsdiff's Myers diff gives per-character runs; very large rewrites abort
 * after a short timeout and simply keep the whole-line highlight.
 */
export function diffCharSegments(oldText, newText) {
  if (oldText === newText) return null
  if (oldText.length + newText.length > 6000) return null
  const changes = diffChars(oldText, newText, { timeout: 25, maxEditLength: 400 })
  if (!changes) return null
  const left = []
  const right = []
  for (const change of changes) {
    if (change.added) right.push({ text: change.value, changed: true })
    else if (change.removed) left.push({ text: change.value, changed: true })
    else {
      left.push({ text: change.value, changed: false })
      right.push({ text: change.value, changed: false })
    }
  }
  return { left: mergeSegments(left), right: mergeSegments(right) }
}

/**
 * Build change spans for the diff overview ruler. Start/end are measured in
 * rendered rows (the view normalizes them to percentages) so the ruler follows
 * the same top-to-bottom ordering as the scroll area. Adjacent rows of one
 * kind are coalesced into a single block.
 *
 * @param {{ hunks: Array<any> }} parsed - parsed unified diff.
 * @param {'split' | 'inline' | 'raw'} mode - diff presentation.
 * @param {string} [rawText] - raw diff text; used for raw mode.
 * @returns {{ total: number, marks: Array<{ start: number, end: number, kind: 'add' | 'del' | 'mixed' }> }}
 */
export function buildDiffMinimap(parsed, mode = 'split', rawText = '') {
  const marks = []
  let total = 0
  const mark = (kind) => {
    const last = marks[marks.length - 1]
    if (last && last.end === total && last.kind === kind) last.end += 1
    else marks.push({ start: total, end: total + 1, kind })
  }

  if (mode === 'raw') {
    for (const line of String(rawText || '').split('\n')) {
      if (line.startsWith('+') && !line.startsWith('+++')) mark('add')
      else if (line.startsWith('-') && !line.startsWith('---')) mark('del')
      total += 1
    }
    return { total, marks }
  }

  if (mode === 'inline') {
    for (const hunk of parsed.hunks) {
      total += 1 // hunk header row
      for (const line of hunk.lines) {
        if (line.kind === 'add') mark('add')
        else if (line.kind === 'del') mark('del')
        total += 1
      }
    }
    return { total, marks }
  }

  total = 1 // sticky column header
  for (const hunk of splitDiffHunks(parsed.hunks)) {
    total += 1 // hunk header row
    for (const row of hunk.rows) {
      const add = (row.left && row.left.kind === 'add') || (row.right && row.right.kind === 'add')
      const del = (row.left && row.left.kind === 'del') || (row.right && row.right.kind === 'del')
      if (add && del) mark('mixed')
      else if (add) mark('add')
      else if (del) mark('del')
      total += 1
    }
  }
  return { total, marks }
}
