/* Smoke test: the static page loads, the console stays quiet, and a tick survives a reload.
   Uses the Google Chrome already installed on the machine and on GitHub-hosted runners. */
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');

const ROOT = path.resolve(__dirname, '..');
const STORAGE_KEY = 'gta6-collectibles-tracker:v1';
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function startServer(root) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.resolve(root, rel);
    if (file !== root && !file.startsWith(root + path.sep)) {
      res.writeHead(403);
      res.end();
      return;
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(err.code === 'ENOENT' ? 404 : 500);
        res.end();
        return;
      }
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
      res.end(data);
    });
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function cssAttr(value) {
  return `"${String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

test('loads the page, stays quiet, and restores saved progress', { timeout: 60_000 }, async () => {
  const server = await startServer(ROOT);
  const { port } = server.address();
  let browser;
  const errors = [];
  try {
    browser = await chromium.launch({
      channel: 'chrome',
      headless: true,
      args: ['--disable-dev-shm-usage'],
    });
    const page = await browser.newPage();
    page.on('pageerror', (err) => errors.push(String(err)));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
    await page.waitForSelector('#loading', { state: 'detached' });
    await page.waitForSelector('#bigStat');
    const stat = (await page.locator('#bigStat').innerText()).trim();
    assert.match(stat, /\d+\s*\/\s*\d+/, 'overview should show a progress count');
    assert.ok(await page.locator('#nextList li').count() > 0, 'Next best grab should suggest something');
    assert.deepEqual(errors, [], `console errors after load:\n${errors.join('\n')}`);

    await page.getByRole('tab', { name: 'Checklist' }).click();
    const first = page.locator('#list li.item').first();
    await first.waitFor();
    const id = await first.getAttribute('data-id');
    const name = (await first.locator('.nm').innerText()).trim();
    assert.ok(id, 'checklist row should have an id');
    await first.locator('button.tick').click();

    const saved = await page.evaluate((key) => {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    }, STORAGE_KEY);
    assert.ok(saved && saved.v === 1, 'progress should be stored under the tracker key');
    assert.equal(typeof saved.found[id], 'number', 'the ticked id should be saved');
    assert.equal(await first.locator('button.tick').getAttribute('aria-pressed'), 'true');

    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('#loading', { state: 'detached' });
    const restored = await page.evaluate(({ key, itemId }) => {
      const data = JSON.parse(localStorage.getItem(key) || 'null');
      return !!(data && data.found && data.found[itemId]);
    }, { key: STORAGE_KEY, itemId: id });
    assert.equal(restored, true, 'saved progress should still be in localStorage after reload');

    await page.getByRole('tab', { name: 'Checklist' }).click();
    await page.locator('#fStatus').selectOption('done');
    const row = page.locator(`#list li.item[data-id=${cssAttr(id)}]`);
    await row.waitFor();
    assert.equal((await row.locator('.nm').innerText()).trim(), name);
    assert.equal(await row.locator('button.tick').getAttribute('aria-pressed'), 'true');
    assert.match(await row.getAttribute('class'), /\bdone\b/);
    assert.deepEqual(errors, [], `console errors after restore:\n${errors.join('\n')}`);
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
});
