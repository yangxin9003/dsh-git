import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { promises as fsp } from 'node:fs'
import { mkdtempSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Readable } from 'node:stream'
import {
  readRepositoryStatus, readFileDiff, readFileText, readRawFile,
  stagePaths, unstagePaths, discardPaths, commitWork, pushWork, pullWork,
  fetchWork, listBranches, checkoutBranch, createBranch, initRepository,
  resolveRepository, normalizeRepoPath, GitPanelError, classifyRemoteFailure, createHandler,
  readCommits, readCommitFiles, readCommitFileDiff, parseNameStatus, parseRefLabels,
  Config,
} from '../index.js'

const ROOT = mkdtempSync(path.join(os.tmpdir(), 'dsh-git-test-'))

test('Config defaults the conversation tab off and exposes the other settings', () => {
  const config = Config({})
  assert.equal(config.conversationTab.get(), false)
  assert.equal(config.sidebarWorkspace.get(), true)
  assert.equal(config.defaultFullFile.get(), true)
  assert.equal(config.defaultDiffMode.get(), 'split')
  assert.equal(config.defaultLayout.get(), 'tree')
  assert.equal(config.syntaxHighlight.get(), true)
  assert.equal(config.autoRefresh.get(), true)
  assert.equal(config.aiCommitPrompt.get(), '')
  assert.throws(() => Config({ defaultDiffMode: 'unknown' }), /defaultDiffMode/)
})

function git(cwd, args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } })
}


async function makeConflictRepo(name) {
  const dir = await makeRepo(name)
  await fsp.writeFile(path.join(dir, 'a.txt'), 'line one\nline two\nline three\nline four\nline five\nline six\nline seven\nline eight\n')
  git(dir, ['commit', '-qam', 'extend a'])
  git(dir, ['checkout', '-qb', 'other'])
  await fsp.writeFile(path.join(dir, 'a.txt'), 'line one\nline two theirs\nline three\nline four\nline five\nline six\nline seven\nline eight\n')
  git(dir, ['commit', '-qam', 'theirs'])
  git(dir, ['checkout', '-q', 'main'])
  await fsp.writeFile(path.join(dir, 'a.txt'), 'line one\nline two ours\nline three\nline four\nline five\nline six\nline seven\nline eight\n')
  git(dir, ['commit', '-qam', 'ours'])
  try { git(dir, ['merge', 'other']) } catch { /* conflict is the fixture */ }
  return dir
}

async function makeRepo(name) {
  const dir = path.join(ROOT, name)
  await fsp.mkdir(dir, { recursive: true })
  git(dir, ['init', '-q', '-b', 'main'])
  git(dir, ['config', 'user.email', 'test@example.com'])
  git(dir, ['config', 'user.name', 'Test'])
  await fsp.writeFile(path.join(dir, 'a.txt'), 'hello\nworld\n')
  await fsp.writeFile(path.join(dir, 'README.md'), '# Title\n\nhello **markdown**\n')
  await fsp.writeFile(path.join(dir, 'notes.txt'), 'one\ntwo\n')
  git(dir, ['add', '.'])
  git(dir, ['commit', '-qm', 'initial commit'])
  return dir
}

test('status reports branch and working changes', async () => {
  const repo = await makeRepo('status')
  await fsp.writeFile(path.join(repo, 'a.txt'), 'hello\nworld changed\nplus line\n')
  await fsp.writeFile(path.join(repo, 'untracked.txt'), 'untracked\n')
  git(repo, ['mv', 'notes.txt', 'renamed.txt'])
  const status = await readRepositoryStatus(repo)
  assert.equal(status.isRepo, true)
  assert.equal(status.branch.name, 'main')
  assert.equal(status.branch.initial, false)
  assert.equal(status.counts.unstaged, 2)
  assert.equal(status.counts.staged, 1)
  const a = status.files.find(f => f.path === 'a.txt')
  assert.equal(a.index, '.')
  assert.equal(a.worktree, 'M')
  assert.equal(a.staged, false)
  assert.equal(a.unstaged, true)
  assert.ok(status.files.find(f => f.path === 'renamed.txt' && f.origPath === 'notes.txt' && f.staged))
  assert.ok(status.files.find(f => f.path === 'untracked.txt' && f.untracked))
  assert.ok(status.log[0].subject === 'initial commit')
})

