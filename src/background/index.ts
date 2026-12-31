/** 后台与内容脚本之间的消息协议定义 */
export interface FetchLocalFileRequest {
  type: 'FETCH_LOCAL_FILE';
  url: string;
}

export type FetchLocalFileResponse =
  | { ok: true; text: string }
  | { ok: false; error: string };

/**
 * 去除 URL 中的 #hash 片段，避免 fetch 请求异常
 */
function stripHash(rawUrl: string): string {
  const hashIndex = rawUrl.indexOf('#');
  return hashIndex >= 0 ? rawUrl.slice(0, hashIndex) : rawUrl;
}

// 首次安装时检测「允许访问文件网址」权限，未开启则自动打开引导页
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason !== 'install') {
    return;
  }

  try {
    const allowed = await chrome.extension.isAllowedFileSchemeAccess();
    if (!allowed) {
      await chrome.tabs.create({
        url: chrome.runtime.getURL('popup.html'),
      });
    }
  } catch (error) {
    console.warn('[Local Markdown Viewer] 检查文件访问权限失败:', error);
  }
});

// 代理读取本地 file:// 文件原始字节并按 UTF-8 解码，避免浏览器默认编码误判乱码
chrome.runtime.onMessage.addListener(
  (
    message: unknown,
    _sender,
    sendResponse: (response: FetchLocalFileResponse) => void,
  ) => {
    if (
      typeof message !== 'object' ||
      message === null ||
      (message as { type?: unknown }).type !== 'FETCH_LOCAL_FILE'
    ) {
      return false;
    }

    const rawUrl = (message as { url?: unknown }).url;
    if (typeof rawUrl !== 'string' || !rawUrl.startsWith('file://')) {
      sendResponse({ ok: false, error: '仅支持读取 file:// 协议的本地文件' });
      return false;
    }

    const cleanUrl = stripHash(rawUrl);

    fetch(cleanUrl)
      .then((response) => {
        if (!response.ok && response.status !== 0) {
          throw new Error(`HTTP 状态异常: ${response.status}`);
        }
        return response.arrayBuffer();
      })
      .then((buffer) => {
        // TextDecoder('utf-8') 默认自动剥离 UTF-8 BOM
        const text = new TextDecoder('utf-8').decode(buffer);
        sendResponse({ ok: true, text });
      })
      .catch((error: unknown) => {
        sendResponse({
          ok: false,
          error: error instanceof Error ? error.message : String(error),
        });
      });

    // 声明异步响应
    return true;
  },
);
