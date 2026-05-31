import { app, BrowserWindow, session } from 'electron'
import path from 'node:path'
import { getSqlite } from './database'
import { setToolbarParentWindow } from '../ipc/toolbar'
import type { CreationBrowserProfile } from '../../src/types'

const browserWindows = new Map<string, BrowserWindow>()

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj))
}

export function getBrowserProfiles(): CreationBrowserProfile[] {
  const db = getSqlite()
  const result = db
    .prepare(
      'SELECT id, name, created_at as createdAt, updated_at as updatedAt FROM creation_browser_profiles ORDER BY created_at DESC'
    )
    .all() as CreationBrowserProfile[]
  return deepClone(result)
}

export function createBrowserProfile(name: string): CreationBrowserProfile {
  const db = getSqlite()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()

  db.prepare(
    'INSERT INTO creation_browser_profiles (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)'
  ).run(id, name, now, now)

  const result = getBrowserProfile(id)!
  return deepClone(result)
}

function getBrowserProfile(id: string): CreationBrowserProfile | undefined {
  const db = getSqlite()
  const result = db
    .prepare(
      'SELECT id, name, created_at as createdAt, updated_at as updatedAt FROM creation_browser_profiles WHERE id = ?'
    )
    .get(id) as CreationBrowserProfile | undefined
  return result ? deepClone(result) : undefined
}

export function updateBrowserProfile(id: string, name: string): CreationBrowserProfile {
  const db = getSqlite()
  const now = new Date().toISOString()

  db.prepare(
    'UPDATE creation_browser_profiles SET name = ?, updated_at = ? WHERE id = ?'
  ).run(name, now, id)

  const result = getBrowserProfile(id)!
  return deepClone(result)
}

export function deleteBrowserProfile(id: string): void {
  const db = getSqlite()
  db.prepare('DELETE FROM creation_accounts WHERE profile_id = ?').run(id)
  db.prepare('DELETE FROM creation_browser_profiles WHERE id = ?').run(id)
  const keysToClose = Array.from(browserWindows.keys()).filter(key => key.startsWith(`${id}:`))
  for (const key of keysToClose) {
    browserWindows.get(key)?.close()
    browserWindows.delete(key)
  }
}

