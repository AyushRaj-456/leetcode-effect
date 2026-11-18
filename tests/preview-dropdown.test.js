import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createDropdownMenu } from '../src/shared/menu-dropdown.js';

function setupDOM() {
  const dom = new JSDOM(`
    <!DOCTYPE html>
    <html>
      <head></head>
      <body>
        <div style="position: relative; width: 800px; height: 600px;">
          <button type="button" id="btnPreview" class="top-preview-btn">Preview ▾</button>
          <div id="previewMenu" class="top-preview-menu" hidden inert>
            <button type="button" id="btnPlayWin" class="top-menu-item">Play a win</button>
            <button type="button" id="btnPlayLoss" class="top-menu-item">Play a loss</button>
          </div>
        </div>
      </body>
    </html>
  `, { pretendToBeVisual: true });

  const { window } = dom;
  global.window = window;
  global.document = window.document;

  // Mock getBoundingClientRect
  window.document.getElementById('btnPreview').getBoundingClientRect = () => ({
    top: 20,
    bottom: 50,
    left: 700,
    right: 780,
    width: 80,
    height: 30,
  });

  const menu = window.document.getElementById('previewMenu');
  Object.defineProperty(menu, 'offsetWidth', { value: 160, configurable: true });
  Object.defineProperty(menu, 'offsetHeight', { value: 96, configurable: true });

  return { dom, window, document: window.document };
}

test('Preview dropdown: closed on load, not focusable, correct ARIA attributes', () => {
  const { document } = setupDOM();
  const button = document.getElementById('btnPreview');
  const menu = document.getElementById('previewMenu');

  createDropdownMenu({ button, menu, isReducedMotion: () => true });

  assert.equal(menu.hidden, true, 'menu must be hidden on load');
  assert.ok(menu.hasAttribute('inert'), 'menu must have inert attribute on load');
  assert.equal(button.getAttribute('aria-expanded'), 'false');
  assert.equal(button.getAttribute('aria-haspopup'), 'menu');
  assert.equal(button.getAttribute('aria-controls'), 'previewMenu');
  assert.equal(menu.getAttribute('role'), 'menu');

  const items = menu.querySelectorAll('.top-menu-item');
  for (const item of items) {
    assert.equal(item.getAttribute('role'), 'menuitem');
    assert.equal(item.getAttribute('tabindex'), '-1');
  }
});

test('Preview dropdown: opens on click, sits anchored right-aligned below button, sets aria-expanded true', () => {
  const { document } = setupDOM();
  const button = document.getElementById('btnPreview');
  const menu = document.getElementById('previewMenu');

  createDropdownMenu({ button, menu, isReducedMotion: () => true });

  // Click to open
  button.click();

  assert.equal(menu.hidden, false, 'menu must not be hidden when open');
  assert.equal(menu.hasAttribute('inert'), false, 'inert must be removed when open');
  assert.equal(button.getAttribute('aria-expanded'), 'true');
  assert.ok(menu.classList.contains('open'), 'menu must have .open class');

  // Positioning: button right is 780, menu width is 160 -> left is 780 - 160 = 620
  // top is button bottom 50 + 6 = 56
  assert.equal(menu.style.top, '56px');
  assert.equal(menu.style.left, '620px');
});

test('Preview dropdown: bounds clamp ensures menu stays inside 360px viewport width', () => {
  const { window, document } = setupDOM();
  const button = document.getElementById('btnPreview');
  const menu = document.getElementById('previewMenu');

  // Simulate small screen (360px width) with button near right edge
  Object.defineProperty(window, 'innerWidth', { value: 360, configurable: true });
  button.getBoundingClientRect = () => ({
    top: 20,
    bottom: 50,
    left: 300,
    right: 355,
    width: 55,
    height: 30,
  });

  createDropdownMenu({ button, menu, isReducedMotion: () => true });
  button.click();

  // Menu width 160: right-aligned would be 355 - 160 = 195
  // Must be <= window.innerWidth - menuWidth - 8 = 360 - 160 - 8 = 192
  const leftNum = parseInt(menu.style.left, 10);
  assert.ok(leftNum + 160 <= 360, 'menu must be fully within 360px width');
  assert.ok(leftNum >= 8, 'menu left margin must be at least 8px');
});

test('Preview dropdown: closes on Escape and returns focus to button', () => {
  const { document } = setupDOM();
  const button = document.getElementById('btnPreview');
  const menu = document.getElementById('previewMenu');

  let focusReturned = false;
  button.focus = () => { focusReturned = true; };

  createDropdownMenu({ button, menu, isReducedMotion: () => true });

  button.click();
  assert.equal(button.getAttribute('aria-expanded'), 'true');

  // Press Escape on menu
  const escEvent = new document.defaultView.KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
  menu.dispatchEvent(escEvent);

  assert.equal(menu.hidden, true);
  assert.equal(button.getAttribute('aria-expanded'), 'false');
  assert.equal(focusReturned, true, 'focus must return to button on Escape');
});

test('Preview dropdown: closes on outside pointerdown', () => {
  const { document } = setupDOM();
  const button = document.getElementById('btnPreview');
  const menu = document.getElementById('previewMenu');

  createDropdownMenu({ button, menu, isReducedMotion: () => true });

  button.click();
  assert.equal(button.getAttribute('aria-expanded'), 'true');

  // Outside click
  const pointerEvent = new document.defaultView.PointerEvent('pointerdown', { bubbles: true });
  document.body.dispatchEvent(pointerEvent);

  assert.equal(menu.hidden, true);
  assert.equal(button.getAttribute('aria-expanded'), 'false');
});

test('Preview dropdown: item selection invokes callback with item ID and closes menu', () => {
  const { document } = setupDOM();
  const button = document.getElementById('btnPreview');
  const menu = document.getElementById('previewMenu');

  const selectedIds = [];
  createDropdownMenu({
    button,
    menu,
    isReducedMotion: () => true,
    onSelect: (id) => selectedIds.push(id),
  });

  button.click();
  assert.equal(button.getAttribute('aria-expanded'), 'true');

  const winBtn = document.getElementById('btnPlayWin');
  winBtn.click();

  assert.deepEqual(selectedIds, ['btnPlayWin']);
  assert.equal(menu.hidden, true);
  assert.equal(button.getAttribute('aria-expanded'), 'false');
});

test('Preview dropdown: ArrowDown and ArrowUp navigate cyclically through menu items', () => {
  const { document } = setupDOM();
  const button = document.getElementById('btnPreview');
  const menu = document.getElementById('previewMenu');

  const winBtn = document.getElementById('btnPlayWin');
  const lossBtn = document.getElementById('btnPlayLoss');

  let activeEl = null;
  winBtn.focus = () => { activeEl = winBtn; };
  lossBtn.focus = () => { activeEl = lossBtn; };

  createDropdownMenu({ button, menu, isReducedMotion: () => true });

  button.click();
  assert.equal(activeEl, winBtn, 'first item must be focused on open');

  // ArrowDown to lossBtn
  Object.defineProperty(document, 'activeElement', { value: winBtn, configurable: true });
  menu.dispatchEvent(new document.defaultView.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  assert.equal(activeEl, lossBtn);

  // ArrowDown wraps back to winBtn
  Object.defineProperty(document, 'activeElement', { value: lossBtn, configurable: true });
  menu.dispatchEvent(new document.defaultView.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  assert.equal(activeEl, winBtn);

  // ArrowUp wraps to lossBtn
  Object.defineProperty(document, 'activeElement', { value: winBtn, configurable: true });
  menu.dispatchEvent(new document.defaultView.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
  assert.equal(activeEl, lossBtn);
});