test('diff for tracked and untracked files', async () => {
  const repo = await makeRepo('diff')
  await fsp.writeFile(path.join(repo, 'a.txt'), 'hello\nworld changed\nplus line\n')
  await fsp.writeFile(path.join(repo, 'untracked.txt'), 'untracked\n')
  const diff = await readFileDiff(repo, { path: 'a.txt', staged: false })
  assert.match(diff.text, /@@ -1,2 \+1,3 @@/)
  assert.equal(diff.additions, 2)
  assert.equal(diff.deletions, 1)
  assert.equal(diff.binary, false)
  const untracked = await readFileDiff(repo, { path: 'untracked.txt', staged: false })
  assert.match(untracked.text, /\+untracked/)
  assert.equal(untracked.additions, 1)
})

test('staged diff and staged rename', async () => {
  const repo = await makeRepo('staged-diff')
  git(repo, ['mv', 'notes.txt', 'renamed.txt'])
  const status = await readRepositoryStatus(repo)
  const entry = status.files.find(f => f.path === 'renamed.txt')
  const diff = await readFileDiff(repo, { path: 'renamed.txt', staged: true })
  assert.match(diff.text, /rename from notes\.txt/)
  assert.equal(entry.origPath, 'notes.txt')
})

test('stage / unstage / commit / log', async () => {
  const repo = await makeRepo('commit')
  await fsp.writeFile(path.join(repo, 'a.txt'), 'changed\n')
  let status = await readRepositoryStatus(repo)
  assert.equal(status.counts.staged, 0)
  status = await stagePaths(repo, { paths: ['a.txt'] })
  assert.equal(status.counts.staged, 1)
  assert.equal(status.counts.unstaged, 0)
  status = await unstagePaths(repo, { paths: ['a.txt'] })
  assert.equal(status.counts.staged, 0)
  assert.equal(status.counts.unstaged, 1)
  status = await stagePaths(repo, { all: true })
  assert.equal(status.counts.staged, 1)
  await assert.rejects(() => commitWork(repo, { message: '   ' }), /提交信息/)
  const result = await commitWork(repo, { message: 'change a.txt' })
  assert.match(result.output, /change a\.txt/)
  assert.equal(result.status.counts.staged, 0)
  assert.equal(result.status.files.length, 0)
  assert.equal(result.status.log[0].subject, 'change a.txt')
  await assert.rejects(() => commitWork(repo, { message: 'again' }), /没有已暂存/)
})

test('discard tracked and untracked changes', async () => {
  const repo = await makeRepo('discard')
  await fsp.writeFile(path.join(repo, 'a.txt'), 'changed\n')
  await fsp.writeFile(path.join(repo, 'untracked.txt'), 'new\n')
  await assert.rejects(() => discardPaths(repo, { paths: ['a.txt'] }), /确认/)
  const status = await discardPaths(repo, { paths: ['a.txt', 'untracked.txt'], confirm: true })
  assert.equal(status.files.length, 0)
  assert.equal(await fsp.readFile(path.join(repo, 'a.txt'), 'utf8'), 'hello\nworld\n')
  await assert.rejects(() => fsp.stat(path.join(repo, 'untracked.txt')))
})

test('deleted file can be restored', async () => {
  const repo = await makeRepo('deleted')
  await fsp.rm(path.join(repo, 'a.txt'))
  let status = await readRepositoryStatus(repo)
  assert.equal(status.files.find(f => f.path === 'a.txt').worktree, 'D')
  const diff = await readFileDiff(repo, { path: 'a.txt', staged: false })
  assert.equal(diff.deletions, 2)
  status = await discardPaths(repo, { paths: ['a.txt'], confirm: true })
  assert.equal(status.files.length, 0)
  assert.equal(await fsp.readFile(path.join(repo, 'a.txt'), 'utf8'), 'hello\nworld\n')
})

