import mermaid from 'mermaid';

let mermaidInitialized = false;

/**
 * 惰性单次初始化 Mermaid（仅在文档确实包含 mermaid 代码块时调用）
 */
function ensureMermaidInitialized(): void {
  if (mermaidInitialized) {
    return;
  }
  mermaidInitialized = true;

  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'default',
    flowchart: {
      useMaxWidth: true,
      curve: 'basis',
    },
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
  });
}

/**
 * 清理 Mermaid 渲染失败时可能残留到 document.body 的临时错误节点
 */
function cleanupTempMermaidNodes(renderId: string): void {
  document.getElementById(renderId)?.remove();
  document.getElementById(`d${renderId}`)?.remove();
}

/**
 * 在已挂载到真实 DOM 的容器内查找并渲染所有 Mermaid 流程图代码块。
 * 单个图表语法错误时会保留源码并显示提示，不影响页面其他内容与其他正常图表。
 */
export async function renderMermaidDiagrams(container: HTMLElement): Promise<void> {
  const blocks = container.querySelectorAll<HTMLElement>('.lmv-mermaid[data-mermaid="true"]');
  if (blocks.length === 0) {
    return;
  }

  ensureMermaidInitialized();

  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];
    const source = block.querySelector('code')?.textContent?.trim() ?? '';
    if (!source) {
      continue;
    }

    const renderId = `lmv-mermaid-svg-${i}`;

    try {
      const { svg, bindFunctions } = await mermaid.render(renderId, source);
      const diagramEl = document.createElement('div');
      diagramEl.className = 'lmv-mermaid-diagram';
      // securityLevel: 'strict' 下 Mermaid 已使用内置 DOMPurify 对 SVG 完成安全净化
      diagramEl.innerHTML = svg;

      if (bindFunctions) {
        bindFunctions(diagramEl);
      }

      block.replaceChildren(diagramEl);
      block.classList.add('lmv-mermaid-rendered');
    } catch (error) {
      cleanupTempMermaidNodes(renderId);

      // 若已插入旧的错误提示则先移除，避免重复
      block.querySelector('.lmv-mermaid-error')?.remove();

      const errorBox = document.createElement('div');
      errorBox.className = 'lmv-mermaid-error';
      const message = error instanceof Error ? error.message : String(error);
      errorBox.textContent = `Mermaid 图表渲染失败：${message}`;
      block.prepend(errorBox);
    }
  }
}
