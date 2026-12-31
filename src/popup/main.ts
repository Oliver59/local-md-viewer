const statusBox = document.getElementById('status-box') as HTMLElement;
const statusBadge = document.getElementById('status-badge') as HTMLElement;
const statusText = document.getElementById('status-text') as HTMLElement;
const guideSection = document.getElementById('guide-section') as HTMLElement;
const readySection = document.getElementById('ready-section') as HTMLElement;
const openSettingsBtn = document.getElementById('open-settings-btn') as HTMLButtonElement;
const refreshBtn = document.getElementById('refresh-btn') as HTMLButtonElement;

/**
 * 更新界面上的权限状态与引导文案
 */
function updateUi(allowed: boolean): void {
  statusBox.classList.remove('is-ready', 'is-warn');

  if (allowed) {
    statusBox.classList.add('is-ready');
    statusBadge.textContent = '已就绪';
    statusText.textContent = '「允许访问文件网址」权限已开启，可以直接预览本地 Markdown 文件。';
    guideSection.hidden = true;
    readySection.hidden = false;
    return;
  }

  statusBox.classList.add('is-warn');
  statusBadge.textContent = '未开启权限';
  statusText.textContent = '尚未开启「允许访问文件网址」，插件暂时无法自动渲染本地 file:// 文档。';
  guideSection.hidden = false;
  readySection.hidden = true;
}

/**
 * 调用 Chrome 扩展 API 检测当前是否允许访问 file:// 协议地址
 */
async function checkFileAccess(): Promise<void> {
  try {
    const allowed = await chrome.extension.isAllowedFileSchemeAccess();
    updateUi(allowed);
  } catch (error) {
    statusBox.classList.remove('is-ready');
    statusBox.classList.add('is-warn');
    statusBadge.textContent = '检测失败';
    statusText.textContent = `无法检测文件访问权限：${error instanceof Error ? error.message : String(error)}`;
    guideSection.hidden = false;
    readySection.hidden = true;
  }
}

openSettingsBtn.addEventListener('click', () => {
  const settingsUrl = `chrome://extensions/?id=${chrome.runtime.id}`;
  void chrome.tabs.create({ url: settingsUrl });
});

refreshBtn.addEventListener('click', () => {
  void checkFileAccess();
});

// 从设置页切回本页面时自动刷新权限状态
window.addEventListener('focus', () => {
  void checkFileAccess();
});

void checkFileAccess();
