import { React } from './react.js'
import { highlightCodeLines, languageForHint } from './highlight.js'

/* --------------------------------------------------------------------- */

export function safeHref(url) {
  const value = String(url || '').trim()
  if (/^(https?:|mailto:|#)/i.test(value)) return value
  return null
}

export function safeImageSrc(url) {
  const value = String(url || '').trim()
  if (/^https?:/i.test(value)) return value
  if (/^data:image\/(png|jpeg|gif|webp);base64,/i.test(value)) return value
  return null
}

export function mdInline(text) {
  const source = String(text || '')
  const out = []
  const pattern = /(`+)([\s\S]*?)\1|!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\*\*([\s\S]+?)\*\*|__([\s\S]+?)__|~~([\s\S]+?)~~|\*([^*\n]+?)\*|_([^_\n]+?)_|(https?:\/\/[^\s<>()]+)/g
  let last = 0
  let match
  let key = 0
  while ((match = pattern.exec(source)) !== null) {
    if (match.index > last) out.push(source.slice(last, match.index))
    const keyPart = `md-${key++}`
    if (match[1] !== undefined) {
      out.push(<code key={keyPart} className="dg-md-inlinecode">{match[2]}</code>)
    } else if (match[3] !== undefined) {
      const src = safeImageSrc(match[4])
      if (src) out.push(<img key={keyPart} className="dg-md-img" src={src} alt={match[3]} />)
      else out.push(<span key={keyPart}>{match[3]}</span>)
    } else if (match[5] !== undefined) {
      const href = safeHref(match[6])
      if (href) out.push(<a key={keyPart} href={href} target="_blank" rel="noreferrer noopener">{mdInline(match[5])}</a>)
      else out.push(<span key={keyPart}>{match[5]}</span>)
    } else if (match[7] !== undefined || match[8] !== undefined) {
      const inner = match[7] !== undefined ? match[7] : match[8]
      out.push(<strong key={keyPart}>{mdInline(inner)}</strong>)
    } else if (match[9] !== undefined) {
      out.push(<del key={keyPart}>{mdInline(match[9])}</del>)
    } else if (match[10] !== undefined || match[11] !== undefined) {
      const inner = match[10] !== undefined ? match[10] : match[11]
      out.push(<em key={keyPart}>{mdInline(inner)}</em>)
    } else if (match[12] !== undefined) {
      const href = safeHref(match[12])
      if (href) out.push(<a key={keyPart} href={href} target="_blank" rel="noreferrer noopener">{match[12]}</a>)
      else out.push(match[12])
    } else {
      out.push(match[0])
    }
    last = pattern.lastIndex
  }
  if (last < source.length) out.push(source.slice(last))
  return out
}

export function isMdBlockStart(line) {
  return /^\s{0,3}(`{3,}|~{3,})/.test(line)
    || /^\s{0,3}#{1,6}\s+/.test(line)
    || /^\s{0,3}>/.test(line)
    || /^\s{0,3}(?:[-+*]|\d+[.)])\s+/.test(line)
    || /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)
}

export function splitTableRow(line) {
  let text = line.trim()
  if (text.startsWith('|')) text = text.slice(1)
  if (text.endsWith('|')) text = text.slice(0, -1)
  return text.split('|').map(cell => cell.trim())
}

