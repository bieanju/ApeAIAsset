import { handle } from './helpers'
import type { BrowserWindow } from 'electron'

let parentWindow: BrowserWindow | null = null

export function setToolbarParentWindow(win: BrowserWindow | null): void {
  parentWindow = win
}

export function registerToolbarHandlers(): void {
  handle('toolbar:fillPlatformInput', async (_event, text: string) => {
    if (!parentWindow || parentWindow.isDestroyed()) return { success: false }
    try {
      const code = `
        (function() {
          var selectors = [
            'textarea', 'input[type="text"]', '[contenteditable="true"]',
            '.ql-editor', '.ProseMirror', '[data-placeholder]',
            '.chat-input textarea', '.prompt-input textarea',
            '#prompt-textarea', '.input-area textarea',
            '[role="textbox"]', '.public-DraftEditor-content',
            'div[contenteditable="true"]', 'span[contenteditable="true"]',
            '.editor', '.editable', '.editable-content'
          ];
          
          var activeEl = document.activeElement;
          var el = null;
          
          if (activeEl && !activeEl.disabled) {
            for (var s of selectors) {
              try {
                if (activeEl.matches(s)) {
                  el = activeEl;
                  break;
                }
              } catch(e) {}
            }
          }
          
          if (!el) {
            for (var i = 0; i < selectors.length; i++) {
              try {
                var found = document.querySelector(selectors[i]);
                if (found && !found.disabled) {
                  el = found;
                  break;
                }
              } catch(e) {}
            }
          }
          
          if (!el) return false;
          
          el.focus();
          
          var inserted = false;
          
          if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
            var start = el.selectionStart !== undefined ? el.selectionStart : el.value.length;
            var end = el.selectionEnd !== undefined ? el.selectionEnd : el.value.length;
            el.value = el.value.substring(0, start) + ${JSON.stringify(text)} + el.value.substring(end);
            el.selectionStart = el.selectionEnd = start + ${JSON.stringify(text)}.length;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
            inserted = true;
          } else if (el.isContentEditable || el.getAttribute('contenteditable') === 'true') {
            var sel = window.getSelection();
            if (sel && sel.rangeCount > 0) {
              var range = sel.getRangeAt(0);
              if (el.contains(range.commonAncestorContainer) || range.commonAncestorContainer === el) {
                range.deleteContents();
                var textNode = document.createTextNode(${JSON.stringify(text)});
                range.insertNode(textNode);
                range.setStartAfter(textNode);
                range.setEndAfter(textNode);
                sel.removeAllRanges();
                sel.addRange(range);
                inserted = true;
              }
            }
            if (!inserted) {
              el.textContent = ${JSON.stringify(text)};
              inserted = true;
            }
            el.dispatchEvent(new InputEvent('input', { bubbles: true, data: ${JSON.stringify(text)} }));
            el.dispatchEvent(new Event('input', { bubbles: true }));
          } else {
            el.textContent = ${JSON.stringify(text)};
            inserted = true;
            el.dispatchEvent(new Event('input', { bubbles: true }));
          }
          
          return inserted;
        })()
      `
      await parentWindow.webContents.executeJavaScript(code)
      return { success: true }
    } catch {
      return { success: false }
    }
  })

  handle('toolbar:getCurrentUrl', async () => {
    if (!parentWindow || parentWindow.isDestroyed()) return ''
    return parentWindow.webContents.getURL()
  })
}
