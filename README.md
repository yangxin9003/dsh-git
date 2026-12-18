# Git 工作区 · dsh-git

在 DeepSeek Harness 的右侧栏里查看、比较并提交当前工作区的 Git 改动。

[English](README.en.md) · [GitHub](https://github.com/yangxin9003/dsh-git)

![Git 工作区概览](docs/screenshots/overview.webp)

`dsh-git` 是一个 DeepSeek Harness 的本地 bundle 插件。它把当前会话工作区的 Git
状态放进右侧栏，从「开始」页的 **Git 工作区** 卡片进入。查看改动、暂存、提交、
获取、拉取、推送都通过本机 Git 执行，不增加模型工具，也不修改 DSH 核心。

## 功能

### 工作区与分支

- 显示当前分支、上游分支以及领先 / 落后的提交数。
- 打开分支菜单即可切换本地分支，或输入名称创建并切换新分支。
- 一键 **获取**、**拉取**、**推送**；最近提交可展开查看。
- 远程失败时在面板顶部给出中文提示：
  - **远程仓库认证失败**：提示检查 SSH key、credential helper 与远端地址，并附 Git 原始输出；
  - **无法连接远程仓库**：提示检查网络、代理与远端地址；
  - **推送被拒绝：远端有新的提交**：提示先拉取再推送。
- 插件不会弹出 Git 登录框（`GIT_TERMINAL_PROMPT=0`）；认证在终端里完成后回来重试即可。

### 更改列表

- 按 **合并冲突**、**暂存的更改**、**更改** 分组展示改动文件；支持逐个暂存 / 取消暂存，以及全部暂存 / 全部取消暂存。
- 可在 **平铺** 与 **目录树** 两种布局间切换，选择会被记住。
- 目录树会像 VS Code 的 Compact Folders 一样压缩只有一个子目录的路径，并把只含一个文件的目录合并成一行。例如：

  ```
  packages/notes-core/src/features/quick-capture/capture.js
  ```

- 文件状态用 VS Code 风格的字母徽标显示（`M` 修改、`A` 新增、`U` 冲突或未跟踪等）。

### 差异视图

![并排 diff、字符级高亮与差异导航](docs/screenshots/split-diff.webp)

- **并排 / 内联 / 原始** 三种查看方式，并排模式两侧都带行号。
- **字符级高亮**：对修改行的删除版与新增版逐字符比较（使用 jsdiff 的 Myers diff），只有真正变化的片段才会得到更深的红色 / 绿色背景。
- **完整文件** 开关：默认显示每个改动附近的 3 行上下文；打开后展示整个文件。选择会被记住。
- **↑ / ↓** 按钮：在当前文件的各个差异块之间快速跳转，到开头 / 末尾会循环；并排与内联模式都可用。
- **合并冲突**：把当前分支（`:2:`）与传入更改（`:3:`）作为正常 diff 对比，并在上方说明如何解决；Git 原始的 `--cc` 合并输出仍可在「原始」中查看。

![字符级高亮](docs/screenshots/inline-highlight.webp)

![合并冲突的并排 diff](docs/screenshots/conflict-split.webp)

### 文件预览

- **文件预览**：在面板内直接渲染 Markdown、常见图片与纯文本。
- **DSH 预览**：在 DSH 自带的文件预览页签中打开当前文件。
- 预览读取工作区文件；已删除的文件会给出提示。

![Markdown 预览](docs/screenshots/markdown-preview.webp)

![图片预览](docs/screenshots/image-preview.webp)

### 提交与放弃更改

- 在列表底部填写提交信息后提交暂存的更改；也支持 `⌘/Ctrl + Enter`。
- 未暂存的改动可以在确认后放弃：已跟踪文件从索引恢复，未跟踪文件会被删除。该操作不可恢复。
- 文件列表与状态会在页签可见时每 7 秒自动刷新；操作后也会刷新当前文件详情。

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
2. 打开右侧栏的「开始」页，点击 **Git 工作区** 卡片。
3. 面板会自动读取当前会话工作区的 Git 仓库；若工作区在更大的仓库子目录中，操作作用于包含它的那个仓库。
4. 点击文件查看 diff；用工具栏切换并排 / 内联 / 原始、完整文件、上一个 / 下一个差异。
5. 使用行内按钮暂存或取消暂存文件，填写提交信息提交；顶部按钮负责获取、拉取、推送。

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
| `index.js` | Host 半边：Git 操作与 `/dsh-git/*` HTTP API。 |
| `src/client.jsx` | 浏览器半边源码：页签类型、开始页卡片与 Git 面板。 |
| `client.js` | 由 `src/client.jsx` 生成的浏览器 bundle（含 jsdiff）。 |
| `scripts/build-client.js` | 用 esbuild 重新生成 `client.js`。 |
| `test/host.test.mjs` | Host 测试：基于临时仓库的 Git 操作与 HTTP 路由。 |
| `test/client.test.mjs` | Client 测试：diff 解析、字符级 diff、文件树构建等。 |
| `docs/screenshots/` | 用演示仓库（example-notes）生成的界面截图。 |
| `screenshots.json` | 提交给 dsh-market 的截图清单（仅使用演示仓库）。 |
| `locale/*.json` | 插件市场的标题与描述。 |
| `icon.svg` | 插件图标。 |

## 开发

```sh
npm install            # 安装 diff 与 esbuild
npm run build          # 从 src/client.jsx 生成 client.js
npm test               # 30 项 Node 测试
node --check index.js
```

Host 是标准的 Cordis 插件入口：`apply(ctx)` 注册前缀路由 `/dsh-git`，并用
`workspaceFiles.scopeOf(sessionId).workspaceRoot` 解析当前会话的工作区。

Client 通过 `sidebarRightTabs.register` 新增页签类型与「开始」页 guide 卡片，再通过
`slots.register` 渲染页签内容。状态与细节都在浏览器本地，除读取/修改 Git 仓库外不依赖
其他服务。字符级高亮使用 [jsdiff](https://github.com/kpdecker/jsdiff)（BSD-3-Clause）。

## 许可

[MIT](LICENSE)
