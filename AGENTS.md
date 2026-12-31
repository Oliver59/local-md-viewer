# AGENTS.md

本文件为 AI Agent 在 `local-md-viewer` 仓库中的协作与工程规范说明。

## 项目定位与范围

- 本项目是一个基于 Chrome **Manifest V3** 的本地 Markdown 阅读预览插件，视觉风格仿 Typora **GitHub 浅色主题**。
- 仅接管 `file://` 协议下的 `.md`、`.markdown`、`.mkd`、`.mdown`（含大写扩展名）本地文件，不处理在线网页链接。
- 纯阅读定位，不包含编辑功能。

## 技术栈与硬性约束

- **包管理器**：统一使用 `npm`，不要提交 `pnpm-lock.yaml` 或 `yarn.lock`。
- **语言与构建**：`TypeScript`（严格模式）+ `Vite` 双阶段构建，无重型前端框架。
- **MV3 合规与离线打包**：所有解析、高亮、净化等依赖必须 100% 本地打包进 `dist/`，严禁加载远程 CDN 或外部脚本。
- **Content Script 打包格式**：`dist/content.js` 必须通过 `vite.content.config.ts` 打包为单文件 **IIFE**（不得含顶层 `import` / `export`），样式统一输出为 `dist/content.css`，避免 `file://` 页面加载 ESM 报错。
- **Chrome UTF-8 扩展校验兼容**：`vite.config.ts` 与 `vite.content.config.ts` 必须保留 `esbuild: { charset: 'ascii' }`，防止依赖（如 `mermaid`）中的 Unicode 非字符（如 `U+FDD0`）被压缩为原始字节后触发 Chromium `base::IsStringUTF8()` 报错导致无法加载扩展。
- **防乱码解码**：必须通过原始字节读取并按 `UTF-8` 解码（自动剥离 UTF-8 BOM），不得仅依赖浏览器默认 `<pre>` 解码；当前版本不做 GBK/GB18030 回退。
- **安全过滤**：Markdown 渲染后的 HTML 必须经过 `DOMPurify` 严格净化，仅放行任务列表所需的只读 `<input type="checkbox">`；外部 `http(s)` 链接默认添加 `target="_blank" rel="noopener noreferrer"`。
- **语言规范**：自然语言文档、说明、面向用户的界面文案与代码注释主要使用简体中文。

## 目录结构与模块职责

```text
local-md-viewer/
├── public/
│   ├── manifest.json            # Chrome Manifest V3 清单
│   ├── preload.css              # document_start 防闪烁样式（含 500ms 兜底恢复）
│   └── icons/                   # 16 / 32 / 48 / 128 PNG 扩展图标
├── src/
│   ├── background/index.ts      # Service Worker：首次安装引导、代理读取 file:// 字节
│   ├── content/
│   │   ├── index.ts             # 内容脚本入口：DOM 挂载、标题设置、视图切换、锚点滚动
│   │   ├── decoder.ts           # 三级 UTF-8 原始字节读取链路（SW → fetch → XHR → <pre>）
│   │   ├── markdown.ts          # markdown-it + task-lists + highlight.js + DOMPurify + Mermaid 占位
│   │   ├── mermaid.ts           # Mermaid 流程图渲染（真实 DOM 挂载后调用、strict 模式与错误降级）
│   │   ├── outline.ts           # 左侧轻量文档大纲（层级归一化、滚动联动、宽窄屏自适应）
│   │   └── styles/github.css    # 仿 Typora GitHub 浅色排版、大纲/工具栏与 @media print 样式
│   ├── popup/
│   │   ├── main.ts              # 权限状态检测弹窗与首次安装引导页逻辑
│   │   └── style.css
│   └── types/
│       └── markdown-it-task-lists.d.ts
├── examples/                    # 无 BOM UTF-8 本地验证文档与图片资源
├── popup.html                   # 弹窗/引导页入口 HTML
├── vite.config.ts               # popup.html 与 background.js 构建配置
├── vite.content.config.ts       # Content Script 单文件 IIFE 构建配置
├── AGENTS.md                    # AI Agent 仓库协作规范
└── README.md                    # 项目说明、构建、安装与验证清单
```

## 常用开发与验证命令

```bash
# 安装依赖
npm install

# TypeScript 类型检查
npm run typecheck

# 双阶段构建输出到 dist/
npm run build
```

每次修改代码后至少确认以下要点：

1. `npm run typecheck` 与 `npm run build` 均退出码为 `0`。
2. `dist/` 产物齐全（`manifest.json`、`preload.css`、`background.js`、`content.js`、`content.css`、`popup.html`、`icons/`）。
3. `dist/content.js` 不包含顶层 `import` / `export` 语句，且 `dist/` 内无远程 CDN 引用。
4. `dist/` 下所有 JS / CSS / HTML / JSON 文件均为合法 UTF-8，且不含 Unicode 非字符（`U+FDD0`–`U+FDEF`、`U+xxFFFE`/`U+xxFFFF`）与 NUL 字节（JS 字符串字面量通过 `esbuild: { charset: 'ascii' }` 转义为 ASCII）。
5. `examples/*.md` 保持无 BOM 的 UTF-8 编码（文件头不含 `0xEF 0xBB 0xBF`）。

## 协作与演进原则

- 保持轻量克制：不擅自添加需求未明确要求的功能（如编辑模式、深色主题、打印按钮、代码复制按钮等）。
- 修改 `public/manifest.json` 时同步核对 `host_permissions` 与 `content_scripts.matches` 的后缀列表保持一致。
- 不要提交 `dist/`、`node_modules/` 等构建产物或本地临时文件。
- 未经用户明确要求，不要在改动完成后擅自执行 `git commit` 或 `git push`。
