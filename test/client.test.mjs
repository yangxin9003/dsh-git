import test from 'node:test'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { zh, en } from '../src/client/locales.js'
import { resolveAiCommitPrompt } from '../src/client/ai-commit.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const clientPath = path.join(here, '..', 'client.js')

let captured
globalThis.window = {
  __ModuleLoader__: {
    load(definition) { captured = definition },
  },
}

const node = (type, props, ...children) => ({ type, props: props || {}, children: children.flat(Infinity) })
const ReactStub = {
  createElement: node,
  Fragment: Symbol('Fragment'),
  useState: () => [undefined, () => {}],
  useEffect: () => {},
  useMemo: (fn) => fn(),
  useRef: (value) => ({ current: value }),
}

await import(pathToFileURL(clientPath).href)
const registered = captured
const exports = registered.factory((id) => {
  if (id === 'react') return ReactStub
  throw new Error('unexpected require ' + id)
})

test('registers the module identity and required services', () => {
  assert.equal(registered.id, '@local/dsh-git')
  assert.deepEqual(exports.inject, ['slots', 'locale', 'sidebarRightTabs', 'sidebarRight', 'configForms', 'sessions'])
  assert.equal(typeof exports.apply, 'function')
})

test('parseUnifiedDiff gives hunks with old and new line numbers', () => {
  const { hunks, combined } = exports.__test.parseUnifiedDiff([
    'diff --git a/a.txt b/a.txt',
    'index 111..222 100644',
    '--- a/a.txt',
    '+++ b/a.txt',
    '@@ -1,3 +1,4 @@',
    ' hello',
    '-world',
    '+world changed',
    '+plus',
    ' last',
  ].join('\n'))
  assert.equal(combined, false)
  assert.equal(hunks.length, 1)
  assert.equal(hunks[0].lines.length, 5)
  const del = hunks[0].lines.find(l => l.kind === 'del')
  assert.deepEqual({ text: del.text, oldNo: del.oldNo }, { text: 'world', oldNo: 2 })
  const adds = hunks[0].lines.filter(l => l.kind === 'add')
  assert.deepEqual(adds.map(l => [l.text, l.newNo]), [['world changed', 2], ['plus', 3]])
  const last = hunks[0].lines[hunks[0].lines.length - 1]
  assert.deepEqual({ kind: last.kind, oldNo: last.oldNo, newNo: last.newNo }, { kind: 'ctx', oldNo: 3, newNo: 4 })
})

test('combined diff is reported', () => {
  const parsed = exports.__test.parseUnifiedDiff('@@@ -1,2 -1,2 +1,2 @@@\n- a\n++b')
  assert.equal(parsed.combined, true)
  assert.equal(parsed.hunks.length, 0)
})

test('splitDiffHunks pairs deletions and additions', () => {
  const hunks = exports.__test.parseUnifiedDiff('@@ -1,2 +1,2 @@\n-old\n+new\n same').hunks
  const split = exports.__test.splitDiffHunks(hunks)
  assert.equal(split[0].rows.length, 2)
  assert.equal(split[0].rows[0].left.text, 'old')
  assert.equal(split[0].rows[0].right.text, 'new')
  assert.equal(split[0].rows[1].left.text, 'same')
  assert.equal(split[0].rows[1].right.text, 'same')
})

test('splitDiffHunks leaves unmatched additions without a left cell', () => {
  const hunks = exports.__test.parseUnifiedDiff('@@ -1,1 +1,3 @@\n keep\n+one\n+two').hunks
  const split = exports.__test.splitDiffHunks(hunks)
  assert.equal(split[0].rows.length, 3)
  assert.equal(split[0].rows[1].left, null)
  assert.equal(split[0].rows[2].right.text, 'two')
})

test('buildDiffMinimap maps change blocks for split, inline and raw diff views', () => {
  const parsed = exports.__test.parseUnifiedDiff('@@ -1,2 +1,2 @@\n-old\n+new\n same')
  const split = exports.__test.buildDiffMinimap(parsed, 'split')
  assert.equal(split.total, 4)
  assert.deepEqual(split.marks, [{ start: 2, end: 3, kind: 'mixed' }])

  const inline = exports.__test.buildDiffMinimap(parsed, 'inline')
  assert.equal(inline.total, 4)
  assert.deepEqual(inline.marks.map(mark => mark.kind), ['del', 'add'])
  assert.deepEqual(inline.marks.map(mark => mark.start), [1, 2])

  const raw = exports.__test.buildDiffMinimap(parsed, 'raw', '--- a\n+++ b\n@@ x @@\n-old\n+new\n same')
  assert.equal(raw.total, 6)
  assert.deepEqual(raw.marks.map(mark => [mark.start, mark.kind]), [[3, 'del'], [4, 'add']])
})

