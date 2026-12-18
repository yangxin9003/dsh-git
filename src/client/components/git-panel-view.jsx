import { React } from '../react.js'
import { baseName, dirName, extName, IMAGE_EXT, MD_EXT } from '../path-utils.js'
import { letterOf } from '../file-tree.js'
import { GitIcon, RefreshIcon, BackIcon, ChevronRightIcon, ChevronDownIcon, EyeIcon, FolderIcon, CheckIcon, WarningIcon, TrashIcon, CloseIcon, ArrowUpIcon, ArrowDownIcon, TagIcon, SparklesIcon } from './icons.jsx'
import { CommitGraph, LaneRails, VirtualList } from './timeline-view.jsx'
import { StatusBadge, DiffView } from './diff-view.jsx'
import { MarkdownView, CodePreview } from './file-preview.jsx'
import { FileRow, FileTree, ImagePreview } from './file-list.jsx'

export function GitPanelView(model) {
  const {
  status, IMAGE_EXT, MD_EXT, backToOverview, baseName, beginHorizontalResize, beginVerticalResize, bodyRef, branch, branchOpen, branchWrapRef, branches, busy, canDiscard, changeSetting, changesOpen, collapsed, commitMessage, commits, commitsError, commitsHasMore, commitsLoaded, commitsLoading, commitsLoadingMore, commitsMoreError, confirmDiscard, conflictFiles, detailMode, detailShare, detailTab, detailVersion, diff, diffError, diffScrollRef, dirName, doCommit, doDiscard, doFetch, doPull, doPush, ensureCommitFiles, extName, flash, folderFileAction, fullFile, horizontalSplitterKey, initializeRepo, jumpToChange, layout, letterOf, load, loadCommits, loadError, loadMoreCommits, newBranch, onCommitKeyDown, openBranchMenu, openCommitFile, openFile, openNativePreview, overviewScrollRef, preview, quickFileAction, refreshing, repo, requestAiCommit, selected, selectedEntry, sessionId, setChangesOpen, setCommitMessage, setConfirmDiscard, setDetailTab, setDetailVersion, setFlash, setNewBranch, setTimelineOpen, stageAll, stageSelected, stagedFiles, submitNewBranch, switchBranch, syntaxHighlight, t, timelineGutter, timelineOpen, timelineRows, timelineScrollRef, timelineShare, toggleCommit, toggleDir, toggleTimelineDir, totalChanged, unstageAll, unstagedFiles, verticalSplitterKey, workspaceRef
  } = model
    const flashView = flash ? (
      <div className={`dg-flash dg-flash--${flash.kind}`} role={flash.kind === 'error' ? 'alert' : 'status'}>
        <div className="dg-flash-body">
          {flash.heading ? <div className="dg-flash-heading">{flash.heading}</div> : null}
          <span className="dg-flash-text">{flash.text}</span>
        </div>
        <button type="button" className="dg-flash-close" aria-label={t('dismiss')} onClick={() => setFlash(null)}>
          <CloseIcon />
        </button>
      </div>
    ) : null

    if (status === null) {
      return (
        <div className="dg-root" data-dsh-git-root data-dsh-git-state={loadError ? 'error' : 'loading'}>
          <div className="dg-empty">
            {loadError ? (
              <>
                <WarningIcon className="dg-empty-icon" />
                <div className="dg-empty-title">{t('loadFailed')}</div>
                <div className="dg-empty-desc">{loadError}</div>
                <button type="button" className="dg-btn dg-btn-primary" onClick={() => void load()}>{t('retry')}</button>
              </>
            ) : (
              <div>{t('loading')}</div>
            )}
          </div>
        </div>
      )
    }

    if (!status.isRepo) {
      return (
        <div className="dg-root" data-dsh-git-root data-dsh-git-state="no-repo">
          {flashView}
          <div className="dg-empty">
            <GitIcon className="dg-empty-icon" />
            <div className="dg-empty-title">{t('notRepoTitle')}</div>
            <div className="dg-empty-desc">{t('notRepoDesc')}</div>
            <div className="dg-empty-path">{status.workspaceRoot}</div>
            <button type="button" className="dg-btn dg-btn-primary" disabled={!!busy} onClick={initializeRepo}>
              {busy || t('init')}
            </button>
          </div>
        </div>
      )
    }

    const header = (
      <header className="dg-head">
        <div className="dg-head-top">
          <span className="dg-heading"><GitIcon />{t('title')}</span>
          <span className="dg-repo" title={repo.repoRoot}>{repo.repoName}</span>
          {busy ? <span className="dg-busy" role="status">{busy}</span> : null}
          <span className="dg-spacer" />
          <button type="button" className="dg-iconbtn" aria-label={t('refresh')} title={t('refresh')}
            disabled={!!busy || refreshing} onClick={() => void load()}>
            <RefreshIcon />
          </button>
        </div>
        <div className="dg-sync-row">
          <div className="dg-branch-wrap" ref={branchWrapRef}>
            <button type="button" className="dg-branch-btn" onClick={openBranchMenu}
              aria-haspopup="menu" aria-expanded={branchOpen} title={t('branchMenu')}>
              <GitIcon className="dg-branch-icon" />
              <span className="dg-branch-name">{branch.detached ? t('branchDetached') : (branch.name || '—')}</span>
              <ChevronDownIcon />
            </button>
            {branchOpen ? (
              <div className="dg-menu" role="menu">
                <div className="dg-menu-title">{t('branchLocal')}</div>
                <div className="dg-menu-list">
                  {branches
                    ? branches.branches.map(item => (
                      <button type="button" key={item.name} role="menuitemradio" aria-checked={item.current}
                        className="dg-menu-item" onClick={() => switchBranch(item.name)}>
                        <span className="dg-menu-check">{item.current ? '✓' : ''}</span>
                        <span className="dg-menu-name">{item.name}</span>
                        {item.upstream ? <span className="dg-menu-up">{item.upstream}</span> : null}
                      </button>
                    ))
                    : <div className="dg-menu-empty">{t('loadingBranches')}</div>}
                </div>
                <form className="dg-newbranch" onSubmit={submitNewBranch}>
                  <input className="dg-input" value={newBranch} onChange={event => setNewBranch(event.target.value)}
                    placeholder={t('branchNew')} aria-label={t('branchNew')} spellCheck={false} />
                  <button type="submit" className="dg-btn dg-btn-primary" disabled={!newBranch.trim() || !!busy}>
                    {t('branchCreate')}
                  </button>
                </form>
              </div>
            ) : null}
          </div>
          {branch.ahead > 0 ? <span className="dg-ahead" title={t('aheadTitle')}>↑{branch.ahead}</span> : null}
          {branch.behind > 0 ? <span className="dg-behind" title={t('behindTitle')}>↓{branch.behind}</span> : null}
          <span className="dg-upstream">{branch.upstream || t('branchNoUpstream')}</span>
          <span className="dg-spacer" />
          <div className="dg-btn-row">
            <button type="button" className="dg-btn" disabled={!!busy || repo.remotes.length === 0}
              title={repo.remotes.length ? t('fetch') : t('noRemote')} onClick={doFetch}>{t('fetch')}</button>
            <button type="button" className="dg-btn" disabled={!!busy || !branch.upstream}
              title={branch.upstream ? t('pull') : t('pullNoUpstream')} onClick={doPull}>{t('pull')}</button>
            <button type="button" className="dg-btn" disabled={!!busy || branch.detached}
              title={branch.detached ? t('branchDetached') : t('push')} onClick={doPush}>{t('push')}</button>
          </div>
        </div>
      </header>
    )

    const rowProps = { onOpen: openFile, onQuick: quickFileAction, busy, t }
    const isFlat = layout === 'flat'

    function renderTimelineRow(row) {
      if (row.kind === 'commit') {
        const commit = row.commit
        const refs = commit.refs || []
        const orderedRefs = refs.slice().sort((a, b) => {
          const rank = ref => (ref.kind === 'head' ? 0 : ref.kind === 'tag' ? 1 : 2)
          return rank(a) - rank(b)
        })
        const shown = orderedRefs.slice(0, 1)
        const extra = refs.length - shown.length
        const head = refs.some(ref => ref.kind === 'head')
        return (
          <div className="dg-tl-slot dg-tl-commitslot" style={{ height: row.height }}>
            <CommitGraph graph={row.graph} height={row.height} gutterWidth={timelineGutter}
              head={head} merge={(commit.parents || []).length > 1} first={row.first} />
            <button type="button" className="dg-tl-commit" aria-expanded={row.open}
              data-commit-hash={commit.hash}
              title={`${commit.shortHash} ${commit.subject}`}
              onClick={() => toggleCommit(commit.hash)}>
              <span className="dg-tl-topline">
                <span className="dg-tl-subject">{commit.subject || '—'}</span>
                {shown.map((ref, index) => (
                  <span key={index} className={`dg-tl-ref dg-tl-ref--${ref.kind}`} title={ref.name}>
                    {ref.kind === 'tag' ? <TagIcon /> : <GitIcon />}
                    <span className="dg-tl-refname">{ref.name}</span>
                  </span>
                ))}
                {extra > 0 ? (
                  <span className="dg-tl-refmore" title={orderedRefs.slice(1).map(ref => ref.name).join(', ')}>+{extra}</span>
                ) : null}
                <ChevronRightIcon className={`dg-tl-chevron${row.open ? ' dg-tl-chevron--open' : ''}`} />
              </span>
              <span className="dg-tl-meta">
                <span className="dg-tl-hash">{commit.shortHash}</span>
                <span className="dg-tl-author">{commit.author}</span>
                <span className="dg-tl-when">{commit.when}</span>
              </span>
            </button>
          </div>
        )
      }
      if (row.kind === 'file') {
        return (
          <div className="dg-tl-slot dg-tl-fileslot" style={{ height: row.height, paddingLeft: timelineGutter }}>
            <LaneRails lanes={row.rail} height={row.height} gutterWidth={timelineGutter} />
            <FileRow file={row.file} kind="commit"
              selected={!!selected && !!selected.commit && selected.commit.hash === row.commit.hash && selected.path === row.file.path}
              onOpen={() => openCommitFile(row.commit, row.file)}
              depth={row.depth} displayName={row.displayName} showAction={false} t={t} />
          </div>
        )
      }
      if (row.kind === 'dir') {
        return (
          <div className="dg-tl-slot dg-tl-dirslot" style={{ height: row.height, paddingLeft: timelineGutter }}>
            <LaneRails lanes={row.rail} height={row.height} gutterWidth={timelineGutter} />
            <div className="dg-row dg-dirrow">
              <button type="button" className="dg-row-main dg-dirbtn"
                style={{ paddingLeft: 8 + row.depth * 14 }}
                aria-expanded={row.open} onClick={() => toggleTimelineDir(row.dirKey)}>
                <ChevronRightIcon className={`dg-chevron${row.open ? ' dg-chevron-open' : ''}`} />
                <FolderIcon className="dg-foldericon" />
                <span className="dg-dirname">{row.name}</span>
              </button>
            </div>
          </div>
        )
      }
      if (row.kind === 'error') {
        return (
          <div className="dg-tl-slot dg-tl-note" style={{ height: row.height, paddingLeft: timelineGutter + 10 }}>
            <LaneRails lanes={row.rail} height={row.height} gutterWidth={timelineGutter} />
            <span className="dg-tl-notetext">{t('commitFilesFailed')}{row.message ? `：${row.message}` : ''}</span>
            <button type="button" className="dg-textbtn" onClick={() => ensureCommitFiles(row.hash)}>{t('retry')}</button>
          </div>
        )
      }
      if (row.kind === 'note') {
        const text = row.note === 'empty' ? t('commitNoFiles') : t('commitFilesLoading')
        return (
          <div className="dg-tl-slot dg-tl-note" style={{ height: row.height, paddingLeft: timelineGutter + 10 }}>
            <LaneRails lanes={row.rail} height={row.height} gutterWidth={timelineGutter} />
            <span className="dg-tl-notetext">{text}</span>
          </div>
        )
      }
      if (row.kind === 'more') {
        return (
          <div className="dg-tl-slot dg-tl-more" style={{ height: row.height }}>
            {commitsMoreError ? (
              <>
                <span className="dg-tl-notetext">{t('commitsMoreFailed')}</span>
                <button type="button" className="dg-textbtn" onClick={loadMoreCommits}>{t('retry')}</button>
              </>
            ) : commitsLoadingMore ? (
              <span className="dg-tl-notetext">{t('commitsLoading')}</span>
            ) : (
              <button type="button" className="dg-textbtn dg-tl-morebtn" onClick={loadMoreCommits}>
                {t('loadMoreCommits')}
              </button>
            )}
          </div>
        )
      }
      return null
    }

    const timelineVisible = commits.length > 0 || commitsLoading || commitsError !== null || !commitsLoaded
    const stackResizable = changesOpen && timelineOpen && timelineVisible

    const conflictSection = conflictFiles.length > 0 ? (
      <section className="dg-section" aria-label={t('conflicts')}>
        <div className="dg-section-head">
          <span>{t('conflicts')}</span><span className="dg-count">{conflictFiles.length}</span>
        </div>
        {isFlat
          ? conflictFiles.map(file => (
            <FileRow key={`conflict-${file.path}`} file={file} kind="conflict"
              selected={!!selected && !selected.commit && selected.path === file.path && !selected.staged}
              {...rowProps} />
          ))
          : <FileTree items={conflictFiles} kind="conflict" collapsed={collapsed} onToggleDir={toggleDir} onDirQuick={folderFileAction}
              rowProps={rowProps}
              isSelected={file => !!selected && !selected.commit && selected.path === file.path && !selected.staged} />}
      </section>
    ) : null

    const stagedSection = stagedFiles.length > 0 ? (
      <section className="dg-section" data-section="staged" aria-label={t('stagedChanges')}>
        <div className="dg-section-head">
          <span>{t('stagedChanges')}</span><span className="dg-count">{stagedFiles.length}</span>
          <div className="dg-section-actions">
            <button type="button" className="dg-textbtn" disabled={!!busy} onClick={unstageAll}>{t('unstageAll')}</button>
          </div>
        </div>
        {isFlat
          ? stagedFiles.map(file => (
            <FileRow key={`staged-${file.path}`} file={file} kind="staged"
              selected={!!selected && !selected.commit && selected.path === file.path && selected.staged}
              {...rowProps} />
          ))
          : <FileTree items={stagedFiles} kind="staged" collapsed={collapsed} onToggleDir={toggleDir} onDirQuick={folderFileAction}
              rowProps={rowProps}
              isSelected={file => !!selected && !selected.commit && selected.path === file.path && selected.staged} />}
      </section>
    ) : null

    const unstagedSection = unstagedFiles.length > 0 ? (
      <section className="dg-section" data-section="unstaged" aria-label={t('unstagedChanges')}>
        <div className="dg-section-head">
          <span>{t('unstagedChanges')}</span><span className="dg-count">{unstagedFiles.length}</span>
          <div className="dg-section-actions">
            <button type="button" className="dg-textbtn" disabled={!!busy} onClick={stageAll}>{t('stageAll')}</button>
          </div>
        </div>
        {isFlat
          ? unstagedFiles.map(file => (
            <FileRow key={`unstaged-${file.path}`} file={file} kind="unstaged"
              selected={!!selected && !selected.commit && selected.path === file.path && !selected.staged}
              {...rowProps} />
          ))
          : <FileTree items={unstagedFiles} kind="unstaged" collapsed={collapsed} onToggleDir={toggleDir} onDirQuick={folderFileAction}
              rowProps={rowProps}
              isSelected={file => !!selected && !selected.commit && selected.path === file.path && !selected.staged} />}
      </section>
    ) : null

    const changesPane = (
      <section className={`dg-pane dg-changespane${changesOpen ? '' : ' dg-pane--collapsed'}`}
        data-section="changes" aria-label={t('changes')}
        style={stackResizable ? { flexGrow: 1 - timelineShare } : undefined}>
        <div className="dg-panehead">
          <button type="button" className="dg-tl-titlebtn" aria-expanded={changesOpen}
            onClick={() => setChangesOpen(value => !value)}>
            <ChevronDownIcon className={`dg-chevron dg-tl-titlechev${changesOpen ? '' : ' dg-tl-titlechev--closed'}`} />
            <span>{t('changes')}</span>
          </button>
          <span className="dg-count">{totalChanged}</span>
          <span className="dg-spacer" />
          {totalChanged > 0 || commits.length > 0 ? (
            <div className="dg-seg" role="group" aria-label={t('layout')}>
              <button type="button" aria-pressed={isFlat} onClick={() => changeSetting('defaultLayout', 'flat')}>{t('flat')}</button>
              <button type="button" aria-pressed={!isFlat} onClick={() => changeSetting('defaultLayout', 'tree')}>{t('tree')}</button>
            </div>
          ) : null}
        </div>
        <div className="dg-scroll" ref={overviewScrollRef}
          style={changesOpen ? undefined : { display: 'none' }}>
          {conflictSection}
          {stagedSection}
          {unstagedSection}
          {totalChanged === 0 ? (
            <div className="dg-clean">
              <CheckIcon className="dg-clean-icon" />
              <div>{t('clean')}</div>
            </div>
          ) : null}
        </div>
        {changesOpen ? (
          <div className="dg-commit">
            <textarea className="dg-textarea" value={commitMessage}
              onChange={event => setCommitMessage(event.target.value)}
              onKeyDown={onCommitKeyDown}
              placeholder={t('commitPlaceholder')}
              rows={3} spellCheck={false} aria-label={t('commitPlaceholder')} />
            <div className="dg-commit-row">
              <span className="dg-commit-hint">
                {stagedFiles.length > 0 ? t('commitHintReady') : t('commitHintNone')}
              </span>
              <button type="button" className="dg-btn dg-btn-ai"
                disabled={!!busy || stagedFiles.length === 0}
                title={t('aiCommitTitle')}
                aria-label={t('aiCommitTitle')}
                onClick={requestAiCommit}>
                <SparklesIcon />
                {busy === t('aiCommitBusy') ? t('aiCommitBusy') : t('aiCommitAction')}
              </button>
              <button type="button" className="dg-btn dg-btn-primary"
                disabled={!!busy || stagedFiles.length === 0 || !commitMessage.trim()}
                onClick={doCommit}>{t('commitAction')}</button>
            </div>
          </div>
        ) : null}
      </section>
    )

    const timelinePane = timelineVisible ? (
      <section className={`dg-pane dg-timelinepane${timelineOpen ? '' : ' dg-pane--collapsed'}`}
        data-section="timeline" aria-label={t('timeline')}
        style={{ '--dg-tl-gutter': `${timelineGutter}px`, ...(stackResizable ? { flexGrow: timelineShare } : null) }}>
        <div className="dg-panehead">
          <button type="button" className="dg-tl-titlebtn" aria-expanded={timelineOpen}
            onClick={() => setTimelineOpen(value => !value)}>
            <ChevronDownIcon className={`dg-chevron dg-tl-titlechev${timelineOpen ? '' : ' dg-tl-titlechev--closed'}`} />
            <span>{t('timeline')}</span>
          </button>
          {commits.length > 0 ? (
            <span className="dg-tl-count">{commits.length}{commitsHasMore ? '+' : ''}</span>
          ) : null}
          <span className="dg-spacer" />
        </div>
        <div className="dg-tl-scroll" ref={timelineScrollRef}
          style={timelineOpen ? undefined : { display: 'none' }}>
          {commits.length > 0 ? (
            <VirtualList rows={timelineRows} scrollRef={timelineScrollRef}
              className="dg-tl-list" renderRow={renderTimelineRow} />
          ) : commitsError ? (
            <div className="dg-tl-state">
              <span className="dg-tl-notetext">{t('timelineFailed')}{commitsError ? `：${commitsError}` : ''}</span>
              <button type="button" className="dg-textbtn" onClick={() => void loadCommits(true)}>{t('retry')}</button>
            </div>
          ) : (
            <div className="dg-tl-state">{t('timelineLoading')}</div>
          )}
        </div>
      </section>
    ) : null

    const overview = (
      <div className="dg-body" ref={bodyRef}>
        {changesPane}
        {stackResizable ? (
          <div className="dg-vsplit" role="separator" tabIndex={0} aria-orientation="horizontal"
            aria-label={t('resizePanes')} aria-valuenow={Math.round(timelineShare * 100)}
            onPointerDown={beginVerticalResize}
            onKeyDown={verticalSplitterKey} />
        ) : null}
        {timelinePane}
      </div>
    )

    let diffBody = null
    if (selected) {
    if (diffError) {
      diffBody = (
        <div className="dg-empty">
          <WarningIcon className="dg-empty-icon" />
          <div>{diffError}</div>
          <button type="button" className="dg-btn" onClick={() => setDetailVersion(value => value + 1)}>{t('retry')}</button>
        </div>
      )
    } else if (!diff) {
      diffBody = <div className="dg-empty dg-empty-inline"><div>{t('diffLoading')}</div></div>
    } else {
      diffBody = <DiffView diff={diff} mode={detailMode} staged={selected.staged}
        commitMode={!!selected.commit} t={t} scrollRef={diffScrollRef} path={selected.path}
        syntax={syntaxHighlight} />
    }

    }

    let previewBody = null
    if (selected) {
    if (selected && IMAGE_EXT.has(extName(selected.path))) {
      previewBody = <ImagePreview sessionId={sessionId} path={selected.path} version={detailVersion}
        alt={baseName(selected.path)} t={t} />
    } else if (preview.phase === 'ready') {
      previewBody = (
        <div className="dg-preview-scroll">
          {MD_EXT.has(extName(selected.path))
            ? <MarkdownView text={preview.text} syntax={syntaxHighlight} />
            : <CodePreview text={preview.text} path={selected.path} syntax={syntaxHighlight} />}
        </div>
      )
    } else if (preview.phase === 'loading' || preview.phase === 'idle') {
      previewBody = <div className="dg-empty"><div>{t('previewLoading')}</div></div>
    } else if (preview.phase === 'error') {
      previewBody = (
        <div className="dg-empty">
          <WarningIcon className="dg-empty-icon" />
          <div>{preview.message}</div>
          <button type="button" className="dg-btn" onClick={() => setDetailVersion(value => value + 1)}>{t('retry')}</button>
        </div>
      )
    } else if (preview.phase === 'missing') {
      previewBody = <div className="dg-empty"><div>{t('previewMissing')}</div></div>
    } else if (preview.phase === 'tooLarge') {
      previewBody = (
        <div className="dg-empty">
          <WarningIcon className="dg-empty-icon" />
          <div>{t('previewTooLarge')}</div>
        </div>
      )
    } else if (preview.phase === 'binary') {
      previewBody = (
        <div className="dg-empty">
          <WarningIcon className="dg-empty-icon" />
          <div>{t('previewBinary')}</div>
          <button type="button" className="dg-btn" onClick={() => openNativePreview(selected.path)}>{t('previewOpenNative')}</button>
        </div>
      )
    }

    }

    const detail = selected ? (
      <div className="dg-detail" data-detail-path={selected.path} data-detail-staged={selected.staged ? 'true' : 'false'}
        data-detail-commit={selected.commit ? selected.commit.hash : undefined}>
        <div className="dg-detail-head">
          <div className="dg-detail-top">
            <button type="button" className="dg-iconbtn" aria-label={t('back')} title={t('back')} onClick={backToOverview}>
              <BackIcon />
            </button>
            <span className="dg-detail-path">
              <span className="dg-detail-name" title={selected.path}>{baseName(selected.path)}</span>
              {dirName(selected.path) ? <span className="dg-detail-dir">{dirName(selected.path)}/</span> : null}
            </span>
            <StatusBadge letter={selected.commit
              ? (selected.status || 'M')
              : letterOf(selectedEntry || { index: 'M', worktree: 'M' }, selected.staged ? 'staged' : 'unstaged')} />
            <span className="dg-spacer" />
            {selected.commit ? null : (
              <button type="button" className="dg-btn" onClick={() => openNativePreview(selected.path, selectedEntry && selectedEntry.absPath)}>
                <EyeIcon />{t('previewNative')}
              </button>
            )}
          </div>
          {selected.commit ? (
            <div className="dg-commit-context">
              <span className="dg-commit-context-label">{t('viewingCommit')}</span>
              <span className="dg-commit-context-hash">{selected.commit.shortHash}</span>
              <span className="dg-commit-context-subject" title={selected.commit.subject}>{selected.commit.subject}</span>
            </div>
          ) : null}
          <div className="dg-detail-tools">
            {selected.commit ? null : (
              <div className="dg-seg" role="group" aria-label={t('detailTabs')}>
                <button type="button" aria-pressed={detailTab === 'diff'} onClick={() => setDetailTab('diff')}>{t('diffTab')}</button>
                <button type="button" aria-pressed={detailTab === 'preview'} onClick={() => setDetailTab('preview')}>{t('previewTab')}</button>
              </div>
            )}
            {detailTab === 'diff' ? (
              <div className="dg-seg" role="group" aria-label={t('diffMode')}>
                <button type="button" aria-pressed={detailMode === 'split'} onClick={() => changeSetting('defaultDiffMode', 'split')}>{t('split')}</button>
                <button type="button" aria-pressed={detailMode === 'inline'} onClick={() => changeSetting('defaultDiffMode', 'inline')}>{t('inline')}</button>
                <button type="button" aria-pressed={detailMode === 'raw'} onClick={() => changeSetting('defaultDiffMode', 'raw')}>{t('raw')}</button>
              </div>
            ) : null}
            {detailTab === 'diff' ? (
              <button type="button" className="dg-toggle" aria-pressed={fullFile}
                title={t('fullFileHint')} onClick={() => changeSetting('defaultFullFile', !fullFile)}>
                {t('fullFile')}
              </button>
            ) : null}
            {detailTab === 'diff' && detailMode !== 'raw' && diff && !diff.binary && /^@@ /m.test(diff.text) ? (
              <div className="dg-seg dg-nav" role="group" aria-label={t('diffNavigation')}>
                <button type="button" aria-label={t('previousDiff')} title={t('previousDiff')} onClick={() => jumpToChange(-1)}>
                  <ArrowUpIcon />
                </button>
                <button type="button" aria-label={t('nextDiff')} title={t('nextDiff')} onClick={() => jumpToChange(1)}>
                  <ArrowDownIcon />
                </button>
              </div>
            ) : null}
            {detailTab === 'diff' && diff && !diff.binary && diff.text ? (
              <span className="dg-diffstats">
                <span className="dg-stat-add">+{diff.additions}</span>
                <span className="dg-stat-del">−{diff.deletions}</span>
              </span>
            ) : null}
            <span className="dg-spacer" />
            {selectedEntry ? (
              <button type="button" className="dg-btn" disabled={!!busy} onClick={stageSelected}>
                {selected.staged ? t('unstageAction') : t('stageAction')}
              </button>
            ) : null}
            {canDiscard ? (
              <button type="button" className="dg-btn dg-btn-danger" disabled={!!busy} onClick={() => setConfirmDiscard(true)}>
                <TrashIcon />{t('discardAction')}
              </button>
            ) : null}
          </div>
          {confirmDiscard ? (
            <div className="dg-confirm" role="alertdialog" aria-label={t('discardAction')}>
              <span>{t('discardConfirmText')}</span>
              <span className="dg-spacer" />
              <button type="button" className="dg-btn" onClick={() => setConfirmDiscard(false)}>{t('discardCancel')}</button>
              <button type="button" className="dg-btn dg-btn-danger" disabled={!!busy} onClick={doDiscard}>{t('discardConfirm')}</button>
            </div>
          ) : null}
        </div>
        {detailTab === 'diff' ? diffBody : previewBody}
      </div>
    ) : null

    const workspace = (
      <div className="dg-workspace" ref={workspaceRef}>
        <div className="dg-listpane"
          style={selected ? { flexGrow: 1 - detailShare } : undefined}>
          {overview}
        </div>
        {detail ? (
          <>
            <div className="dg-hsplit" role="separator" tabIndex={0} aria-orientation="vertical"
              aria-label={t('resizeDetail')} aria-valuenow={Math.round(detailShare * 100)}
              onPointerDown={beginHorizontalResize}
              onKeyDown={horizontalSplitterKey} />
            <div className="dg-detailpane" style={{ flexGrow: detailShare }}>
              {detail}
            </div>
          </>
        ) : null}
      </div>
    )

    return (
      <div className="dg-root" data-dsh-git-root data-dsh-git-state="repo">
        {header}
        {flashView}
        {workspace}
      </div>
    )
}
