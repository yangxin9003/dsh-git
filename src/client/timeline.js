import { baseName } from './path-utils.js'
import { buildFileTree } from './file-tree.js'

/* --------------------------------------------------------------------- */
/* Commit timeline: graph lanes, virtual rows and expanded file trees     */
/* --------------------------------------------------------------------- */

export const TIMELINE_PAGE_SIZE = 30
export const TL_COMMIT_HEIGHT = 48
export const TL_FILE_HEIGHT = 26
export const TL_DIR_HEIGHT = 24
export const TL_NOTE_HEIGHT = 32
export const TL_MORE_HEIGHT = 36
export const TL_LANE_WIDTH = 12
export const TL_LANE_OFFSET = 10
export const TL_OVERSCAN_ROWS = 8
export const LANE_COLORS = ['#4c8df6', '#d9a521', '#c75b9b', '#32a8a2', '#8e6dd8', '#d16a4f', '#5aa454', '#a37a52']

export function laneColor(lane) {
  return LANE_COLORS[lane % LANE_COLORS.length]
}

/**
 * Lay commits out on lanes like a Git graph: a commit takes the lane that
 * is already waiting for it (or a free / new lane), then its parents keep
 * or open lanes that continue downward. `before` and `after` hold one
 * awaited hash per lane and are exactly what the rail renderer needs.
 */
export function buildCommitGraph(commits) {
  const state = []
  const graph = []
  for (const commit of commits) {
    let lane = state.indexOf(commit.hash)
    if (lane < 0) {
      lane = state.indexOf(null)
      if (lane < 0) lane = state.length
      state[lane] = commit.hash
    }
    const before = state.slice()
    for (let index = 0; index < state.length; index += 1) {
      if (index !== lane && state[index] === commit.hash) state[index] = null
    }
    state[lane] = null
    const parentLanes = []
    const parents = commit.parents || []
    for (let index = 0; index < parents.length; index += 1) {
      const parent = parents[index]
      if (index === 0) {
        state[lane] = parent
        parentLanes.push(lane)
      } else {
        const existing = state.indexOf(parent)
        if (existing >= 0 && existing !== lane) {
          parentLanes.push(existing)
        } else {
          let free = state.indexOf(null)
          if (free < 0) { free = state.length; state.push(null) }
          state[free] = parent
          parentLanes.push(free)
        }
      }
    }
    while (state.length > 0 && state[state.length - 1] === null) state.pop()
    graph.push({ lane, before, after: state.slice(), parentLanes })
  }
  return graph
}

/**
 * Compute the [start, end) slice of rows that intersects the viewport.
 * `offsets[i]` is the top of row i and `offsets[count]` the total height.
 */
export function visibleIndexRange(offsets, viewTop, viewBottom, overscan = TL_OVERSCAN_ROWS) {
  const count = offsets.length - 1
  if (count <= 0) return [0, 0]
  if (viewTop >= offsets[count]) return [count, count]
  const find = (value) => {
    let low = 0
    let high = count
    while (low < high) {
      const mid = (low + high) >> 1
      if (offsets[mid + 1] <= value) low = mid + 1
      else high = mid
    }
    return low
  }
  const start = Math.max(0, find(Math.max(0, viewTop)) - overscan)
  const end = Math.min(count, find(Math.max(0, viewBottom)) + 1 + overscan)
  return [start, Math.max(start, end)]
}

/**
 * Flatten one commit's changed files into the same compact directory rows
 * the working-changes tree draws. Folders with one child are joined and a
 * folder with one file becomes a single `dir/file` row (VS Code style).
 */
