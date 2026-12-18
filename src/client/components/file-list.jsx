import { React } from '../react.js'
import { baseName, dirName } from '../path-utils.js'
import { buildFileTree, collectFilesUnder, letterOf } from '../file-tree.js'
import { StatusBadge } from './diff-view.jsx'
import { ChevronRightIcon, FolderIcon, MinusIcon, PlusIcon, WarningIcon } from './icons.jsx'

export function FileRow({ file, kind, selected, onOpen, onQuick, busy, depth, displayName, t, showAction = true }) {
  const staged = kind === 'staged'
  const letter = letterOf(file, kind)
  const name = displayName || baseName(file.path)
  const directory = depth === undefined ? dirName(file.path) : ''
  const title = file.origPath ? `${file.origPath} → ${file.path}` : file.path
  const style = depth === undefined ? undefined : { paddingLeft: 8 + depth * 14 }
  return (
    <div className="dg-row" data-selected={selected ? 'true' : 'false'} data-path={file.path}>
      <button type="button" className="dg-row-main" style={style}
        onClick={() => onOpen(file, staged)} title={title}>
        <StatusBadge letter={letter} />
        <span className="dg-filename">{name}</span>
        {directory ? <span className="dg-filedir">{directory}/</span> : null}
      </button>
      {showAction ? (
        <div className="dg-row-actions">
          <button type="button" className="dg-iconbtn dg-row-action"
            title={staged ? t('unstageAction') : t('stageAction')}
            aria-label={staged ? t('unstageAction') : t('stageAction')}
            disabled={!!busy}
            onClick={(event) => { event.stopPropagation(); onQuick(file, kind) }}>
            {staged ? <MinusIcon /> : <PlusIcon />}
          </button>
        </div>
      ) : null}
    </div>
  )
}

export function FileTree({ items, kind, collapsed, onToggleDir, rowProps, isSelected, onDirQuick }) {
  const root = React.useMemo(() => buildFileTree(items), [items])
  const t = rowProps.t

  function renderNode(node, depth) {
    const out = []
    const dirs = Array.from(node.dirs.values()).sort((a, b) => a.name.localeCompare(b.name))
    for (const dir of dirs) {
      if (dir.singleFile) {
        out.push(
          <FileRow key={`file-${kind}-${dir.singleFile.file.path}`} file={dir.singleFile.file} kind={kind}
            depth={depth} displayName={`${dir.name}/${dir.singleFile.name}`}
            {...rowProps} selected={isSelected(dir.singleFile.file)} />,
        )
        continue
      }
      const open = !collapsed.has(`${kind}:${dir.path}`)
      out.push(
        <div className="dg-row dg-dirrow" key={`dir-${kind}-${dir.path}`}>
          <button type="button" className="dg-row-main dg-dirbtn"
            style={{ paddingLeft: 8 + depth * 14 }}
            aria-expanded={open}
            onClick={() => onToggleDir(`${kind}:${dir.path}`)}>
            <ChevronRightIcon className={`dg-chevron${open ? ' dg-chevron-open' : ''}`} />
            <FolderIcon className="dg-foldericon" />
            <span className="dg-dirname">{dir.name}</span>
          </button>
          {onDirQuick ? (
            <div className="dg-row-actions">
              <button type="button" className="dg-iconbtn dg-row-action"
                title={kind === 'staged' ? t('unstageFolderAction') : t('stageFolderAction')}
                aria-label={kind === 'staged' ? t('unstageFolderAction') : t('stageFolderAction')}
                disabled={!!rowProps.busy}
                onClick={(event) => { event.stopPropagation(); onDirQuick(collectFilesUnder(dir), kind) }}>
                {kind === 'staged' ? <MinusIcon /> : <PlusIcon />}
              </button>
            </div>
          ) : null}
        </div>,
      )
      if (open) out.push(...renderNode(dir, depth + 1))
    }
    const files = node.files.slice().sort((a, b) => a.name.localeCompare(b.name))
    for (const item of files) {
      out.push(
        <FileRow key={`file-${kind}-${item.file.path}`} file={item.file} kind={kind}
          depth={depth} {...rowProps} selected={isSelected(item.file)} />,
      )
    }
    return out
  }

  return <div className="dg-tree">{renderNode(root, 0)}</div>
}

export function ImagePreview({ sessionId, path, version, alt, t }) {
  const [failed, setFailed] = React.useState(false)
  React.useEffect(() => { setFailed(false) }, [path, version])
  if (failed) {
    return (
      <div className="dg-empty">
        <WarningIcon className="dg-empty-icon" />
        <div>{t('previewImageFailed')}</div>
      </div>
    )
  }
  const src = `/dsh-git/raw?sessionId=${encodeURIComponent(sessionId)}&path=${encodeURIComponent(path)}&v=${version}`
  return (
    <div className="dg-preview-imagewrap">
      <img className="dg-preview-image" src={src} alt={alt} onError={() => setFailed(true)} />
    </div>
  )
}
