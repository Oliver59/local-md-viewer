import 'highlight.js/styles/github.css';
import './styles/github.css';
import { readLocalMarkdown } from './decoder';
import { renderMarkdown } from './markdown';
import { renderMermaidDiagrams } from './mermaid';
import { createOutline } from './outline';

const SVG_NS = 'http://www.w3.org/2000/svg';
const WIDE_BREAKPOINT = 1180;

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

/**
 * 创建三行缩进式大纲图标
 */
function createOutlineIcon(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '14');
  svg.setAttribute('height', '14');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.5');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M2.5 4h11M5 8h8.5M5 12h6.5');
  svg.appendChild(path);

  return svg;
}

async function init(): Promise<void> {
  if (!isPlainLocalMarkdownPage()) {
    return;
  }

  const rawText = await readLocalMarkdown();
  const renderedHtml = renderMarkdown(rawText);

  ensureHeadMeta();
  document.title = getFileNameFromUrl();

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

  // 构建轻量悬浮胶囊工具栏（大纲开关 + 分段式「阅读 / 源码」切换）
  const toolbar = document.createElement('div');
  toolbar.id = 'lmv-toolbar';
  toolbar.setAttribute('role', 'toolbar');
  toolbar.setAttribute('aria-label', '阅读工具栏');

  const outlineBtn = document.createElement('button');
  outlineBtn.id = 'lmv-outline-btn';
  outlineBtn.className = 'lmv-tool-btn';
  outlineBtn.type = 'button';
  outlineBtn.setAttribute('aria-controls', 'lmv-outline');
  outlineBtn.setAttribute('aria-expanded', 'false');
  outlineBtn.title = '展开或收起文档大纲';

  const outlineLabel = document.createElement('span');
  outlineLabel.textContent = '大纲';
  outlineBtn.append(createOutlineIcon(), outlineLabel);

  const divider = document.createElement('span');
  divider.className = 'lmv-toolbar-divider';
  divider.setAttribute('aria-hidden', 'true');

  const segmented = document.createElement('div');
  segmented.className = 'lmv-segmented';
  segmented.setAttribute('role', 'group');
  segmented.setAttribute('aria-label', '视图切换');

  const readBtn = document.createElement('button');
  readBtn.id = 'lmv-mode-read';
  readBtn.className = 'lmv-seg-btn is-active';
  readBtn.type = 'button';
  readBtn.textContent = '阅读';
  readBtn.setAttribute('aria-pressed', 'true');

  const sourceBtn = document.createElement('button');
  sourceBtn.id = 'lmv-mode-source';
  sourceBtn.className = 'lmv-seg-btn';
  sourceBtn.type = 'button';
  sourceBtn.textContent = '源码';
  sourceBtn.setAttribute('aria-pressed', 'false');

  segmented.append(readBtn, sourceBtn);

  let showingSource = false;

  const syncOutlineButton = (open: boolean): void => {
    outlineBtn.classList.toggle('is-active', open);
    outlineBtn.setAttribute('aria-expanded', String(open));
  };

  const outline = createOutline(renderedArticle, syncOutlineButton);

  if (outline.hasHeadings) {
    toolbar.append(outlineBtn, divider, segmented);
  } else {
    toolbar.append(segmented);
  }

  const applyViewMode = (showSource: boolean): void => {
    if (showingSource === showSource) {
      return;
    }
    showingSource = showSource;

    renderedArticle.hidden = showingSource;
    sourcePre.hidden = !showingSource;

    readBtn.classList.toggle('is-active', !showingSource);
    readBtn.setAttribute('aria-pressed', String(!showingSource));
    sourceBtn.classList.toggle('is-active', showingSource);
    sourceBtn.setAttribute('aria-pressed', String(showingSource));

    if (outline.hasHeadings) {
      outlineBtn.hidden = showingSource;
      divider.hidden = showingSource;
      outline.setVisibleForMode(!showingSource);
    }
  };

  outlineBtn.addEventListener('click', () => {
    outline.toggle();
  });

  readBtn.addEventListener('click', () => {
    applyViewMode(false);
  });

  sourceBtn.addEventListener('click', () => {
    applyViewMode(true);
  });

  document.body.replaceChildren(outline.backdrop, outline.element, toolbar, app);
  document.body.classList.add('lmv-body');

  // 宽屏且有标题时默认展开大纲，窄屏默认收起避免遮挡正文
  if (outline.hasHeadings) {
    outline.setOpen(window.innerWidth >= WIDE_BREAKPOINT);
  }

  scrollToHashIfPresent();
  outline.refreshActive();

  // 必须在真实 DOM 挂载后再渲染 Mermaid，避免节点尺寸计算错误；
  // 渲染完成后重新校正锚点位置与大纲当前章节高亮。
  await renderMermaidDiagrams(renderedArticle);
  scrollToHashIfPresent();
  outline.refreshActive();
}

void init();
