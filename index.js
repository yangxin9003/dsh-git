/**
 * Host half of the Git workspace bundle.
 *
 * The browser half (client.js) draws the Git tab in the right sidebar. This half
 * exposes a small same-origin HTTP API under /dsh-git and runs git for the
 * workspace of the calling Session. Every route requires the normal browser
 * credential; the Session id in each request is resolved through
 * `workspaceFiles.scopeOf` so the panel can only act on that Session's
 * workspace repository.
 *
 * No shell is used: git runs through execFile with an argument vector.
 */
import { execFile } from 'node:child_process'
import { promises as fsp } from 'node:fs'
import path from 'node:path'
import z from '@deepseek-ai/schemastery'

export const name = 'dsh-git'
export const inject = ['webServer', 'workspaceFiles']

export const ROUTE_PREFIX = '/dsh-git'

/**
 * User preferences projected into the settings page and synced to the browser
 * half. Volatile fields update in place, so switching one never reloads the
 * Host plugin or interrupts git operations.
 */
export const Config = z.object({
  /** The Git Conversation View tab is opt-in. */
  conversationTab: z.boolean().default(false).volatile(),
  /** The right-sidebar Git workspace tab and its Start page guide card. */
  sidebarWorkspace: z.boolean().default(true).volatile(),
  defaultFullFile: z.boolean().default(true).volatile(),
  defaultDiffMode: z.union([
    z.const('split'), z.const('inline'), z.const('raw'),
  ]).default('split').volatile(),
  defaultLayout: z.union([z.const('tree'), z.const('flat')]).default('tree').volatile(),
  syntaxHighlight: z.boolean().default(true).volatile(),
  autoRefresh: z.boolean().default(true).volatile(),
  /** Custom instruction for AI commit; empty uses the localized built-in prompt. */
  aiCommitPrompt: z.string().max(20000).default('').volatile(),
})

const MAX_BODY_BYTES = 1024 * 1024
const MAX_DIFF_LINES = 4000
const MAX_FULL_DIFF_LINES = 8000
const MAX_TEXT_BYTES = 2 * 1024 * 1024
const MAX_RAW_BYTES = 40 * 1024 * 1024
const GIT_TIMEOUT = 60_000
const NETWORK_TIMEOUT = 180_000
const DEFAULT_COMMIT_PAGE = 30
const MAX_COMMIT_PAGE = 100

const LOG_FORMAT = '%H%x00%h%x00%an%x00%aI%x00%ar%x00%P%x00%D%x00%s'
const COMMIT_HASH_RE = /^[0-9a-f]{4,64}$/i

/** An expected, user-presentable refusal. */
export class GitPanelError extends Error {
  constructor(message, status = 400, code = undefined) {
    super(message)
    this.name = 'GitPanelError'
    this.status = status
    this.code = code
  }
}

function gitEnv() {
  return {
    ...process.env,
    GIT_TERMINAL_PROMPT: '0',
    GIT_OPTIONAL_LOCKS: '0',
    GIT_EDITOR: 'true',
    GIT_MERGE_AUTOEDIT: 'no',
    LC_ALL: 'C',
  }
}

function gitArgs(args) {
  return ['--no-pager', '-c', 'core.quotepath=false', '-c', 'gc.auto=0', ...args]
}

/**
 * Run git without a shell.
 * @param {string} cwd - repository directory.
 * @param {string[]} args - argv after the global options.
 * @param {{ timeout?: number, binary?: boolean, maxBuffer?: number }} [options]
 * @returns {Promise<{ ok: boolean, stdout: any, stderr: string, code: number|string }>}
 */
export function runGit(cwd, args, options = {}) {
  return new Promise((resolve) => {
    execFile('git', gitArgs(args), {
      cwd,
      timeout: options.timeout ?? GIT_TIMEOUT,
      maxBuffer: options.maxBuffer ?? 64 * 1024 * 1024,
      encoding: options.binary ? 'buffer' : 'utf8',
      env: gitEnv(),
    }, (error, stdout, stderr) => {
      let err = ''
      try {
        err = stderr === undefined || stderr === null ? '' : String(stderr)
      } catch { /* ignore */ }
      if (error && !err) err = String(error.message ?? error)
      resolve({
        ok: !error,
        stdout: stdout ?? (options.binary ? Buffer.alloc(0) : ''),
        stderr: err,
        code: error?.code ?? 0,
        timedOut: Boolean(error?.killed && error?.signal === 'SIGTERM'),
      })
    })
  })
}

function errorText(result) {
  const text = String(result.stderr || '').trim()
  if (text) return text
  if (result.timedOut) return 'git 操作超时'
  return ''
}

/**
 * Classify the stderr of a failed remote operation so the panel can show a
 * clear, actionable heading in addition to Git's original message.
 *
 * The output is matched in CI locale (LC_ALL=C) and kept deliberately broad:
 * a miss only falls back to the raw message, which the panel always shows.
 * @param {string} text - git stderr.
 * @returns {'auth'|'network'|'non-fast-forward'|'remote'}
 */
export function classifyRemoteFailure(text) {
  const value = String(text || '').toLowerCase()
  if (
    value.includes('non-fast-forward')
    || value.includes('updates were rejected')
    || value.includes('not possible to fast-forward')
    || value.includes('have diverged')
    || value.includes('need to specify how to reconcile divergent branches')
  ) return 'non-fast-forward'
  if (
    value.includes('authentication failed')
    || value.includes('could not read username')
    || value.includes('could not read password')
    || value.includes('permission denied (publickey)')
    || value.includes('permission denied (public key)')
    || value.includes('terminal prompts disabled')
    || value.includes('returned error: 401')
    || value.includes('returned error: 403')
    || value.includes('invalid username or password')
    || value.includes('repository not found')
    || value.includes('access denied')
    || value.includes('host key verification failed')
    || value.includes('permission denied')
  ) return 'auth'
  if (
    value.includes('could not resolve host')
    || value.includes('failed to connect')
    || value.includes('connection timed out')
    || value.includes('connection refused')
    || value.includes('network is unreachable')
    || value.includes('operation timed out')
    || value.includes('unable to access')
  ) return 'network'
  return 'remote'
}