function injectToolbar(win: BrowserWindow) {
  win.webContents.on('did-finish-load', async () => {
    try {
      await win.webContents.executeJavaScript(`
(() => {
  const state = {
    currentProjectId: null,
    currentCategoryId: null,
    isCollapsed: false,
    currentPage: 1,
    pageSize: 6,
    previewAsset: null,
  };
  const api = window.toolbarApi || window.api;
  if (!api) {
    console.error('[Toolbar] CRITICAL: Neither window.toolbarApi nor window.api is available!');
  }

  function unwrapIpcResult(r) {
    if (r && r.success && r.data !== undefined) return r.data;
    if (r && r.error) throw new Error(r.error.message || 'IPC error');
    return r;
  }

  const css = \`
#ai-toolbar-root {
  position: fixed;
  top: 0;
  right: 0;
  width: 360px;
  height: 100vh;
  z-index: 2147483646;
  background: #ffffff;
  border-left: 1px solid #e2e8f0;
  box-shadow: -4px 0 20px rgba(0,0,0,0.08);
  display: flex;
  flex-direction: column;
  font-family: "Inter", "SF Pro Display", "Segoe UI", system-ui, sans-serif;
  font-size: 13px;
  color: #0f172a;
  user-select: none;
  overflow: hidden;
  transition: width 0.3s ease;
}
@media (prefers-color-scheme: dark) {
  #ai-toolbar-root {
    background: #0f172a;
    border-left-color: #334155;
    color: #f8fafc;
  }
}
#ai-toolbar-root.collapsed {
  width: 0px !important;
  min-width: 0px !important;
  background: transparent !important;
  border-left: none !important;
  box-shadow: none !important;
  overflow: hidden !important;
}
.at-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-bottom: 1px solid var(--tv-border, #e2e8f0);
  background: var(--tv-surface, #f8fafc);
  flex-shrink: 0;
}
@media (prefers-color-scheme: dark) {
  .at-header {
    background: #1e293b;
    border-bottom-color: #334155;
  }
}
.at-title {
  font-weight: 700;
  font-size: 14px;
}
.at-toggle {
  background: none;
  border: 1px solid var(--tv-border, #e2e8f0);
  border-radius: 6px;
  padding: 4px 10px;
  font-size: 14px;
  cursor: pointer;
  color: var(--tv-text-secondary, #475569);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
}
.at-toggle:hover {
  background: var(--tv-surface-raised, #f1f5f9);
}
@media (prefers-color-scheme: dark) {
  .at-toggle {
    border-color: #334155;
    color: #94a3b8;
  }
  .at-toggle:hover {
    background: #334155;
  }
}
.at-project {
  padding: 8px 12px;
  border-bottom: 1px solid var(--tv-border, #e2e8f0);
  flex-shrink: 0;
}
.at-category {
  padding: 0 12px 8px 12px;
  border-bottom: 1px solid var(--tv-border, #e2e8f0);
  flex-shrink: 0;
}
@media (prefers-color-scheme: dark) {
  .at-project {
    border-bottom-color: #334155;
  }
  .at-category {
    border-bottom-color: #334155;
  }
}
.at-select {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--tv-border, #e2e8f0);
  border-radius: 8px;
  background: var(--tv-surface, #f8fafc);
  color: var(--tv-text, #0f172a);
  font-size: 13px;
  cursor: pointer;
}
@media (prefers-color-scheme: dark) {
  .at-select {
    background: #1e293b;
    border-color: #334155;
    color: #f8fafc;
  }
}
.at-search {
  padding: 8px 12px;
  border-bottom: 1px solid var(--tv-border, #e2e8f0);
  flex-shrink: 0;
}
@media (prefers-color-scheme: dark) {
  .at-search {
    border-bottom-color: #334155;
  }
}
.at-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid var(--tv-border, #e2e8f0);
  border-radius: 8px;
  background: var(--tv-surface, #f8fafc);
  color: var(--tv-text, #0f172a);
  font-size: 13px;
  box-sizing: border-box;
}
@media (prefers-color-scheme: dark) {
  .at-input {
    background: #1e293b;
    border-color: #334155;
    color: #f8fafc;
  }
}
.at-tabs {
  display: flex;
  border-bottom: 1px solid var(--tv-border, #e2e8f0);
  background: var(--tv-surface, #f8fafc);
  flex-shrink: 0;
}
@media (prefers-color-scheme: dark) {
  .at-tabs {
    background: #1e293b;
    border-bottom-color: #334155;
  }
}
.at-tab {
  flex: 1;
  padding: 10px 4px;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  color: var(--tv-text-secondary, #475569);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.at-tab.active {
  color: #6366f1;
  border-bottom-color: #6366f1;
}
.at-panel {
  flex: 1;
  overflow-y: auto;
  padding: 8px 12px;
}
.at-empty {
  text-align: center;
  color: #94a3b8;
  padding: 32px 16px;
  font-size: 13px;
}
.at-cat {
  margin-bottom: 12px;
}
.at-cat-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  padding: 6px 0;
}
.at-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.at-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.at-card {
  padding: 10px 12px;
  background: var(--tv-surface, #f8fafc);
  border: 1px solid var(--tv-border, #e2e8f0);
  border-radius: 10px;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}
.at-card:hover {
  border-color: #6366f1;
}
@media (prefers-color-scheme: dark) {
  .at-card {
    background: #1e293b;
    border-color: #334155;
  }
}
.at-card-title {
  font-weight: 600;
  font-size: 13px;
  color: var(--tv-text, #0f172a);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
@media (prefers-color-scheme: dark) {
  .at-card-title {
    color: #f8fafc;
  }
}
.at-card-preview {
  font-size: 12px;
  color: #94a3b8;
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.at-card-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #94a3b8;
  margin-top: 2px;
}
.at-badge {
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
}
.at-actions {
  display: flex;
  gap: 4px;
  margin-top: 6px;
}
.at-btn {
  padding: 4px 10px;
  border: none;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.2s;
}
.at-btn:hover {
  opacity: 0.8;
}
.at-btn.copy {
  background: #eef2ff;
  color: #6366f1;
}
.at-btn.create {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
}
.at-btn.preview {
  background: #f0fdf4;
  color: #10b981;
}
.at-grid {
  display: grid;
  grid-template-columns: repeat(3,1fr);
  gap: 8px;
}
.at-platform {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 4px;
  background: var(--tv-surface, #f8fafc);
  border: 1px solid var(--tv-border, #e2e8f0);
  border-radius: 8px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
}
.at-platform:hover {
  border-color: #6366f1;
  background: #eef2ff;
}
@media (prefers-color-scheme: dark) {
  .at-platform {
    background: #1e293b;
    border-color: #334155;
  }
  .at-platform:hover {
    border-color: #6366f1;
    background: #1e1b4b;
  }
}
.at-platform-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 14px;
}
.at-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 0;
  border-top: 1px solid var(--tv-border, #e2e8f0);
  flex-shrink: 0;
}
.at-page-btn {
  padding: 4px 12px;
  border: 1px solid var(--tv-border, #e2e8f0);
  border-radius: 6px;
  background: var(--tv-surface, #f8fafc);
  color: var(--tv-text, #0f172a);
  font-size: 12px;
  cursor: pointer;
}
.at-page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.at-page-info {
  font-size: 12px;
  color: #94a3b8;
}
#ai-toast {
  position: fixed;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  z-index: 2147483647;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  opacity: 0;
  transition: all 0.2s ease;
}
#ai-toast.show {
  opacity: 1;
}
#ai-toast.success {
  background: #10b981;
  color: white;
}
#ai-toast.error {
  background: #ef4444;
  color: white;
}
#ai-preview-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: 2147483647;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
#ai-preview-modal.hidden {
  display: none;
}
.at-preview-content {
  background: #0f172a;
  border-radius: 12px;
  max-width: 90vw;
  max-height: 90vh;
  overflow: auto;
  position: relative;
}
.at-preview-close {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  font-size: 20px;
  cursor: pointer;
  z-index: 1;
}
.at-preview-close:hover {
  background: rgba(0, 0, 0, 0.7);
}
.at-preview-body {
  padding: 20px;
}
.at-preview-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #0f172a;
}
@media (prefers-color-scheme: dark) {
  .at-preview-title {
    color: #f8fafc;
  }
}
.at-preview-media {
  max-width: 100%;
  max-height: 60vh;
  border-radius: 8px;
  display: block;
  margin: 0 auto;
}
.at-preview-actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
  justify-content: flex-end;
}
.at-collapse-button {
  position: fixed;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
  font-weight: bold;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
  transition: all 0.2s ease;
  z-index: 2147483647;
}
.at-collapse-button:hover {
  transform: translateY(-50%) scale(1.1);
  box-shadow: 0 6px 20px rgba(99, 102, 241, 0.6);
}
.at-collapse-button:active {
  transform: translateY(-50%) scale(0.95);
}
@keyframes at-ripple {
  0% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.4); }
  100% { box-shadow: 0 0 0 20px rgba(99, 102, 241, 0); }
}
.at-collapse-button::before,
.at-collapse-button::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  animation: at-ripple 2.5s ease-out infinite;
  pointer-events: none;
}
.at-collapse-button::after {
  animation-delay: 1.25s;
}
#ai-toolbar-root ::-webkit-scrollbar { width: 6px; }
#ai-toolbar-root ::-webkit-scrollbar-track { background: transparent; }
#ai-toolbar-root ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
#ai-toolbar-root ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
@media (prefers-color-scheme: dark) {
  #ai-toolbar-root ::-webkit-scrollbar-thumb { background: #475569; }
  #ai-toolbar-root ::-webkit-scrollbar-thumb:hover { background: #64748b; }
}
\`;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'ai-toolbar-root';
  document.body.appendChild(root);

  const toast = document.createElement('div');
  toast.id = 'ai-toast';
  document.body.appendChild(toast);

  const previewModal = document.createElement('div');
  previewModal.id = 'ai-preview-modal';
  previewModal.className = 'hidden';
  document.body.appendChild(previewModal);

  const collapseBtn = document.createElement('button');
  collapseBtn.className = 'at-collapse-button';
  collapseBtn.style.display = 'none';
  collapseBtn.innerHTML = '◀';
  collapseBtn.dataset.action = 'toggle';
  document.body.appendChild(collapseBtn);

  function showToast(msg, type = 'success') {
    toast.textContent = msg;
    toast.className = type + ' show';
    setTimeout(() => { toast.className = type; }, 1800);
  }

  async function copyText(t) {
    try {
      unwrapIpcResult(await api.clipboard.writeText(t));
      showToast('已复制');
    } catch { showToast('复制失败', 'error'); }
  }

  async function quickCreate(t) {
    try {
      unwrapIpcResult(await api.toolbar.fillPlatformInput(t));
      showToast('已填充');
    } catch { showToast('填充失败', 'error'); }
  }

  async function handleCopyPrompt(promptId) {
    try {
      const prompt = unwrapIpcResult(await api.prompt.getById(promptId));
      const versions = unwrapIpcResult(await api.version.list(promptId));
      if (versions && versions.length > 0) {
        await copyText(versions[0].content || '');
      } else if (prompt && prompt.content) {
        await copyText(prompt.content);
      } else {
        showToast('暂无内容', 'error');
      }
    } catch (e) {
      showToast('复制失败', 'error');
    }
  }

  async function handleCreatePrompt(promptId) {
    try {
      const prompt = unwrapIpcResult(await api.prompt.getById(promptId));
      const versions = unwrapIpcResult(await api.version.list(promptId));
      let content = '';
      if (versions && versions.length > 0) {
        content = versions[0].content || '';
      } else if (prompt && prompt.content) {
        content = prompt.content;
      } else if (prompt && prompt.name) {
        content = prompt.name;
      }
      if (content) {
        await quickCreate(content);
      } else {
        showToast('暂无内容', 'error');
      }
    } catch (e) {
      showToast('填充失败', 'error');
    }
  }

  async function showPromptPreview(promptId) {
    try {
      const prompt = unwrapIpcResult(await api.prompt.getById(promptId));
      const versions = unwrapIpcResult(await api.version.list(promptId));
      let content = '';
      
      if (versions && versions.length > 0) {
        content = versions[0].content || '';
      } else if (prompt && prompt.content) {
        content = prompt.content;
      }
      
      if (!content && prompt) {
        content = prompt.title || prompt.name || '暂无内容';
      }
      
      const title = prompt?.title || prompt?.name || '提示词';
      
      previewModal.innerHTML = \`
        <div class="at-preview-content">
          <button class="at-preview-close" data-action="closePreview">&times;</button>
          <div class="at-preview-body">
            <div class="at-preview-title" style="color: #ffffff; font-size: 16px; font-weight: 600; margin-bottom: 12px;">\${title}</div>
            <pre style="white-space: pre-wrap; word-break: break-word; max-height: 60vh; overflow-y: auto; line-height: 1.6; color: #ffffff; font-family: monospace; font-size: 14px; background: #1e293b; border-radius: 8px; padding: 16px; border: 1px solid #334155;">\${content || '暂无内容'}</pre>
            <div class="at-preview-actions" style="margin-top: 16px;">
              <button class="at-btn copy" data-action="copyPrompt" data-id="\${promptId}">复制</button>
              <button class="at-btn create" data-action="createPrompt" data-id="\${promptId}">创作</button>
            </div>
          </div>
        </div>
      \`;
      previewModal.classList.remove('hidden');
    } catch (e) {
      console.error('Preview error:', e);
      showToast('预览失败', 'error');
    }
  }

  async function showAssetPreview(asset) {
    state.previewAsset = asset;
    try {
      let localUrl = '';
      if (asset.filePath) {
        localUrl = unwrapIpcResult(await api.asset.getLocalUrl(asset.filePath));
      }
      
      let mediaHtml = '';
      if (asset.contentType === 'image') {
        mediaHtml = localUrl ? \`<img class="at-preview-media" src="\${localUrl}" alt="\${asset.name}" />\` : \`<div class="at-empty">无法加载图片</div>\`;
      } else if (asset.contentType === 'video') {
        mediaHtml = localUrl ? \`<video class="at-preview-media" controls><source src="\${localUrl}" /></video>\` : \`<div class="at-empty">无法加载视频</div>\`;
      } else {
        mediaHtml = \`<div class="at-empty">\${asset.contentType} 预览暂不支持</div>\`;
      }
      
      previewModal.innerHTML = \`
        <div class="at-preview-content">
          <button class="at-preview-close" data-action="closePreview">&times;</button>
          <div class="at-preview-body">
            <div class="at-preview-title">\${asset.name}</div>
            \${mediaHtml}
            <div class="at-preview-actions">
              <button class="at-btn copy" data-action="copyAsset" data-id="\${asset.id}">复制</button>
            </div>
          </div>
        </div>
      \`;
      previewModal.classList.remove('hidden');
    } catch (e) {
      showToast('预览失败', 'error');
    }
  }

  function closePreview() {
    state.previewAsset = null;
    previewModal.classList.add('hidden');
    previewModal.innerHTML = '';
  }

  let projects = [];
  let projectDetails = null;
  let categories = [];
  let assets = [];
  let bookmarks = [];
  let presets = [];
  let activeTab = 'prompts';
  let searchQuery = '';
  let searchResults = { prompts: [], assets: [] };
  let isSearching = false;
  let searchTimer = null;
  let isComposing = false;

  function getAllPrompts() {
    if (!projectDetails || !projectDetails.categories) return [];
    let allPrompts = [];
    function traverse(cats) {
      cats.forEach(cat => {
        if (cat.prompts) {
          allPrompts = allPrompts.concat(cat.prompts.map(p => ({...p, categoryName: cat.name, categoryId: cat.id})));
        }
        if (cat.children && cat.children.length > 0) {
          traverse(cat.children);
        }
      });
    }
    traverse(projectDetails.categories);
    if (state.currentCategoryId) {
      var _ids = getIdsIncludingDescendants(projectDetails.categories, state.currentCategoryId);
      allPrompts = allPrompts.filter(p => _ids[p.categoryId]);
    }
    return allPrompts;
  }

  function getIdsIncludingDescendants(categories, targetId) {
    var ids = {};
    function search(nodes) {
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        if (node.id === targetId) {
          function collect(n) { ids[n.id] = true; if (n.children) n.children.forEach(collect); }
          collect(node);
          return true;
        }
        if (node.children && search(node.children)) return true;
      }
      return false;
    }
    search(categories);
    return ids;
  }

  function getPaginatedPrompts() {
    const allPrompts = getAllPrompts();
    const start = (state.currentPage - 1) * state.pageSize;
    const end = start + state.pageSize;
    return {
      prompts: allPrompts.slice(start, end),
      total: allPrompts.length,
      totalPages: Math.ceil(allPrompts.length / state.pageSize)
    };
  }

  function getPaginatedAssets() {
    let filteredAssets = assets;
    if (state.currentCategoryId) {
      filteredAssets = assets.filter(a => a.categoryId === state.currentCategoryId);
    }
    const start = (state.currentPage - 1) * state.pageSize;
    const end = start + state.pageSize;
    return {
      assets: filteredAssets.slice(start, end),
      total: filteredAssets.length,
      totalPages: Math.ceil(filteredAssets.length / state.pageSize)
    };
  }

  function render() {
    if (!root || !root.parentNode) {
      console.error('[Toolbar] root not attached to DOM');
      return;
    }

    if (state.isCollapsed) {
      root.classList.add('collapsed');
      collapseBtn.style.display = 'flex';
      return;
    }
    
    root.classList.remove('collapsed');
    collapseBtn.style.display = 'none';

    const projectOptions = projects.map(p => \`<option value="\${p.id}" \${state.currentProjectId === p.id ? 'selected' : ''}>\${p.name}</option>\`).join('');
    const tabs = ['prompts','assets','bookmarks'].map(t => \`<button class="at-tab \${activeTab === t ? 'active' : ''}" data-tab="\${t}">\${t==='prompts'?'提示词':t==='assets'?'资产':'收藏'}</button>\`).join('');
    let panelHtml = '';
    let paginationHtml = '';

    if (searchQuery.trim()) {
      if (isSearching) {
        panelHtml = \`<div class="at-empty">搜索中...</div>\`;
      } else {
        const hasPrompts = searchResults.prompts.length > 0;
        const hasAssets = searchResults.assets.length > 0;
        if (!hasPrompts && !hasAssets) {
          panelHtml = \`<div class="at-empty">未找到</div>\`;
        } else {
          let html = '';
          if (hasPrompts) {
            html += \`<div class="at-cat"><div class="at-cat-label">提示词 (\${searchResults.prompts.length})</div><div class="at-list">\${searchResults.prompts.map(r => \`
              <div class="at-card">
                <div class="at-card-title">\${r.title || r.name}</div>
                <div class="at-card-meta">\${r.projectName || ''} / \${r.categoryName || ''}</div>
                \${r.content ? \`<div class="at-card-preview">\${r.content.substring(0,80)}...</div>\` : ''}
                <div class="at-actions">
                  <button class="at-btn preview" data-action="previewPrompt" data-id="\${r.id}">预览</button>
                  <button class="at-btn copy" data-action="copy" data-data="\${encodeURIComponent(r.content || r.title || r.name || '')}">复制</button>
                  <button class="at-btn create" data-action="create" data-data="\${encodeURIComponent(r.content || r.title || r.name || '')}">创作</button>
                </div>
              </div>
            \`).join('')}</div></div>\`;
          }
          if (hasAssets) {
            html += \`<div class="at-cat"><div class="at-cat-label">资产 (\${searchResults.assets.length})</div><div class="at-list">\${searchResults.assets.map(a => \`
              <div class="at-card" data-action="previewAsset" data-asset='\${encodeURIComponent(JSON.stringify(a))}'>
                <div class="at-card-title">\${a.name}</div>
                <div class="at-card-meta">
                  <span class="at-badge" style="background: \${a.contentType==='video'?'#8B5CF622':a.contentType==='image'?'#EC489922':a.contentType==='music'?'#14B8A622':'#F9731622'}; color: \${a.contentType==='video'?'#8B5CF6':a.contentType==='image'?'#EC4899':a.contentType==='music'?'#14B8A6':'#F97316'}">\${a.contentType==='video'?'视频':a.contentType==='image'?'图片':a.contentType==='music'?'音乐':'小说'}</span>
                  <span>\${(a.fileSize && a.fileSize < 1024) ? a.fileSize + ' B' : a.fileSize < 1024 * 1024 ? (a.fileSize / 1024).toFixed(1) + ' KB' : (a.fileSize / (1024*1024)).toFixed(1) + ' MB'}</span>
                </div>
                <div class="at-actions">
                  <button class="at-btn preview" data-action="previewAsset" data-asset='\${encodeURIComponent(JSON.stringify(a))}'>预览</button>
                  <button class="at-btn copy" data-action="copyAsset" data-id="\${a.id}">复制</button>
                </div>
              </div>
            \`).join('')}</div></div>\`;
          }
          panelHtml = html;
        }
      }
    } else if (activeTab === 'prompts') {
      if (!state.currentProjectId) {
        panelHtml = '<div class="at-empty">请选择项目</div>';
      } else if (!projectDetails || !projectDetails.flatList || !projectDetails.flatList.length) {
        panelHtml = '<div class="at-empty">暂无提示词</div>';
      } else {
        var _colorMap = {'video':'#8B5CF6','image':'#EC4899','music':'#14B8A6','novel':'#F97316'};
        var _allPromptItems = [];
        projectDetails.flatList.forEach(function(_i) { if (_i.type === 'prompt') _allPromptItems.push(_i); });
        if (state.currentCategoryId) {
          var _ids2 = getIdsIncludingDescendants(projectDetails.categories, state.currentCategoryId);
          _allPromptItems = _allPromptItems.filter(function(_p) { return _ids2[_p.categoryId]; });
        }
        var _total = _allPromptItems.length;
        var _totalPages = Math.ceil(_total / state.pageSize) || 1;
        if (!_total) {
          panelHtml = '<div class="at-empty">暂无提示词</div>';
        } else {
          var _start = (state.currentPage - 1) * state.pageSize;
          var _end = _start + state.pageSize;
          var _pageIds = {};
          _allPromptItems.slice(_start, _end).forEach(function(_p) { _pageIds[_p.id] = true; });
          panelHtml = '<div class="at-list">';
          projectDetails.flatList.forEach(function(_item) {
            if (_item.type === 'category') {
              var _hasP = false;
              if (_item.prompts) { for (var _pi = 0; _pi < _item.prompts.length; _pi++) { if (_pageIds[_item.prompts[_pi].id]) { _hasP = true; break; } } }
              if (_hasP) {
                panelHtml += '<div class="at-cat" style="margin-left:' + (_item.level * 16) + 'px"><div class="at-cat-label"><span class="at-dot" style="background:' + (_colorMap[_item.contentType] || '#6366F1') + '"></span>' + _item.name + '</div></div>';
              }
            } else if (_item.type === 'prompt' && _pageIds[_item.id]) {
              panelHtml += '<div class="at-card" style="margin-left:' + ((_item.level || 0) * 16) + 'px">' +
                '<div class="at-card-title">' + (_item.title || '') + '</div>' +
                (_item.contentPreview ? '<div class="at-card-preview">' + _item.contentPreview.substring(0, 70) + '...</div>' : '') +
                '<div class="at-actions">' +
                  '<button class="at-btn preview" data-action="previewPrompt" data-id="' + _item.id + '">预览</button>' +
                  '<button class="at-btn copy" data-action="copyPrompt" data-id="' + _item.id + '">复制</button>' +
                  '<button class="at-btn create" data-action="createPrompt" data-id="' + _item.id + '">创作</button>' +
                '</div></div>';
            }
          });
          panelHtml += '</div>';
          if (_totalPages > 1) {
            paginationHtml = '<div class="at-pagination">' +
              '<button class="at-page-btn" data-action="prevPage"' + (state.currentPage <= 1 ? ' disabled' : '') + '>上一页</button>' +
              '<span class="at-page-info">' + state.currentPage + ' / ' + _totalPages + '</span>' +
              '<button class="at-page-btn" data-action="nextPage"' + (state.currentPage >= _totalPages ? ' disabled' : '') + '>下一页</button></div>';
          }
        }
      }
    } else if (activeTab === 'assets') {
      if (!state.currentProjectId) {
        panelHtml = \`<div class="at-empty">请选择项目</div>\`;
      } else if (!assets.length) {
        panelHtml = \`<div class="at-empty">暂无资产</div>\`;
      } else {
        const { assets: pageAssets, total, totalPages } = getPaginatedAssets();
        if (!pageAssets.length) {
          panelHtml = \`<div class="at-empty">暂无资产</div>\`;
        } else {
          panelHtml = \`<div class="at-list">\${pageAssets.map(a => \`
            <div class="at-card" data-action="previewAsset" data-asset='\${encodeURIComponent(JSON.stringify(a))}'>
              <div class="at-card-title">\${a.name}</div>
              <div class="at-card-meta">
                <span class="at-badge" style="background: \${a.contentType==='video'?'#8B5CF622':a.contentType==='image'?'#EC489922':a.contentType==='music'?'#14B8A622':'#F9731622'}; color: \${a.contentType==='video'?'#8B5CF6':a.contentType==='image'?'#EC4899':a.contentType==='music'?'#14B8A6':'#F97316'}">\${a.contentType==='video'?'视频':a.contentType==='image'?'图片':a.contentType==='music'?'音乐':'小说'}</span>
                <span>\${(a.fileSize && a.fileSize < 1024) ? a.fileSize + ' B' : a.fileSize < 1024 * 1024 ? (a.fileSize / 1024).toFixed(1) + ' KB' : (a.fileSize / (1024*1024)).toFixed(1) + ' MB'}</span>
              </div>
              <div class="at-actions">
                <button class="at-btn preview" data-action="previewAsset" data-asset='\${encodeURIComponent(JSON.stringify(a))}'>预览</button>
                <button class="at-btn copy" data-action="copyAsset" data-id="\${a.id}">复制</button>
              </div>
            </div>
          \`).join('')}</div>\`;

          if (totalPages > 1) {
            paginationHtml = \`
              <div class="at-pagination">
                <button class="at-page-btn" data-action="prevPage" \${state.currentPage <= 1 ? 'disabled' : ''}>上一页</button>
                <span class="at-page-info">\${state.currentPage} / \${totalPages}</span>
                <button class="at-page-btn" data-action="nextPage" \${state.currentPage >= totalPages ? 'disabled' : ''}>下一页</button>
              </div>
            \`;
          }
        }
      }
    } else if (activeTab === 'bookmarks') {
      panelHtml = \`\`;
      if (presets.length) {
        panelHtml += \`
          <div class="at-cat">
            <div class="at-cat-label">平台</div>
            <div class="at-grid">
              \${presets.map(p => \`<div class="at-platform" data-action="open" data-url="\${encodeURIComponent(p.url)}"><div class="at-platform-icon">\${p.name.charAt(0)}</div><span>\${p.name}</span></div>\`).join('')}
            </div>
          </div>
        \`;
      }
      if (bookmarks.length) {
        panelHtml += \`
          <div class="at-cat">
            <div class="at-cat-label">书签</div>
            <div class="at-list">
              \${bookmarks.map(b => \`<div class="at-card" data-action="open" data-url="\${encodeURIComponent(b.url)}"><div class="at-card-title">\${b.name}</div><div class="at-card-meta">\${b.url}</div></div>\`).join('')}
            </div>
          </div>
        \`;
      }
      if (!presets.length && !bookmarks.length) {
        panelHtml = \`<div class="at-empty">暂无收藏</div>\`;
      }
    }

    root.innerHTML = \`
      <div class="at-header">
        <span class="at-title">AI 工具箱</span>
        <button class="at-toggle" data-action="toggle">◀</button>
      </div>
      <div class="at-project">
        <select class="at-select" id="at-project-select">
          <option value="" disabled>选择项目</option>
          \${projectOptions}
        </select>
      </div>
      \${projectDetails && projectDetails.categories && projectDetails.categories.length ? function() {
        function catOpts(cats, level) {
          var h = '';
          cats.forEach(function(cat) {
            var indent = level > 0 ? '\\u00A0\\u00A0'.repeat(level) + '└ ' : '';
            h += '<option value=\"' + cat.id + '\"' + (state.currentCategoryId === cat.id ? ' selected' : '') + '>' + indent + cat.name + '</option>';
            if (cat.children && cat.children.length) h += catOpts(cat.children, level + 1);
          });
          return h;
        }
        return '<div class=\"at-category\"><select class=\"at-select\" id=\"at-category-select\"><option value=\"\">全部分类</option>' + catOpts(projectDetails.categories, 0) + '</select></div>';
      }() : ''}
      <div class="at-search">
        <input class="at-input" id="at-search" placeholder="搜索提示词..." value="\${searchQuery}" />
      </div>
      \${!searchQuery.trim() ? \`<div class="at-tabs">\${tabs}</div>\` : ''}
      <div class="at-panel">\${panelHtml}</div>
      \${paginationHtml}
    \`;

    const select = document.getElementById('at-project-select');
    if (select) select.addEventListener('change', onProjectChange);
    const categorySelect = document.getElementById('at-category-select');
    if (categorySelect) categorySelect.addEventListener('change', onCategoryChange);
    const searchInput = document.getElementById('at-search');
    if (searchInput) {
      searchInput.addEventListener('compositionstart', () => { isComposing = true; });
      searchInput.addEventListener('compositionend', (e) => {
        isComposing = false;
        onSearchInput(e);
      });
      searchInput.addEventListener('input', (e) => {
        if (isComposing) return;
        onSearchInput(e);
      });
      // 如果之前有搜索内容，恢复搜索框获得焦点并保持光标位置
      if (searchQuery) {
        searchInput.focus();
        searchInput.setSelectionRange(searchQuery.length, searchQuery.length);
      }
    }
    root.addEventListener('click', onRootClick);
  }

  function onRootClick(e) {
    e.stopPropagation();
    const t = e.target;
    const action = t.dataset.action || t.closest('[data-action]')?.dataset.action;
    const data = t.dataset.data || t.closest('[data-data]')?.dataset.data;
    const id = t.dataset.id || t.closest('[data-id]')?.dataset.id;
    const tab = t.dataset.tab || t.closest('[data-tab]')?.dataset.tab;
    const url = t.dataset.url || t.closest('[data-url]')?.dataset.url;
    const assetData = t.dataset.asset || t.closest('[data-asset]')?.dataset.asset;

    if (action === 'toggle') {
      state.isCollapsed = !state.isCollapsed;
      render();
    } else if (action === 'copy' && data) {
      copyText(decodeURIComponent(data));
    } else if (action === 'create' && data) {
      quickCreate(decodeURIComponent(data));
    } else if (action === 'copyPrompt' && id) {
      handleCopyPrompt(id);
    } else if (action === 'createPrompt' && id) {
      handleCreatePrompt(id);
    } else if (action === 'previewPrompt' && id) {
      showPromptPreview(id);
    } else if (action === 'copyAsset' && id) {
      api.asset.copyImage(id).then(() => showToast('已复制')).catch(() => showToast('复制失败','error'));
    } else if (action === 'previewAsset' && assetData) {
      try {
        const asset = JSON.parse(decodeURIComponent(assetData));
        showAssetPreview(asset);
      } catch {
        showToast('预览失败', 'error');
      }
    } else if (action === 'open' && url) {
      window.open(decodeURIComponent(url), '_blank');
    } else if (action === 'prevPage') {
      if (state.currentPage > 1) {
        state.currentPage--;
        render();
      }
    } else if (action === 'nextPage') {
      let totalPages = 0;
      if (activeTab === 'assets') {
        totalPages = getPaginatedAssets().totalPages;
      } else {
        totalPages = getPaginatedPrompts().totalPages;
      }
      if (state.currentPage < totalPages) {
        state.currentPage++;
        render();
      }
    } else if (tab) {
      activeTab = tab;
      state.currentPage = 1;
      render();
    }
  }

  function onSearchInput(e) {
    searchQuery = e.target.value;
    state.currentPage = 1;
    if (searchTimer) clearTimeout(searchTimer);
    isSearching = true;
    searchTimer = setTimeout(async () => {
      if (!searchQuery.trim()) {
        searchResults = { prompts: [], assets: [] };
        isSearching = false;
        render();
        return;
      }
      try {
        const [prompts, assets] = await Promise.all([
          unwrapIpcResult(api.prompt.searchFullText(searchQuery, state.currentProjectId || undefined)),
          unwrapIpcResult(api.asset.searchByProject(state.currentProjectId || undefined, searchQuery))
        ]);
        searchResults = {
          prompts: prompts || [],
          assets: assets || []
        };
      } catch {
        searchResults = { prompts: [], assets: [] };
      }
      isSearching = false;
      render();
    }, 300);
  }

  async function onProjectChange(e) {
    const id = e.target.value;
    state.currentProjectId = id || null;
    state.currentCategoryId = null;
    state.currentPage = 1;
    if (id) {
      await loadProjectDetails(id);
    }
    render();
  }

  function onCategoryChange(e) {
    const id = e.target.value;
    state.currentCategoryId = id || null;
    state.currentPage = 1;
    render();
  }

  async function loadProjectDetails(pid) {
    try {
      projectDetails = unwrapIpcResult(await api.project.getWithDetails(pid));
      assets = unwrapIpcResult(await api.asset.listByProject(pid)) || [];
      categories = unwrapIpcResult(await api.category.list(pid)) || [];
    } catch (e) { projectDetails = null; assets = []; categories = []; }
  }

  function onPreviewClick(e) {
    const t = e.target;
    const action = t.dataset.action || t.closest('[data-action]')?.dataset.action;
    const id = t.dataset.id || t.closest('[data-id]')?.dataset.id;
    
    if (action === 'closePreview' || t.id === 'ai-preview-modal') {
      closePreview();
    } else if (action === 'copyAsset' && id) {
      api.asset.copyImage(id).then(() => showToast('已复制')).catch(() => showToast('复制失败','error'));
    } else if (action === 'copyPrompt' && id) {
      handleCopyPrompt(id);
    } else if (action === 'createPrompt' && id) {
      handleCreatePrompt(id);
    }
  }

  async function init() {
    if (!api || !api.project) {
      console.error('[Toolbar] API not available');
      render();
      return;
    }

    try {
      projects = unwrapIpcResult(await api.project.list()) || [];
    } catch (e) { console.error('[Toolbar] project.list failed:', e); projects = []; }

    try {
      bookmarks = unwrapIpcResult(await api.creationPlatform.listBookmarks()) || [];
    } catch (e) { console.error('[Toolbar] listBookmarks failed:', e); bookmarks = []; }

    try {
      presets = unwrapIpcResult(await api.creationPlatform.listPresets()) || [];
    } catch (e) { console.error('[Toolbar] listPresets failed:', e); presets = []; }

    if (projects.length) {
      state.currentProjectId = projects[0].id;
      try {
        await loadProjectDetails(state.currentProjectId);
      } catch (e) { console.error('[Toolbar] loadProjectDetails failed:', e); }
    }

    render();
    previewModal.addEventListener('click', onPreviewClick);
    
    collapseBtn.addEventListener('click', () => {
      state.isCollapsed = !state.isCollapsed;
      render();
    });
  }

  init();
})();
      `);
    } catch (err) {
      console.error('Toolbar inject failed:', err);
    }
  });
}