test('buildFileTree groups files by directory', () => {
  const items = [
    { path: 'a.txt' },
    { path: 'src/one.ts' },
    { path: 'src/nested/two.ts' },
    { path: 'docs/x.md' },
  ]
  const tree = exports.__test.buildFileTree(items)
  assert.equal(tree.files[0].file.path, 'a.txt')
  assert.deepEqual([...tree.dirs.keys()].sort(), ['docs', 'src'])
  const src = tree.dirs.get('src')
  assert.equal(src.files[0].name, 'one.ts')
  assert.equal(src.dirs.get('nested').path, 'src/nested')
  assert.equal(src.dirs.get('nested').files[0].file.path, 'src/nested/two.ts')
})

test('letterOf selects index or worktree status', () => {
  const file = { index: 'A', worktree: '.', conflict: false }
  assert.equal(exports.__test.letterOf(file, 'staged'), 'A')
  const untracked = { index: '.', worktree: '?', conflict: false, path: 'x' }
  assert.equal(exports.__test.letterOf(untracked, 'unstaged'), 'U')
  const conflict = { index: 'U', worktree: 'U', conflict: true }
  assert.equal(exports.__test.letterOf(conflict, 'conflict'), 'U')
})

test('renderMarkdown renders headings, lists, code, tables and inline markup', () => {
  const out = exports.__test.renderMarkdown('# Title\n\nHello **bold** and `code`.\n\n- one\n- two\n\n```js\nlet a = 1\n```\n\n| a | b |\n| --- | --- |\n| 1 | 2 |\n')
  const kinds = out.map(item => item.type)
  assert.ok(kinds.includes('h1'))
  assert.ok(kinds.includes('ul'))
  assert.ok(kinds.includes('pre'))
  assert.ok(kinds.includes('div'))
  const flatten = (value) => typeof value === 'string'
    ? value
    : Array.isArray(value) ? value.map(flatten).join('') : value && value.children ? value.children.map(flatten).join('') : ''
  const flat = out.map(flatten).join('\n')
  assert.match(flat, /bold/)
  assert.match(flat, /code/)
  assert.match(flat, /let a = 1/)
})

test('renderMarkdown does not turn unsafe URLs into links or images', () => {
  const out = exports.__test.mdInline('[x](javascript:alert(1)) ![i](javascript:alert(1))')
  const flatten = (value) => typeof value === 'string'
    ? value
    : Array.isArray(value) ? value.map(flatten).join('') : value && value.children ? value.children.map(flatten).join('') : ''
  assert.equal(flatten(out).includes('javascript:'), false)
})

test('apply registers the git tab type, guide entry, sidebar body and conversation view', () => {
  let definition
  const registrations = []
  const effects = []
  let localeRegistered = false
  const conversationTab = { value: true, get() { return this.value }, subscribe() { return () => {} } }
  const settingsForm = {
    getSnapshot() { return { status: 'ready', value: {}, writable: true } },
    subscribe() { return () => {} },
    set() { return Promise.resolve(true) },
  }
  const fakeCtx = {
    effect(fn) { effects.push(fn) },
    locale: {
      register(ns, dicts) { localeRegistered = ns === 'dshGit' && !!dicts.zh && !!dicts.en; return () => {} },
      bind() { return (key) => key },
    },
    sidebarRightTabs: { register(value) { definition = value; return () => {} } },
    configForms: {
      get(entry) { return settingsForm },
      whileServed(namespaces, register) { return register(new Set(namespaces)) },
    },
    slots: {
      inject(name, callback) { callback(); return () => {} },
      register(options, component) {
        registrations.push({ options, component })
        return () => {}
      },
    },
  }
  globalThis.document = {
    createElement() { return { setAttribute() {}, textContent: '', remove() {} } },
    head: { appendChild() {} },
  }
  exports.apply(fakeCtx, { conversationTab })
  for (const effect of effects) {
    const dispose = effect()
    if (typeof dispose === 'function') dispose()
  }
  assert.equal(localeRegistered, true)
  assert.equal(definition.kind, 'git')
  assert.equal(definition.id, '@local/dsh-git')
  assert.equal(definition.keepMounted, true)
  assert.equal(definition.guide.length, 1)
  assert.equal(definition.guide[0].order, 15)
  assert.equal(typeof definition.guide[0].icon, 'function')
  const sidebar = registrations.find(entry => entry.options.name === 'sidebar.right.pane.tab')
  assert.equal(sidebar.options.key, '@local/dsh-git')
  assert.equal(typeof sidebar.component, 'function')

  const view = registrations.find(entry => entry.options.name === 'conversation.view')
  assert.equal(view.options.id, 'git')
  assert.equal(view.options.order, 20)
  assert.equal(view.options.locale, 'dshGit')
  assert.equal(typeof view.options.label, 'function')
  assert.equal(view.options.label(), 'title')
  assert.equal(typeof view.component, 'function')

  const section = registrations.find(entry => entry.options.name === 'settings.section')
  assert.equal(section.options.id, 'dsh-git')
  assert.equal(section.options.order, 30)
  assert.equal(typeof section.options.label, 'function')
  assert.equal(typeof section.component, 'function')
  const icon = registrations.find(entry => entry.options.name === 'settings.section.icon')
  assert.equal(icon.options.id, 'dsh-git')
})