function remoteFailure(result, fallback) {
  const raw = errorText(result) || fallback
  return new GitPanelError(raw, 400, classifyRemoteFailure(raw))
}

async function gitOk(cwd, args, options) {
  const result = await runGit(cwd, args, options)
  if (!result.ok) {
    const text = errorText(result) || `git ${args[0] ?? ''} 失败`
    throw new GitPanelError(text, 400)
  }
  return result
}

/** Whether child path is the root itself or is below it. */
function contained(root, target) {
  const rel = path.relative(root, target)
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel))
}

/**
 * Resolve and validate the repository that owns a Session workspace.
 * @param {string} workspaceRoot - Session workspace directory.
 * @returns {Promise<{ repoRoot: string, workspaceRoot: string }>}
 */
export async function resolveRepository(workspaceRoot) {
  if (typeof workspaceRoot !== 'string' || workspaceRoot.length === 0) {
    throw new GitPanelError('会话没有工作区目录', 400)
  }
  let realWorkspace
  try {
    realWorkspace = await fsp.realpath(workspaceRoot)
    const stat = await fsp.stat(realWorkspace)
    if (!stat.isDirectory()) throw new GitPanelError('工作区不是一个目录', 400)
  } catch (error) {
    if (error instanceof GitPanelError) throw error
    throw new GitPanelError(`工作区不可用：${error.message}`, 400)
  }
  const inside = await runGit(realWorkspace, ['rev-parse', '--is-inside-work-tree'])
  if (!inside.ok || inside.stdout.trim() !== 'true') {
    throw new GitPanelError('当前工作区不是 Git 工作树', 409)
  }
  const top = await gitOk(realWorkspace, ['rev-parse', '--show-toplevel'])
  let repoRoot
  try {
    repoRoot = await fsp.realpath(top.stdout.trim())
  } catch (error) {
    throw new GitPanelError(`无法定位 Git 仓库根目录：${error.message}`, 400)
  }
  if (!contained(repoRoot, realWorkspace)) {
    throw new GitPanelError('Git 仓库根目录不在当前工作区内', 409)
  }
  return { repoRoot, workspaceRoot: realWorkspace }
}

/** Normalize a repository-relative path sent by the browser and reject escapes. */
export function normalizeRepoPath(repoRoot, input) {
  if (typeof input !== 'string' || input.length === 0) {
    throw new GitPanelError('缺少文件路径', 400)
  }
  if (input.includes('\0')) throw new GitPanelError('文件路径无效', 400)
  const absolute = path.resolve(repoRoot, input)
  const rel = path.relative(repoRoot, absolute)
  if (rel === '' || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new GitPanelError('文件路径超出仓库范围', 400)
  }
  return rel.split(path.sep).join('/')
}

function absoluteOf(repoRoot, rel) {
  return path.join(repoRoot, ...rel.split('/'))
}

function parseStatus(stdout) {
  const tokens = stdout.split('\0')
  const files = []
  let branch = null
  let oid = null
  let upstream = null
  let ahead = 0
  let behind = 0
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i]
    if (!token) continue
    if (token.startsWith('# branch.oid ')) { oid = token.slice('# branch.oid '.length); continue }
    if (token.startsWith('# branch.head ')) { branch = token.slice('# branch.head '.length); continue }
    if (token.startsWith('# branch.upstream ')) { upstream = token.slice('# branch.upstream '.length); continue }
    if (token.startsWith('# branch.ab ')) {
      const match = /^# branch\.ab \+(\d+) -(\d+)/.exec(token)
      if (match) { ahead = Number(match[1]); behind = Number(match[2]) }
      continue
    }
    if (token.startsWith('1 ')) {
      const parts = token.split(' ')
      const xy = parts[1] ?? '..'
      const filePath = parts.slice(8).join(' ')
      files.push({
        path: filePath,
        index: xy[0] ?? '.',
        worktree: xy[1] ?? '.',
        staged: xy[0] !== '.',
        unstaged: xy[1] !== '.',
        untracked: false,
        conflict: false,
      })
      continue
    }
    if (token.startsWith('2 ')) {
      const parts = token.split(' ')
      const xy = parts[1] ?? '..'
      const filePath = parts.slice(9).join(' ')
      const origPath = tokens[i + 1] ?? ''
      i += 1
      files.push({
        path: filePath,
        origPath,
        index: xy[0] ?? '.',
        worktree: xy[1] ?? '.',
        staged: xy[0] !== '.',
        unstaged: xy[1] !== '.',
        untracked: false,
        conflict: false,
      })
      continue
    }
    if (token.startsWith('u ')) {
      const parts = token.split(' ')
      const xy = parts[1] ?? 'UU'
      const filePath = parts.slice(10).join(' ')
      files.push({
        path: filePath,
        index: xy[0] ?? 'U',
        worktree: xy[1] ?? 'U',
        staged: false,
        unstaged: true,
        untracked: false,
        conflict: true,
      })
      continue
    }
    if (token.startsWith('? ')) {
      files.push({
        path: token.slice(2),
        index: '.',
        worktree: '?',
        staged: false,
        unstaged: true,
        untracked: true,
        conflict: false,
      })
      continue
    }
  }
  files.sort((a, b) => a.path.localeCompare(b.path))
  const initial = oid === '(initial)'
  return {
    branch: {
      name: initial ? (branch ?? '') : (branch ?? ''),
      detached: branch === '(detached)',
      initial,
      oid: oid === '(initial)' ? null : oid,
      upstream,
      ahead,
      behind,
    },
    files,
    detached: branch === '(detached)',
    initial,
  }
}

