# Chrome Web Store 上架填表速查（V1.2.0）

登录 [Chrome Web Store 开发者信息中心](https://chrome.google.com/webstore/devconsole)，点击右上角 **「新增项（New Item）」**，按以下清单逐项上传与粘贴即可。

---

## 一、待上传文件清单

| 用途 | 文件路径 | 说明 |
| :--- | :--- | :--- |
| **扩展软件包** | `local-md-viewer-v1.2.0.zip` | 仓库根目录，`manifest.json` 已直接位于压缩包根目录 |
| **商店图标（必填）** | `public/icons/icon128.png` | `128×128` PNG |
| **截图 1：主界面与大纲** | `store-assets/01-overview.png` | `1280×800` PNG |
| **截图 2：Mermaid 与代码高亮** | `store-assets/02-mermaid-code.png` | `1280×800` PNG |
| **截图 3：原始源码视图** | `store-assets/03-source-view.png` | `1280×800` PNG |
| **截图 4：权限开启引导弹窗** | `store-assets/04-permission-guide.png` | `1280×800` PNG |

> 如需重新生成压缩包，执行 `npm run pack` 即可。

---

## 二、商品详情（Store listing）

- **推荐分类**：`工具（Tools）` 或 `工作效率（Workflow & Planning）`
- **默认语言**：`中文（简体）`（建议额外添加 `English` 语言版本以提升海外曝光与审核效率）

### 简体中文文案

**名称**（最多 75 字符）：
```text
Local Markdown Viewer
```

**简短说明 / Summary**（上限 132 字符，以下 79 字符）：
```text
离线预览本地 Markdown 文件（file://），仿 Typora GitHub 风格，支持 UTF-8 防乱码、代码高亮、Mermaid 与轻量大纲。
```

**详细说明 / Description**：
```text
Local Markdown Viewer 是一款轻量、纯净、完全离线运行的本地 Markdown 阅读预览插件，采用仿 Typora 的 GitHub 浅色排版风格。只需将本地 .md / .markdown / .mkd / .mdown 文件拖入 Chrome 或双击用 Chrome 打开，即可自动渲染。

【核心特性】
• 舒适排版：仿 Typora GitHub 浅色主题，860px 居中版心、优化中英文混排与行高，并针对打印 / 导出 PDF（Ctrl+P）做了分页优化。
• 完整 GFM 与代码高亮：支持表格、任务列表、删除线、自动链接、中英文标题锚点跳转，以及常见编程语言语法高亮。
• Mermaid 流程图：本地离线渲染 Mermaid 流程图为 SVG（strict 安全模式），单个图表语法错误时优雅降级提示并保留源码。
• 轻量文档大纲：左侧层级缩进大纲，支持平滑跳转、滚动联动高亮，宽屏自动展开避让、窄屏自动切换为抽屉收起。
• 分段式视图切换：右上角毛玻璃胶囊工具栏提供大纲开关与「阅读 / 源码」一键切换。
• 防中文乱码：通过读取原始字节并按 UTF-8 解码（自动剥离 UTF-8 BOM），解决无 BOM 中文文件在 Chrome 下的乱码问题。
• 本地资源与安全：支持相对路径本地图片与 .md 文件互跳，外部链接默认新标签页打开；全部 HTML 经过 DOMPurify 严格过滤。
• 100% 离线隐私安全：所有依赖本地打包，无远程脚本、无统计、不收集任何用户数据，且仅处理 file:// 本地文件，不干扰任何在线网页。

【重要：安装后开启步骤】
由于 Chrome 浏览器安全限制，安装完成后请按以下 3 步开启权限：
1. 点击浏览器工具栏上的插件图标，或访问 chrome://extensions 找到本扩展的「详情」。
2. 开启「允许访问文件网址」开关。
3. 将任意本地 .md 文件拖入 Chrome 即可自动渲染预览。

开源仓库与问题反馈：https://github.com/Oliver59/local-md-viewer
```

### English 文案（可选补充）

**Name**:
```text
Local Markdown Viewer
```

**Summary**（上限 132 字符，以下 118 字符）：
```text
Offline GitHub-style viewer for local file:// Markdown files with syntax highlighting, Mermaid flowcharts, and outline
```

**Description**:
```text
Local Markdown Viewer is a lightweight, 100% offline Chrome extension for reading local Markdown files with a clean, Typora-inspired GitHub light theme. Simply drag and drop any local .md, .markdown, .mkd, or .mdown file into Chrome to preview it instantly.

Key Features:
• Clean GitHub Light Theme: Comfortable 860px reading column, CJK/English typography, and print/PDF-friendly CSS (@media print).
• GFM & Syntax Highlighting: Tables, task lists, strikethrough, autolinks, heading anchor links, and local code highlighting.
• Mermaid Flowcharts: Offline SVG rendering in strict security mode, with graceful error fallback that preserves diagram source code.
• Lightweight Document Outline: Hierarchical left sidebar with smooth scrolling, scroll-spy active highlighting, and responsive drawer mode on narrow windows.
• Quick View Toggle: Minimal frosted-glass toolbar with an outline toggle and segmented Read / Source switch.
• UTF-8 Safe Decoding: Reads raw file bytes and decodes them as UTF-8 (auto-stripping UTF-8 BOM) to prevent garbled characters.
• Local Assets & Security: Supports relative local images and .md links; external links open in a new tab; HTML output is sanitized with DOMPurify.
• Privacy First: Fully offline with zero remote scripts, zero analytics, and zero data collection. Works strictly on file:// URLs and never touches online websites.

Important Setup Step After Installing:
Due to Chrome's security model, please enable local file access:
1. Open chrome://extensions (or click the extension icon to open the setup guide).
2. Click "Details" on Local Markdown Viewer and turn on "Allow access to file URLs".
3. Drag and drop any local .md file into Chrome to preview.

Source code & feedback: https://github.com/Oliver59/local-md-viewer
```

---

## 三、隐私权（Privacy practices）

### 单一用途说明（Single purpose description）

- 中文：
```text
仅用于在 Chrome 浏览器中离线阅读预览用户主动打开的本地 file:// Markdown 文件（支持 GFM、代码高亮、Mermaid 流程图与轻量目录大纲）。
```
- English（审核员通常优先看英文，推荐直接填这段或中英并列）：
```text
Exclusively provides offline, read-only rendering and preview for local file:// Markdown files opened by the user in Chrome (supporting GFM, syntax highlighting, Mermaid flowcharts, and a lightweight outline sidebar).
```

### 主机权限理由（Host permissions justification）

对应权限：`file:///*.md`, `file:///*.markdown`, `file:///*.mkd`, `file:///*.mdown`（含大写扩展名）

- 中文：
```text
仅用于自动接管用户主动打开的本地 Markdown 文件，通过 Service Worker 读取文件原始字节并按 UTF-8 解码，防止无 BOM 的 UTF-8 中文文档在 Chrome 默认纯文本预览下出现乱码。不匹配或访问任何 http:// 或 https:// 在线网站。
```
- English：
```text
Required solely to render local Markdown files opened by the user and to read raw bytes decoded as UTF-8 via the Service Worker, avoiding mojibake on UTF-8 files without BOM. It does not match or access any http:// or https:// websites.
```

### 远程代码与数据使用声明

- **您是否使用远程代码（Are you using remote code）**：选择 **「否，我未使用远程代码（No, I am not using remote code）」**。
- **数据使用披露（Data usage）**：**全部不勾选**（本扩展不收集、不使用、不传输任何用户数据）。
- **隐私政策链接（Privacy Policy URL）**：
  ```text
  https://github.com/Oliver59/local-md-viewer/blob/main/PRIVACY.md
  ```
  > 提醒：请确保已将根目录的 `PRIVACY.md` 提交并推送到 GitHub `main` 分支，再填写该链接，否则审核员打开会 404。

---

## 四、2 分钟提交流程 Checklist

- [ ] 确认 `PRIVACY.md` 已推送到 GitHub，浏览器可正常打开隐私政策链接。
- [ ] 在开发者后台点击 **「新增项」**，上传 `local-md-viewer-v1.2.0.zip`。
- [ ] 在 **「商品详情」** 上传 `icon128.png` 与 `store-assets/` 下的 4 张 `1280×800` 截图，粘贴名称、简短说明和详细说明。
- [ ] 在 **「隐私权」** 填写单一用途、主机权限理由、选「否，未使用远程代码」、全部数据项不勾选、填入隐私政策 URL。
- [ ] 在 **「分发范围」** 选择「公开」或「不公开列出」及目标国家/地区。
- [ ] 点击右上角 **「保存草稿」→「提交以供审核」**。
