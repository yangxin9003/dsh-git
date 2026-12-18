import { React } from '../react.js'
import { NS } from '../constants.js'
import { baseName, dirName, extName, IMAGE_EXT, MD_EXT, clampShare, readShare } from '../path-utils.js'
import { letterOf } from '../file-tree.js'
import { TIMELINE_PAGE_SIZE, TL_LANE_WIDTH, buildCommitGraph, buildTimelineLaneCount, buildTimelineRows } from '../timeline.js'
import { resolveAiCommitPrompt } from '../ai-commit.js'
import { GitPanelView } from './git-panel-view.jsx'

export function createGitBody(ctx, settingRefs, settingsForm) {
  const t = ctx.locale.bind(NS)

  /** Read one Host-synced volatile setting with a stable React subscription. */
  function useSettingValue(key) {
    const ref = settingRefs[key]
    const subscribe = React.useCallback(listener => ref.subscribe(listener), [ref])
    const getSnapshot = React.useCallback(() => ref.get(), [ref])
    return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  }

  function GitBody(props) {
    const info = props.useTabInfo()
    const sessionId = props.sessionId
    const tabVisible = info.tab.visible

    const configuredDiffMode = useSettingValue('defaultDiffMode')
    const configuredFullFile = useSettingValue('defaultFullFile')
    const configuredLayout = useSettingValue('defaultLayout')
    const syntaxHighlight = useSettingValue('syntaxHighlight')
    const autoRefresh = useSettingValue('autoRefresh')

    const [, setLocaleTick] = React.useState(0)
    React.useEffect(() => ctx.locale.subscribe(() => setLocaleTick(value => value + 1)), [])

    const [status, setStatus] = React.useState(null)
    const [loadError, setLoadError] = React.useState(null)
    const [refreshing, setRefreshing] = React.useState(false)
    const [flash, setFlash] = React.useState(null)
    const [busy, setBusy] = React.useState(null)
    const [selected, setSelected] = React.useState(null)
    const [detailTab, setDetailTab] = React.useState('diff')
    const [detailMode, setDetailMode] = React.useState(configuredDiffMode)
    const [fullFile, setFullFile] = React.useState(configuredFullFile)
    const [diff, setDiff] = React.useState(null)
    const [, setDiffLoading] = React.useState(false)
    const [diffError, setDiffError] = React.useState(null)
    const [preview, setPreview] = React.useState({ phase: 'idle' })
    const [detailVersion, setDetailVersion] = React.useState(0)
    const [layout, setLayout] = React.useState(configuredLayout)
    const [collapsed, setCollapsed] = React.useState(() => new Set())
    const [branchOpen, setBranchOpen] = React.useState(false)
    const [branches, setBranches] = React.useState(null)
    const [newBranch, setNewBranch] = React.useState('')
    const [commitMessage, setCommitMessage] = React.useState('')
    const [confirmDiscard, setConfirmDiscard] = React.useState(false)
    const [changesOpen, setChangesOpen] = React.useState(true)
    const [timelineOpen, setTimelineOpen] = React.useState(true)
    const [timelineShare, setTimelineShare] = React.useState(() => readShare('dsh-git.timelineShare2', 0.45))
    const [detailShare, setDetailShare] = React.useState(() => readShare('dsh-git.detailShare2', 0.58))
    const [commits, setCommits] = React.useState([])
    const [commitsLoaded, setCommitsLoaded] = React.useState(false)
    const [commitsLoading, setCommitsLoading] = React.useState(false)
    const [commitsError, setCommitsError] = React.useState(null)
    const [commitsHasMore, setCommitsHasMore] = React.useState(false)
    const [commitsLoadingMore, setCommitsLoadingMore] = React.useState(false)
    const [commitsMoreError, setCommitsMoreError] = React.useState(null)
    const [expandedCommits, setExpandedCommits] = React.useState(() => new Set())
    const [commitFiles, setCommitFiles] = React.useState({})
    const [timelineCollapsed, setTimelineCollapsed] = React.useState(() => new Set())

    const busyRef = React.useRef(null)
    const selectedRef = React.useRef(null)
    const seqRef = React.useRef(0)
    const branchWrapRef = React.useRef(null)
    const diffScrollRef = React.useRef(null)
    const navIndexRef = React.useRef(-1)
    const commitsRef = React.useRef([])
    const commitFilesRef = React.useRef({})
    const commitRequestsRef = React.useRef(new Set())
    const commitsSeqRef = React.useRef(0)
    const loadingMoreRef = React.useRef(false)
    const activeSessionRef = React.useRef(sessionId)
    const overviewScrollRef = React.useRef(null)
    const timelineScrollRef = React.useRef(null)
    const bodyRef = React.useRef(null)
    const workspaceRef = React.useRef(null)
    activeSessionRef.current = sessionId

    React.useEffect(() => { selectedRef.current = selected }, [selected])
    React.useEffect(() => { commitsRef.current = commits }, [commits])
    React.useEffect(() => { commitFilesRef.current = commitFiles }, [commitFiles])
    React.useEffect(() => { navIndexRef.current = -1 }, [diff, detailMode])
    React.useEffect(() => { setDetailMode(configuredDiffMode) }, [configuredDiffMode])
    React.useEffect(() => { setFullFile(configuredFullFile) }, [configuredFullFile])
    React.useEffect(() => { setLayout(configuredLayout) }, [configuredLayout])
    React.useEffect(() => {
      try { localStorage.setItem('dsh-git.timelineShare2', String(timelineShare)) } catch { /* storage may be unavailable */ }
    }, [timelineShare])
    React.useEffect(() => {
      try { localStorage.setItem('dsh-git.detailShare2', String(detailShare)) } catch { /* storage may be unavailable */ }
    }, [detailShare])

    React.useEffect(() => {
      if (!branchOpen) return undefined
      function onDown(event) {
        if (branchWrapRef.current && !branchWrapRef.current.contains(event.target)) setBranchOpen(false)
      }
      function onKey(event) {
        if (event.key === 'Escape') setBranchOpen(false)
      }
      document.addEventListener('mousedown', onDown)
      document.addEventListener('keydown', onKey)
      return () => {
        document.removeEventListener('mousedown', onDown)
        document.removeEventListener('keydown', onKey)
      }
    }, [branchOpen])

    React.useEffect(() => {
      if (!flash || flash.kind !== 'ok') return undefined
      const timer = window.setTimeout(() => setFlash(null), 7000)
      return () => window.clearTimeout(timer)
    }, [flash])

    async function call(action, payload = {}) {
      let response
      try {
        response = await fetch(`/dsh-git/${action}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ sessionId, ...payload }),
        })
      } catch (error) {
        throw new Error('无法连接 Git Host 服务：' + (error && error.message ? error.message : String(error)))
      }
      let body
      try { body = await response.json() } catch { throw new Error(`Git 服务返回了无效响应（${response.status}）`) }
      if (!body || body.ok !== true) {
        const failure = new Error((body && body.error) || `Git 操作失败（${response.status}）`)
        if (body && typeof body.code === 'string') failure.code = body.code
        throw failure
      }
      return body.data
    }

    async function loadCommits(reset = true) {
      if (!reset && loadingMoreRef.current) return
      const seq = ++commitsSeqRef.current
      if (reset) {
        setCommitsLoading(true)
        setCommitsError(null)
        setCommitsMoreError(null)
      } else {
        loadingMoreRef.current = true
        setCommitsLoadingMore(true)
        setCommitsMoreError(null)
      }
      const skip = reset ? 0 : commitsRef.current.length
      try {
        const data = await call('commits', { limit: TIMELINE_PAGE_SIZE, skip })
        if (seq !== commitsSeqRef.current) return
        const list = Array.isArray(data.commits) ? data.commits : []
        if (reset) setCommits(list)
        else {
          setCommits(previous => {
            const seen = new Set(previous.map(commit => commit.hash))
            return [...previous, ...list.filter(commit => !seen.has(commit.hash))]
          })
        }
        setCommitsHasMore(data.hasMore === true)
        setCommitsLoaded(true)
      } catch (error) {
        if (seq !== commitsSeqRef.current) return
        if (reset) setCommitsError(error.message || String(error))
        else setCommitsMoreError(error.message || String(error))
      } finally {
        if (!reset) {
          loadingMoreRef.current = false
          setCommitsLoadingMore(false)
        }
        if (seq === commitsSeqRef.current && reset) setCommitsLoading(false)
      }
    }

    async function load(silent = false) {
      const seq = ++seqRef.current
      if (!silent) setRefreshing(true)
      try {
        const data = await call('status')
        if (seq !== seqRef.current) return
        setStatus(data)
        setLoadError(null)
        if (!data.isRepo) {
          setSelected(null)
          commitsSeqRef.current += 1
          commitsRef.current = []
          setCommits([])
          setCommitsLoaded(true)
          setCommitsHasMore(false)
          setCommitsLoading(false)
        } else {
          if (selectedRef.current && !selectedRef.current.commit) {
            const entry = data.files.find(file => file.path === selectedRef.current.path)
            if (!entry) setSelected(null)
          }
          if (!silent || commitsRef.current.length <= TIMELINE_PAGE_SIZE) void loadCommits(true)
        }
        if (!silent) setDetailVersion(value => value + 1)
      } catch (error) {
        if (seq !== seqRef.current) return
        if (!silent || status === null) setLoadError(error.message)
      } finally {
        if (seq === seqRef.current) setRefreshing(false)
      }
    }

    React.useEffect(() => {
      selectedRef.current = null
      setSelected(null)
      setStatus(null)
      setLoadError(null)
      setFlash(null)
      setCommitMessage('')
      setDetailVersion(value => value + 1)
      commitsSeqRef.current += 1
      commitsRef.current = []
      commitFilesRef.current = {}
      commitRequestsRef.current.clear()
      loadingMoreRef.current = false
      setCommits([])
      setCommitsLoaded(false)
      setCommitsLoading(false)
      setCommitsError(null)
      setCommitsHasMore(false)
      setCommitsLoadingMore(false)
      setCommitsMoreError(null)
      setExpandedCommits(new Set())
      setCommitFiles({})
      setTimelineCollapsed(new Set())
      setChangesOpen(true)
      setTimelineOpen(true)
      void load()
    }, [sessionId])

    React.useEffect(() => {
      if (!autoRefresh || !tabVisible || !status || !status.isRepo || selected) return undefined
      const timer = window.setInterval(() => {
        if (!busyRef.current && !selectedRef.current) void load(true)
      }, 7000)
      return () => window.clearInterval(timer)
    }, [autoRefresh, tabVisible, status && status.isRepo, selected])

    React.useEffect(() => {
      if (!selected || detailTab !== 'diff') return undefined
      let cancelled = false
      setDiffLoading(true)
      setDiffError(null)
      const request = selected.commit
        ? call('commit-diff', {
            hash: selected.commit.hash, path: selected.path, oldPath: selected.oldPath, full: fullFile,
          })
        : call('diff', { path: selected.path, staged: selected.staged, full: fullFile })
      request
        .then((data) => { if (!cancelled) setDiff(data) })
        .catch((error) => { if (!cancelled) { setDiff(null); setDiffError(error.message) } })
        .finally(() => { if (!cancelled) setDiffLoading(false) })
      return () => { cancelled = true }
    }, [
      selected && selected.path, selected && selected.staged,
      selected && selected.commit && selected.commit.hash,
      detailTab, detailVersion, sessionId, fullFile,
    ])

    React.useEffect(() => {
      if (!selected || detailTab !== 'preview' || selected.commit) return undefined
      if (IMAGE_EXT.has(extName(selected.path))) {
        setPreview({ phase: 'image' })
        return undefined
      }
      let cancelled = false
      setPreview({ phase: 'loading' })
      call('text', { path: selected.path, source: 'worktree' })
        .then((data) => {
          if (cancelled) return
          if (!data.exists) setPreview({ phase: 'missing' })
          else if (data.tooLarge) setPreview({ phase: 'tooLarge', size: data.size })
          else if (data.binary) setPreview({ phase: 'binary' })
          else setPreview({ phase: 'ready', text: data.text })
        })
        .catch((error) => { if (!cancelled) setPreview({ phase: 'error', message: error.message }) })
      return () => { cancelled = true }
    }, [selected && selected.path, detailTab, detailVersion])

    function applyStatus(data) {
      setStatus(data)
      setLoadError(null)
      setDetailVersion(value => value + 1)
      const current = selectedRef.current
      if (!current) return
      if (!data.isRepo) { setSelected(null); return }
      if (current.commit) return
      const entry = data.files.find(file => file.path === current.path)
      if (!entry) { setSelected(null); return }
      if (current.staged && !entry.staged) {
        if (entry.unstaged || entry.conflict) setSelected({ path: current.path, staged: false })
        else setSelected(null)
      } else if (!current.staged && !entry.unstaged && !entry.conflict) {
        if (entry.staged) setSelected({ path: current.path, staged: true })
        else setSelected(null)
      }
    }

    /**
     * Write a toolbar preference to the shared Host setting. The accepted
     * value comes back through the synced config, so the toolbar and the
     * settings page always show the same value.
     */
    function changeSetting(field, value) {
      if (!settingsForm || typeof settingsForm.set !== 'function') {
        setFlash({ kind: 'error', text: t('settingsWriteFailed') })
        return
      }
      let pending
      try {
        pending = settingsForm.set(field, value)
      } catch (error) {
        setFlash({ kind: 'error', text: t('settingsWriteFailed') + ' ' + ((error && error.message) || String(error)) })
        return
      }
      void Promise.resolve(pending).then((accepted) => {
        if (accepted !== true) setFlash({ kind: 'error', text: t('settingsWriteFailed') })
      }, (error) => {
        setFlash({ kind: 'error', text: t('settingsWriteFailed') + ' ' + ((error && error.message) || String(error)) })
      })
    }

    async function runOperation(label, action) {
      if (busyRef.current) return undefined
      busyRef.current = label
      setBusy(label)
      setFlash(null)
      try {
        const outcome = await action()
        if (outcome && outcome.message) setFlash({ kind: 'ok', text: outcome.message })
        return outcome
      } catch (error) {
        const message = (error && error.message) || String(error)
        const code = error && error.code
        let heading = ''
        let hint = ''
        if (code === 'auth') {
          heading = t('errorAuthHeading')
          hint = t('errorAuthHint')
        } else if (code === 'network') {
          heading = t('errorNetworkHeading')
          hint = t('errorNetworkHint')
        } else if (code === 'non-fast-forward') {
          heading = t('errorNonFastForwardHeading')
          hint = t('errorNonFastForwardHint')
        }
        setFlash({ kind: 'error', heading, text: hint ? `${hint}\n\n${message}` : message })
        return undefined
      } finally {
        busyRef.current = null
        setBusy(null)
      }
    }

    function clip(text) {
      const value = String(text || '').trim()
      return value.length > 1800 ? value.slice(0, 1800) + '…' : value
    }

    /** Jump to the previous or next block of changed lines. Wraps around. */
    function jumpToChange(direction) {
      const container = diffScrollRef.current
      if (!container) return
      const anchors = Array.from(container.querySelectorAll('[data-diff-change="true"]'))
      if (anchors.length === 0) return
      let next
      const stored = navIndexRef.current
      if (stored >= 0 && stored < anchors.length) {
        next = (stored + direction + anchors.length) % anchors.length
      } else {
        const top = container.getBoundingClientRect().top
        if (direction > 0) {
          const index = anchors.findIndex(node => node.getBoundingClientRect().top > top + 30)
          next = index >= 0 ? index : 0
        } else {
          let index = -1
          for (let i = anchors.length - 1; i >= 0; i -= 1) {
            if (anchors[i].getBoundingClientRect().top < top - 1) { index = i; break }
          }
          next = index >= 0 ? index : anchors.length - 1
        }
      }
      navIndexRef.current = next
      anchors[next].scrollIntoView({ block: 'start', inline: 'nearest' })
    }

    function openFile(file, stagedFlag) {
      setSelected({ path: file.path, staged: stagedFlag })
      setDetailTab('diff')
      setConfirmDiscard(false)
      setDiff(null)
      setDiffError(null)
      setPreview({ phase: 'idle' })
      setDetailVersion(value => value + 1)
    }

    function backToOverview() {
      setSelected(null)
      setConfirmDiscard(false)
      setDiff(null)
      setDiffError(null)
      setPreview({ phase: 'idle' })
    }

    function toggleDir(key) {
      setCollapsed((previous) => {
        const next = new Set(previous)
        if (next.has(key)) next.delete(key)
        else next.add(key)
        return next
      })
    }

    function openCommitFile(commit, file) {
      setSelected({
        path: file.path,
        staged: false,
        commit: { hash: commit.hash, shortHash: commit.shortHash, subject: commit.subject },
        oldPath: file.origPath,
        status: file.status || 'M',
      })
      setDetailTab('diff')
      setConfirmDiscard(false)
      setDiff(null)
      setDiffError(null)
      setPreview({ phase: 'idle' })
      setDetailVersion(value => value + 1)
    }

    function ensureCommitFiles(hash) {
      if (commitRequestsRef.current.has(hash)) return
      const cached = commitFilesRef.current[hash]
      if (cached && cached.phase === 'ready') return
      commitRequestsRef.current.add(hash)
      const requestSession = sessionId
      setCommitFiles(previous => ({ ...previous, [hash]: { phase: 'loading', files: [] } }))
      call('commit-files', { hash })
        .then((data) => {
          if (activeSessionRef.current !== requestSession) return
          setCommitFiles(previous => ({
            ...previous,
            [hash]: { phase: 'ready', files: Array.isArray(data.files) ? data.files : [] },
          }))
        })
        .catch((error) => {
          if (activeSessionRef.current !== requestSession) return
          setCommitFiles(previous => ({
            ...previous,
            [hash]: { phase: 'error', error: error.message || String(error), files: [] },
          }))
        })
        .finally(() => { commitRequestsRef.current.delete(hash) })
    }

    function toggleCommit(hash) {
      const opening = !expandedCommits.has(hash)
      setExpandedCommits((previous) => {
        const next = new Set(previous)
        if (next.has(hash)) next.delete(hash)
        else next.add(hash)
        return next
      })
      if (opening) ensureCommitFiles(hash)
    }

    function toggleTimelineDir(dirKey) {
      setTimelineCollapsed((previous) => {
        const next = new Set(previous)
        if (next.has(dirKey)) next.delete(dirKey)
        else next.add(dirKey)
        return next
      })
    }

    function loadMoreCommits() {
      if (!commitsHasMore || loadingMoreRef.current || commitsLoading) return
      void loadCommits(false)
    }

    function startResize(event, kind) {
      if (event.button !== 0) return
      const container = kind === 'vertical' ? bodyRef.current : workspaceRef.current
      const rect = container && container.getBoundingClientRect()
      if (!rect || (kind === 'vertical' ? rect.height <= 0 : rect.width <= 0)) return
      event.preventDefault()
      try { event.currentTarget.setPointerCapture(event.pointerId) } catch { /* pointer capture may be unavailable */ }
      const onMove = (moveEvent) => {
        if (kind === 'vertical') {
          setTimelineShare(clampShare((rect.bottom - moveEvent.clientY) / rect.height, 0.18, 0.82))
        } else {
          setDetailShare(clampShare((rect.right - moveEvent.clientX) / rect.width, 0.34, 0.78))
        }
      }
      const onUp = () => {
        window.removeEventListener('mousemove', onMove)
        window.removeEventListener('mouseup', onUp)
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        window.removeEventListener('pointercancel', onUp)
        window.removeEventListener('blur', onUp)
        document.body.style.userSelect = ''
        document.body.style.cursor = ''
      }
      document.body.style.userSelect = 'none'
      document.body.style.cursor = kind === 'vertical' ? 'row-resize' : 'col-resize'
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onUp)
      window.addEventListener('blur', onUp)
      window.addEventListener('mousemove', onMove)
      window.addEventListener('mouseup', onUp)
    }

    function beginVerticalResize(event) { startResize(event, 'vertical') }
    function beginHorizontalResize(event) { startResize(event, 'horizontal') }

    function verticalSplitterKey(event) {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
      event.preventDefault()
      const delta = event.key === 'ArrowUp' ? 0.05 : -0.05
      setTimelineShare(value => clampShare(value + delta, 0.18, 0.82))
    }

    function horizontalSplitterKey(event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      const delta = event.key === 'ArrowLeft' ? 0.05 : -0.05
      setDetailShare(value => clampShare(value + delta, 0.34, 0.78))
    }

    function quickFileAction(file, kind) {
      if (busyRef.current) return
      const staging = kind !== 'staged'
      void runOperation(staging ? t('stageBusy') : t('unstageBusy'), async () => {
        const data = await call(staging ? 'stage' : 'unstage', { paths: [file.path] })
        applyStatus(data)
        return {}
      })
    }

    /** Stage (or unstage) every changed file visible beneath one folder row. */
    function folderFileAction(files, kind) {
      if (busyRef.current || !files.length) return
      const staging = kind !== 'staged'
      void runOperation(staging ? t('stageBusy') : t('unstageBusy'), async () => {
        const data = await call(staging ? 'stage' : 'unstage', { paths: files.map(file => file.path) })
        applyStatus(data)
        return {}
      })
    }

    function stageAll() {
      if (busyRef.current) return
      void runOperation(t('stageBusy'), async () => {
        const data = await call('stage', { all: true })
        applyStatus(data)
        return {}
      })
    }

    function unstageAll() {
      if (busyRef.current) return
      void runOperation(t('unstageBusy'), async () => {
        const data = await call('unstage', { all: true })
        applyStatus(data)
        return {}
      })
    }

    function stageSelected() {
      if (!selected || busyRef.current) return
      const current = selected
      const staging = !current.staged
      void runOperation(staging ? t('stageBusy') : t('unstageBusy'), async () => {
        const data = await call(staging ? 'stage' : 'unstage', { paths: [current.path] })
        applyStatus(data)
        return {}
      })
    }

    function doCommit() {
      const message = commitMessage.trim()
      if (!message || busyRef.current) return
      void runOperation(t('commitBusy'), async () => {
        const result = await call('commit', { message })
        setCommitMessage('')
        applyStatus(result.status)
        void loadCommits(true)
        const output = clip(result.output)
        return { message: output ? t('commitDone') + '\n' + output : t('commitDone') }
      })
    }

    /** Send a commit instruction to the AI of this Git panel's session. */
    function requestAiCommit() {
      if (busyRef.current || stagedFiles.length === 0) return
      const conversation = ctx.sessions && ctx.sessions.scope(sessionId)?.get('conversation')
      if (!conversation || typeof conversation.send !== 'function') {
        setFlash({ kind: 'error', text: t('aiCommitUnavailable') })
        return
      }
      void runOperation(t('aiCommitBusy'), async () => {
        const prompt = resolveAiCommitPrompt(
          settingRefs.aiCommitPrompt.get(),
          t('aiCommitPrompt'),
          stagedFiles.length,
        )
        await conversation.send(prompt)
        return { message: t('aiCommitSent') }
      })
    }

    function onCommitKeyDown(event) {
      if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        doCommit()
      }
    }

    function doFetch() {
      if (busyRef.current) return
      void runOperation(t('fetchBusy'), async () => {
        const result = await call('fetch')
        applyStatus(result.status)
        void loadCommits(true)
        const output = clip(result.output)
        return { message: output ? t('fetchDone') + '\n' + output : t('fetchDone') }
      })
    }

    function doPull() {
      if (busyRef.current) return
      void runOperation(t('pullBusy'), async () => {
        const result = await call('pull')
        applyStatus(result.status)
        void loadCommits(true)
        const output = clip(result.output)
        return { message: output ? t('pullDone') + '\n' + output : t('pullDone') }
      })
    }

    function doPush() {
      if (busyRef.current) return
      void runOperation(t('pushBusy'), async () => {
        const result = await call('push')
        applyStatus(result.status)
        void loadCommits(true)
        const output = clip(result.output)
        return { message: output ? t('pushDone') + '\n' + output : t('pushDone') }
      })
    }

    function doDiscard() {
      if (!selected || busyRef.current) return
      const target = selected.path
      setConfirmDiscard(false)
      void runOperation(t('discardBusy'), async () => {
        const data = await call('discard', { paths: [target], confirm: true })
        applyStatus(data)
        return { message: t('discardDone') }
      })
    }

    function initializeRepo() {
      if (busyRef.current) return
      void runOperation(t('initBusy'), async () => {
        const data = await call('init')
        applyStatus(data)
        void loadCommits(true)
        return { message: t('initDone') }
      })
    }

    async function openBranchMenu() {
      if (branchOpen) { setBranchOpen(false); return }
      setBranchOpen(true)
      setBranches(null)
      try {
        const data = await call('branches')
        setBranches(data)
      } catch (error) {
        setFlash({ kind: 'error', text: error.message })
        setBranches({ branches: [] })
      }
    }

    function switchBranch(name) {
      setBranchOpen(false)
      if (busyRef.current) return
      void runOperation(t('branchSwitchBusy'), async () => {
        const data = await call('checkout', { name })
        setSelected(null)
        applyStatus(data)
        void loadCommits(true)
        return { message: t('branchSwitchDone') }
      })
    }

    function submitNewBranch(event) {
      event.preventDefault()
      const name = newBranch.trim()
      if (!name || busyRef.current) return
      setBranchOpen(false)
      setNewBranch('')
      void runOperation(t('branchCreateBusy'), async () => {
        const data = await call('create-branch', { name })
        setSelected(null)
        applyStatus(data)
        void loadCommits(true)
        return { message: t('branchCreated') }
      })
    }

    function openNativePreview(filePath, absolutePath) {
      let absolute = absolutePath
      if (!absolute && repo) {
        const file = repo.files.find(item => item.path === filePath)
        absolute = file && file.absPath
      }
      if (!absolute) return
      const encoded = String(absolute).replace(/\\/g, '/').split('/').map(segment => encodeURIComponent(segment).replace(/%3A/gi, ':')).join('/')
      const address = 'dsh-resource://file/session/' + encodeURIComponent(sessionId) + '/' + encoded
      try {
        info.tab.actions.openResource(address, { paneId: info.panel.id })
      } catch (error) {
        setFlash({ kind: 'error', text: (error && error.message) || String(error) })
      }
    }

    const repo = status && status.isRepo ? status : null
    const branch = repo ? repo.branch : null
    const stagedFiles = repo ? repo.files.filter(file => file.staged && !file.conflict) : []
    const unstagedFiles = repo ? repo.files.filter(file => file.unstaged && !file.conflict) : []
    const conflictFiles = repo ? repo.files.filter(file => file.conflict) : []
    const totalChanged = repo ? repo.files.length : 0
    const selectedEntry = selected && !selected.commit && repo ? repo.files.find(file => file.path === selected.path) : null
    const canDiscard = !!(selected && !selected.staged && selectedEntry && selectedEntry.unstaged && !selectedEntry.conflict)

    const commitGraph = React.useMemo(() => buildCommitGraph(commits), [commits])
    const timelineLaneCount = React.useMemo(() => buildTimelineLaneCount(commitGraph), [commitGraph])
    const timelineGutter = 14 + timelineLaneCount * TL_LANE_WIDTH
    const timelineRows = React.useMemo(() => buildTimelineRows({
      commits, commitGraph, expandedCommits, commitFiles, timelineCollapsed, layout,
      commitsHasMore, commitsLoadingMore, commitsMoreError,
    }), [
      commits, commitGraph, expandedCommits, commitFiles, timelineCollapsed, layout,
      commitsHasMore, commitsLoadingMore, commitsMoreError,
    ])

    const model = {
      status,
      IMAGE_EXT, MD_EXT, backToOverview, baseName, beginHorizontalResize, beginVerticalResize,
      bodyRef, branch, branchOpen, branchWrapRef, branches, busy,
      canDiscard, changeSetting, changesOpen, collapsed, commitMessage, commits,
      commitsError, commitsHasMore, commitsLoaded, commitsLoading, commitsLoadingMore, commitsMoreError,
      confirmDiscard, conflictFiles, detailMode, detailShare, detailTab, detailVersion,
      diff, diffError, diffScrollRef, dirName, doCommit, doDiscard,
      doFetch, doPull, doPush, ensureCommitFiles, extName, flash, folderFileAction,
      fullFile, horizontalSplitterKey, initializeRepo, jumpToChange, layout, letterOf,
      load, loadCommits, loadError, loadMoreCommits, newBranch, onCommitKeyDown,
      openBranchMenu, openCommitFile, openFile, openNativePreview, overviewScrollRef, preview,
      quickFileAction, refreshing, repo, requestAiCommit, selected, selectedEntry, sessionId,
      setChangesOpen, setCommitMessage, setConfirmDiscard, setDetailTab, setDetailVersion, setFlash,
      setNewBranch, setTimelineOpen, stageAll, stageSelected, stagedFiles, submitNewBranch,
      switchBranch, syntaxHighlight, t, timelineGutter, timelineOpen, timelineRows,
      timelineScrollRef, timelineShare, toggleCommit, toggleDir, toggleTimelineDir, totalChanged,
      unstageAll, unstagedFiles, verticalSplitterKey, workspaceRef,
    }
    return <GitPanelView {...model} />
  }

  return GitBody
}