function clampInt(value, fallback, min, max) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(Math.max(Math.floor(number), min), max)
}

/**
 * Split git's `%D` decoration list into the labels the timeline draws.
 * @param {string} text - the raw decoration string, e.g. `HEAD -> main, origin/main, tag: v1`.
 * @param {string[]} [remotes] - configured remote names, used to tell remote branches apart.
 */
export function parseRefLabels(text, remotes = []) {
  const out = []
  for (const raw of String(text || '').split(',')) {
    const value = raw.trim()
    if (!value) continue
    if (value.startsWith('HEAD -> ')) out.push({ kind: 'head', name: value.slice('HEAD -> '.length) })
    else if (value === 'HEAD') out.push({ kind: 'detached', name: 'HEAD' })
    else if (value.startsWith('tag: ')) out.push({ kind: 'tag', name: value.slice(5) })
    else if (remotes.some(remote => value.startsWith(`${remote}/`))) out.push({ kind: 'remote', name: value })
    else out.push({ kind: 'branch', name: value })
  }
  return out
}

/**
 * Read one page of commits, newest first.
 *
 * Fields needed by the timeline and its expanded file tree are read in one
 * `git log` call; full hashes are kept so later requests never depend on
 * abbreviated hash resolution. A page asks for one extra record so `hasMore`
 * is exact without a separate count.
 * @returns {Promise<{ commits: object[], hasMore: boolean }>}
 */
async function readLog(repoRoot, options = {}) {
  const limit = clampInt(options.limit, DEFAULT_COMMIT_PAGE, 1, MAX_COMMIT_PAGE)
  const skip = clampInt(options.skip, 0, 0, 1_000_000)
  const remotes = Array.isArray(options.remotes) ? options.remotes : []
  const result = await runGit(repoRoot, [
    'log', '-z', `--max-count=${limit + 1}`, `--skip=${skip}`, '--no-color', `--format=${LOG_FORMAT}`,
  ])
  if (!result.ok) return { commits: [], hasMore: false }
  const parts = result.stdout.split('\0')
  const commits = []
  for (let i = 0; i + 7 < parts.length; i += 8) {
    const hash = parts[i].trim()
    if (!hash) continue
    commits.push({
      hash,
      shortHash: parts[i + 1].trim(),
      author: parts[i + 2],
      date: parts[i + 3],
      when: parts[i + 4],
      parents: parts[i + 5].split(' ').map(value => value.trim()).filter(Boolean),
      refs: parseRefLabels(parts[i + 6], remotes),
      subject: parts[i + 7].replace(/\s+/g, ' ').trim(),
    })
  }
  const hasMore = commits.length > limit
  if (hasMore) commits.length = limit
  return { commits, hasMore }
}

async function readRemotes(repoRoot) {
  const result = await runGit(repoRoot, ['remote'])
  if (!result.ok) return []
  return result.stdout.split('\n').map(value => value.trim()).filter(Boolean)
}

/**
 * Read a page of commits for the timeline.
 * @param {string} workspaceRoot - Session workspace directory.
 * @param {{ limit?: number, skip?: number }} [options]
 */
export async function readCommits(workspaceRoot, options = {}) {
  const { repoRoot } = await resolveRepository(workspaceRoot)
  const remotes = await readRemotes(repoRoot)
  return readLog(repoRoot, { limit: options.limit, skip: options.skip, remotes })
}

function assertCommitHash(value) {
  if (typeof value !== 'string' || !COMMIT_HASH_RE.test(value)) throw new GitPanelError('提交哈希无效', 400)
  return value
}

/** Resolve a (usually short) hash to the full commit id. */
async function resolveCommit(repoRoot, value) {
  const input = assertCommitHash(value)
  const result = await runGit(repoRoot, ['rev-parse', '--verify', '--quiet', `${input}^{commit}`])
  const hash = result.stdout.trim()
  if (!result.ok || !hash) throw new GitPanelError('找不到该提交', 404)
  return hash
}

async function readCommitParents(repoRoot, hash) {
  const result = await runGit(repoRoot, ['rev-list', '--parents', '-n', '1', hash])
  if (!result.ok) throw new GitPanelError('找不到该提交', 404)
  const [commit, ...parents] = result.stdout.trim().split(/\s+/)
  return { commit, parents }
}

/**
 * Parse `git diff --name-status -z` output.
 * Renames and copies carry two paths (source, then destination).
 */
export function parseNameStatus(text) {
  const tokens = String(text || '').split('\0')
  const files = []
  for (let i = 0; i < tokens.length;) {
    const code = tokens[i]
    i += 1
    if (!code) continue
    const letter = code[0]
    if (letter === 'R' || letter === 'C') {
      const from = tokens[i] ?? ''
      const to = tokens[i + 1] ?? ''
      i += 2
      if (!to) continue
      files.push({ path: to, origPath: from, status: letter })
    } else {
      const filePath = tokens[i] ?? ''
      i += 1
      if (!filePath) continue
      files.push({ path: filePath, status: letter === 'B' || letter === 'X' ? 'M' : letter })
    }
  }
  return files
}

