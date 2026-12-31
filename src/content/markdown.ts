import DOMPurify from 'dompurify';
import hljs from 'highlight.js/lib/common';
import MarkdownIt from 'markdown-it';
import taskLists from 'markdown-it-task-lists';

const EXTERNAL_PROTOCOL_RE = /^https?:\/\//i;

/**
 * 将标题文本转换为 GitHub 风格的锚点 ID（保留中英文字符、数字与连字符）
 */
function slugifyHeading(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[\s]+/g, '-')
    .replace(/[^\p{L}\p{N}_-]+/gu, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * 极简标题锚点插件：为 h1–h6 生成唯一 id，支持文档内中英文标题锚点跳转
 */
function headingAnchorPlugin(md: MarkdownIt): void {
  md.core.ruler.push('lmv_heading_anchor', (state) => {
    const usedIds = new Map<string, number>();

    for (let i = 0; i < state.tokens.length; i += 1) {
      const token = state.tokens[i];
      if (token.type !== 'heading_open') {
        continue;
      }

      const inlineToken = state.tokens[i + 1];
      if (!inlineToken || inlineToken.type !== 'inline') {
        continue;
      }

      const baseSlug = slugifyHeading(inlineToken.content) || 'section';
      const count = usedIds.get(baseSlug) ?? 0;
      usedIds.set(baseSlug, count + 1);

      const finalId = count === 0 ? baseSlug : `${baseSlug}-${count}`;
      token.attrSet('id', finalId);
    }
  });
}

/**
 * 链接处理插件：外部 http/https 链接默认在新标签页打开，保留相对路径与锚点原样跳转
 */
function externalLinkPlugin(md: MarkdownIt): void {
  const defaultRender =
    md.renderer.rules.link_open ??
    ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));

  md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
    const token = tokens[idx];
    const href = token.attrGet('href') ?? '';

    if (EXTERNAL_PROTOCOL_RE.test(href)) {
      token.attrSet('target', '_blank');
      token.attrSet('rel', 'noopener noreferrer');
    }

    return defaultRender(tokens, idx, options, env, self);
  };
}

/**
 * Mermaid 围栏代码块插件：识别 ```mermaid 代码块并输出安全占位容器，
 * 避免被 highlight.js 当作普通代码高亮，后续由 mermaid.ts 在真实 DOM 中渲染为 SVG。
 */
function mermaidFencePlugin(md: MarkdownIt): void {
  const defaultFence =
    md.renderer.rules.fence ??
    ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));

  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const token = tokens[idx];
    const lang = token.info.trim().split(/\s+/)[0].toLowerCase();

    if (lang === 'mermaid') {
      const escapedCode = md.utils.escapeHtml(token.content);
      return `<div class="lmv-mermaid" data-mermaid="true"><pre class="lmv-mermaid-source"><code>${escapedCode}</code></pre></div>\n`;
    }

    return defaultFence(tokens, idx, options, env, self);
  };
}

// 仅允许任务列表使用的只读 <input type="checkbox">，移除其他所有 <input> 标签
let sanitizeHookRegistered = false;
function ensureSanitizeHook(): void {
  if (sanitizeHookRegistered) {
    return;
  }
  sanitizeHookRegistered = true;

  DOMPurify.addHook('uponSanitizeElement', (node) => {
    if (node.nodeName !== 'INPUT') {
      return;
    }

    const inputEl = node as HTMLInputElement;
    if (inputEl.getAttribute('type')?.toLowerCase() !== 'checkbox') {
      inputEl.parentNode?.removeChild(inputEl);
      return;
    }

    inputEl.setAttribute('disabled', '');
    inputEl.removeAttribute('name');
    inputEl.removeAttribute('value');
  });
}

function createMarkdownRenderer(): MarkdownIt {
  const md: MarkdownIt = new MarkdownIt({
    html: true,
    linkify: true,
    typographer: false,
    breaks: false,
    highlight(code: string, lang: string): string {
      const normalizedLang = lang.trim().split(/\s+/)[0].toLowerCase();
      if (normalizedLang && hljs.getLanguage(normalizedLang)) {
        try {
          const highlighted = hljs.highlight(code, {
            language: normalizedLang,
            ignoreIllegals: true,
          }).value;
          return `<pre><code class="hljs language-${md.utils.escapeHtml(normalizedLang)}">${highlighted}</code></pre>`;
        } catch {
          // 高亮异常时回退为转义后的纯文本代码块
        }
      }

      return `<pre><code class="hljs">${md.utils.escapeHtml(code)}</code></pre>`;
    },
  });

  md.use(taskLists, { enabled: false, label: true });
  md.use(headingAnchorPlugin);
  md.use(externalLinkPlugin);
  md.use(mermaidFencePlugin);

  return md;
}

const markdownRenderer = createMarkdownRenderer();

/**
 * 将 Markdown 文本解析为安全净化的 HTML 字符串
 */
export function renderMarkdown(source: string): string {
  ensureSanitizeHook();

  const rawHtml = markdownRenderer.render(source);
  return DOMPurify.sanitize(rawHtml, {
    USE_PROFILES: { html: true },
    ADD_TAGS: ['input'],
    ADD_ATTR: ['target', 'rel', 'checked', 'disabled', 'type', 'data-mermaid'],
    // 允许 http/https/mailto/file、相对路径与页内 # 锚点
    ALLOWED_URI_REGEXP:
      /^(?:(?:(?:f|ht)tps?|mailto|file):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i,
  });
}
