import { React } from '../react.js'
import { parseUnifiedDiff, splitDiffHunks, diffCharSegments } from '../diff.js'
import { highlightDiffLines, mergeHighlightSegments, languageForPath } from '../highlight.js'
import { WarningIcon } from './icons.jsx'

export function SegmentedText({ text, segments, syntax, kind }) {
  if (text === '') return '\u00a0'
  const merged = mergeHighlightSegments(text, syntax, segments)
  if (!merged) return text
  return merged.map((segment, index) => {
    const classes = []
    if (segment.cls) classes.push(segment.cls)
    if (segment.changed) classes.push('dg-word', `dg-word-${kind}`)
    if (classes.length === 0) return <React.Fragment key={index}>{segment.text}</React.Fragment>
    return <span key={index} className={classes.join(' ')}>{segment.text}</span>
  })
}

/* --------------------------------------------------------------------- */
/* Shared pieces                                                          */
/* --------------------------------------------------------------------- */

export function StatusBadge({ letter }) {
  return <span className={`dg-badge dg-b-${letter}`} aria-label={letter}>{letter}</span>
}

export function DiffCell({ cell, side, segments, syntax }) {
  if (!cell) {
    return <div className="dg-side dg-side-empty"><span className="dg-gutter" /><code className="dg-code" /></div>
  }
  const kindClass = cell.kind === 'add' ? 'dg-add' : cell.kind === 'del' ? 'dg-del' : ''
  return (
    <div className={`dg-side ${kindClass}`}>
      <span className="dg-gutter">{side === 'left' ? cell.oldNo : cell.newNo}</span>
      <code className="dg-code"><SegmentedText text={cell.text} segments={segments} syntax={syntax} kind={cell.kind} /></code>
    </div>
  )
}

export function DiffView({ diff, mode, staged, t, scrollRef, commitMode, path, syntax = true }) {
  const parsed = React.useMemo(() => parseUnifiedDiff(diff.text), [diff.text])
  const split = React.useMemo(() => splitDiffHunks(parsed.hunks), [parsed])
  const syntaxMarks = React.useMemo(
    () => highlightDiffLines(parsed, syntax ? languageForPath(path) : null),
    [parsed, path, syntax],
  )
  const conflict = diff.conflict === true
  const rawText = diff.raw || diff.text
  const banner = conflict ? <div className="dg-conflict-note" role="note">{t('diffConflictBanner')}</div> : null

  const charMarks = React.useMemo(() => {
    const marks = new Map()
    for (const hunk of split) {
      for (const row of hunk.rows) {
        if (!row.left || !row.right) continue
        if (row.left.kind !== 'del' || row.right.kind !== 'add') continue
        const segments = diffCharSegments(row.left.text, row.right.text)
        if (segments) {
          marks.set(row.left, segments.left)
          marks.set(row.right, segments.right)
        }
      }
    }
    return marks
  }, [split])

  const inlineStarts = React.useMemo(() => {
    const starts = new Set()
    for (const hunk of parsed.hunks) {
      let previousChanged = false
      for (const line of hunk.lines) {
        const changed = line.kind !== 'ctx'
        if (changed && !previousChanged) starts.add(line)
        previousChanged = changed
      }
    }
    return starts
  }, [parsed])

  const splitStarts = React.useMemo(() => {
    const starts = new Set()
    split.forEach((hunk, hunkIndex) => {
      let previousChanged = false
      hunk.rows.forEach((row, rowIndex) => {
        const changed = Boolean((row.left && row.left.kind !== 'ctx') || (row.right && row.right.kind !== 'ctx'))
        if (changed && !previousChanged) starts.add(`${hunkIndex}-${rowIndex}`)
        previousChanged = changed
      })
    })
    return starts
  }, [split])

  if (diff.binary) {
    return (
      <>
        {banner}
        <div className="dg-empty dg-empty-inline">
          <WarningIcon className="dg-empty-icon" />
          <div>{t('diffBinary')}</div>
        </div>
      </>
    )
  }
  if (!diff.text && !conflict) {
    return <div className="dg-empty dg-empty-inline"><div>{t('diffEmpty')}</div></div>
  }
  if (mode === 'raw' || parsed.hunks.length === 0) {
    return (
      <>
        {banner}
        <div className="dg-diffwrap" data-diff-mode="raw">
          {parsed.combined && !conflict ? <div className="dg-conflict-note">{t('diffCombined')}</div> : null}
          <pre className="dg-raw">{rawText}</pre>
          {diff.truncated ? <div className="dg-truncated">{t('diffTruncated')}</div> : null}
        </div>
      </>
    )
  }

  if (mode === 'inline') {
    return (
      <>
        {banner}
        <div className="dg-diffwrap" data-diff-mode="inline" data-diff-conflict={conflict ? 'true' : undefined} ref={scrollRef}>
          <div className="dg-inline">
            {parsed.hunks.map((hunk, hunkIndex) => (
              <React.Fragment key={hunkIndex}>
                <div className="dg-hunk-header">{hunk.header}</div>
                {hunk.lines.map((line, lineIndex) => (
                  <div key={`${hunkIndex}-${lineIndex}`} className={`dg-irow ${line.kind === 'add' ? 'dg-add' : line.kind === 'del' ? 'dg-del' : ''}`}
                    data-diff-change={inlineStarts.has(line) ? 'true' : undefined}>
                    <span className="dg-gutter dg-oldno">{line.kind === 'add' ? '' : line.oldNo}</span>
                    <span className="dg-gutter dg-newno">{line.kind === 'del' ? '' : line.newNo}</span>
                    <span className="dg-marker">{line.kind === 'add' ? '+' : line.kind === 'del' ? '−' : '\u00a0'}</span>
                    <code className="dg-code"><SegmentedText text={line.text} segments={charMarks.get(line)}
                      syntax={syntaxMarks && syntaxMarks.get(line)} kind={line.kind} /></code>
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
          {diff.truncated ? <div className="dg-truncated">{t('diffTruncated')}</div> : null}
        </div>
      </>
    )
  }

  const oldLabel = conflict ? t('diffOurs') : commitMode ? t('diffCommitOld') : staged ? t('diffStagedOld') : t('diffWorktreeOld')
  const newLabel = conflict ? t('diffTheirs') : commitMode ? t('diffCommitNew') : staged ? t('diffStagedNew') : t('diffWorktreeNew')
  return (
    <>
      {banner}
      <div className="dg-diffwrap" data-diff-mode="split" data-diff-conflict={conflict ? 'true' : undefined} ref={scrollRef}>
        <div className="dg-split">
          <div className="dg-split-head">
            <span>{oldLabel}</span>
            <span>{newLabel}</span>
          </div>
          {split.map((hunk, hunkIndex) => (
            <React.Fragment key={hunkIndex}>
              <div className="dg-hunk-header">{hunk.header}</div>
              {hunk.rows.map((row, rowIndex) => (
                <div key={`${hunkIndex}-${rowIndex}`} className="dg-srow"
                  data-diff-change={splitStarts.has(`${hunkIndex}-${rowIndex}`) ? 'true' : undefined}>
                  <DiffCell cell={row.left} side="left" segments={row.left ? charMarks.get(row.left) : undefined}
                    syntax={syntaxMarks && row.left ? syntaxMarks.get(row.left) : undefined} />
                  <DiffCell cell={row.right} side="right" segments={row.right ? charMarks.get(row.right) : undefined}
                    syntax={syntaxMarks && row.right ? syntaxMarks.get(row.right) : undefined} />
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
        {diff.truncated ? <div className="dg-truncated">{t('diffTruncated')}</div> : null}
      </div>
    </>
  )
}