/**
 * Files changed by one commit, compared with its first parent. Root commits
 * list their whole tree; merge commits show what the merge introduced
 * relative to the branch it was merged into, which is what a reviewer expects
 * to see under the merge commit.
 * @param {string} workspaceRoot - Session workspace directory.
 * @param {{ hash: string }} request
 */
export async function readCommitFiles(workspaceRoot, request = {}) {
  const { repoRoot } = await resolveRepository(workspaceRoot)
  const hash = await resolveCommit(repoRoot, request.hash)
  const { parents } = await readCommitParents(repoRoot, hash)
  const args = parents.length > 0
    ? ['diff', '--no-color', '--no-ext-diff', '--name-status', '-z', '-M', parents[0], hash, '--']
    : ['diff-tree', '--root', '--no-commit-id', '--name-status', '-r', '-z', '-M', hash]
  const result = await gitOk(repoRoot, args)
  const files = parseNameStatus(result.stdout)
  files.sort((a, b) => a.path.localeCompare(b.path))
  return { hash, files }
}

/**
 * Unified diff of one file inside a commit. Like `readFileDiff`, the result
 * has the same shape so the panel can reuse its split / inline / raw views.
 * @param {string} workspaceRoot - Session workspace directory.
 * @param {{ hash: string, path: string, oldPath?: string, full?: boolean }} request
 */
export async function readCommitFileDiff(workspaceRoot, request = {}) {
  const { repoRoot } = await resolveRepository(workspaceRoot)
  const hash = await resolveCommit(repoRoot, request.hash)
  const rel = normalizeRepoPath(repoRoot, request.path)
  const from = typeof request.oldPath === 'string' && request.oldPath
    ? normalizeRepoPath(repoRoot, request.oldPath)
    : null
  const full = request.full === true
  const unified = full ? '999999999' : '3'
  const limit = full ? MAX_FULL_DIFF_LINES : MAX_DIFF_LINES
  const { parents } = await readCommitParents(repoRoot, hash)
  const common = ['--no-color', '--no-ext-diff', '--no-textconv', `--unified=${unified}`, '-M']
  const args = parents.length > 0
    ? ['diff', ...common, parents[0], hash, '--', rel]
    : ['diff-tree', '--root', '--no-commit-id', '-p', ...common, hash, '--', rel]
  if (from && from !== rel) args.push(from)
  const result = await gitOk(repoRoot, args)
  const text = result.stdout
  if (!text.trim()) return { text: '', binary: false, additions: 0, deletions: 0, truncated: false }
  if (isBinaryDiffText(text)) return { text: '', binary: true, additions: 0, deletions: 0, truncated: false }
  const stats = diffStats(text)
  const clipped = truncateText(text, limit)
  return {
    text: clipped.text,
    binary: false,
    additions: stats.additions,
    deletions: stats.deletions,
    truncated: clipped.truncated,
  }
}

/**
 * Read the whole overview the Git tab draws.
 * @param {string} workspaceRoot - Session workspace directory.
 * @returns {Promise<object>} status payload.
 */
export async function readRepositoryStatus(workspaceRoot) {
  let resolved
  try {
    resolved = await resolveRepository(workspaceRoot)
  } catch (error) {
    if (error instanceof GitPanelError && error.status === 409) {
      const real = await safeRealpath(workspaceRoot)
      return { isRepo: false, workspaceRoot: real ?? workspaceRoot, reason: error.message }
    }
    throw error
  }
  const { repoRoot, workspaceRoot: realWorkspace } = resolved
  const statusResult = await gitOk(repoRoot, ['status', '--porcelain=v2', '-z', '--branch', '--untracked-files=all'])
  const parsed = parseStatus(statusResult.stdout)
  const remotes = await readRemotes(repoRoot)
  const logPage = await readLog(repoRoot, { remotes })
  const files = parsed.files.map((file) => ({
    ...file,
    absPath: absoluteOf(repoRoot, file.path),
    origAbsPath: file.origPath ? absoluteOf(repoRoot, file.origPath) : undefined,
  }))
  return {
    isRepo: true,
    repoRoot,
    workspaceRoot: realWorkspace,
    repoName: path.basename(repoRoot),
    branch: { ...parsed.branch, detached: parsed.detached },
    files,
    remotes,
    log: logPage.commits,
    logHasMore: logPage.hasMore,
    counts: {
      staged: files.filter(f => f.staged && !f.conflict).length,
      unstaged: files.filter(f => f.unstaged && !f.conflict).length,
      conflicts: files.filter(f => f.conflict).length,
    },
  }
}

async function safeRealpath(target) {
  try { return await fsp.realpath(target) } catch { return undefined }
}

/** Count added/removed lines in a unified diff. */
export function diffStats(text) {
  let additions = 0
  let deletions = 0
  for (const line of String(text).split('\n')) {
    if (line.startsWith('+++ ') || line.startsWith('--- ')) continue
    if (line.startsWith('+')) additions += 1
    else if (line.startsWith('-')) deletions += 1
  }
  return { additions, deletions }
}

function truncateText(text, limit = MAX_DIFF_LINES) {
  const lines = text.split('\n')
  if (lines.length <= limit) return { text, truncated: false }
  return { text: lines.slice(0, limit).join('\n'), truncated: true }
}

function isBinaryDiffText(text) {
  return text.startsWith('Binary files ')
    || /\nBinary files .* differ/.test(text)
    || (!text.includes('@@') && text.includes('GIT binary patch'))
}

function synthesizeUntrackedDiff(rel, text) {
  const rawLines = text.split('\n')
  if (rawLines.length > 0 && rawLines[rawLines.length - 1] === '') rawLines.pop()
  const lines = [
    `diff --git a/${rel} b/${rel}`,
    'new file mode 100644',
    '--- /dev/null',
    `+++ b/${rel}`,
    `@@ -0,0 +1,${rawLines.length} @@`,
    ...rawLines.map(line => `+${line}`),
  ]
  return lines.join('\n')
}

