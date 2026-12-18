# Git workspace · dsh-git

Review, compare and commit changes for the current workspace without leaving DeepSeek Harness.

[中文](README.md) · [GitHub](https://github.com/yangxin9003/dsh-git)

![Git workspace overview](docs/screenshots/overview.webp)

`dsh-git` is a local DeepSeek Harness bundle. It adds a Git workspace tab to the right
Sidebar, opened from the **Git workspace** card on the Start page, and an optional
**Git** conversation View tab beside **Chat / Trajectory** (off by default; enable it
in Settings). It reads the current Session's workspace repository, stages and commits
files, fetches, pulls and pushes — all through local Git. It adds no model tools and
changes no DSH core code.

## Features

### Workspace and branches

- Shows the current branch, upstream, ahead/behind counts and sync button states.
- Open the branch menu to switch branches or create a new branch.
- One-click **Fetch**, **Pull** and **Push**. Failed remote operations show an
  inline banner in the tab: a heading and next-step hint for authentication
  failures, an unreachable remote, or a rejected non-fast-forward push, followed
  by Git's original output.
- Git never opens a credential prompt (`GIT_TERMINAL_PROMPT=0`). Finish
  authentication in a terminal, then retry.

### Changed files

- Separate sections for merge conflicts, staged changes and working changes.
  Stage or unstage a file individually, or use **Stage all** / **Unstage all**.
- Folder rows in the tree also have a `+` / `−` action to stage or unstage
  every changed file beneath that folder.
- Switch between the flat list and the directory tree; the choice is remembered.
- The tree compacts single-child folder chains like VS Code's compact folders and
  shows a folder holding one file as a single path row, for example
  `packages/notes-core/src/features/quick-capture/capture.js`.
- Files get VS Code-style status letters (`M`, `A`, `U`, …).

### Panel layout

- **Changes** and **Timeline** are independent panels with their own collapse
  chevron and scroll area. Collapsing one lets the other take the remaining
  height.
- Long change lists scroll inside their own panel and never push the timeline
  down. The commit box is pinned inside the Changes panel.
- Drag the divider between Changes and Timeline, or the divider between the
  list and the diff, to change the split. A focused divider also responds to
  the arrow keys. The proportions are remembered.
- Clicking a file opens its diff in a pane on the right while the list stays on
  the left, so another file can be picked without going back. Closing the diff
  restores the full-width list.

### Commit timeline

- Recent commits are drawn as a multi-lane commit graph: every row carries the
  subject, author, short hash, relative time and branch / tag badges. Merge
  commits open a second lane that joins back at the merge point.
- Click a commit to expand the files it changed relative to its parent below
  it, using the same compact file-tree appearance as the working changes list:
  status letters, compact folders, directory folding and the **Flat / Tree**
  layout switch.
- Clicking an expanded file opens that commit's diff under a **Commit** context
  line, with **Parent** / **This commit** labels. Split / Inline / Raw, Full
  file and diff navigation keep working.
- Commits are paged 30 at a time, with **Load older commits** at the end. A
  commit's file list is fetched only when it is expanded.
- The timeline is virtualized: only rows near the viewport are mounted, so a
  long history does not render every commit and file row at once.

### Diff view

![Side-by-side diff with character highlights and navigation](docs/screenshots/split-diff.webp)

- **Split**, **Inline** and **Raw** views; split mode numbers both sides.
- **Character-level highlights**: a deleted line and the added line on the same
  split row are compared character by character (jsdiff's Myers diff), so only
  the pieces that really changed get a deeper red / green background.
- **Syntax highlighting** for common filename extensions: JavaScript /
  TypeScript, Vue / HTML / XML, CSS / SCSS / Less, JSON, YAML, Markdown, SQL,
  Java, Kotlin, Python, Go, Rust, C / C++, C#, PHP, Ruby, Swift, Shell,
  Dockerfile, INI / TOML / properties and Makefile. It applies in Split and
  Inline diff views and in the file preview; character-level change highlights
  layer on top of token colors. Unknown types or files over 300,000 characters
  stay plain text.
- **Full file** is on by default: in Split and Inline views, scrolling shows
  the complete old and new file content. Turn it off to show only three lines
  of context around each change; the choice is remembered.
- **↑ / ↓** jump to the previous / next block of changed lines, wrapping at the
  ends. Works in Split and Inline modes.
- A **diff minimap** on the right marks added and deleted blocks by line
  position, shows the current viewport, and jumps to that position on click.
  It is present in Split, Inline and Raw views.
- **Merge conflicts** are compared as a regular diff between the current branch
  stage (`:2:`) and the incoming stage (`:3:`), with a note above it. The raw
  `--cc` output remains available under **Raw**.

![Character-level highlight](docs/screenshots/inline-highlight.webp)

![Merge conflict side-by-side diff](docs/screenshots/conflict-split.webp)

### File preview

- **Preview** renders Markdown, common images and plain text inside the tab;
  plain text and Markdown code fences are syntax-highlighted too.
- **DSH preview** opens the file in DSH's built-in document preview.
- Previews read the working-tree file; a deleted file shows a notice.

![Markdown preview](docs/screenshots/markdown-preview.webp)

![Image preview](docs/screenshots/image-preview.webp)

### Commit and discard

- Enter a message under the list and commit the staged changes, or press
  `⌘/Ctrl + Enter`.
- The **AI commit** button beside Commit sends an instruction to the AI in the
  current session: it reviews the staged diff, writes a proper commit message and
  commits only what is staged. It leaves the composer draft untouched and does
  not push. Customize the instruction in the AI commit prompt setting.
- An unstaged change can be discarded after an inline confirmation. Tracked files
  are restored from the index; untracked files are removed. This cannot be undone.
- While the panel is visible its file list and status auto-refresh every 7 seconds
  (configurable in Settings); operations also refresh the current file detail.

## Settings

Open **Settings → Git workspace** to adjust:

| Setting | Default | Description |
| --- | --- | --- |
| Git tab above the conversation | Off | Adds a Git View tab beside Chat / Trajectory; the right-sidebar workspace stays available. |
| Git workspace in the right sidebar | On | The Git workspace card on the Start page and the right-sidebar Git tab. |
| Default diff view | Split | Split / Inline / Raw; switching the panel toolbar updates this value. |
| Show the full file by default | On | Open the whole file instead of only the hunks around changes. |
| Syntax highlighting | On | Color diffs, file previews and Markdown code fences by language. |
| Default file list layout | Tree | Tree / Flat. |
| Auto refresh | On | Refresh repository status every 7 seconds while the panel is visible. |
| AI commit prompt | Built-in default | Instruction sent to the current session AI on AI commit. Supports the `{count}` placeholder (staged files); leave empty for the built-in prompt. |

These preferences live in DSH user settings and reach the browser through the Host
`Config` volatile fields; changes apply immediately without restarting the plugin.

## Installation

### From dsh-market

Open **Plugins → Plugin market** in DSH and search for `dsh-git` (or
`yangxin9003/dsh-git`), install and enable **Git workspace**. The listing lives in
the [awesome-dsh-plugin entry](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/data/plugins/yangxin9003__dsh-git.yml).

### From GitHub

In DSH, use **Plugins → Add plugin** and enter:

```
github:yangxin9003/dsh-git
```

Or with the CLI (replace `web` with the profile you use):

```sh
dsh plugin --profile web add github:yangxin9003/dsh-git
```

The repository ships a built `client.js`, so installation needs no build script.
After installing, enable the `dsh-git` row in Plugins, open the right Sidebar
Start page and choose **Git workspace**.

Requires DSH `0.3.0-rc.2` (or a compatible version; see `engines.dsh`).

### From source

```sh
git clone https://github.com/yangxin9003/dsh-git.git
cd dsh-git
npm install
npm run build
npm test
```

Rerun `npm run build` after editing `src/client.jsx` to regenerate `client.js`.

## Usage

1. Select a workspace on the left and create or open a Session.
2. By default open the right Sidebar Start page and click the **Git workspace** card.
   To use the Session View tab, first enable **Git tab above the conversation** in
   **Settings → Git workspace**.
3. The tab reads the Session's workspace repository. If the workspace is a
   subdirectory of a larger repository, operations apply to that repository.
4. Click a changed file to see its diff on the right while the list stays on
   the left. Use the toolbar to switch Split / Inline / Raw, Full file, and
   previous / next difference.
5. In the Timeline, click a commit to expand its changed file tree, then click
   a file to see that commit's diff.
6. Stage or unstage files inline, write a commit message and commit; use the
   top buttons for Fetch, Pull and Push.

### FAQ

**The panel cannot find my repository.** The Session workspace must be inside a Git
repository. Run `git init` in the workspace or point it at an existing
repository.

**Will Git ask for credentials?** No. The Host uses `execFile` and disables
terminal prompts; authentication failures show a banner. Set up SSH keys or a
credential helper in a terminal and retry.

**How are conflicts compared?** A merge conflict is diffed between stage 2 (the
current branch) and stage 3 (the incoming change), so Split, Inline, Full file
and navigation all work. **Raw** shows Git's `--cc` combined diff.

**Does the plugin upload data?** Its Host only registers same-origin `/dsh-git/*`
routes and makes no external requests. It adds no model tools. Only when you
click Fetch / Pull / Push does Git contact the remote configured for your
repository. Git runs via `execFile` without a shell and request paths are
validated inside the repository boundary.

## Project layout

| Path | Role |
| --- | --- |
| `cordis.patch.yml` | Inserts the `dsh-git` Loader row. |
| `index.js` | Host half: Git operations, the `/dsh-git/*` HTTP API and the settings `Config` schema. |
| `src/client.jsx` | Browser entry: registers the DSH ModuleLoader and exports test helpers. |
| `src/client/` | Browser implementation: `apply.js`, components and pure logic (below). |
| `client.js` | Generated browser bundle (includes jsdiff). |
| `scripts/build-client.js` | Regenerates `client.js` with esbuild. |
| `test/host.test.mjs` | Host tests against temporary repositories and HTTP routes. |
| `test/client.test.mjs` | Client tests for diff parsing, character diff, tree building and more. |
| `docs/screenshots/` | Screenshots captured from the example-notes demo workspace. |
| `screenshots.json` | Screenshot list for dsh-market (demo data only). |
| `locale/*.json` | Marketplace title and description. |
| `icon.svg` | Bundle icon. |

`src/client/` is split by responsibility:

- `apply.js`: Client plugin composition and dynamic registration by setting (right sidebar, conversation tab, settings page).
- `components/git-body.jsx`: state, data flow and Git actions; `components/git-panel-view.jsx`: the Git panel's pure render view; `components/git-view.jsx`: conversation-view adapter and height fitting.
- `components/diff-view.jsx`, `timeline-view.jsx`, `file-list.jsx`, `file-preview.jsx`, `icons.jsx`, `settings-section.jsx`: their respective UI pieces.
- `diff.js`, `file-tree.js`, `timeline.js`, `highlight.js`, `markdown.jsx`: testable pure logic.
- `settings.js`, `constants.js`, `path-utils.js`, `locales.js`, `styles.js`: config subscription, constants, paths, copy and styles.
- `react.js`: late-bound access to the React implementation injected by DSH, for the split modules.

## Development

```sh
npm install            # diff and esbuild
npm run build          # src/client.jsx -> client.js
npm test               # 45 Node tests
node --check index.js
```

The Host side is a regular Cordis plugin: `apply(ctx)` registers the `/dsh-git`
prefix route and resolves the Session workspace through
`workspaceFiles.scopeOf(sessionId).workspaceRoot`.

The Client side registers a right-sidebar tab type and a Start page guide card
through `sidebarRightTabs.register`, then renders the tab content through
`slots.register`; it also contributes the optional **Git** conversation View through
the `conversation.view` slot according to the setting. The settings page is a
`settings.section` contribution; `configForms` reads and writes it. Beyond reading and
modifying the workspace repository it has no other service dependencies.
Character-level highlighting uses [jsdiff](https://github.com/kpdecker/jsdiff) (BSD-3-Clause).

## License

[MIT](LICENSE)
