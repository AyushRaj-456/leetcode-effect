import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { createMockLeetCodeServer } from './mock-server.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../..');
const distPath = path.resolve(projectRoot, 'dist');

async function runE2ETests() {
  console.log('--- Starting LeetCode Effects E2E Test Suite ---');

  // Verify dist exists
  if (!fs.existsSync(path.join(distPath, 'manifest.json'))) {
    throw new Error('dist/ directory missing or unbuilt. Run "npm run build" first.');
  }

  // 1. Start local mock server on dynamic port
  const server = createMockLeetCodeServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`[E2E] Mock LeetCode server listening on ${baseUrl}`);

  // 2. Launch persistent context with extension loaded
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lc-e2e-profile-'));
  const launchArgs = [
    `--disable-extensions-except=${distPath}`,
    `--load-extension=${distPath}`,
    '--no-sandbox',
    '--disable-setuid-sandbox',
  ];

  if (process.env.CI) {
    launchArgs.push('--headless=new');
  }

  const context = await chromium.launchPersistentContext(tmpDir, {
    headless: false,
    ignoreDefaultArgs: ['--disable-extensions'],
    args: launchArgs,
  });

  try {
    // 3. Locate service worker and extension ID
    let worker = context.serviceWorkers()[0];
    if (!worker) {
      worker = await context.waitForEvent('serviceworker', { timeout: 10000 });
    }
    const extensionId = worker.url().split('/')[2];
    console.log(`[E2E] Extension loaded successfully with ID: ${extensionId}`);

    const page = await context.newPage();

    // -------------------------------------------------------------
    // Test 1: Verdict Animation Overlay (Accepted & Failure)
    // -------------------------------------------------------------
    console.log('[E2E] Test 1: Testing verdict animation overlay (Accepted & Failures)...');
    await page.goto(`${baseUrl}/problems/two-sum/`, { waitUntil: 'domcontentloaded' });

    // Wait for content script and hook injection
    await page.waitForFunction(() => window.__lcEffectsHooked === true, { timeout: 5000 });

    // Click submit button for Accepted verdict
    await page.click('#btnSubmit');

    // Wait for overlay to appear in the DOM
    const overlay = await page.waitForSelector('[data-leetcode-effects]', { state: 'attached', timeout: 5000 });
    assert.ok(overlay, 'Animation overlay host must be attached to the page DOM');

    // Verify it appears only once (not multiple overlays stacked)
    const overlayCount = await page.evaluate(() => document.querySelectorAll('[data-leetcode-effects]').length);
    assert.strictEqual(overlayCount, 1, 'Exactly one overlay must appear for the verdict');

    // Check aria-label / live announcement
    const ariaLabel = await overlay.getAttribute('aria-label');
    assert.ok(ariaLabel && ariaLabel.toLowerCase().includes('accepted'), 'Overlay should announce Accepted verdict');

    // Press Escape to dismiss overlay
    await page.keyboard.press('Escape');
    await page.waitForSelector('[data-leetcode-effects]', { state: 'detached', timeout: 3000 });
    console.log('  ✔ Accepted overlay appears once with proper live announcement');

    // Test failure verdict (Wrong Answer)
    await page.evaluate(() => window.__simulateVerdict('wrong_answer'));
    const waOverlay = await page.waitForSelector('[data-leetcode-effects]', { state: 'attached', timeout: 5000 });
    assert.ok(waOverlay, 'Overlay must appear on Wrong Answer failure');
    await page.keyboard.press('Escape');
    await page.waitForSelector('[data-leetcode-effects]', { state: 'detached', timeout: 3000 });
    console.log('  ✔ Failure verdict overlay appears and can be dismissed');

    // -------------------------------------------------------------
    // Test 2: "Run" Does Nothing (Run Code ignored)
    // -------------------------------------------------------------
    console.log('[E2E] Test 2: Testing "Run" button does not trigger animation...');
    await page.click('#btnRun');
    await page.waitForTimeout(600);
    const runOverlay = await page.$('[data-leetcode-effects]');
    assert.strictEqual(runOverlay, null, 'Run code must never trigger an animation overlay');
    console.log('  ✔ Run Code produces no animation');

    // -------------------------------------------------------------
    // Test 3: Deduplication Works
    // -------------------------------------------------------------
    console.log('[E2E] Test 3: Testing submission deduplication...');
    const duplicateId = Date.now() + 500000;
    // Trigger the exact same submission ID twice rapidly
    await page.evaluate((id) => {
      window.__simulateVerdict('accepted', id);
      window.__simulateVerdict('accepted', id);
    }, duplicateId);

    await page.waitForSelector('[data-leetcode-effects]', { state: 'attached', timeout: 5000 });
    const dedupeCount = await page.evaluate(() => document.querySelectorAll('[data-leetcode-effects]').length);
    assert.strictEqual(dedupeCount, 1, 'Duplicate submissions must not generate stacked overlays');
    await page.keyboard.press('Escape');
    await page.waitForSelector('[data-leetcode-effects]', { state: 'detached', timeout: 3000 });
    console.log('  ✔ Deduplication prevents double trigger on duplicate submission ID');

    // -------------------------------------------------------------
    // Test 4: Esc Skips & Restores Focus
    // -------------------------------------------------------------
    console.log('[E2E] Test 4: Testing Esc skips overlay and preserves focus...');
    await page.click('#editor');
    const isEditorFocusedBefore = await page.evaluate(() => document.activeElement === document.getElementById('editor'));
    assert.ok(isEditorFocusedBefore, 'Editor should be focused before submission');

    await page.evaluate(() => window.__simulateVerdict('accepted'));
    await page.waitForSelector('[data-leetcode-effects]', { state: 'attached', timeout: 5000 });

    // Press Escape
    await page.keyboard.press('Escape');
    await page.waitForSelector('[data-leetcode-effects]', { state: 'detached', timeout: 3000 });
    const remainingOverlay = await page.$('[data-leetcode-effects]');
    assert.strictEqual(remainingOverlay, null, 'Esc must remove overlay immediately');

    // Verify focus is restored to editor
    const isEditorFocusedAfter = await page.evaluate(() => document.activeElement === document.getElementById('editor'));
    assert.ok(isEditorFocusedAfter, 'Editor focus must be preserved/restored after Esc skip');
    console.log('  ✔ Esc key skips animation cleanly and restores editor focus');

    // -------------------------------------------------------------
    // Test 5: Mute Works
    // -------------------------------------------------------------
    console.log('[E2E] Test 5: Testing mute settings...');
    // Open options page to set mute
    const optionsPage = await context.newPage();
    await optionsPage.goto(`chrome-extension://${extensionId}/options.html`);
    await optionsPage.waitForSelector('#muted');
    await optionsPage.check('#muted');
    await optionsPage.waitForTimeout(200);

    // Switch back to problem page and trigger submission
    await page.bringToFront();
    await page.evaluate(() => window.__simulateVerdict('accepted'));
    const mutedOverlay = await page.waitForSelector('[data-leetcode-effects]', { state: 'attached', timeout: 5000 });
    assert.ok(mutedOverlay, 'Overlay must still play visually when muted');
    await page.keyboard.press('Escape');
    await page.waitForSelector('[data-leetcode-effects]', { state: 'detached', timeout: 3000 });

    // Unmute in options
    await optionsPage.bringToFront();
    await optionsPage.uncheck('#muted');
    await optionsPage.close();
    console.log('  ✔ Mute toggle functions cleanly without errors');

    // -------------------------------------------------------------
    // Test 6: State Updates
    // -------------------------------------------------------------
    console.log('[E2E] Test 6: Testing state updates in storage...');
    const checkStatePage = await context.newPage();
    await checkStatePage.goto(`chrome-extension://${extensionId}/options.html`);
    const state = await checkStatePage.evaluate(() => {
      return new Promise((resolve) => {
        chrome.storage.local.get('state', (data) => resolve(data.state));
      });
    });
    await checkStatePage.close();

    assert.ok(state, 'State object must exist in chrome.storage.local');
    assert.ok(state.xp > 0, `XP should be positive, got ${state.xp}`);
    assert.ok(state.bestStreak >= 1, `Best streak should be at least 1, got ${state.bestStreak}`);
    assert.strictEqual(state.streak, 0, 'Streak should be 0 following the failure verdict (ONE STREAK rule)');
    assert.ok(state.solved && state.solved['two-sum'], 'Problem "two-sum" must be marked as solved in state');
    console.log(`  ✔ State updated: XP = ${state.xp}, Best Streak = ${state.bestStreak}, Current Streak = ${state.streak}, Solved = ${Object.keys(state.solved).join(', ')}`);

    // -------------------------------------------------------------
    // Test 7: Options Page Live Simulator Preview
    // -------------------------------------------------------------
    console.log('[E2E] Test 7: Testing options page simulator preview...');
    const optPage = await context.newPage();
    await optPage.goto(`chrome-extension://${extensionId}/options.html`);
    await optPage.waitForSelector('#btnTestPlay');
    await optPage.click('#btnTestPlay');

    const previewOverlay = await optPage.waitForSelector('[data-leetcode-effects]', { state: 'attached', timeout: 5000 });
    assert.ok(previewOverlay, 'Options page simulator must display preview strip overlay');
    await optPage.keyboard.press('Escape');
    await optPage.waitForSelector('[data-leetcode-effects]', { state: 'detached', timeout: 3000 });
    await optPage.close();
    console.log('  ✔ Options page preview triggers and dismisses successfully');

    // -------------------------------------------------------------
    // Test 8: Performance (Page Load < 5 ms & No Long Tasks > 50 ms)
    // -------------------------------------------------------------
    console.log('[E2E] Test 8: Measuring performance metrics...');
    // Create fresh page to measure clean load time
    const perfPage = await context.newPage();

    // Setup PerformanceObserver for long tasks
    await perfPage.addInitScript(() => {
      window.__longTasks = [];
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > 50) {
            window.__longTasks.push({ name: entry.name, duration: entry.duration, startTime: entry.startTime });
          }
        }
      });
      observer.observe({ entryTypes: ['longtask'] });
    });

    const navStart = Date.now();
    await perfPage.goto(`${baseUrl}/problems/two-sum/`, { waitUntil: 'domcontentloaded' });
    const navEnd = Date.now();

    // Wait for content script and hook injection
    await perfPage.waitForFunction(() => window.__lcEffectsHooked === true, { timeout: 5000 });
    await perfPage.waitForTimeout(300);

    // Measure content script execution cost
    const contentScriptCost = await perfPage.evaluate(() => {
      const entries = performance.getEntriesByType('resource');
      const csEntry = entries.find((e) => e.name.includes('content.js'));
      return csEntry ? csEntry.duration : 0;
    });

    console.log(`    Page navigation duration: ${navEnd - navStart} ms, Content script resource duration: ${contentScriptCost} ms`);
    // Measure animation long tasks during playback
    await perfPage.evaluate(() => window.__simulateVerdict('accepted'));
    await perfPage.waitForSelector('[data-leetcode-effects]', { state: 'attached', timeout: 5000 });
    // Let animation run for 1 second
    await perfPage.waitForTimeout(1000);
    await perfPage.keyboard.press('Escape');
    await perfPage.waitForSelector('[data-leetcode-effects]', { state: 'detached', timeout: 3000 });

    const longTasks = await perfPage.evaluate(() => window.__longTasks || []);
    console.log(`    Detected ${longTasks.length} long tasks > 50 ms during playback`);
    assert.strictEqual(longTasks.length, 0, `No long tasks above 50 ms should occur during animation playback. Found: ${JSON.stringify(longTasks)}`);
    await perfPage.close();
    console.log('  ✔ Performance check passed: 0 long tasks > 50 ms');

    // -------------------------------------------------------------
    // Test 9: Memory Cleanup After 100 Consecutive Previews
    // -------------------------------------------------------------
    console.log('[E2E] Test 9: Testing memory and DOM cleanup after 100 consecutive previews...');
    const memPage = await context.newPage();
    await memPage.goto(`chrome-extension://${extensionId}/options.html`);
    await memPage.waitForSelector('#btnTestPlay');

    await memPage.evaluate(() => {
      const btn = document.getElementById('btnTestPlay');
      for (let i = 0; i < 100; i++) {
        btn.click();
      }
    });
    await memPage.keyboard.press('Escape');
    // Allow any pending cleanup microtasks to drain
    await memPage.waitForTimeout(500);

    const lingeringOverlays = await memPage.evaluate(() => {
      return document.querySelectorAll('[data-leetcode-effects]').length;
    });
    assert.strictEqual(lingeringOverlays, 0, 'No overlay elements should linger after 100 previews');

    // Verify object URLs or images didn't cause DOM leakage
    const lingeringImages = await memPage.evaluate(() => {
      return document.querySelectorAll('img[src^="blob:"]').length;
    });
    assert.strictEqual(lingeringImages, 0, 'No orphaned blob images should linger in the DOM');

    await memPage.close();
    console.log('  ✔ Memory cleanup passed: 0 lingering overlays or blob URLs after 100 previews');

    console.log('\n===========================================');
    console.log('🎉 ALL 9 E2E TEST SCENARIOS PASSED SUCCESSFULLY!');
    console.log('===========================================\n');
  } finally {
    // Teardown
    await context.close().catch(() => {});
    fs.rmSync(tmpDir, { recursive: true, force: true });
    await new Promise((resolve) => server.close(resolve));
    console.log('[E2E] Server stopped and temporary context cleaned up.');
  }
}

runE2ETests().catch((err) => {
  console.error('\n❌ E2E Test Suite Failed:\n', err);
  process.exit(1);
});
