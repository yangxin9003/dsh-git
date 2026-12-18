import { React } from '../react.js'
import { renderMarkdown, HighlightedLines } from '../markdown.jsx'
import { highlightCodeLines, languageForPath } from '../highlight.js'

export function MarkdownView({ text, syntax = true }) {
  return <div className="dg-md">{renderMarkdown(text, syntax)}</div>
}

export function CodePreview({ text, path, syntax = true }) {
  const language = React.useMemo(() => syntax ? languageForPath(path) : '', [path, syntax])
  const lines = React.useMemo(() => highlightCodeLines(text, language), [text, language])
  if (!lines) return <pre className="dg-preview-text">{text}</pre>
  return (
    <pre className="dg-preview-text">
      <HighlightedLines lines={lines} />
    </pre>
  )
}