test('buildFileTree compacts single-child folder chains and single-file folders', () => {
  const items = [
    { path: '.agents/skills/his-frontend/SKILL.md' },
    { path: 'frontend/apps/admin-portal/rsbuild.config.ts' },
    { path: 'backend/ai/ai-core/src/main/java/A.java' },
    { path: 'backend/ai/ai-core/src/main/java/other/B.java' },
  ]
  const tree = exports.__test.buildFileTree(items)
  const frontend = tree.dirs.get('frontend')
  assert.equal(frontend.name, 'frontend/apps/admin-portal')
  assert.equal(frontend.path, 'frontend/apps/admin-portal')
  assert.equal(frontend.singleFile.name, 'rsbuild.config.ts')
  const agents = tree.dirs.get('.agents')
  assert.equal(agents.name, '.agents/skills/his-frontend')
  assert.equal(agents.singleFile.file.path, '.agents/skills/his-frontend/SKILL.md')
  const backend = tree.dirs.get('backend')
  assert.equal(backend.name, 'backend/ai/ai-core/src/main/java')
  assert.equal(backend.files[0].name, 'A.java')
  assert.equal(backend.dirs.get('other').singleFile.name, 'B.java')
})

test('collectFilesUnder returns every changed file in a folder subtree', () => {
  const tree = exports.__test.buildFileTree([
    { path: 'frontend/apps/billing-ws/src/api/session.ts' },
    { path: 'frontend/apps/billing-ws/src/mock/session.ts' },
    { path: 'frontend/apps/billing-ws/README.md' },
    { path: 'frontend/apps/demo/src/main.ts' },
  ])
  const folder = tree.dirs.get('frontend').dirs.get('billing-ws')
  assert.deepEqual(exports.__test.collectFilesUnder(folder).map(file => file.path).sort(), [
    'frontend/apps/billing-ws/README.md',
    'frontend/apps/billing-ws/src/api/session.ts',
    'frontend/apps/billing-ws/src/mock/session.ts',
  ])
  assert.deepEqual(exports.__test.collectFilesUnder(tree).map(file => file.path).sort(), [
    'frontend/apps/billing-ws/README.md',
    'frontend/apps/billing-ws/src/api/session.ts',
    'frontend/apps/billing-ws/src/mock/session.ts',
    'frontend/apps/demo/src/main.ts',
  ])
})

test('diffCharSegments marks only changed characters of a line pair', () => {
  const { diffCharSegments } = exports.__test
  const result = diffCharSegments('let value = 1;', 'let value = 2;')
  assert.ok(result)
  assert.equal(result.left.map(s => s.text).join(''), 'let value = 1;')
  assert.equal(result.right.map(s => s.text).join(''), 'let value = 2;')
  assert.deepEqual(result.left.filter(s => s.changed).map(s => s.text), ['1'])
  assert.deepEqual(result.right.filter(s => s.changed).map(s => s.text), ['2'])

  const moved = diffCharSegments(
    'import com.evydtech.his.clinical.cdss.client;',
    'import com.evydtech.his.clinical.api.client.cdss;',
  )
  assert.ok(moved)
  assert.equal(moved.left.map(s => s.text).join(''), 'import com.evydtech.his.clinical.cdss.client;')
  assert.equal(moved.right.map(s => s.text).join(''), 'import com.evydtech.his.clinical.api.client.cdss;')
  assert.ok(moved.right.some(s => s.changed && s.text.includes('api')))
  assert.ok(moved.left.some(s => s.changed && s.text.includes('cdss')))

  assert.equal(diffCharSegments('same', 'same'), null)
  assert.doesNotThrow(() => diffCharSegments('', 'new'))
})

