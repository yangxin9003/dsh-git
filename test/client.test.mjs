import test from 'node:test'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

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
  assert.deepEqual(exports.inject, ['slots', 'locale', 'sidebarRightTabs'])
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

test('apply registers the git tab type, guide entry and slot body', () => {
  let definition
  let slotOptions
  let slotComponent
  const effects = []
  let localeRegistered = false
  const fakeCtx = {
    effect(fn) { effects.push(fn) },
    locale: {
      register(ns, dicts) { localeRegistered = ns === 'dshGit' && !!dicts.zh && !!dicts.en; return () => {} },
      bind() { return (key) => key },
    },
    sidebarRightTabs: { register(value) { definition = value; return () => {} } },
    slots: {
      inject(name, callback) { callback(); return () => {} },
      register(options, component) { slotOptions = options; slotComponent = component; return () => {} },
    },
  }
  globalThis.document = {
    createElement() { return { setAttribute() {}, textContent: '', remove() {} } },
    head: { appendChild() {} },
  }
  exports.apply(fakeCtx)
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
  assert.equal(slotOptions.key, '@local/dsh-git')
  assert.equal(slotOptions.name, 'sidebar.right.pane.tab')
  assert.equal(typeof slotComponent, 'function')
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