test('branches: list, create, checkout', async () => {
  const repo = await makeRepo('branches')
  let branches = await listBranches(repo)
  assert.deepEqual(branches.branches.map(b => b.name), ['main'])
  assert.equal(branches.branches[0].current, true)
  await createBranch(repo, { name: 'feature/test' })
  let status = await readRepositoryStatus(repo)
  assert.equal(status.branch.name, 'feature/test')
  branches = await listBranches(repo)
  assert.equal(branches.branches.find(b => b.name === 'feature/test').current, true)
  await checkoutBranch(repo, { name: 'main' })
  status = await readRepositoryStatus(repo)
  assert.equal(status.branch.name, 'main')
  await assert.rejects(() => createBranch(repo, { name: 'bad name' }), /不合法/)
  await assert.rejects(() => checkoutBranch(repo, { name: 'nope' }), /不存在/)
})

test('push, fetch, pull through a local bare remote', async () => {
  const repo = await makeRepo('push')
  const bare = path.join(ROOT, 'remote.git')
  git(ROOT, ['init', '--bare', '-q', bare])
  git(repo, ['remote', 'add', 'origin', bare])
  let result = await pushWork(repo)
  assert.equal(result.status.branch.upstream, 'origin/main')

  const other = path.join(ROOT, 'other')
  git(ROOT, ['clone', '-q', bare, other])
  git(other, ['config', 'user.email', 'other@example.com'])
  git(other, ['config', 'user.name', 'Other'])
  await fsp.writeFile(path.join(other, 'other.txt'), 'from other\n')
  git(other, ['add', '.'])
  git(other, ['commit', '-qm', 'other change'])
  git(other, ['push', '-q'])

  await fetchWork(repo)
  let status = await readRepositoryStatus(repo)
  assert.equal(status.branch.behind, 1)
  result = await pullWork(repo)
  assert.equal(result.status.branch.behind, 0)
  assert.equal(await fsp.readFile(path.join(repo, 'other.txt'), 'utf8'), 'from other\n')
})

test('path escapes and non repositories are refused', async () => {
  const repo = await makeRepo('security')
  await assert.rejects(() => readFileDiff(repo, { path: '../escape.txt' }), GitPanelError)
  await assert.rejects(() => readFileDiff(repo, { path: '/etc/passwd' }), GitPanelError)
  assert.throws(() => normalizeRepoPath(repo, '.'), GitPanelError)
  const plain = path.join(ROOT, 'plain')
  await fsp.mkdir(plain, { recursive: true })
  const status = await readRepositoryStatus(plain)
  assert.equal(status.isRepo, false)
  await assert.rejects(() => stagePaths(plain, { all: true }), /不是 Git 仓库/)
})

test('file text and raw bytes come from the working tree', async () => {
  const repo = await makeRepo('text')
  await fsp.writeFile(path.join(repo, 'pic.svg'), '<svg xmlns="http://www.w3.org/2000/svg"></svg>')
  const text = await readFileText(repo, { path: 'README.md', source: 'worktree' })
  assert.match(text.text, /markdown/)
  const fromHead = await readFileText(repo, { path: 'README.md', source: 'head' })
  assert.match(fromHead.text, /markdown/)
  const raw = await readRawFile(repo, { path: 'pic.svg' })
  assert.equal(raw.contentType, 'image/svg+xml')
  assert.match(raw.bytes.toString(), /<svg/)
  await assert.rejects(() => readRawFile(repo, { path: 'missing.png' }), /不存在/)
})