/** Read the stage numbers present for an unmerged path. */
async function readConflictStages(repoRoot, rel) {
  const result = await runGit(repoRoot, ['ls-files', '-u', '-z', '--', rel])
  const stages = new Set()
  if (!result.ok) return stages
  for (const record of result.stdout.split('\0')) {
    if (!record) continue
    const tab = record.indexOf('\t')
    const meta = tab >= 0 ? record.slice(0, tab) : record
    const fields = meta.split(' ')
    if (fields.length >= 3) stages.add(fields[2])
  }
  return stages
}

/**
 * Build the conflict diff the panel renders with its normal split / inline
 * views: the working tree's conflict markers stay in the "raw" text, while the
 * readable text compares this branch's stage (ours, :2:) with the incoming
 * stage (theirs, :3:). Missing stages (delete/modify conflicts) diff against
 * the empty blob, so a one-sided conflict also has a real unified diff.
 */
async function readConflictDiff(repoRoot, rel, full) {
  const unified = full ? '999999999' : '3'
  const rawResult = await gitOk(repoRoot, ['diff', '--no-color', '--no-ext-diff', '--no-textconv', `--unified=${unified}`, '--', rel])
  const raw = rawResult.stdout
  const stages = await readConflictStages(repoRoot, rel)
  let oldSpec = stages.has('2') ? `:2:${rel}` : null
  let newSpec = stages.has('3') ? `:3:${rel}` : null
  if (!oldSpec || !newSpec) {
    const emptyResult = await runGit(repoRoot, ['hash-object', '-t', 'blob', '/dev/null'])
    const empty = emptyResult.ok && emptyResult.stdout.trim()
      ? emptyResult.stdout.trim()
      : 'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391'
    oldSpec = oldSpec || empty
    newSpec = newSpec || empty
  }
  const result = await runGit(repoRoot, ['diff', '--no-color', '--no-ext-diff', '--no-textconv', `--unified=${unified}`, oldSpec, newSpec])
  const text = result.ok ? result.stdout : ''
  if (!text.trim()) {
    return { conflict: true, text, raw, binary: isBinaryDiffText(raw), additions: 0, deletions: 0 }
  }
  if (isBinaryDiffText(text)) {
    return { conflict: true, text: '', raw, binary: true, additions: 0, deletions: 0 }
  }
  return { conflict: true, text, raw, binary: false }
}

/**
 * Unified diff for one changed file.
 *
 * `full: true` asks git for the whole file (a very large unified context)
 * instead of the default three lines around each change. Merge conflicts are
 * served from the ours (:2:) and theirs (:3:) stages so the ordinary split and
 * inline views work; the working tree's combined conflict diff stays in `raw`.
 * @param {string} workspaceRoot - Session workspace directory.
 * @param {{ path: string, staged?: boolean, full?: boolean }} request - which file and side.
 * @returns {Promise<{ text: string, binary: boolean, additions: number, deletions: number, truncated: boolean, conflict?: boolean, raw?: string }>}
 */
export async function readFileDiff(workspaceRoot, request) {
  const { repoRoot } = await resolveRepository(workspaceRoot)
  const rel = normalizeRepoPath(repoRoot, request.path)
  const status = await readRepositoryStatus(workspaceRoot)
  const entry = status.files.find(f => f.path === rel)
  const staged = request.staged === true
  const full = request.full === true
  const unified = full ? '999999999' : '3'
  const limit = full ? MAX_FULL_DIFF_LINES : MAX_DIFF_LINES
  let text = ''
  let raw
  let binary = false
  let conflict = false

  if (entry?.conflict && !staged) {
    conflict = true
    const result = await readConflictDiff(repoRoot, rel, full)
    text = result.text
    raw = result.raw
    binary = result.binary
  } else if (entry?.untracked && !staged) {
    const absolute = absoluteOf(repoRoot, rel)
    let info
    try { info = await fsp.lstat(absolute) } catch { info = undefined }
    if (!info || !info.isFile()) {
      return { text: '', binary: false, additions: 0, deletions: 0, truncated: false }
    }
    if (info.size > MAX_TEXT_BYTES) {
      return { text: '', binary: true, additions: 0, deletions: 0, truncated: false, tooLarge: true }
    }
    const bytes = await fsp.readFile(absolute)
    if (looksBinary(bytes)) return { text: '', binary: true, additions: 0, deletions: 0, truncated: false }
    text = synthesizeUntrackedDiff(rel, bytes.toString('utf8'))
  } else {
    const args = ['diff', '--no-color', '--no-ext-diff', '--no-textconv', `--unified=${unified}`, '-M']
    if (staged) args.push('--cached')
    args.push('--', rel)
    if (entry?.origPath && entry.origPath !== rel) args.push(entry.origPath)
    const result = await gitOk(repoRoot, args)
    text = result.stdout
    if (!text.trim()) return { text: '', binary: false, additions: 0, deletions: 0, truncated: false }
    if (isBinaryDiffText(text)) {
      return { text: '', binary: true, additions: 0, deletions: 0, truncated: false }
    }
  }

  const stats = diffStats(text)
  const clipped = truncateText(text, limit)
  const response = {
    text: clipped.text,
    binary,
    additions: stats.additions,
    deletions: stats.deletions,
    truncated: clipped.truncated,
  }
  if (conflict) {
    response.conflict = true
    response.raw = truncateText(raw || '', limit).text
  }
  return response
}

function looksBinary(bytes) {
  const limit = Math.min(bytes.length, 8000)
  for (let i = 0; i < limit; i += 1) if (bytes[i] === 0) return true
  return false
}