test('buildCommitGraph lays out a linear history in one lane', () => {
  const graph = exports.__test.buildCommitGraph([
    { hash: 'c', parents: ['b'] },
    { hash: 'b', parents: ['a'] },
    { hash: 'a', parents: [] },
  ])
  assert.deepEqual(graph.map(row => row.lane), [0, 0, 0])
  assert.deepEqual(graph[0].before, ['c'])
  assert.deepEqual(graph[0].after, ['b'])
  assert.deepEqual(graph[1].before, ['b'])
  assert.deepEqual(graph[2].after, [])
  assert.deepEqual(graph[2].parentLanes, [])
})

test('buildCommitGraph opens a second lane for a merge parent and merges it back', () => {
  const graph = exports.__test.buildCommitGraph([
    { hash: 'm', parents: ['a', 'b'] },
    { hash: 'a', parents: ['r'] },
    { hash: 'b', parents: ['r'] },
    { hash: 'r', parents: [] },
  ])
  assert.equal(graph[0].lane, 0)
  assert.deepEqual(graph[0].before, ['m'])
  assert.deepEqual(graph[0].after, ['a', 'b'])
  assert.deepEqual(graph[0].parentLanes, [0, 1])
  assert.equal(graph[1].lane, 0)
  assert.equal(graph[2].lane, 1)
  assert.equal(graph[3].lane, 0)
  assert.deepEqual(graph[3].before, ['r', 'r'])
  assert.deepEqual(graph[3].after, [])
})

test('flattenCommitFileRows compacts directories, collapses and follows flat layout', () => {
  const files = [
    { path: 'backend/clinical/core/A.java', status: 'M' },
    { path: 'docs/a.md', status: 'A' },
    { path: 'docs/b.md', status: 'M' },
  ]
  const rows = exports.__test.flattenCommitFileRows(files, { prefix: 'h:' })
  assert.deepEqual(rows.map(row => row.kind), ['file', 'dir', 'file', 'file'])
  assert.equal(rows[0].displayName, 'backend/clinical/core/A.java')
  assert.equal(rows[1].name, 'docs')
  assert.equal(rows[1].dirKey, 'h:docs')
  assert.equal(rows[1].open, true)

  const collapsed = exports.__test.flattenCommitFileRows(files, { prefix: 'h:', collapsed: new Set(['h:docs']) })
  assert.equal(collapsed.length, 2)

  const flat = exports.__test.flattenCommitFileRows(files, { prefix: 'h:', layout: 'flat' })
  assert.deepEqual(flat.map(row => [row.kind, row.depth, row.displayName]), [
    ['file', 0, 'A.java'],
    ['file', 0, 'a.md'],
    ['file', 0, 'b.md'],
  ])
})

test('visibleIndexRange returns only the viewport window plus overscan', () => {
  const offsets = [0, 10, 20, 30, 40, 50]
  assert.deepEqual(exports.__test.visibleIndexRange(offsets, 0, 15, 0), [0, 2])
  assert.deepEqual(exports.__test.visibleIndexRange(offsets, 10, 20, 0), [1, 3])
  assert.deepEqual(exports.__test.visibleIndexRange(offsets, 20, 25, 1), [1, 4])
  assert.deepEqual(exports.__test.visibleIndexRange(offsets, 100, 150, 0), [5, 5])
  assert.deepEqual(exports.__test.visibleIndexRange([0], 0, 100, 2), [0, 0])
})

test('setting defaults keep the conversation tab off and the other preferences on', () => {
  const refs = exports.__test.makeSettingRefs(undefined)
  assert.equal(refs.conversationTab.get(), false)
  assert.equal(refs.sidebarWorkspace.get(), true)
  assert.equal(refs.defaultFullFile.get(), true)
  assert.equal(refs.defaultDiffMode.get(), 'split')
  assert.equal(refs.defaultLayout.get(), 'tree')
  assert.equal(refs.syntaxHighlight.get(), true)
  assert.equal(refs.autoRefresh.get(), true)
  assert.equal(refs.aiCommitPrompt.get(), '')
})

