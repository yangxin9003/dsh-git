# Git 工作区 · dsh-git

在 DeepSeek Harness 的右侧栏里查看、比较并提交当前工作区的 Git 改动。

[English](README.en.md) · [GitHub](https://github.com/yangxin9003/dsh-git)

![Git 工作区概览](docs/screenshots/overview.webp)

`dsh-git` 是一个 DeepSeek Harness 的本地 bundle 插件。它把当前会话工作区的 Git
状态放进右侧栏，从「开始」页的 **Git 工作区** 卡片进入；同时可在会话顶部的
「对话 / 轨迹」页签旁启用一个 **Git** 视图页签（默认关闭，在设置中打开）。
查看改动、暂存、提交、获取、拉取、推送都通过本机 Git 执行，不增加模型工具，
也不修改 DSH 核心。

## 功能

### 工作区与分支

- 显示当前分支、上游分支以及领先 / 落后的提交数。
- 打开分支菜单即可切换本地分支，或输入名称创建并切换新分支。
- 一键 **获取**、**拉取**、**推送**。
- 远程失败时在面板顶部给出中文提示：
  - **远程仓库认证失败**：提示检查 SSH key、credential helper 与远端地址，并附 Git 原始输出；
  - **无法连接远程仓库**：提示检查网络、代理与远端地址；
  - **推送被拒绝：远端有新的提交**：提示先拉取再推送。
- 插件不会弹出 Git 登录框（`GIT_TERMINAL_PROMPT=0`）；认证在终端里完成后回来重试即可。

### 更改列表

- 按 **合并冲突**、**暂存的更改**、**未暂存的更改** 分组展示改动文件；支持逐个暂存 / 取消暂存，以及全部暂存 / 全部取消暂存。
- 目录树中的文件夹行也有 `+` / `−` 按钮：一键暂存或取消暂存该文件夹下的全部改动文件。
- 可在 **平铺** 与 **目录树** 两种布局间切换，选择会被记住。
- 目录树会像 VS Code 的 Compact Folders 一样压缩只有一个子目录的路径，并把只含一个文件的目录合并成一行。例如：

  ```
  packages/notes-core/src/features/quick-capture/capture.js
  ```

- 文件状态用 VS Code 风格的字母徽标显示（`M` 修改、`A` 新增、`U` 冲突或未跟踪等）。

### 面板布局

- **更改** 与 **时间线** 是两个独立面板，各有自己的折叠箭头和滚动区域；折叠其中一个后，另一个自动占满剩余高度。
- 更改列表再长也只在自己的面板内滚动，不会把时间线推下去；提交框固定在「更改」面板底部，不再占据整块面板。
- 更改与时间线之间、列表与右侧差异之间都有可拖动的分隔条；聚焦分隔条后用方向键也可以微调占比。拖动后的比例会被记住。
- 点击文件时，差异详情从右侧分栏打开，左侧文件列表继续保留，可以直接点另一个文件切换对比；关闭详情后恢复全宽列表。

### 提交时间线

- 最近提交以多泳道提交图展示：每条提交带主题、作者、短哈希、相对时间和分支 / 标签徽标；合并提交会展开第二条泳道，并在合并点汇合。
- 点击提交即可在下方展开它在父提交基础上改动的文件树，样式与工作区「更改」文件树一致：状态字母、紧凑目录、目录折叠，以及 **平铺 / 目录树** 布局切换。
- 点击展开出的文件会打开该提交的差异，标题下方显示「查看提交」上下文；差异仍支持 **并排 / 内联 / 原始**、**完整文件** 和差异跳转。
- 提交按 30 条一页读取，列表底部可 **加载更早的提交**；展开提交时才会按需读取它的文件列表。
- 时间线使用虚拟滚动：只挂载视口附近的行，提交很多时也不会把所有提交和文件行一次性渲染出来。

### 差异视图

![并排 diff、字符级高亮与差异导航](docs/screenshots/split-diff.webp)

- **并排 / 内联 / 原始** 三种查看方式，并排模式两侧都带行号。
- **字符级高亮**：对修改行的删除版与新增版逐字符比较（使用 jsdiff 的 Myers diff），只有真正变化的片段才会得到更深的红色 / 绿色背景。
- **语法高亮**：按文件扩展名识别 JavaScript / TypeScript、Vue / HTML / XML、CSS / SCSS / Less、JSON、YAML、Markdown、SQL、Java、Kotlin、Python、Go、Rust、C / C++、C#、PHP、Ruby、Swift、Shell、Dockerfile、INI / TOML / properties、Makefile 等常用语言；并排、内联与文件预览都会着色，字符级改动高亮叠加在语法颜色上。未知类型或超过 30 万字符的文件保持纯文本。
- **完整文件** 默认开启：并排 / 内联模式滚动时看到旧版与新版的完整文件内容；关闭后只显示每个改动附近的 3 行上下文。选择会被记住。
- **↑ / ↓** 按钮：在当前文件的各个差异块之间快速跳转，到开头 / 末尾会循环；并排与内联模式都可用。
- 右侧带一个**差异小地图**：按行位置标出添加 / 删除块，显示当前视口位置，点击小地图可以滚动到对应位置。并排、内联与原始视图都适用。
- **合并冲突**：把当前分支（`:2:`）与传入更改（`:3:`）作为正常 diff 对比，并在上方说明如何解决；Git 原始的 `--cc` 合并输出仍可在「原始」中查看。

![字符级高亮](docs/screenshots/inline-highlight.webp)

![合并冲突的并排 diff](docs/screenshots/conflict-split.webp)

### 文件预览

- **文件预览**：在面板内直接渲染 Markdown、常见图片与纯文本；纯文本和 Markdown 代码块也带语法高亮。
- **DSH 预览**：在 DSH 自带的文件预览页签中打开当前文件。
- 预览读取工作区文件；已删除的文件会给出提示。

![Markdown 预览](docs/screenshots/markdown-preview.webp)

![图片预览](docs/screenshots/image-preview.webp)

### 提交与放弃更改

- 在列表底部填写提交信息后提交暂存的更改；也支持 `⌘/Ctrl + Enter`。
- 提交按钮旁有 **AI 提交**：一键向当前会话的 AI 发送提交指令，让它检查已暂存 diff、生成规范的提交信息并执行 commit。它只处理已暂存内容，不会改写输入框草稿，也不会自动 push。提示词可在设置页的「AI 提交提示词」中自定义。
- 未暂存的改动可以在确认后放弃：已跟踪文件从索引恢复，未跟踪文件会被删除。该操作不可恢复。
- 文件列表与状态可在设置中开启 / 关闭自动刷新（默认开启，每 7 秒一次）；操作后也会刷新当前文件详情。

## 设置

在 **设置 → Git 工作区** 可以调整：

| 设置 | 默认 | 说明 |
| --- | --- | --- |
| 会话顶部 Git 页签 | 关 | 在「对话 / 轨迹」旁增加 Git 视图页签；关闭后仍可从右侧栏打开 Git 工作区。 |
| 右侧栏 Git 工作区 | 开 | 「开始」页的 Git 工作区卡片和右侧栏 Git 页签。 |
| 默认差异视图 | 并排 | 并排 / 内联 / 原始；面板工具栏的切换会同步这个值。 |
| 默认显示完整文件 | 开 | 打开文件差异时显示完整文件，而不只是改动附近的片段。 |
| 语法高亮 | 开 | 为差异、文件预览和 Markdown 代码块按语言着色。 |
| 默认文件列表布局 | 目录树 | 目录树 / 平铺。 |
| 自动刷新 | 开 | 面板可见时每 7 秒刷新仓库状态。 |
| AI 提交提示词 | 内置默认 | 点击「AI 提交」时发给当前会话的指令。支持 `{count}` 占位符（当前已暂存文件数）；留空使用内置默认提示词。 |

这些偏好保存在 DSH 的用户设置中，通过 Host `Config` 的 volatile 字段同步到浏览器；
修改后即时生效，不需要重启插件。

## 安装

### 从 dsh-market 安装

在 DSH 的 **插件 → 插件市场** 中搜索 `dsh-git`（或 `yangxin9003/dsh-git`），安装并启用
**Git 工作区** 即可。上架信息见
[awesome-dsh-plugin 条目](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/data/plugins/yangxin9003__dsh-git.yml)。

### 从 GitHub 安装

在 DSH 的 **插件 → 添加插件** 中输入：

```
github:yangxin9003/dsh-git
```

或者使用命令行，把 `web` 换成自己的 profile 名称：

```sh
dsh plugin --profile web add github:yangxin9003/dsh-git
```

仓库已经提交构建好的 `client.js`，安装时不需要运行构建脚本。装好后到 **插件** 页启用
`dsh-git` 这一行，然后打开右侧栏的「开始」页，点 **Git 工作区**。

需要 DSH `0.3.0-rc.2` 或与其兼容的版本（见 `package.json` 的 `engines.dsh`）。

### 从源码安装

```sh
git clone https://github.com/yangxin9003/dsh-git.git
cd dsh-git
npm install
npm run build
npm test
```

调试时可以把当前目录作为插件加入 profile，或在 DSH 里用「本地插件 / 添加插件」的方式
把链接指向仓库目录。修改 `src/client.jsx` 后需要重新运行 `npm run build` 生成
`client.js`。

## 使用

1. 在左侧选择一个工作区，并在其中新建会话（或使用任意已有会话）。
2. 默认从右侧栏的「开始」页点击 **Git 工作区** 卡片进入。如需顶部的会话视图页签，请先在 **设置 → Git 工作区** 打开「会话顶部 Git 页签」。
3. 面板会自动读取当前会话工作区的 Git 仓库；若工作区在更大的仓库子目录中，操作作用于包含它的那个仓库。
4. 点击文件在右侧查看 diff（左侧列表保留，可直接切换文件）；用工具栏切换并排 / 内联 / 原始、完整文件、上一个 / 下一个差异。
5. 在「时间线」中点击提交，展开它改动的文件树；再点击文件查看该提交的 diff。
6. 使用行内按钮暂存或取消暂存文件，填写提交信息提交；顶部按钮负责获取、拉取、推送。

### 常见问题

**为什么面板读不到我的仓库？**
当前会话的工作区需要位于一个 Git 仓库内。如果不是仓库，面板会显示提示；可以在工作区里
执行 `git init` 或把工作区指向已有的仓库目录。

**会弹 Git 登录框吗？**
不会。Host 通过 `execFile` 运行 Git，并关闭了终端提示；需要认证时操作会失败并给出提示。
请先在终端完成凭据设置（SSH key、credential helper 等），再回到面板重试。

**冲突文件是怎样比较的？**
合并冲突会把当前分支的 stage 2 与传入更改的 stage 3 做普通 diff，因此并排、内联、
完整文件和导航都可用。返回「原始」会显示 Git 的 `--cc` 组合差异。

**插件会上传数据吗？**
插件自己的 Host 只注册同源 `/dsh-git/*` 路由，不发起外部请求，也不新增模型工具。
只有你点击 获取 / 拉取 / 推送 时，Git 才连接你仓库配置的远端。所有 Git 参数由 Host
通过 `execFile` 传递，不经过 shell；请求路径会做仓库边界校验。

## 项目结构

| 路径 | 作用 |
| --- | --- |
| `cordis.patch.yml` | 向 DSH 插入 Loader 行 `dsh-git`。 |
| `index.js` | Host 半边：Git 操作、`/dsh-git/*` HTTP API 与设置项的 `Config` schema。 |
| `src/client.jsx` | 浏览器入口：注册 DSH ModuleLoader 并导出测试辅助。 |
| `src/client/` | 浏览器实现：`apply.js`、组件与纯逻辑模块（见下）。 |
| `client.js` | 由 `src/client.jsx` 生成的浏览器 bundle（含 jsdiff）。 |
| `scripts/build-client.js` | 用 esbuild 重新生成 `client.js`。 |
| `test/host.test.mjs` | Host 测试：基于临时仓库的 Git 操作与 HTTP 路由。 |
| `test/client.test.mjs` | Client 测试：diff 解析、字符级 diff、文件树构建等。 |
| `docs/screenshots/` | 用演示仓库（example-notes）生成的界面截图。 |
| `screenshots.json` | 提交给 dsh-market 的截图清单（仅使用演示仓库）。 |
| `locale/*.json` | 插件市场的标题与描述。 |
| `icon.svg` | 插件图标。 |

`src/client/` 按职责拆分：

- `apply.js`：Client 插件组合与按设置动态注册（右侧栏、会话页签、设置页）。
- `components/git-body.jsx`：状态、数据流与 Git 操作；`components/git-panel-view.jsx`：Git 面板的纯渲染视图；`components/git-view.jsx`：会话视图适配与高度贴合。
- `components/diff-view.jsx`、`timeline-view.jsx`、`file-list.jsx`、`file-preview.jsx`、`icons.jsx`、`settings-section.jsx`：各自负责的界面。
- `diff.js`、`file-tree.js`、`timeline.js`、`highlight.js`、`markdown.jsx`：可测试的纯逻辑。
- `settings.js`、`constants.js`、`path-utils.js`、`locales.js`、`styles.js`：配置订阅、常量、路径、文案和样式。
- `react.js`：把 DSH 注入的 React 延迟提供给拆分后的模块。

## 开发

```sh
npm install            # 安装 diff 与 esbuild
npm run build          # 从 src/client.jsx 生成 client.js
npm test               # 45 项 Node 测试
node --check index.js
```

Host 是标准的 Cordis 插件入口：`apply(ctx)` 注册前缀路由 `/dsh-git`，并用
`workspaceFiles.scopeOf(sessionId).workspaceRoot` 解析当前会话的工作区。

Client 通过 `sidebarRightTabs.register` 新增页签类型与「开始」页 guide 卡片，再通过
`slots.register` 渲染页签内容；并按设置向 `conversation.view` 注册可选的会话顶部
**Git** 视图页签。设置页贡献到 `settings.section`，读写由 `configForms` 完成。
除读取/修改 Git 仓库外不依赖其他服务。字符级高亮使用
[jsdiff](https://github.com/kpdecker/jsdiff)（BSD-3-Clause）。

## 许可

[MIT](LICENSE)
