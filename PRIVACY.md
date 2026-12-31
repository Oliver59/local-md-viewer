# 隐私政策 / Privacy Policy

**最后更新 / Last Updated:** 2026-12-31  
**适用扩展 / Extension:** Local Markdown Viewer

---

## 简体中文

**Local Markdown Viewer** 是一款 100% 本地离线运行的 Chrome 浏览器扩展，尊重并严格保护您的隐私。

1. **不收集任何用户数据**  
   本扩展不收集、不存储、不传输、不出售任何个人信息、文件内容、浏览历史或使用统计数据。
2. **完全离线运行**  
   所有 Markdown 解析、语法高亮、安全过滤与 Mermaid 流程图渲染依赖均已本地打包在扩展内，不加载任何远程脚本、CDN 或第三方统计服务，也不会向任何外部服务器发起网络请求。
3. **权限使用说明（`file://` 主机权限）**  
   扩展请求的 `file:///*.md`、`file:///*.markdown`、`file:///*.mkd`、`file:///*.mdown`（含大写扩展名）权限仅用于在本地浏览器中渲染您主动打开的本地 Markdown 文档，并通过 Service Worker 读取原始字节后按 UTF-8 解码，避免无 BOM 的 UTF-8 中文文档乱码。扩展不会匹配或访问任何 `http://` 或 `https://` 在线网站。
4. **开源与联系**  
   本项目代码完全开源，如有疑问或反馈，请访问 GitHub 仓库提交 Issue：  
   https://github.com/Oliver59/local-md-viewer

---

## English

**Local Markdown Viewer** is a 100% offline Chrome extension designed to respect and protect your privacy.

1. **No Data Collection**  
   This extension does not collect, store, transmit, or sell any personal information, file contents, browsing history, or usage analytics.
2. **Fully Offline**  
   All dependencies (Markdown parsing, syntax highlighting, HTML sanitization, and Mermaid diagram rendering) are bundled locally inside the extension. It does not load remote scripts, CDNs, or analytics, and it never sends network requests to external servers.
3. **Permission Usage (`file://` Host Permissions)**  
   The requested host permissions (`file:///*.md`, `file:///*.markdown`, `file:///*.mkd`, `file:///*.mdown`, including uppercase variants) are used solely to render local Markdown files that you open in Chrome and to read raw bytes decoded as UTF-8 to prevent mojibake on UTF-8 files without BOM. The extension does not match or access any `http://` or `https://` websites.
4. **Open Source & Contact**  
   This project is open source. For questions or feedback, please open an issue at:  
   https://github.com/Oliver59/local-md-viewer