export function renderMarkdown(text, syntax = true) {
  const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n')
  const out = []
  let index = 0
  let key = 0
  while (index < lines.length) {
    const line = lines[index]
    if (!line.trim()) { index += 1; continue }

    const fence = /^\s{0,3}(`{3,}|~{3,})\s*([^\s`]*)?.*$/.exec(line)
    if (fence) {
      const marker = fence[1]
      const code = []
      index += 1
      while (index < lines.length && !new RegExp('^\\s{0,3}' + marker[0] + '{' + marker.length + ',}\\s*$').test(lines[index])) {
        code.push(lines[index])
        index += 1
      }
      if (index < lines.length) index += 1
      const codeText = code.join('\n')
      const tokens = syntax ? highlightCodeLines(codeText, languageForHint(fence[2])) : null
      out.push(
        <pre key={`md-block-${key++}`} className="dg-md-pre">
          <code>{tokens ? highlightedLineNodes(tokens) : codeText}</code>
        </pre>,
      )
      continue
    }

    const heading = /^\s{0,3}(#{1,6})\s+(.*)$/.exec(line)
    if (heading) {
      const level = heading[1].length
      const Tag = 'h' + level
      out.push(
        <Tag key={`md-block-${key++}`} className="dg-md-heading">
          {mdInline(heading[2].replace(/\s+#+\s*$/, ''))}
        </Tag>,
      )
      index += 1
      continue
    }

    if (/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
      out.push(<hr key={`md-block-${key++}`} className="dg-md-hr" />)
      index += 1
      continue
    }

    if (/^\s{0,3}>/.test(line)) {
      const quoted = []
      while (index < lines.length && /^\s{0,3}>/.test(lines[index])) {
        quoted.push(lines[index].replace(/^\s{0,3}> ?/, ''))
        index += 1
      }
      out.push(
        <blockquote key={`md-block-${key++}`} className="dg-md-quote">
          {renderMarkdown(quoted.join('\n'), syntax)}
        </blockquote>,
      )
      continue
    }

    if (line.includes('|') && index + 1 < lines.length
      && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(lines[index + 1])) {
      const header = splitTableRow(line)
      index += 2
      const rows = []
      while (index < lines.length && lines[index].trim() && lines[index].includes('|')) {
        rows.push(splitTableRow(lines[index]))
        index += 1
      }
      out.push(
        <div key={`md-block-${key++}`} className="dg-md-tablewrap">
          <table>
            <thead>
              <tr>{header.map((cell, cellIndex) => <th key={cellIndex}>{mdInline(cell)}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {header.map((_, cellIndex) => <td key={cellIndex}>{mdInline(row[cellIndex] || '')}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      )
      continue
    }

    if (/^\s{0,3}(?:[-+*]|\d+[.)])\s+/.test(line)) {
      const ordered = /^\s{0,3}\d+[.)]\s+/.test(line)
      const items = []
      while (index < lines.length) {
        const item = /^\s{0,3}(?:[-+*]|\d+[.)])\s+(.*)$/.exec(lines[index])
        if (!item) break
        let content = item[1]
        index += 1
        while (index < lines.length && lines[index].trim() && !/^\s{0,3}(?:[-+*]|\d+[.)])\s+/.test(lines[index]) && !isMdBlockStart(lines[index])) {
          content += ' ' + lines[index].trim()
          index += 1
        }
        items.push(content)
      }
      const ListTag = ordered ? 'ol' : 'ul'
      out.push(
        <ListTag key={`md-block-${key++}`} className="dg-md-list">
          {items.map((item, itemIndex) => <li key={itemIndex}>{mdInline(item)}</li>)}
        </ListTag>,
      )
      continue
    }

    const paragraph = [line.trim()]
    index += 1
    while (index < lines.length && lines[index].trim() && !isMdBlockStart(lines[index])) {
      paragraph.push(lines[index].trim())
      index += 1
    }
    out.push(<p key={`md-block-${key++}`} className="dg-md-p">{mdInline(paragraph.join(' '))}</p>)
  }
  return out
}

export function highlightedLineNodes(lines) {
  const nodes = []
  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) nodes.push('\n')
    line.forEach((token, tokenIndex) => {
      nodes.push(token.cls
        ? <span key={`${lineIndex}-${tokenIndex}`} className={token.cls}>{token.text}</span>
        : <React.Fragment key={`${lineIndex}-${tokenIndex}`}>{token.text}</React.Fragment>)
    })
  })
  return nodes
}

export function HighlightedLines({ lines }) {
  return highlightedLineNodes(lines)
}
