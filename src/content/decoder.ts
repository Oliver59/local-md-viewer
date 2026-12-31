/**
 * 去除 URL 中的 #hash 片段，避免请求地址包含锚点
 */
function stripHash(rawUrl: string): string {
  const hashIndex = rawUrl.indexOf('#');
  return hashIndex >= 0 ? rawUrl.slice(0, hashIndex) : rawUrl;
}

/**
 * 将原始字节数组按 UTF-8 解码为字符串（默认自动忽略 UTF-8 BOM）
 */
function decodeUtf8(buffer: ArrayBuffer): string {
  return new TextDecoder('utf-8').decode(buffer);
}

/**
 * 链路 1（首选）：通过 Service Worker fetch 读取本地 file:// 原始字节
 */
async function readViaBackground(url: string): Promise<string | null> {
  try {
    const response = (await chrome.runtime.sendMessage({
      type: 'FETCH_LOCAL_FILE',
      url,
    })) as { ok: true; text: string } | { ok: false; error: string } | undefined;

    if (response && response.ok && typeof response.text === 'string') {
      return response.text;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * 链路 2（备选）：内容脚本直接 fetch 当前 file:// 地址并按 UTF-8 解码
 */
async function readViaFetch(url: string): Promise<string | null> {
  try {
    const response = await fetch(url);
    if (!response.ok && response.status !== 0) {
      return null;
    }
    const buffer = await response.arrayBuffer();
    return decodeUtf8(buffer);
  } catch {
    return null;
  }
}

/**
 * 链路 3（备选）：使用 XMLHttpRequest 以 ArrayBuffer 形式读取并按 UTF-8 解码
 */
function readViaXhr(url: string): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', url, true);
      xhr.responseType = 'arraybuffer';
      xhr.onload = () => {
        if ((xhr.status === 0 || (xhr.status >= 200 && xhr.status < 300)) && xhr.response instanceof ArrayBuffer) {
          resolve(decodeUtf8(xhr.response));
          return;
        }
        resolve(null);
      };
      xhr.onerror = () => resolve(null);
      xhr.send();
    } catch {
      resolve(null);
    }
  });
}

/**
 * 读取当前本地 Markdown 文档原文，优先获取原始字节并使用 UTF-8 解码，
 * 避免 Chrome 将无 BOM 的 UTF-8 中文文件误按系统本地编码显示为乱码。
 */
export async function readLocalMarkdown(): Promise<string> {
  const cleanUrl = stripHash(location.href);

  const fromBackground = await readViaBackground(cleanUrl);
  if (fromBackground !== null) {
    return fromBackground;
  }

  const fromFetch = await readViaFetch(cleanUrl);
  if (fromFetch !== null) {
    return fromFetch;
  }

  const fromXhr = await readViaXhr(cleanUrl);
  if (fromXhr !== null) {
    return fromXhr;
  }

  // 最终兜底：读取浏览器已解析的 <pre> 文本
  return document.querySelector('pre')?.textContent ?? document.body?.textContent ?? '';
}
