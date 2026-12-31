# Local Markdown Viewer

基于 Chrome **Manifest V3** 的本地 Markdown 阅读预览插件（当前 **V1.2**），仿 Typora **GitHub 浅色风格**。将本地 `.md` / `.markdown` / `.mkd` / `.mdown`（含大写扩展名）文件拖入 Chrome 或双击用 Chrome 打开，即可自动渲染预览。

## 功能范围

- **自动接管本地文件**：仅处理 `file://` 协议下的 `.md`、`.markdown`、`.mkd`、`.mdown` 及其大写变体，不干扰普通网页。
- **Typora GitHub 浅色排版**：居中阅读版心、舒适的中英文混排与行高、干净的标题/引用/列表/表格/代码块样式。
- **Markdown + GFM + 高亮**：支持表格、任务列表、删除线、自动链接、中英文标题锚点跳转、常见语言代码块语法高亮，并经 `DOMPurify` 安全过滤。
- **Mermaid 流程图（V1.1 新增）**：支持本地离线渲染 `mermaid` 代码块为 SVG 流程图（`securityLevel: 'strict'`），单个图表语法错误时自动降级为提示框并保留源码，不影响其他图表与正文。
- **轻量文档大纲与新版工具栏（V1.2 新增）**：左侧提供极简层级缩进大纲，支持平滑跳转、滚动联动高亮、宽屏常驻避让 / 窄屏抽屉收起；右上角升级为毛玻璃胶囊工具栏，包含大纲开关与分段式「阅读 / 源码」视图切换。
- **UTF-8 防乱码读取**：通过读取原始字节并用 `TextDecoder('utf-8')` 解码（自动剥离 UTF-8 BOM），避免无 BOM UTF-8 中文文件乱码。
- **本地资源支持**：支持相对路径本地图片与相对路径 `.md` 链接跳转；外部 `http(s)` 链接默认在新标签页打开。
- **打印友好**：通过 `@media print` 隐藏工具栏与大纲并优化分页，直接按 `Ctrl + P` 即可打印或存为 PDF。
- **权限引导**：首次安装若未开启「允许访问文件网址」，自动打开引导页并提供一键跳转设置页入口；点击扩展图标可随时查看状态。

> 当前版本仍保持轻量克制：不包含编辑功能、深色模式、数学公式、GBK/GB18030 兜底或远程脚本。

## 项目结构

```text
local-md-viewer/
├── public/
│   ├── manifest.json            # Chrome Manifest V3 清单
│   ├── preload.css              # document_start 防闪烁样式
│   └── icons/                   # 16 / 32 / 48 / 128 PNG 图标
├── src/
│   ├── background/index.ts      # Service Worker（首次安装引导、读取 file:// 字节）
│   ├── content/
│   │   ├── index.ts             # 内容脚本入口（渲染与视图切换）
│   │   ├── decoder.ts           # UTF-8 原始字节读取链路
│   │   ├── markdown.ts          # markdown-it + highlight.js + DOMPurify
│   │   ├── mermaid.ts           # Mermaid 流程图客户端渲染与错误降级
│   │   ├── outline.ts           # 左侧轻量文档大纲（层级缩进、滚动联动、自适应抽屉）
│   │   └── styles/github.css    # 仿 Typora GitHub 样式、大纲/工具栏与打印样式
│   ├── popup/
│   │   ├── main.ts              # 权限检测弹窗与引导页逻辑
│   │   └── style.css
│   └── types/
│       └── markdown-it-task-lists.d.ts
├── examples/
│   ├── demo.md                  # 综合验证示例文档（无 BOM UTF-8）
│   ├── linked.md                # 相对路径 .md 互跳测试页
│   └── assets/sample.svg        # 相对路径图片测试资源
├── popup.html                   # 弹窗/引导页 HTML 入口
├── vite.config.ts               # popup 与 background 构建配置
├── vite.content.config.ts       # Content Script 单文件 IIFE 构建配置
├── AGENTS.md                    # AI Agent 仓库协作规范
└── README.md                    # 项目说明文档
```

## 构建步骤

需要 Node.js 环境（使用 `npm`）：

```bash
npm install
npm run typecheck
npm run build
```

构建完成后，扩展产物会输出到 `dist/` 目录。

## Chrome 安装与开启权限

1. 打开 Chrome，在地址栏输入 `chrome://extensions` 并回车。
2. 打开右上角的 **「开发者模式」** 开关。
3. 点击左上角 **「加载已解压的扩展程序」**，选择本项目的 `dist` 目录（即 `D:\Twgdh\Git\local-md-viewer\dist`）。
4. 安装后会自动弹出引导页（若未弹出，可点击工具栏扩展图标）：
   - 点击 **「打开扩展设置页」**（或手动进入 `chrome://extensions` 点击本插件的 **「详情」**）。
   - 找到并开启 **「允许访问文件网址」**。
   - 返回引导页点击 **「重新检测」**，确认状态变为 **「已就绪」**。

## 验证清单

将 `examples/demo.md` 拖入 Chrome 或在地址栏打开 `file:///D:/Twgdh/Git/local-md-viewer/examples/demo.md`，逐项确认：

- [ ] 中文无乱码显示，标题与浏览器标签页名称为 `demo.md`
- [ ] GitHub 浅色排版清爽，无明显未渲染文本闪烁
- [ ] GFM 表格、对齐方式、只读任务列表、删除线、自动链接渲染正确
- [ ] TypeScript / JSON / Shell 代码块高亮正常，无语言代码块安全转义
- [ ] Mermaid 纵向/横向流程图（含中文与子图）正常渲染，语法错误代码块降级提示且不影响其他图表
- [ ] 页内中英文锚点跳转正常
- [ ] 相对路径图片 `./assets/sample.svg` 正常显示
- [ ] 点击 `./linked.md` 可正常跳转，并可跳回 `demo.md` 对应章节
- [ ] 左侧大纲宽屏默认展开、窄屏抽屉显示，层级缩进清晰，点击平滑跳转且滚动联动高亮正常
- [ ] 右上角毛玻璃胶囊工具栏可正常开关大纲，分段式「阅读 / 源码」切换清晰且源码模式自动隐藏大纲
- [ ] 按 `Ctrl + P` 打开打印预览，工具栏与大纲隐藏，标题与代码块分页合理
- [ ] 外部链接（如 GitHub）在新标签页打开
- [ ] `<img src="x" onerror="...">` 未触发脚本执行