function getWindowKey(profileId: string, accountId?: string): string {
  return accountId ? `${profileId}:${accountId}` : `${profileId}:default`
}

export function openBrowserWindow(profileId: string, url: string, profileName?: string, accountId?: string): string {
  const windowKey = getWindowKey(profileId, accountId)

  if (browserWindows.has(windowKey)) {
    const win = browserWindows.get(windowKey)!
    if (!win.isDestroyed()) {
      win.focus()
      if (url && url !== 'about:blank') {
        win.loadURL(url)
      }
      return windowKey
    } else {
      browserWindows.delete(windowKey)
    }
  }

  const sessionKey = accountId ? `${profileId}-${accountId}` : `${profileId}-default`
  const browserSession = session.fromPartition(`persist:creation-${sessionKey}`)

  const title = accountId && profileName
    ? `AI创作 - ${profileName}`
    : profileName
      ? `AI创作 - ${profileName}`
      : 'AI创作台'

  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      session: browserSession,
      preload: path.join(__dirname, 'creation-toolbar-preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: false,
    },
    title,
  })

  browserWindows.set(windowKey, win)
  setToolbarParentWindow(win)

  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown') {
      const isRefresh =
        (input.key === 'r' && (input.control || input.meta)) ||
        (input.key === 'R' && (input.control || input.meta) && input.shift) ||
        input.key === 'F5'

      if (isRefresh) {
        event.preventDefault()
      }
    }
  })

  win.on('closed', () => {
    browserWindows.delete(windowKey)
    setToolbarParentWindow(null)
  })

  injectToolbar(win)

  if (url && url !== 'about:blank') {
    win.loadURL(url)
  }

  const isDev = process.env.NODE_ENV !== 'production' && !app.isPackaged
  if (isDev) {
    win.webContents.openDevTools()
  }

  return windowKey
}

export function closeBrowserWindow(windowKey: string): void {
  if (browserWindows.has(windowKey)) {
    browserWindows.get(windowKey)?.close()
    browserWindows.delete(windowKey)
  }
}

export function getOpenBrowserWindows(): string[] {
  return Array.from(browserWindows.keys())
}