/**
 * Read a file's text from the working tree, the index, or HEAD.
 * @param {string} workspaceRoot - Session workspace directory.
 * @param {{ path: string, source?: 'worktree'|'index'|'head' }} request
 */
export async function readFileText(workspaceRoot, request) {
  const { repoRoot } = await resolveRepository(workspaceRoot)
  const rel = normalizeRepoPath(repoRoot, request.path)
  const source = request.source === 'head' ? 'head' : request.source === 'index' ? 'index' : 'worktree'
  let bytes
  if (source === 'worktree') {
    const absolute = absoluteOf(repoRoot, rel)
    let real
    try { real = await fsp.realpath(absolute) } catch { return { exists: false, source } }
    if (!contained(repoRoot, real)) throw new GitPanelError('文件路径超出仓库范围', 400)
    const stat = await fsp.stat(real)
    if (!stat.isFile()) return { exists: false, source }
    if (stat.size > MAX_TEXT_BYTES) return { exists: true, tooLarge: true, size: stat.size, source }
    bytes = await fsp.readFile(real)
  } else if (source === 'head') {
    const result = await runGit(repoRoot, ['show', `HEAD:${rel}`], { binary: true, maxBuffer: 64 * 1024 * 1024 })
    if (!result.ok) return { exists: false, source }
    bytes = result.stdout
  } else {
    const result = await runGit(repoRoot, ['show', `:0:${rel}`], { binary: true, maxBuffer: 64 * 1024 * 1024 })
    if (!result.ok) return { exists: false, source }
    bytes = result.stdout
  }
  if (bytes.length > MAX_TEXT_BYTES) return { exists: true, tooLarge: true, size: bytes.length, source }
  if (looksBinary(bytes)) return { exists: true, binary: true, size: bytes.length, source }
  return { exists: true, text: bytes.toString('utf8'), size: bytes.length, source }
}

const MIME = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.bmp': 'image/bmp', '.ico': 'image/x-icon',
  '.avif': 'image/avif', '.pdf': 'application/pdf', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8', '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.ts': 'text/plain; charset=utf-8',
}

/**
 * Read raw bytes of the working tree file for an <img> preview.
 * @param {string} workspaceRoot - Session workspace directory.
 * @param {{ path: string, source?: string }} request
 * @returns {Promise<{ bytes: Buffer, contentType: string }>}
 */
export async function readRawFile(workspaceRoot, request) {
  const { repoRoot } = await resolveRepository(workspaceRoot)
  const rel = normalizeRepoPath(repoRoot, request.path)
  const absolute = absoluteOf(repoRoot, rel)
  let real
  try { real = await fsp.realpath(absolute) } catch { throw new GitPanelError('文件不存在', 404) }
  if (!contained(repoRoot, real)) throw new GitPanelError('文件路径超出仓库范围', 400)
  const stat = await fsp.stat(real)
  if (!stat.isFile()) throw new GitPanelError('不是文件', 400)
  if (stat.size > MAX_RAW_BYTES) throw new GitPanelError('文件过大，无法预览', 413)
  const bytes = await fsp.readFile(real)
  const contentType = MIME[path.extname(real).toLowerCase()] ?? 'application/octet-stream'
  return { bytes, contentType }
}

async function requireRepoStatus(workspaceRoot) {
  const status = await readRepositoryStatus(workspaceRoot)
  if (!status.isRepo) throw new GitPanelError('当前工作区不是 Git 仓库', 409)
  return status
}

function validatePaths(repoRoot, paths) {
  if (!Array.isArray(paths) || paths.length === 0) throw new GitPanelError('没有指定文件', 400)
  if (paths.length > 5000) throw new GitPanelError('文件数量过多', 400)
  const result = []
  for (const item of paths) result.push(normalizeRepoPath(repoRoot, item))
  return result
}

/** Stage files (or everything with all: true). */
export async function stagePaths(workspaceRoot, request) {
  const status = await requireRepoStatus(workspaceRoot)
  let list
  if (request.all === true) list = ['.']
  else list = validatePaths(status.repoRoot, request.paths)
  await gitOk(status.repoRoot, ['add', '-A', '--', ...list])
  return readRepositoryStatus(workspaceRoot)
}

/** Unstage files (or everything with all: true). */
export async function unstagePaths(workspaceRoot, request) {
  const status = await requireRepoStatus(workspaceRoot)
  if (request.all === true) {
    await gitOk(status.repoRoot, ['reset', '-q'])
  } else {
    const list = validatePaths(status.repoRoot, request.paths)
    await gitOk(status.repoRoot, ['reset', '-q', '--', ...list])
  }
  return readRepositoryStatus(workspaceRoot)
}

/** Discard working-tree changes: delete untracked files, restore tracked ones. */
export async function discardPaths(workspaceRoot, request) {
  if (request.confirm !== true) throw new GitPanelError('放弃更改需要确认', 400)
  const status = await requireRepoStatus(workspaceRoot)
  const list = validatePaths(status.repoRoot, request.paths)
  const tracked = []
  for (const rel of list) {
    const entry = status.files.find(f => f.path === rel)
    if (entry?.conflict) throw new GitPanelError(`冲突文件不能直接放弃：${rel}`, 400)
    if (entry?.untracked) {
      const absolute = absoluteOf(status.repoRoot, rel)
      try {
        const st = await fsp.lstat(absolute)
        if (st.isFile() || st.isSymbolicLink()) await fsp.rm(absolute, { force: true })
      } catch { /* already gone */ }
    } else {
      tracked.push(rel)
    }
  }
  if (tracked.length > 0) await gitOk(status.repoRoot, ['restore', '--worktree', '--', ...tracked])
  return readRepositoryStatus(workspaceRoot)
}

