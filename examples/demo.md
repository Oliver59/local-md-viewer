# Local Markdown Viewer 示例文档

这是一份 **无 BOM UTF-8** 编码的中文示例文档，用于验证 Chrome 本地 `file://` Markdown 阅读插件的各项 V1 MVP 功能与边界场景。

## 快速跳转（锚点测试）

- 跳转到中文标题：[中英文混排与基础排版](#中英文混排与基础排版)
- 跳转到表格：[GFM 表格](#gfm-表格)
- 跳转到代码块：[代码块语法高亮](#代码块语法高亮)
- 跳转到流程图：[Mermaid 流程图](#mermaid-流程图)
- 跳转到相对文档：[打开 linked.md](./linked.md)
- 跳转到外部网页：[GitHub（应在新标签页打开）](https://github.com)

---

## 中英文混排与基础排版

现代技术文档经常混排中文、English、`inline code`、数字 `2026-12-31` 与链接。插件采用仿 Typora 的 GitHub 浅色风格，提供舒适的 `860px` 居中阅读版心与 `1.7` 行高。

你可以同时测试：**加粗**、*斜体*、***粗斜体***、~~删除线文本~~，以及自动识别的链接 https://developer.chrome.com/docs/extensions/mv3/。

快捷键示例：按 <kbd>Ctrl</kbd> + <kbd>P</kbd> 打开打印预览，右上角的「原始源码」按钮应自动隐藏。

> 这是一段一级引用文本，用于验证左边框、字色与段落间距。
>
> > 这是嵌套的二级引用文本，确保层级缩进清晰。

---

## 列表与任务列表

### 无序与有序列表

- 第一项内容
  - 子项 A：包含 `行内代码` 与 **重点文字**
  - 子项 B：另一段中文说明
- 第二项内容

1. 安装依赖 `npm install`
2. 执行构建 `npm run build`
3. 在 `chrome://extensions` 加载 `dist/` 目录并开启 **「允许访问文件网址」**

### GFM 任务列表

- [x] 支持本地 `file://` 自动接管（`.md` / `.markdown` / `.mkd` / `.mdown` 及大写变体）
- [x] 通过原始字节按 UTF-8 解码，避免中文乱码
- [x] 仿 Typora GitHub 浅色排版与 `@media print` 打印优化
- [x] 一键切换「原始源码 / 渲染视图」
- [ ] 待验证：在 Chrome 实际拖拽打开并确认视觉细节

---

## GFM 表格

| 功能模块 | 左对齐说明 | 居中状态 | 右对齐耗时 |
| :--- | :--- | :---: | ---: |
| Markdown 解析 | `markdown-it` + GFM 任务列表 | 已完成 | ~2 ms |
| 语法高亮 | `highlight.js/lib/common` 本地打包 | 已完成 | ~5 ms |
| 安全过滤 | `DOMPurify` XSS 净化 | 已完成 | ~1 ms |
| 编码读取 | 原始字节 UTF-8 解码（无 BOM） | 已完成 | ~1 ms |

---

## 代码块语法高亮

### TypeScript

```ts
export async function readText(url: string): Promise<string> {
  const response = await fetch(url);
  const buffer = await response.arrayBuffer();
  return new TextDecoder('utf-8').decode(buffer);
}
```

### JSON

```json
{
  "manifest_version": 3,
  "name": "Local Markdown Viewer",
  "version": "0.1.0"
}
```

### Shell

```bash
npm install
npm run typecheck && npm run build
```

### 无语言标识纯文本代码块

```
这里是一段没有指定语言的代码块，
用于确认回退转义逻辑正常：<script>alert('不应执行')</script>
```

---

## Mermaid 流程图

### 纵向流程图（含中文节点、分支与子图）

```mermaid
flowchart TD
    A[双击或拖入本地 .md 文件] --> B{已开启「允许访问文件网址」?}
    B -- 否 --> C[引导页提示开启权限]
    B -- 是 --> D[读取原始字节并按 UTF-8 解码]
    subgraph 渲染管道
        D --> E[markdown-it + GFM 解析]
        E --> F[highlight.js 代码高亮]
        E --> G[Mermaid 流程图渲染 SVG]
    end
    F --> H[DOMPurify 安全过滤并展示]
    G --> H
```

### 横向流程图

```mermaid
flowchart LR
    Source[Markdown 原文] --> Parse[解析与净化] --> View[GitHub 浅色阅读视图]
    View <--> Raw[原始源码视图]
```

### 语法错误降级测试

下面这段代码块刻意包含 Mermaid 语法错误，用于验证：页面应显示浅红色错误提示并保留源码，且**不应**影响上方两张正常流程图或其他正文。

```mermaid
flowchart TD
    A[起点] --> --> B[语法错误节点
```

---

## 本地图片与安全 HTML

下面引用相对路径本地图片 `./assets/sample.svg`：

![Local Markdown Viewer 示例图片](./assets/sample.svg)

下面测试 `<details>` 折叠标签与 XSS 过滤边界：

<details>
<summary>点击展开安全过滤验证说明</summary>
<p>正常的 HTML 标签（如 <code>&lt;details&gt;</code>、<code>&lt;kbd&gt;</code>）应保留并正确排版。</p>
</details>

<!-- 下面的危险标签会被 DOMPurify 过滤，不应弹窗或产生可点击脚本 -->
<img src="x" onerror="window.__xss_triggered = true" alt="" />

---

## 打印分页验证段落

以下段落用于测试在 Chrome 中按 <kbd>Ctrl</kbd>+<kbd>P</kbd> 导出 PDF 时的分页效果：标题不应孤悬在页尾（`break-after: avoid`），代码块、引用块、图片与表格行不应在页中截断（`break-inside: avoid`），且长代码行应自动换行避免被纸张边缘裁切。

> 打印提示：在 Chrome 打印对话框中将目标打印机设为「另存为 PDF」，建议关闭「页眉和页脚」以获得更干净的排版效果。

```text
这是一段较长的纯文本示例，用于在打印预览或窄窗口下验证自动换行是否生效：ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-abcdefghijklmnopqrstuvwxyz0123456789-中文长句子打印裁切测试。
```

### 页面结束标记

返回顶部：[Local Markdown Viewer 示例文档](#local-markdown-viewer-示例文档) · 前往另一篇文档：[linked.md](./linked.md)
