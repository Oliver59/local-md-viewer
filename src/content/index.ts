import 'highlight.js/styles/github.css';
import './styles/github.css';
import { readLocalMarkdown } from './decoder';
import { renderMarkdown } from './markdown';
import { renderMermaidDiagrams } from './mermaid';

/**
 * 判断当前页面是否为 Chrome 默认渲染的本地纯文本 Markdown 页面
 */
function isPlainLocalMarkdownPage(): boolean {
  if (location.protocol !== 'file:') {
    return false;
  }

  if (document.contentType === 'text/plain' || document.contentType === 'text/markdown') {
    return true;
  }

  const children = document.body?.children;
  return Boolean(children && children.length === 1 && children[0].tagName === 'PRE');
}

/**
 * 从 file:// URL 中提取并解码文件名，作为页面标题
 */
function getFileNameFromUrl(): string {
  const pathPart = location.pathname;
  const lastSlash = pathPart.lastIndexOf('/');
  const rawName = lastSlash >= 0 ? pathPart.slice(lastSlash + 1) : pathPart;
  try {
    return decodeURIComponent(rawName) || 'Markdown 文档';
  } catch {
    return rawName || 'Markdown 文档';
  }
}

/**
 * 补齐 UTF-8 与响应式视口 meta 标签
 */
function ensureHeadMeta(): void {
  if (!document.head) {
    return;
  }

  if (!document.head.querySelector('meta[charset]')) {
    const charsetMeta = document.createElement('meta');
    charsetMeta.setAttribute('charset', 'utf-8');
    document.head.prepend(charsetMeta);
  }

  if (!document.head.querySelector('meta[name="viewport"]')) {
    const viewportMeta = document.createElement('meta');
    viewportMeta.name = 'viewport';
    viewportMeta.content = 'width=device-width, initial-scale=1';
    document.head.appendChild(viewportMeta);
  }
}

/**
 * 渲染完成后，若 URL 带有 #hash 锚点，自动滚动到对应标题元素
 */
function scrollToHashIfPresent(): void {
  if (!location.hash || location.hash.length <= 1) {
    return;
  }

  const rawHash = location.hash.slice(1);
  let decodedId = rawHash;
  try {
    decodedId = decodeURIComponent(rawHash);
  } catch {
    // 保持原始 hash 文本尝试查找
  }

  const target =
    document.getElementById(decodedId) ?? document.getElementById(rawHash);
  if (target) {
    target.scrollIntoView();
  }
}

async function init(): Promise<void> {
  if (!isPlainLocalMarkdownPage()) {
    return;
  }

  const rawText = await readLocalMarkdown();
  const renderedHtml = renderMarkdown(rawText);

  ensureHeadMeta();
  document.title = getFileNameFromUrl();

  // 清空浏览器默认纯文本 <pre> 节点，构建阅读容器
  const toolbar = document.createElement('div');
  toolbar.id = 'lmv-toolbar';

  const toggleButton = document.createElement('button');
  toggleButton.id = 'lmv-toggle-btn';
  toggleButton.type = 'button';
  toggleButton.textContent = '原始源码';
  toggleButton.setAttribute('aria-pressed', 'false');
  toolbar.appendChild(toggleButton);

  const app = document.createElement('main');
  app.id = 'lmv-app';

  const renderedArticle = document.createElement('article');
  renderedArticle.id = 'lmv-rendered';
  renderedArticle.className = 'markdown-body';
  renderedArticle.innerHTML = renderedHtml;

  const sourcePre = document.createElement('pre');
  sourcePre.id = 'lmv-source';
  sourcePre.className = 'lmv-source';
  sourcePre.hidden = true;
  sourcePre.textContent = rawText;

  app.append(renderedArticle, sourcePre);

  let showingSource = false;
  toggleButton.addEventListener('click', () => {
    showingSource = !showingSource;
    renderedArticle.hidden = showingSource;
    sourcePre.hidden = !showingSource;
    toggleButton.textContent = showingSource ? '渲染视图' : '原始源码';
    toggleButton.setAttribute('aria-pressed', String(showingSource));
  });

  document.body.replaceChildren(toolbar, app);
  document.body.classList.add('lmv-body');

  scrollToHashIfPresent();

  // 必须在真实 DOM 挂载后再渲染 Mermaid，避免节点尺寸计算错误；
  // 渲染完成后重新校正锚点滚动位置。
  await renderMermaidDiagrams(renderedArticle);
  scrollToHashIfPresent();
}

void init();
