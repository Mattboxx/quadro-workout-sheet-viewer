import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const pw = await import(process.env.PW_MODULE ? pathToFileURL(process.env.PW_MODULE) : 'playwright');
const browser = await pw.webkit.launch();
const ctx = await browser.newContext({ viewport:{ width:390, height:844 }, isMobile:true, hasTouch:true });
const page = await ctx.newPage();
const origin = process.env.QUADRO_URL || 'http://127.0.0.1:8769/fogli/';
const fixture = new URL('../privato/'+encodeURIComponent(basename(process.env.QUADRO_XLSX)),origin);
assert.ok(['127.0.0.1','localhost'].includes(fixture.hostname),'Usa l’esportazione privata sul server locale.');
const ground = JSON.parse((await readFile(process.env.QUADRO_NATIVE,'utf8')).replace(/^\uFEFF/,''));
const output = process.env.QUADRO_SHOTS;
if (output) await mkdir(output,{ recursive:true });
const tabs = ground.tabs.filter(tab => !tab.hidden);
const hideCoordinates = process.env.QUADRO_HIDE_COORDINATES === '1';
const runtime = [];
page.on('pageerror', err => runtime.push(err.message));

try {
  await page.goto(origin);
  await page.locator('#empty-open').waitFor();
  const audit = await page.evaluate(async ({ fixture, ground }) => {
    const raw = await (await fetch(fixture)).arrayBuffer();
    const W = window.QuadroBook, gids = Object.fromEntries(ground.tabs.map(tab => [String(tab.sheetId),tab.title]));
    const source = { kind:'local', name:'Copia di collaudo', id:ground.id, gids };
    const book = W.open(raw, { gids, sourceId:source.id });
    const publicBook = W.open(raw, { sourceId:source.id });
    const meta = new Map(ground.tabs.map(x => [x.title,x]));
    const seen = new Map(book.sheets.map(tab => [tab.name,book.sheet(tab.name)]));
    const broken = [], deltas = [], inactive = [];
    const totals = { links:0, native:0, generated:0, CF:0, charts:0, alerts:0, editors:0, disabledInputs:0, comparedColor:0, comparedLink:0 };
    for (const [name, tab] of seen) {
      totals.charts += tab.charts.length;
      for (const original of tab.cells.values()) {
        const cell = book.present(tab, original);
        const edit = W.editable(cell,{ mode:'auto' });
        if (cell.inactive && W.editable(original,{ mode:'auto' })) {
          totals.disabledInputs++;
          if (inactive.length<8) inactive.push([name,cell.name]);
          if (edit) broken.push([name,cell.name,'campo grigio modificabile']);
        }
        if (W.yellow(cell.style.fill) && !edit && cell.value !== '') totals.alerts++;
        if (edit && (cell.formula || cell.link)) broken.push([name,cell.name,'cella protetta modificabile']);
        totals.editors += +edit;
        if (original.style.fill !== cell.style.fill) totals.CF++;
        if (!cell.link) continue;
        totals.links++;
        if (original.link) totals.native++; else totals.generated++;
        if (cell.link.internal) {
          const dest = cell.link.internal, target = meta.get(dest.sheet);
          if (!target || dest.row > target.gridProperties.rowCount || dest.col > target.gridProperties.columnCount) {
            broken.push([name,cell.name,dest]);
          }
        } else if (cell.link.url && !/^(https?:|mailto:|tel:)/.test(cell.link.url)) broken.push([name,cell.name,'protocollo']);
      }
    }
    const route = link => link?.internal ? link.internal.sheet+'!'+link.internal.name : link?.url;
    const editors = [
      ['Personalizza',['C7','D7','F7','B50'],['C9','D9','F9','A34']],
      ['Monitoraggio',['B9','B15'],[]],
      ['Cardio',['B13'],[]]
    ];
    for (const [name, editable, readOnly] of editors) {
      const tab = seen.get(name);
      for (const [entries, expected] of [[editable,true],[readOnly,false]]) {
        for (const ref of entries) {
          const cell = tab && book.present(tab,tab.cells.get(ref));
          if (!cell || W.editable(cell,{mode:'auto'}) !== expected) broken.push([name,ref,'modifica attesa: '+expected]);
        }
      }
    }
    for (const [name,addr,fill,link] of ground.sample) {
      const tab = seen.get(name), cell = book.present(tab,tab.cells.get(addr));
      if (!cell) continue;
      if (fill) {
        totals.comparedColor++;
        const displayed = cell.style.fill || '#ffffff';
        if (fill !== displayed) deltas.push([name,addr,'colore',fill,displayed]);
      }
      if (link) {
        totals.comparedLink++;
        const expected = route(book.resolveLink(link,name)), observed = route(cell.link);
        if (expected !== observed) deltas.push([name,addr,'link',expected,observed]);
        const exported = publicBook.sheet(name);
        const publicLink = publicBook.present(exported, exported.cells.get(addr))?.link;
        const fromPublic = route(publicBook.resolveLink(link,name,publicLink));
        if (expected !== fromPublic) deltas.push([name,addr,'link senza accesso',expected,fromPublic]);
      }
    }
    await new Promise((resolve,reject) => {
      const request = indexedDB.open('quadro-fogli',1);
      request.onsuccess = () => {
        const tx = request.result.transaction('session','readwrite');
        tx.objectStore('session').put({ source, bytes:new Uint8Array(raw), name:ground.tabs[0].title,
          rule:{ mode:'yellow',color:'' } },'current');
        tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
      };
      request.onerror = () => reject(request.error);
    });
    return { totals, broken, deltas,inactive };
  },{ fixture:fixture.href,ground });
  console.log(JSON.stringify({ audit }));
  assert.deepEqual(audit.broken,[]);
  assert.deepEqual(audit.deltas,[]);
  assert.ok(audit.totals.disabledInputs>0);
  await page.reload();
  await page.getByRole('heading', { name:tabs[0].title,exact:true }).waitFor();
  if (hideCoordinates) {
    await page.getByRole('button',{ name:'Menu foglio',exact:true }).click();
    await page.getByRole('switch',{ name:'Coordinate della griglia',exact:true }).click();
    await page.getByRole('button',{ name:'Chiudi',exact:true }).click();
  }
  const layouts = [];
  for (const [width,height] of [[320,740],[390,844],[430,932],[844,390]]) {
    await page.setViewportSize({ width,height });
    for (const [index, sheet] of tabs.entries()) {
      await page.getByRole('button',{ name:'Menu foglio',exact:true }).click();
      await page.getByRole('navigation',{ name:'Fogli della cartella' }).getByRole('button',{ name:sheet.title,exact:true }).click();
      await page.getByRole('heading',{ name:sheet.title,exact:true }).waitFor();
      const layout = await page.evaluate(() => {
        const grid = document.getElementById('content'), bounds = grid.getBoundingClientRect();
        const titles = [];
        for (const el of grid.querySelectorAll('td.merged > .cell-content')) {
          const r = el.getBoundingClientRect();
          if (r.x >= bounds.left - 1 && r.x < 45 && r.y < bounds.bottom && el.textContent.trim()) {
            titles.push({ wrap:r.right <= bounds.right+1 && el.scrollWidth <= el.clientWidth+1, ref:el.parentNode.dataset.cell });
          }
        }
        return { occupied:bounds.width===innerWidth && bounds.height===innerHeight,
          widthFilled:grid.querySelector('table').getBoundingClientRect().width>=bounds.width-1,
          pageOverflow:document.documentElement.scrollWidth>innerWidth+1, coordinates:!!grid.querySelector('.coordinates,.row-number'),
          rows:grid.querySelectorAll('tr[data-row]').length, titles,
          charts:[...grid.querySelectorAll('.sheet-chart')].map(el => el.getBoundingClientRect().right<=bounds.right+1) };
      });
      assert.equal(layout.occupied,true);
      assert.equal(layout.widthFilled,true,sheet.title+' a '+width+' px');
      assert.equal(layout.pageOverflow,false);
      assert.equal(layout.coordinates,!hideCoordinates,sheet.title);
      assert.ok(layout.rows>0 && layout.rows<100);
      layouts.push({ sheet:sheet.title,width,...layout });
      if (output && width===390) await page.screenshot({ path:join(output,String(index+1).padStart(2,'0')+'.png') });
    }
  }
  assert.deepEqual(runtime,[]);
  const unwrapped = layouts.flatMap(x => x.titles.filter(t => !t.wrap).map(t => [x.sheet,x.width,t.ref]));
  const charts = layouts.flatMap(x => x.charts);
  console.log(JSON.stringify({ tabs:tabs.length, technical:ground.tabs.length-tabs.length, views:layouts.length, coordinates:!hideCoordinates, ...audit,
    unwrapped, chartPreviews:charts.length, chartOverflows:charts.filter(v => !v).length }));
  assert.deepEqual(unwrapped,[]);
  assert.ok(charts.length>0 && charts.every(Boolean));
} finally {
  await ctx.close();
  await browser.close();
}
