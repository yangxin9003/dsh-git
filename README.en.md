# Git workspace · dsh-git

Review, compare and commit changes for the current workspace without leaving DeepSeek Harness.

[中文](README.md) · [GitHub](https://github.com/yangxin9003/dsh-git)

![Git workspace overview](docs/screenshots/overview.webp)

`dsh-git` is a local DeepSeek Harness bundle. It adds a Git workspace tab to the right
Sidebar, opened from the **Git workspace** card on the Start page. It reads the
current Session's workspace repository, stages and commits files, fetches, pulls
and pushes — all through local Git. It adds no model tools and changes no DSH core code.

## Features

### Workspace and branches

- Shows the current branch, upstream, ahead/behind counts, sync button states
  and recent commits.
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
- Switch between the flat list and the directory tree; the choice is remembered.
- The tree compacts single-child folder chains like VS Code's compact folders and
  shows a folder holding one file as a single path row, for example
  `packages/notes-core/src/features/quick-capture/capture.js`.
- Files get VS Code-style status letters (`M`, `A`, `U`, …).

### Diff view

![Side-by-side diff with character highlights and navigation](docs/screenshots/split-diff.webp)

- **Split**, **Inline** and **Raw** views; split mode numbers both sides.
- **Character-level highlights**: a deleted line and the added line on the same
  split row are compared character by character (jsdiff's Myers diff), so only
  the pieces that really changed get a deeper red / green background.
- **Full file** shows the whole file instead of three lines of context around a
  change; the choice is remembered.
- **↑ / ↓** jump to the previous / next block of changed lines, wrapping at the
  ends. Works in Split and Inline modes.
- **Merge conflicts** are compared as a regular diff between the current branch
  stage (`:2:`) and the incoming stage (`:3:`), with a note above it. The raw
  `--cc` output remains available under **Raw**.

![Character-level highlight](docs/screenshots/inline-highlight.webp)

![Merge conflict side-by-side diff](docs/screenshots/conflict-split.webp)

### File preview

- **Preview** renders Markdown, common images and plain text inside the tab.
- **DSH preview** opens the file in DSH's built-in document preview.
- Previews read the working-tree file; a deleted file shows a notice.

![Markdown preview](docs/screenshots/markdown-preview.webp)

![Image preview](docs/screenshots/image-preview.webp)

### Commit and discard

- Enter a message under the list and commit the staged changes, or press
  `⌘/Ctrl + Enter`.
- An unstaged change can be discarded after an inline confirmation. Tracked files
  are restored from the index; untracked files are removed. This cannot be undone.
- Status refreshes every 7 seconds while the tab is visible in the file list and
  after every operation.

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
2. Open the right Sidebar Start page and click the **Git workspace** card.
3. The tab reads the Session's workspace repository. If the workspace is a
   subdirectory of a larger repository, operations apply to that repository.
4. Click a changed file to see its diff. Use the toolbar to switch Split /
   Inline / Raw, Full file, and previous / next difference.
5. Stage or unstage files inline, write a commit message and commit; use the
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
| `index.js` | Host half: Git operations and the `/dsh-git/*` HTTP API. |
| `src/client.jsx` | Browser half: tab type, Start page card and the Git panel. |
| `client.js` | Generated browser bundle (includes jsdiff). |
| `scripts/build-client.js` | Regenerates `client.js` with esbuild. |
| `test/host.test.mjs` | Host tests against temporary repositories and HTTP routes. |
| `test/client.test.mjs` | Client tests for diff parsing, character diff, tree building and more. |
| `docs/screenshots/` | Screenshots captured from the example-notes demo workspace. |
| `screenshots.json` | Screenshot list for dsh-market (demo data only). |
| `locale/*.json` | Marketplace title and description. |
| `icon.svg` | Bundle icon. |

## Development

```sh
npm install            # diff and esbuild
npm run build          # src/client.jsx -> client.js
npm test               # 30 Node tests
node --check index.js
```

The Host side is a regular Cordis plugin: `apply(ctx)` registers the `/dsh-git`
prefix route and resolves the Session workspace through
`workspaceFiles.scopeOf(sessionId).workspaceRoot`.

The Client side registers a right-sidebar tab type and a Start page guide card
through `sidebarRightTabs.register`, then renders the tab content through
`slots.register`. All state stays in the browser; beyond reading and modifying the
workspace repository it has no other service dependencies. Character-level
highlighting uses [jsdiff](https://github.com/kpdecker/jsdiff) (BSD-3-Clause).

## License

[MIT](LICENSE)