test('initial repository (unborn HEAD) supports stage, unstage and commit', async () => {
  const dir = path.join(ROOT, 'unborn')
  await fsp.mkdir(dir, { recursive: true })
  git(dir, ['init', '-q', '-b', 'main'])
  git(dir, ['config', 'user.email', 'test@example.com'])
  git(dir, ['config', 'user.name', 'Test'])
  await fsp.writeFile(path.join(dir, 'first.txt'), 'first\n')
  let status = await readRepositoryStatus(dir)
  assert.equal(status.branch.initial, true)
  status = await stagePaths(dir, { all: true })
  assert.equal(status.counts.staged, 1)
  status = await unstagePaths(dir, { all: true })
  assert.equal(status.counts.staged, 0)
  await stagePaths(dir, { all: true })
  const result = await commitWork(dir, { message: 'first commit' })
  assert.equal(result.status.branch.initial, false)
  assert.equal(result.status.counts.staged, 0)
})

test('initRepository creates a repository in a plain workspace', async () => {
  const dir = path.join(ROOT, 'to-init')
  await fsp.mkdir(dir, { recursive: true })
  await fsp.writeFile(path.join(dir, 'x.txt'), 'x\n')
  assert.equal((await readRepositoryStatus(dir)).isRepo, false)
  const status = await initRepository(dir)
  assert.equal(status.isRepo, true)
  assert.ok(status.files.find(f => f.path === 'x.txt').untracked)
})

test('resolveRepository accepts a workspace inside a larger repository', async () => {
  const repo = await makeRepo('subdir-repo')
  const sub = path.join(repo, 'packages', 'inner')
  await fsp.mkdir(sub, { recursive: true })
  await fsp.writeFile(path.join(sub, 'inner.txt'), 'inner\n')
  const resolved = await resolveRepository(sub)
  assert.equal(resolved.repoRoot, await fsp.realpath(repo))
  const status = await readRepositoryStatus(sub)
  assert.ok(status.files.find(f => f.path === 'packages/inner/inner.txt'))
})


test('remote failures are classified for actionable panel guidance', () => {
  assert.equal(classifyRemoteFailure('git@github.com: Permission denied (publickey).\nfatal: Could not read from remote repository.'), 'auth')
  assert.equal(classifyRemoteFailure("fatal: could not read Username for 'https://github.com': terminal prompts disabled"), 'auth')
  assert.equal(classifyRemoteFailure("fatal: Authentication failed for 'https://example.com/repo.git/'"), 'auth')
  assert.equal(classifyRemoteFailure("fatal: unable to access 'https://example.com/': The requested URL returned error: 403"), 'auth')
  assert.equal(classifyRemoteFailure("fatal: unable to access 'https://example.com/': Could not resolve host: example.com"), 'network')
  assert.equal(classifyRemoteFailure('! [rejected] main -> main (non-fast-forward)'), 'non-fast-forward')
  assert.equal(classifyRemoteFailure('fatal: Not possible to fast-forward, aborting.'), 'non-fast-forward')
  assert.equal(classifyRemoteFailure("fatal: '/missing' does not appear to be a git repository"), 'remote')
})

