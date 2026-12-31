const WIDE_BREAKPOINT = 1180;
const ACTIVE_OFFSET_PX = 108;
const BOTTOM_THRESHOLD_PX = 24;
const SVG_NS = 'http://www.w3.org/2000/svg';

interface OutlineEntry {
  id: string;
  heading: HTMLElement;
  link: HTMLAnchorElement;
}

export interface OutlineController {
  element: HTMLElement;
  backdrop: HTMLElement;
  hasHeadings: boolean;
  isOpen(): boolean;
  setOpen(open: boolean): void;
  toggle(): void;
  setVisibleForMode(visible: boolean): void;
  refreshActive(): void;
}

/**
 * 创建极简关闭图标（×）
 */
function createCloseIcon(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '14');
  svg.setAttribute('height', '14');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.6');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M4.5 4.5l7 7m0-7l-7 7');
  svg.appendChild(path);

  return svg;
}

/**
 * 构建轻量优雅的左侧文档大纲控制器。
 * 支持层级缩进、平滑跳转、滚动联动高亮、宽屏常驻避让与窄屏抽屉收起。
 */
export function createOutline(
  articleEl: HTMLElement,
  onStateChange?: (open: boolean) => void,
): OutlineController {
  const element = document.createElement('aside');
  element.id = 'lmv-outline';
  element.className = 'lmv-outline';
  element.setAttribute('aria-label', '文档大纲');

  const backdrop = document.createElement('div');
  backdrop.id = 'lmv-outline-backdrop';
  backdrop.className = 'lmv-outline-backdrop';
  backdrop.hidden = true;

  const headings = Array.from(
    articleEl.querySelectorAll<HTMLElement>('h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]'),
  ).filter((el) => Boolean(el.id && el.textContent?.trim()));

  if (headings.length === 0) {
    element.hidden = true;
    return {
      element,
      backdrop,
      hasHeadings: false,
      isOpen: () => false,
      setOpen: () => {},
      toggle: () => {},
      setVisibleForMode: () => {},
      refreshActive: () => {},
    };
  }

  // 计算文档内最小标题层级，用于归一化缩进深度（例如无 h1 时以 h2 为顶层）
  let minLevel = 6;
  for (const heading of headings) {
    const level = Number(heading.tagName.slice(1));
    if (level < minLevel) {
      minLevel = level;
    }
  }

  const header = document.createElement('div');
  header.className = 'lmv-outline-header';

  const title = document.createElement('span');
  title.className = 'lmv-outline-title';
  title.textContent = '大纲';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'lmv-outline-close';
  closeBtn.setAttribute('aria-label', '收起大纲');
  closeBtn.title = '收起大纲';
  closeBtn.appendChild(createCloseIcon());

  header.append(title, closeBtn);

  const nav = document.createElement('nav');
  nav.className = 'lmv-outline-nav';

  const list = document.createElement('ul');
  list.className = 'lmv-outline-list';

  const entries: OutlineEntry[] = [];
  let activeIndex = -1;
  let openState = false;
  let modeVisible = true;
  let rafId = 0;

  const isWideViewport = (): boolean => window.innerWidth >= WIDE_BREAKPOINT;

  /**
   * 仅在侧栏自身滚动容器内调整 scrollTop，避免 scrollIntoView 牵动主页面滚动
   */
  const ensureLinkVisibleInNav = (link: HTMLAnchorElement): void => {
    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const padding = 12;

    if (linkRect.top < navRect.top + padding) {
      nav.scrollTop -= navRect.top + padding - linkRect.top;
    } else if (linkRect.bottom > navRect.bottom - padding) {
      nav.scrollTop += linkRect.bottom - (navRect.bottom - padding);
    }
  };

  const applyActiveIndex = (nextIndex: number): void => {
    if (nextIndex === activeIndex || nextIndex < 0 || nextIndex >= entries.length) {
      return;
    }

    if (activeIndex >= 0 && entries[activeIndex]) {
      entries[activeIndex].link.classList.remove('is-active');
      entries[activeIndex].link.removeAttribute('aria-current');
    }

    activeIndex = nextIndex;
    const activeLink = entries[activeIndex].link;
    activeLink.classList.add('is-active');
    activeLink.setAttribute('aria-current', 'location');

    if (openState && modeVisible) {
      ensureLinkVisibleInNav(activeLink);
    }
  };

  const syncLayoutState = (): void => {
    const shouldShow = openState && modeVisible;
    element.classList.toggle('is-open', shouldShow);
    element.setAttribute('aria-hidden', String(!shouldShow));

    const wide = isWideViewport();
    document.body.classList.toggle('lmv-outline-open', shouldShow && wide);
    backdrop.hidden = !(shouldShow && !wide);
  };

  const setOpen = (open: boolean): void => {
    openState = open;
    syncLayoutState();
    onStateChange?.(openState);
    if (openState && modeVisible && activeIndex >= 0) {
      ensureLinkVisibleInNav(entries[activeIndex].link);
    }
  };

  const toggle = (): void => {
    setOpen(!openState);
  };

  const setVisibleForMode = (visible: boolean): void => {
    modeVisible = visible;
    syncLayoutState();
    if (visible) {
      scheduleActiveUpdate();
    }
  };

  const refreshActive = (): void => {
    if (!modeVisible || entries.length === 0) {
      return;
    }

    const scrollBottom = window.innerHeight + window.scrollY;
    const docHeight = document.documentElement.scrollHeight;
    if (docHeight > window.innerHeight && scrollBottom >= docHeight - BOTTOM_THRESHOLD_PX) {
      applyActiveIndex(entries.length - 1);
      return;
    }

    let candidate = 0;
    for (let i = 0; i < entries.length; i += 1) {
      const top = entries[i].heading.getBoundingClientRect().top;
      if (top <= ACTIVE_OFFSET_PX) {
        candidate = i;
      } else {
        break;
      }
    }

    applyActiveIndex(candidate);
  };

  const scheduleActiveUpdate = (): void => {
    if (rafId !== 0) {
      return;
    }
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      refreshActive();
    });
  };

  for (let i = 0; i < headings.length; i += 1) {
    const heading = headings[i];
    const id = heading.id;
    const text = heading.textContent?.trim() ?? '';
    const level = Number(heading.tagName.slice(1));
    const depth = Math.min(Math.max(level - minLevel, 0), 4);

    const item = document.createElement('li');
    item.className = 'lmv-outline-item';

    const link = document.createElement('a');
    link.className = `lmv-outline-link lmv-outline-depth-${depth}`;
    link.style.setProperty('--lmv-depth', String(depth));
    link.href = `#${encodeURIComponent(id)}`;
    link.textContent = text;
    link.title = text;

    link.addEventListener('click', (event) => {
      event.preventDefault();
      heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
      try {
        history.replaceState(null, '', `#${encodeURIComponent(id)}`);
      } catch {
        // file:// 下部分环境可能限制 replaceState，忽略即可
      }
      applyActiveIndex(i);
      if (!isWideViewport()) {
        setOpen(false);
      }
    });

    item.appendChild(link);
    list.appendChild(item);
    entries.push({ id, heading, link });
  }

  nav.appendChild(list);
  element.append(header, nav);

  closeBtn.addEventListener('click', () => {
    setOpen(false);
  });

  backdrop.addEventListener('click', () => {
    setOpen(false);
  });

  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && openState && modeVisible && !isWideViewport()) {
        setOpen(false);
      }
    },
    { passive: true },
  );

  window.addEventListener('scroll', scheduleActiveUpdate, { passive: true });
  window.addEventListener(
    'resize',
    () => {
      syncLayoutState();
      scheduleActiveUpdate();
    },
    { passive: true },
  );

  applyActiveIndex(0);

  return {
    element,
    backdrop,
    hasHeadings: true,
    isOpen: () => openState,
    setOpen,
    toggle,
    setVisibleForMode,
    refreshActive,
  };
}