test('whileEnabled registers only while its setting reads true', () => {
  let value = false
  const listeners = new Set()
  const ref = {
    get: () => value,
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
  }
  let active = 0
  const stop = exports.__test.whileEnabled(
    () => ref.get() === true,
    ref.subscribe,
    () => {
      active += 1
      return () => { active -= 1 }
    },
  )
  assert.equal(active, 0)
  value = true
  for (const listener of [...listeners]) listener()
  assert.equal(active, 1)
  value = false
  for (const listener of [...listeners]) listener()
  assert.equal(active, 0)
  value = true
  for (const listener of [...listeners]) listener()
  assert.equal(active, 1)
  stop()
  assert.equal(active, 0)
  assert.equal(listeners.size, 0)
})

test('languageForPath maps known extensions and special filenames', () => {
  const { languageForPath, languageForHint } = exports.__test
  assert.equal(languageForPath('src/App.ts'), 'typescript')
  assert.equal(languageForPath('src/App.tsx'), 'typescript')
  assert.equal(languageForPath('src/App.vue'), 'xml')
  assert.equal(languageForPath('README.md'), 'markdown')
  assert.equal(languageForPath('db/schema.sql'), 'sql')
  assert.equal(languageForPath('Dockerfile'), 'dockerfile')
  assert.equal(languageForPath('Makefile'), 'makefile')
  assert.equal(languageForPath('src/blob.unknownext'), null)
  assert.equal(languageForHint('js'), 'javascript')
  assert.equal(languageForHint('ts'), 'typescript')
  assert.equal(languageForHint('unknown-lang'), null)
})

test('highlightCodeLines returns token runs per line with decoded text', () => {
  const code = 'const answer = 42\n// comment\n"<x>"'
  const lines = exports.__test.highlightCodeLines(code, 'typescript')
  assert.equal(lines.length, 3)
  assert.ok(lines[0].some(segment => segment.cls.includes('hljs-keyword') && segment.text === 'const'))
  assert.ok(lines[1].some(segment => segment.cls.includes('hljs-comment')))
  assert.equal(lines.map(line => line.map(segment => segment.text).join('')).join('\n'), code)
  assert.equal(exports.__test.highlightCodeLines('const x = 1', 'not-a-language'), null)

  const block = exports.__test.highlightCodeLines('/* first\nsecond */\nconst x = 1', 'javascript')
  assert.ok(block[1].every(segment => segment.cls.includes('hljs-comment')))
  assert.ok(block[2].some(segment => segment.cls.includes('hljs-keyword')))
})

test('highlightDiffLines maps parsed lines and mergeHighlightSegments keeps both colors', () => {
  const parsed = exports.__test.parseUnifiedDiff([
    '@@ -1,2 +1,2 @@',
    '-const a = 1',
    '+const a = 2',
    ' let x = 3',
  ].join('\n'))
  const marks = exports.__test.highlightDiffLines(parsed, 'javascript')
  assert.equal(marks.size, 3)
  assert.ok([...marks.values()].some(tokens => tokens.some(segment => segment.cls.includes('hljs-keyword'))))
  assert.ok([...marks.values()].some(tokens => tokens.some(segment => segment.cls.includes('hljs-number'))))

  const merged = exports.__test.mergeHighlightSegments('const x = 1', [
    { text: 'const', cls: 'hljs-keyword' },
    { text: ' x = 1', cls: '' },
  ], [
    { text: 'const ', changed: false },
    { text: 'x', changed: true },
    { text: ' = 1', changed: false },
  ])
  assert.equal(merged.map(segment => segment.text).join(''), 'const x = 1')
  assert.ok(merged.some(segment => segment.changed && segment.text === 'x'))
  assert.ok(merged.some(segment => segment.cls.includes('hljs-keyword') && segment.text === 'const'))
})

test('AI commit prompt requires a staged-only Conventional Commits commit', () => {
  for (const dict of [zh, en]) {
    assert.match(dict.aiCommitPrompt, /git diff --cached/)
    assert.match(dict.aiCommitPrompt, /Conventional Commits/)
    assert.match(dict.aiCommitPrompt, /git commit -a/)
    assert.match(dict.aiCommitPrompt, /\{count\}/)
    assert.match(dict.aiCommitPrompt, /push/)
    assert.ok(dict.aiCommitAction)
    assert.ok(dict.aiCommitSent)
  }
})

test('resolveAiCommitPrompt uses custom text and expands count placeholders', () => {
  assert.equal(resolveAiCommitPrompt('提交 {count} 个文件', 'default {count}', 4), '提交 4 个文件')
  assert.equal(resolveAiCommitPrompt('  custom text  ', 'default', 0), 'custom text')
  assert.equal(resolveAiCommitPrompt('   ', 'default {count}', 3), 'default 3')
  assert.equal(resolveAiCommitPrompt(undefined, 'default {count}', 0), 'default 0')
})