/** Commit all staged changes with a message. */
export async function commitWork(workspaceRoot, request) {
  const status = await requireRepoStatus(workspaceRoot)
  const message = typeof request.message === 'string' ? request.message.trim() : ''
  if (!message) throw new GitPanelError('请输入提交信息', 400)
  if (status.counts.staged === 0) throw new GitPanelError('没有已暂存的更改', 400)
  const result = await gitOk(status.repoRoot, ['commit', '-m', message])
  return { output: `${result.stdout}${result.stderr}`.trim(), status: await readRepositoryStatus(workspaceRoot) }
}

/** Push the current branch; sets upstream to origin on first push. */
export async function pushWork(workspaceRoot) {
  const status = await requireRepoStatus(workspaceRoot)
  if (status.branch.detached) throw new GitPanelError('分离头指针状态下无法推送', 400)
  if (!status.branch.name) throw new GitPanelError('当前分支没有名称', 400)
  let args
  if (status.branch.upstream) args = ['push']
  else if (status.remotes.includes('origin')) args = ['push', '--set-upstream', 'origin', status.branch.name]
  else throw new GitPanelError('没有名为 origin 的远端，无法推送', 400)
  const result = await runGit(status.repoRoot, args, { timeout: NETWORK_TIMEOUT })
  if (!result.ok) throw remoteFailure(result, '推送失败')
  return { output: `${result.stdout}${result.stderr}`.trim(), status: await readRepositoryStatus(workspaceRoot) }
}

/** Pull the current branch. */
export async function pullWork(workspaceRoot) {
  const status = await requireRepoStatus(workspaceRoot)
  if (status.branch.detached) throw new GitPanelError('分离头指针状态下无法拉取', 400)
  if (!status.branch.upstream) throw new GitPanelError('当前分支没有上游分支，先推送一次即可建立跟踪', 400)
  const result = await runGit(status.repoRoot, ['pull'], { timeout: NETWORK_TIMEOUT })
  if (!result.ok) throw remoteFailure(result, '拉取失败')
  return { output: `${result.stdout}${result.stderr}`.trim(), status: await readRepositoryStatus(workspaceRoot) }
}

/** Fetch from all remotes. */
export async function fetchWork(workspaceRoot) {
  const status = await requireRepoStatus(workspaceRoot)
  if (status.remotes.length === 0) throw new GitPanelError('没有配置远端', 400)
  const result = await runGit(status.repoRoot, ['fetch', '--all', '--prune'], { timeout: NETWORK_TIMEOUT })
  if (!result.ok) throw remoteFailure(result, '获取远端信息失败')
  return { output: `${result.stdout}${result.stderr}`.trim(), status: await readRepositoryStatus(workspaceRoot) }
}

/** Local branches. */
export async function listBranches(workspaceRoot) {
  const status = await requireRepoStatus(workspaceRoot)
  const result = await runGit(status.repoRoot, ['for-each-ref', '--format=%(HEAD)%09%(refname:short)%09%(upstream:short)', 'refs/heads'])
  if (!result.ok) throw new GitPanelError(errorText(result) || '读取分支失败', 400)
  const branches = result.stdout.split('\n').filter(Boolean).map((line) => {
    const [head, branchName, upstream] = line.split('\t')
    return { name: branchName, current: head === '*', upstream: upstream || null }
  })
  return { branches, current: status.branch.name, detached: status.branch.detached }
}

/** Switch to an existing local branch. */
export async function checkoutBranch(workspaceRoot, request) {
  const current = await listBranches(workspaceRoot)
  const target = typeof request.name === 'string' ? request.name : ''
  if (!current.branches.some(b => b.name === target)) throw new GitPanelError('本地分支不存在', 400)
  if (current.detached || target !== current.current) {
    const status = await requireRepoStatus(workspaceRoot)
    await gitOk(status.repoRoot, ['switch', target])
  }
  return readRepositoryStatus(workspaceRoot)
}

/** Create a local branch and switch to it. */
export async function createBranch(workspaceRoot, request) {
  const status = await requireRepoStatus(workspaceRoot)
  const branchName = typeof request.name === 'string' ? request.name.trim() : ''
  if (!branchName) throw new GitPanelError('请输入分支名', 400)
  const check = await runGit(status.repoRoot, ['check-ref-format', '--branch', branchName])
  if (!check.ok) throw new GitPanelError('分支名不合法', 400)
  await gitOk(status.repoRoot, ['switch', '-c', branchName])
  return readRepositoryStatus(workspaceRoot)
}

/** Initialize a repository in the Session workspace (explicit user action). */
export async function initRepository(workspaceRoot) {
  let real
  try { real = await fsp.realpath(workspaceRoot) } catch (error) { throw new GitPanelError(`工作区不可用：${error.message}`, 400) }
  const inside = await runGit(real, ['rev-parse', '--is-inside-work-tree'])
  if (inside.ok && inside.stdout.trim() === 'true') return readRepositoryStatus(workspaceRoot)
  await gitOk(real, ['init', '-q'])
  return readRepositoryStatus(workspaceRoot)
}

/* ------------------------------------------------------------------------- */
/* HTTP face                                                                   */
/* ------------------------------------------------------------------------- */

function sendJson(res, status, body) {
  if (res.writableEnded) return
  const text = JSON.stringify(body)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  res.end(text)
}

async function readBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) throw new GitPanelError('请求体过大', 413)
    chunks.push(chunk)
  }
  if (size === 0) return {}
  let value
  try { value = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { throw new GitPanelError('请求体不是有效 JSON', 400) }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new GitPanelError('请求体格式错误', 400)
  return value
}