export function flattenCommitFileRows(files, options = {}) {
  const layout = options.layout === 'flat' ? 'flat' : 'tree'
  const collapsed = options.collapsed instanceof Set ? options.collapsed : new Set()
  const prefix = options.prefix || ''
  if (layout === 'flat') {
    return files.map(file => ({
      kind: 'file', key: `file-${prefix}${file.path}`, file, depth: 0, displayName: baseName(file.path),
    }))
  }
  const root = buildFileTree(files)
  const rows = []
  const walk = (node, depth) => {
    const dirs = Array.from(node.dirs.values()).sort((a, b) => a.name.localeCompare(b.name))
    for (const dir of dirs) {
      if (dir.singleFile) {
        rows.push({
          kind: 'file', key: `file-${prefix}${dir.singleFile.file.path}`,
          file: dir.singleFile.file, depth, displayName: `${dir.name}/${dir.singleFile.name}`,
        })
        continue
      }
      const dirKey = `${prefix}${dir.path}`
      const open = !collapsed.has(dirKey)
      rows.push({ kind: 'dir', key: `dir-${prefix}${dir.path}`, dirKey, path: dir.path, name: dir.name, depth, open })
      if (open) walk(dir, depth + 1)
    }
    const nodeFiles = node.files.slice().sort((a, b) => a.name.localeCompare(b.name))
    for (const item of nodeFiles) {
      rows.push({
        kind: 'file', key: `file-${prefix}${item.file.path}`,
        file: item.file, depth, displayName: item.name,
      })
    }
  }
  walk(root, 0)
  return rows
}


/** Largest lane count used by one commit graph. */
export function buildTimelineLaneCount(commitGraph) {
  return commitGraph.reduce((count, item) => {
    let next = Math.max(count, item.before.length, item.after.length)
    for (const target of item.parentLanes) next = Math.max(next, target + 1)
    return next
  }, 1)
}

/** Flatten expanded commit rows (and their file trees) into the virtual list's model. */
export function buildTimelineRows({
  commits, commitGraph, expandedCommits, commitFiles, timelineCollapsed, layout,
  commitsHasMore, commitsLoadingMore, commitsMoreError,
}) {
  if (!commits.length) return []
  const rows = []
  for (let index = 0; index < commits.length; index += 1) {
    const commit = commits[index]
    const graph = commitGraph[index]
    const open = expandedCommits.has(commit.hash)
    rows.push({
      kind: 'commit', key: `commit:${commit.hash}`, height: TL_COMMIT_HEIGHT,
      commit, graph, open, first: index === 0,
    })
    if (!open) continue
    const entry = commitFiles[commit.hash]
    if (!entry || entry.phase === 'loading') {
      rows.push({
        kind: 'note', key: `note:${commit.hash}:loading`, height: TL_NOTE_HEIGHT,
        rail: graph.after, note: 'loading',
      })
      continue
    }
    if (entry.phase === 'error') {
      rows.push({
        kind: 'error', key: `error:${commit.hash}`, height: TL_NOTE_HEIGHT,
        rail: graph.after, hash: commit.hash, message: entry.error,
      })
      continue
    }
    if (!entry.files || entry.files.length === 0) {
      rows.push({
        kind: 'note', key: `note:${commit.hash}:empty`, height: TL_NOTE_HEIGHT,
        rail: graph.after, note: 'empty',
      })
      continue
    }
    const fileRows = flattenCommitFileRows(entry.files, {
      layout, collapsed: timelineCollapsed, prefix: `${commit.hash}:`,
    })
    for (const item of fileRows) {
      if (item.kind === 'dir') {
        rows.push({
          kind: 'dir', key: item.key, height: TL_DIR_HEIGHT, rail: graph.after,
          dirKey: item.dirKey, name: item.name, depth: item.depth, open: item.open,
        })
      } else {
        rows.push({
          kind: 'file', key: item.key, height: TL_FILE_HEIGHT, rail: graph.after,
          commit, file: item.file, depth: item.depth, displayName: item.displayName,
        })
      }
    }
  }
  if (commitsHasMore || commitsLoadingMore || commitsMoreError) {
    rows.push({ kind: 'more', key: 'timeline:more', height: TL_MORE_HEIGHT })
  }
  return rows
}
