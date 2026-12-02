// node test/browser.mjs
// Requires Playwright browsers and PW_MODULE pointing to the installed Playwright module.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { basename, resolve, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import I from '../imprint.js';

const engine = process.env.PW_BROWSER || 'webkit';
const pw = await import(process.env.PW_MODULE ? pathToFileURL(process.env.PW_MODULE) : 'playwright');
const browser = await pw[engine].launch({ headless: true });
const base = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFile(resolve(base, file));
const grid = I.fromGrid(JSON.parse(await read('privato/griglia_test.json')));
const imprint = I.imprint(grid);
const source = new Map(imprint.fields.map(field => [field.ref, I.entered(grid.cells.get(field.ref)?.effectiveValue)]));
const requests = [];
const type = { '.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const tests = { clientId: 'test.apps.googleusercontent.com', pickerKey: 'fixture', projectNumber: '123' };
const server = createServer(async (req, res) => {
  const file = new URL(req.url, 'http://localhost').pathname.replace(/^\//, '') || 'index.html';
  if (file !== 'programmi/esempio.json' && (file !== basename(file) || !/\.(js|html|css|webmanifest|png|svg)$/.test(file))) return res.writeHead(404).end();
  try {
    const body = file === 'config.js' ? 'window.SchedaConfig=' + JSON.stringify(tests) : await read(file);
    res.writeHead(200, { 'Content-Type': type[extname(file)] || 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;

function rectangle(range, callback) {
  const a = I.parseRef(range);
  const z = range.split(':').at(-1).match(/^([A-Z]+)(\d+)$/);
  const yLast = z ? +z[2] : a.row;
  const xLast = z ? I.columnNo(z[1]) : a.col;
  return Array.from({ length: yLast - a.row + 1 }, (_, y) =>
    Array.from({ length: xLast - a.col + 1 }, (_, x) => callback(I.addr(a.sheet, a.row + y, a.col + x))));
}

const parameters = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
let context;
try {
  context = await browser.newContext(parameters);
  await context.route('https://*.google.com/**', route => route.abort());
  await context.route('https://*.googleapis.com/**', async route => {
    const request = route.request(), url = new URL(request.url());
    const ranges = url.searchParams.getAll('ranges');
    let response = { sheets: [] };
    if (url.pathname.endsWith('/about')) response = { user: { displayName: 'Test' } };
    else if (url.pathname.startsWith('/drive/')) response = { version: '1', name: 'Copia di collaudo', capabilities: { canEdit: true } };
    else if (url.pathname.endsWith('values:batchGet')) response = { valueRanges: ranges.map(range =>
      ({ range, values: rectangle(range, ref => source.get(ref) ?? I.entered(grid.cells.get(ref)?.effectiveValue)) })) };
    else if (url.pathname.endsWith('values:batchUpdate') && request.method() === 'POST') {
      const body = request.postDataJSON();
      assert.equal(body.valueInputOption, 'USER_ENTERED');
      requests.push(body);
      for (const row of body.data) source.set(row.range, row.values[0][0]);
      response = { totalUpdatedCells: body.data.length };
    } else if (ranges.length) response = { sheets: ranges.map(range => {
      const pos = I.parseRef(range);
      return { properties: { title: pos.sheet }, data: [{ startRow: pos.row - 1, startColumn: pos.col - 1,
        rowData: rectangle(range, ref => grid.cells.get(ref) || {}).map(values => ({ values })) }] };
    }) };
    await route.fulfill({ json: response, headers: {
      'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'authorization,content-type'
    } });
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const shellStart = performance.now();
  await page.goto(origin, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Accedi con Google', exact: true }).waitFor();
  const shellMS = performance.now() - shellStart;
  await page.evaluate(({ map, cells }) => {
    localStorage.setItem('scheda:google:connection', JSON.stringify({ id: 'test-sheet', version: '1', name: 'Copia di collaudo' }));
    localStorage.setItem('scheda:google:cache:test-sheet', JSON.stringify({ map, cells, lastRead: '2026-12-02T10:00:00Z' }));
    sessionStorage.setItem('scheda:oauth:token', JSON.stringify({ value: 'sample', until: Date.now() + 3600000 }));
  }, { map: imprint, cells: [...source] });
  const cacheStart = performance.now();
  await page.goto(origin + '/#seduta/tirata/2', { waitUntil: 'domcontentloaded' });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Registra', exact: true }).first().waitFor();
  const cacheMS = performance.now() - cacheStart;
  await page.getByText('Salvato nel foglio ✓', { exact: true }).waitFor();
  assert.equal(await page.locator('.edit').count(), 0);
  const tapMs = await page.evaluate(() => {
    const record = Array.from(document.querySelectorAll('button')).find(b => b.textContent === 'Registra');
    const start = performance.now();
    record.click();
    if (!document.querySelector('.edit')) throw new Error('Editor assente');
    return performance.now() - start;
  });
  assert.ok(tapMs < 100);
  const input = page.locator('.edit input').first();
  await input.fill('17,5');
  const saveStart = performance.now();
  await input.press('Enter');
  await page.getByText('Salvato nel foglio ✓', { exact: true }).waitFor();
  const saveMS = performance.now() - saveStart;
  assert.ok(requests.some(r => r.data.some(e => e.range === "'Tirata'!B95" && e.values[0][0] === 17.5)));
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  const offlineInput = page.locator('.edit input').first();
  await offlineInput.fill('20');
  await offlineInput.press('Enter');
  await page.getByText('Offline: 1 modifiche in attesa', { exact: true }).waitFor();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByText('Offline: 1 modifiche in attesa', { exact: true }).waitFor();
  await context.setOffline(false);
  await page.getByText('Salvato nel foglio ✓', { exact: true }).waitFor();
  assert.ok(requests.some(r => r.data.some(e => e.range === "'Tirata'!B95" && e.values[0][0] === 20)));
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ engine, site: Math.round(shellMS), cache: Math.round(cacheMS), tap: Math.round(tapMs * 10) / 10,
    simulatedSave: Math.round(saveMS), offlineReload: true, writeRequests: requests.length }));
} finally {
  await context?.close();
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