async function sessionWorkspace(ctx, sessionId) {
  if (typeof sessionId !== 'string' || sessionId.length === 0) throw new GitPanelError('缺少会话标识', 400)
  const scope = await ctx.workspaceFiles.scopeOf(sessionId)
  if (!scope) throw new GitPanelError('找不到该会话的工作区', 404)
  return scope.workspaceRoot
}

/** The HTTP handler behind /dsh-git. Exported for tests. */
export function createHandler(ctx) {
  return async function handle(req, res) {
    try {
      const url = new URL(req.url ?? '/', 'http://localhost')
      const action = url.pathname.startsWith(`${ROUTE_PREFIX}/`) ? url.pathname.slice(ROUTE_PREFIX.length + 1) : ''
      if (!action) { sendJson(res, 404, { ok: false, error: '未知接口' }); return }

      if (action === 'raw') {
        if (req.method !== 'GET' && req.method !== 'HEAD') { sendJson(res, 405, { ok: false, error: '方法不允许' }); return }
        const workspaceRoot = await sessionWorkspace(ctx, url.searchParams.get('sessionId') ?? '')
        const file = url.searchParams.get('path') ?? ''
        const { bytes, contentType } = await readRawFile(workspaceRoot, { path: file })
        res.writeHead(200, {
          'content-type': contentType,
          'content-length': bytes.length,
          'cache-control': 'no-store',
          'x-content-type-options': 'nosniff',
          'content-security-policy': "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'",
        })
        res.end(req.method === 'HEAD' ? undefined : bytes)
        return
      }

      if (req.method !== 'POST') { sendJson(res, 405, { ok: false, error: '方法不允许' }); return }
      const body = await readBody(req)
      const workspaceRoot = await sessionWorkspace(ctx, body.sessionId)

      switch (action) {
        case 'status': {
          sendJson(res, 200, { ok: true, data: await readRepositoryStatus(workspaceRoot) })
          return
        }
        case 'diff': {
          sendJson(res, 200, { ok: true, data: await readFileDiff(workspaceRoot, { path: body.path, staged: body.staged === true, full: body.full === true }) })
          return
        }
        case 'commits': {
          sendJson(res, 200, { ok: true, data: await readCommits(workspaceRoot, { limit: body.limit, skip: body.skip }) })
          return
        }
        case 'commit-files': {
          sendJson(res, 200, { ok: true, data: await readCommitFiles(workspaceRoot, { hash: body.hash }) })
          return
        }
        case 'commit-diff': {
          sendJson(res, 200, { ok: true, data: await readCommitFileDiff(workspaceRoot, {
            hash: body.hash, path: body.path, oldPath: body.oldPath, full: body.full === true,
          }) })
          return
        }
        case 'text': {
          sendJson(res, 200, { ok: true, data: await readFileText(workspaceRoot, { path: body.path, source: body.source }) })
          return
        }
        case 'stage': {
          sendJson(res, 200, { ok: true, data: await stagePaths(workspaceRoot, { paths: body.paths, all: body.all === true }) })
          return
        }
        case 'unstage': {
          sendJson(res, 200, { ok: true, data: await unstagePaths(workspaceRoot, { paths: body.paths, all: body.all === true }) })
          return
        }
        case 'discard': {
          sendJson(res, 200, { ok: true, data: await discardPaths(workspaceRoot, { paths: body.paths, confirm: body.confirm === true }) })
          return
        }
        case 'commit': {
          sendJson(res, 200, { ok: true, data: await commitWork(workspaceRoot, { message: body.message }) })
          return
        }
        case 'push': {
          sendJson(res, 200, { ok: true, data: await pushWork(workspaceRoot) })
          return
        }
        case 'pull': {
          sendJson(res, 200, { ok: true, data: await pullWork(workspaceRoot) })
          return
        }
        case 'fetch': {
          sendJson(res, 200, { ok: true, data: await fetchWork(workspaceRoot) })
          return
        }
        case 'branches': {
          sendJson(res, 200, { ok: true, data: await listBranches(workspaceRoot) })
          return
        }
        case 'checkout': {
          sendJson(res, 200, { ok: true, data: await checkoutBranch(workspaceRoot, { name: body.name }) })
          return
        }
        case 'create-branch': {
          sendJson(res, 200, { ok: true, data: await createBranch(workspaceRoot, { name: body.name }) })
          return
        }
        case 'init': {
          sendJson(res, 200, { ok: true, data: await initRepository(workspaceRoot) })
          return
        }
        default: {
          sendJson(res, 404, { ok: false, error: '未知接口' })
        }
      }
    } catch (error) {
      const status = error instanceof GitPanelError ? error.status : 500
      const message = error instanceof GitPanelError ? error.message : `Git 操作失败：${error?.message ?? String(error)}`
      if (status === 500) console.error('[dsh-git]', error)
      const payload = { ok: false, error: message }
      if (error instanceof GitPanelError && error.code) payload.code = error.code
      sendJson(res, status, payload)
    }
  }
}

/**
 * Cordis host plugin entry.
 * @param {any} ctx - host context carrying webServer and workspaceFiles.
 */
export function apply(ctx) {
  const handler = createHandler(ctx)
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: ROUTE_PREFIX,
    auth: 'required',
    handler: (req, res) => handler(req, res),
  }), 'dsh-git: /dsh-git route')
  // The bundle ships its own settings section; tell Settings not to synthesize
  // a second automatic page for the same Host entry.
  ctx.inject(['settings'], (scope) => {
    scope.effect(() => scope.settings.configure({ auto: false }, ctx.fiber), 'dsh-git: settings presentation')
  })
}