test('a push rejected by an HTTP 401 remote carries the auth code', async () => {
  const { createServer } = await import('node:http')
  const repo = await makeRepo('auth-push')
  const server = createServer((req, res) => {
    res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="test"', 'content-type': 'text/plain' })
    res.end('authentication required')
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  try {
    git(repo, ['remote', 'add', 'origin', `http://127.0.0.1:${port}/repo.git`])
    await assert.rejects(
      () => pushWork(repo),
      (error) => {
        assert.ok(error instanceof GitPanelError)
        assert.equal(error.code, 'auth')
        return true
      },
    )
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
})

test('conflict diffs compare ours and theirs states and keep the raw combined text', async () => {
  const repo = await makeConflictRepo('conflict-diff')
  const status = await readRepositoryStatus(repo)
  assert.equal(status.files.find(f => f.path === 'a.txt').conflict, true)
  const diff = await readFileDiff(repo, { path: 'a.txt' })
  assert.equal(diff.conflict, true)
  assert.match(diff.text, /-line two ours/)
  assert.match(diff.text, /\+line two theirs/)
  assert.doesNotMatch(diff.text, /<<<<<<< HEAD/)
  assert.match(diff.raw, /<<<<<<< HEAD/)
  assert.equal(diff.additions, 1)
  assert.equal(diff.deletions, 1)
})

test('full diff includes the whole file when requested', async () => {
  const repo = await makeRepo('full-diff')
  const content = Array.from({ length: 30 }, (_, index) => `line ${index + 1}`).join('\n') + '\n'
  await fsp.writeFile(path.join(repo, 'long.txt'), content)
  git(repo, ['add', '.'])
  git(repo, ['commit', '-qm', 'long file'])
  await fsp.writeFile(path.join(repo, 'long.txt'), content.replace('line 1\n', 'line 1 changed\n'))
  const partial = await readFileDiff(repo, { path: 'long.txt' })
  assert.equal(partial.text.includes('line 30'), false)
  const full = await readFileDiff(repo, { path: 'long.txt', full: true })
  assert.equal(full.text.includes('line 30'), true)
  assert.equal(full.text.includes('line 1 changed'), true)
  assert.equal(full.truncated, false)
})


test('the HTTP diff route forwards the full-file flag', async () => {
  const repo = await makeRepo('full-diff-route')
  const content = Array.from({ length: 30 }, (_, index) => `line ${index + 1}`).join('\n') + '\n'
  await fsp.writeFile(path.join(repo, 'long.txt'), content)
  git(repo, ['add', '.'])
  git(repo, ['commit', '-qm', 'long file'])
  await fsp.writeFile(path.join(repo, 'long.txt'), content.replace('line 1\n', 'line 1 changed\n'))

  const handler = createHandler({ workspaceFiles: { scopeOf: async () => ({ workspaceRoot: repo }) } })
  async function diffRequest(extra) {
    const req = Readable.from([Buffer.from(JSON.stringify({ sessionId: 'test-session', path: 'long.txt', ...extra }))])
    req.method = 'POST'
    req.url = '/dsh-git/diff'
    let status = 0
    let payload
    const res = {
      writableEnded: false,
      writeHead(value) { status = value },
      end(text) { payload = JSON.parse(text); this.writableEnded = true },
    }
    await handler(req, res)
    assert.equal(status, 200)
    assert.equal(payload.ok, true)
    return payload.data
  }
  const partial = await diffRequest({})
  const full = await diffRequest({ full: true })
  assert.equal(partial.text.includes('line 30'), false)
  assert.equal(full.text.includes('line 30'), true)
})

test('readCommits pages through history with graph metadata', async () => {
  const repo = await makeRepo('commits-page')
  await fsp.writeFile(path.join(repo, 'a.txt'), 'hello\nworld\nsecond\n')
  git(repo, ['commit', '-qam', 'second'])
  await fsp.writeFile(path.join(repo, 'b.txt'), 'bee\n')
  git(repo, ['add', '.'])
  git(repo, ['commit', '-qm', 'third'])
  git(repo, ['commit', '--allow-empty', '-qm', 'fourth'])

  const page1 = await readCommits(repo, { limit: 2 })
  assert.equal(page1.commits.length, 2)
  assert.equal(page1.hasMore, true)
  assert.equal(page1.commits[0].subject, 'fourth')
  assert.ok(page1.commits[0].hash.length >= 40)
  assert.equal(page1.commits[0].shortHash, page1.commits[0].hash.slice(0, page1.commits[0].shortHash.length))
  assert.equal(page1.commits[0].author, 'Test')
  assert.ok(!Number.isNaN(Date.parse(page1.commits[0].date)))
  assert.equal(page1.commits[0].parents.length, 1)
  assert.deepEqual(page1.commits[0].refs, [{ kind: 'head', name: 'main' }])

  const page2 = await readCommits(repo, { limit: 2, skip: 2 })
  assert.equal(page2.commits.length, 2)
  assert.equal(page2.hasMore, false)
  assert.equal(page2.commits[1].subject, 'initial commit')

  const all = [...page1.commits, ...page2.commits].map(commit => commit.hash)
  assert.deepEqual(all, git(repo, ['log', '--format=%H']).trim().split('\n'))
  assert.deepEqual(await readCommits(repo, { limit: 30, skip: 100 }), { commits: [], hasMore: false })

  const status = await readRepositoryStatus(repo)
  assert.equal(status.log[0].hash, page1.commits[0].hash)
  assert.equal(status.log[0].parents.length, 1)
  assert.equal(status.log.length, 4)
  assert.equal(status.logHasMore, false)
})

test('parseNameStatus and parseRefLabels understand git decoration records', () => {
  assert.deepEqual(parseNameStatus('M\0a.txt\0R100\0old.txt\0new.txt\0A\0src/x.ts\0'), [
    { path: 'a.txt', status: 'M' },
    { path: 'new.txt', origPath: 'old.txt', status: 'R' },
    { path: 'src/x.ts', status: 'A' },
  ])
  assert.deepEqual(parseRefLabels('HEAD -> main, origin/main, tag: v1.2, feat/x', ['origin']), [
    { kind: 'head', name: 'main' },
    { kind: 'remote', name: 'origin/main' },
    { kind: 'tag', name: 'v1.2' },
    { kind: 'branch', name: 'feat/x' },
  ])
})

test('readCommitFiles lists root, rename and merge changes', async () => {
  const repo = await makeRepo('commit-files')
  const rootHash = git(repo, ['rev-list', '--max-parents=0', 'HEAD']).trim()
  const rootFiles = await readCommitFiles(repo, { hash: rootHash })
  assert.deepEqual(rootFiles.files.map(file => file.path), ['a.txt', 'notes.txt', 'README.md'])
  assert.ok(rootFiles.files.every(file => file.status === 'A'))

  await fsp.mkdir(path.join(repo, 'src'), { recursive: true })
  await fsp.writeFile(path.join(repo, 'src', 'new.ts'), 'export const x = 1\n')
  await fsp.writeFile(path.join(repo, 'a.txt'), 'hello\nworld\nadded\n')
  git(repo, ['add', '.'])
  git(repo, ['commit', '-qm', 'add source and touch a'])
  const changeHash = git(repo, ['rev-parse', 'HEAD']).trim()
  let files = await readCommitFiles(repo, { hash: changeHash })
  assert.deepEqual(files.files.map(file => [file.path, file.status]), [['a.txt', 'M'], ['src/new.ts', 'A']])

  git(repo, ['mv', 'notes.txt', 'renamed.txt'])
  git(repo, ['commit', '-qm', 'rename notes'])
  const renameHash = git(repo, ['rev-parse', 'HEAD']).trim()
  files = await readCommitFiles(repo, { hash: renameHash })
  assert.deepEqual(files.files, [{ path: 'renamed.txt', origPath: 'notes.txt', status: 'R' }])

  git(repo, ['checkout', '-qb', 'feature'])
  await fsp.writeFile(path.join(repo, 'feature.txt'), 'feature\n')
  git(repo, ['add', '.'])
  git(repo, ['commit', '-qm', 'feature'])
  git(repo, ['checkout', '-q', 'main'])
  git(repo, ['merge', '--no-ff', '-q', 'feature', '-m', 'merge feature'])
  const mergeHash = git(repo, ['rev-parse', 'HEAD']).trim()
  files = await readCommitFiles(repo, { hash: mergeHash })
  assert.deepEqual(files.files, [{ path: 'feature.txt', status: 'A' }])

  await assert.rejects(() => readCommitFiles(repo, { hash: 'not-a-hash' }), /提交哈希/)
  await assert.rejects(() => readCommitFiles(repo, { hash: 'deadbeef' }), /找不到该提交/)
})

test('readCommitFileDiff handles root, changed, rename and full-file diffs', async () => {
  const repo = await makeRepo('commit-diff-2')
  const rootHash = git(repo, ['rev-list', '--max-parents=0', 'HEAD']).trim()
  const rootDiff = await readCommitFileDiff(repo, { hash: rootHash, path: 'a.txt' })
  assert.match(rootDiff.text, /new file mode/)
  assert.match(rootDiff.text, /\+hello/)
  assert.equal(rootDiff.additions, 2)
  assert.equal(rootDiff.deletions, 0)

  const long = Array.from({ length: 60 }, (_, index) => `line ${index + 1}`).join('\n') + '\n'
  await fsp.writeFile(path.join(repo, 'a.txt'), long)
  git(repo, ['commit', '-qam', 'long file'])
  await fsp.writeFile(path.join(repo, 'a.txt'), long.replace('line 1\n', 'line 1 changed\n'))
  git(repo, ['commit', '-qam', 'touch the top'])
  const headHash = git(repo, ['rev-parse', 'HEAD']).trim()
  const partial = await readCommitFileDiff(repo, { hash: headHash, path: 'a.txt' })
  assert.match(partial.text, /^@@ /m)
  assert.equal(partial.text.includes('line 60'), false)
  const full = await readCommitFileDiff(repo, { hash: headHash, path: 'a.txt', full: true })
  assert.equal(full.text.includes('line 60'), true)
  assert.equal(full.additions, 1)
  assert.equal(full.deletions, 1)

  git(repo, ['mv', 'notes.txt', 'renamed.txt'])
  git(repo, ['commit', '-qm', 'rename notes'])
  const renameHash = git(repo, ['rev-parse', 'HEAD']).trim()
  const renamed = await readCommitFileDiff(repo, { hash: renameHash, path: 'renamed.txt', oldPath: 'notes.txt' })
  assert.match(renamed.text, /rename from notes\.txt/)
  assert.match(renamed.text, /rename to renamed\.txt/)

  await assert.rejects(() => readCommitFileDiff(repo, { hash: headHash, path: '../escape.txt' }), /超出仓库范围/)
  await assert.rejects(() => readCommitFileDiff(repo, { hash: 'deadbeef', path: 'a.txt' }), /找不到该提交/)
})

test('the HTTP routes expose the commit timeline, files and diffs', async () => {
  const repo = await makeRepo('commit-routes')
  await fsp.writeFile(path.join(repo, 'a.txt'), 'changed in second\n')
  git(repo, ['commit', '-qam', 'second commit'])
  const handler = createHandler({ workspaceFiles: { scopeOf: async () => ({ workspaceRoot: repo }) } })
  async function request(action, body) {
    const req = Readable.from([Buffer.from(JSON.stringify({ sessionId: 'test-session', ...body }))])
    req.method = 'POST'
    req.url = '/dsh-git/' + action
    let status = 0
    let payload
    const res = {
      writableEnded: false,
      writeHead(value) { status = value },
      end(text) { payload = JSON.parse(text); this.writableEnded = true },
    }
    await handler(req, res)
    assert.equal(status, 200)
    assert.equal(payload.ok, true)
    return payload.data
  }
  const page = await request('commits', { limit: 1 })
  assert.equal(page.commits.length, 1)
  assert.equal(page.commits[0].subject, 'second commit')
  assert.equal(page.hasMore, true)
  const files = await request('commit-files', { hash: page.commits[0].hash })
  assert.deepEqual(files.files.map(file => file.path), ['a.txt'])
  const diff = await request('commit-diff', { hash: page.commits[0].hash, path: 'a.txt' })
  assert.match(diff.text, /changed in second/)
  const full = await request('commit-diff', { hash: page.commits[0].hash, path: 'a.txt', full: true })
  assert.equal(full.text.includes('changed in second'), true)
})
