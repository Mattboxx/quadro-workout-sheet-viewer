import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';

const pw = await import(process.env.PW_MODULE ? pathToFileURL(process.env.PW_MODULE) : 'playwright');
const engine = process.env.QUADRO_ENGINE || 'webkit';
const browser = await pw[engine].launch({ channel:process.env.QUADRO_CHANNEL });
const origin = process.env.QUADRO_URL || 'http://127.0.0.1:8769/fogli/';
const context = await browser.newContext({ viewport:{ width:390, height:844 }, isMobile:true, hasTouch:true, acceptDownloads:true,
  userAgent:'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' });
const page = await context.newPage();
const fixtureScript = fileURLToPath(new URL('./quadro-fixture.js',import.meta.url));
await context.addInitScript({ path:fixtureScript });
const errors = [];
page.on('pageerror', err => errors.push(err.message));
page.setDefaultTimeout(12000);
const ready = performance.now();
const showMenu = tab => tab.getByRole('button', { name:'Menu foglio', exact:true }).click();
const coordinates = tab => tab.getByRole('switch', { name:'Coordinate della griglia',exact:true });
const dialogShots = process.env.QUADRO_DIALOG_SHOTS;
if (dialogShots) await mkdir(dialogShots, { recursive:true });
async function checkDialog(tab, name, shot) {
  const dialog = tab.getByRole('dialog', { name, exact:true });
  const sizes = await dialog.evaluate(async el => {
    await Promise.all(el.getAnimations().map(anim => anim.finished.catch(() => {})));
    const r = el.getBoundingClientRect();
    return { top:r.top, bottom:r.bottom, width:r.width, screenHeight:innerHeight, screenWidth:innerWidth, scroll:el.scrollWidth,
      animation:getComputedStyle(el).animationName, iconAnimation:getComputedStyle(el.querySelector('.dialog-icon .ui-icon')).animationName };
  });
  assert.ok(sizes.top >= -.5 && sizes.bottom <= sizes.screenHeight + .5);
  assert.ok(sizes.width <= sizes.screenWidth && sizes.scroll <= sizes.width, 'Il pannello deve rientrare senza scorrimento orizzontale');
  if (dialogShots && shot) await tab.screenshot({path:join(dialogShots, shot + '.png')});
  return sizes;
}
async function menuAction(tab, name) {
  if (name === 'Apri foglio' && await tab.locator('#empty-open').isVisible()) {
    await tab.locator('#empty-open').click();
  } else {
    await showMenu(tab);
    await tab.getByRole('dialog', { name:'Fogli', exact:true }).getByRole('button', { name, exact:true }).click();
  }
  if (name === 'Apri foglio') await tab.locator('#open-dialog').waitFor();
}
async function setHome(tab, name) {
  await menuAction(tab,'Impostazioni');
  await tab.getByLabel('Scheda iniziale',{exact:true}).selectOption(name);
  await tab.getByRole('button',{name:'Applica',exact:true}).click();
  await tab.getByRole('dialog',{name:'Impostazioni',exact:true}).waitFor({state:'hidden'});
}
async function setCoordinates(tab, enabled) {
  await menuAction(tab,'Impostazioni');
  const control = coordinates(tab);
  if (await control.getAttribute('aria-checked') !== String(enabled)) await control.click();
  assert.equal(await control.getAttribute('aria-checked'),String(enabled));
  await tab.getByRole('button',{name:'Applica',exact:true}).click();
  await tab.getByRole('dialog',{name:'Impostazioni',exact:true}).waitFor({state:'hidden'});
}
async function checkNumericKeyboard(tab, cell, mode, value) {
  await tab.getByRole('button',{name:new RegExp('^Modifica ' + cell + '(,|$)')}).tap();
  const field = tab.locator('#edit-value');
  assert.equal(await field.getAttribute('inputmode'),mode);
  assert.equal(await field.evaluate(input => input === document.activeElement),true);
  await field.fill(value);
  const numeric = await field.elementHandle();
  await numeric.evaluate(input => input.setSelectionRange(1,2));
  await tab.getByRole('button',{name:'Tastiera completa',exact:true}).tap();
  assert.equal(await numeric.evaluate(input => input.isConnected),false);
  assert.equal(await field.getAttribute('inputmode'),'text');
  assert.equal(await field.inputValue(),value);
  assert.deepEqual(await field.evaluate(input => [input === document.activeElement,input.selectionStart,input.selectionEnd]),[true,1,2]);
  const full = await field.elementHandle();
  await tab.getByRole('button',{name:'Tastierino numerico',exact:true}).tap();
  assert.equal(await full.evaluate(input => input.isConnected),false);
  assert.equal(await field.getAttribute('inputmode'),mode);
  assert.equal(await field.inputValue(),value);
  assert.deepEqual(await field.evaluate(input => [input === document.activeElement,input.selectionStart,input.selectionEnd]),[true,1,2]);
}
async function iPhoneTimerTest() {
  const ctx = await browser.newContext({ ...pw.devices['iPhone 13'] });
  try {
    await ctx.addInitScript({path:fixtureScript});
    await ctx.addInitScript(() => document.addEventListener('click', event => {
      const anchor = event.target.closest('a.quick-timer,#timer-iphone,#iphone-timer-test');
      if (anchor) { event.preventDefault(); window.timerLaunch = anchor.getAttribute('href'); }
    }));
    const phone = await ctx.newPage();
    phone.setDefaultTimeout(12000);
    await phone.goto(origin);
    await menuAction(phone,'Apri foglio');
    const fixture = await phone.evaluate(() => Array.from(window.QuadroDemo()));
    await phone.locator('#file').setInputFiles({name:'iPhone.xlsx',
      mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(fixture)});
    await phone.getByRole('heading',{name:'Allenamento A',exact:true}).waitFor();
    await checkNumericKeyboard(phone,'C6','decimal','12,5');
    const controls = await phone.evaluate(async () => {
      const dialog = document.getElementById('edit-dialog'), viewport = window.visualViewport;
      await Promise.all(dialog.getAnimations().map(anim => anim.finished));
      const visibleBottom = innerHeight - 280;
      Object.defineProperty(viewport,'height',{ configurable:true, value:visibleBottom });
      viewport.dispatchEvent(new Event('resize'));
      const inside = [document.getElementById('edit-keyboard'),dialog.querySelector('[type=submit]')]
        .every(element => element.getBoundingClientRect().bottom <= visibleBottom);
      delete viewport.height;
      viewport.dispatchEvent(new Event('resize'));
      return inside;
    });
    assert.equal(controls,true,'Il cambio tastiera e Salva restano sopra la tastiera');
    await phone.getByRole('button',{name:'Chiudi',exact:true}).click();
    await phone.locator('#edit-dialog').waitFor({state:'hidden'});
    await phone.getByRole('button',{name:'Avvia timer da 0:04',exact:true}).waitFor();
    await menuAction(phone,'Impostazioni');
    await phone.getByLabel('Timer delle pause').selectOption('iphone');
    await checkDialog(phone,'Impostazioni','timer-iphone');
    const testLink = phone.getByRole('link',{name:'Prova 5 secondi',exact:true});
    const setupURL = new URL(await testLink.getAttribute('href'));
    assert.equal(setupURL.searchParams.get('text'),'5');
    assert.equal(new URL(setupURL.searchParams.get('x-success')).hash,'#ritorno-timer');
    assert.equal(await phone.getByRole('link',{name:'Aggiungi Timer Quadro',exact:true}).getAttribute('href'),
      'https://www.icloud.com/shortcuts/720fd44c014b4ae1bb866df0ff85a973');
    await testLink.tap();
    const testURL = new URL(await phone.evaluate(() => window.timerLaunch));
    const testReturn = await ctx.newPage();
    await testReturn.goto(testURL.searchParams.get('x-success'));
    await testReturn.getByRole('dialog',{name:'Impostazioni',exact:true}).waitFor();
    assert.equal(await testReturn.getByLabel('Timer delle pause').inputValue(),'iphone');
    await testReturn.close();
    const chromeReturn = await phone.evaluate(() => {
      Object.defineProperty(navigator,'userAgent',{ configurable:true,value:navigator.userAgent.replace('Version/','CriOS/') });
      const url = window.QuadroTimer.callbackURL(new URL('https://example.com/fogli/'));
      delete navigator.userAgent;
      return url;
    });
    assert.equal(chromeReturn,'googlechromes://example.com/fogli/');
    await phone.getByRole('button',{name:'Applica',exact:true}).click();
    const link = phone.getByRole('link',{name:'Avvia il tempo rimanente in Orologio',exact:true});
    const countdown = phone.getByRole('button',{name:'Avvia timer da 0:04',exact:true});
    await phone.getByRole('button',{name:'Apri il riepilogo',exact:true}).click();
    await phone.locator('[data-cell=A3]').getByRole('button',{name:'Allenamento A',exact:true}).click();
    await phone.locator('.target[data-cell=A1]').waitFor();
    await phone.clock.setFixedTime(new Date());
    await phone.evaluate(() => { delete window.timerLaunch; });
    await countdown.tap();
    assert.equal(await phone.locator('#rest-timer').isVisible(),true);
    assert.equal(await phone.evaluate(() => window.timerLaunch),undefined);
    assert.equal(await phone.locator('#timer-count').textContent(),'0:04');
    const beforeTap = await link.getAttribute('href');
    await link.tap();
    assert.equal(await phone.evaluate(() => window.timerLaunch),beforeTap);
    const request = new URL(beforeTap);
    assert.equal(request.host,'x-callback-url');
    assert.equal(request.pathname,'/run-shortcut');
    assert.equal(request.searchParams.get('name'),'Timer Quadro');
    assert.equal(request.searchParams.get('text'),'4');
    const callback = new URL(request.searchParams.get('x-success'));
    assert.equal(callback.origin,new URL(origin).origin);
    assert.equal(callback.hash,'#ritorno-timer');
    assert.equal(new URL(request.searchParams.get('x-cancel')).searchParams.get('timer-esito'),'annullato');
    assert.equal(new URL(request.searchParams.get('x-error')).searchParams.get('timer-esito'),'errore');
    callback.searchParams.set('result','4');
    const returned = await ctx.newPage();
    await returned.goto(callback.href);
    await returned.locator('.target[data-cell=A1]').waitFor();
    await returned.getByRole('button',{name:'Torna al link precedente',exact:true}).click();
    await returned.getByRole('heading',{name:'Riepilogo',exact:true}).waitFor();
    assert.equal(new URL(returned.url()).hash,'');
    assert.equal(new URL(returned.url()).searchParams.has('result'),false);
    await returned.close();
    assert.equal(await phone.locator('#rest-timer').isVisible(),true);
    assert.equal(await phone.evaluate(() => new URL(window.QuadroTimer.clockURL(210)).searchParams.get('text')),'210');
    await phone.getByRole('button',{name:'Torna al link precedente',exact:true}).click();
    await phone.locator('[data-cell=A3]').getByRole('button',{name:'Allenamento A',exact:true}).click();
    await ctx.addInitScript(() => Object.defineProperty(navigator,'standalone',{value:true}));
    await phone.reload();
    await phone.getByRole('button',{name:'Apri il riepilogo',exact:true}).tap();
    await phone.locator('[data-cell=A3]').getByRole('button',{name:'Allenamento A',exact:true}).tap();
    await phone.locator('.target[data-cell=A1]').waitFor();
    await countdown.tap();
    await link.tap();
    const standaloneURL = new URL(await phone.evaluate(() => window.timerLaunch));
    const publicPage = new URL(origin), webAppURL = 'webapp://' + publicPage.host + publicPage.pathname;
    assert.equal(standaloneURL.searchParams.get('text'),'4');
    assert.equal(standaloneURL.searchParams.get('x-success'),webAppURL);
    const installed = await ctx.newPage();
    await installed.goto(origin);
    await installed.locator('.target[data-cell=A1]').waitFor();
    assert.equal(await installed.getByRole('button',{name:'Torna al link precedente',exact:true}).isVisible(),true);
    await installed.close();
    await menuAction(phone,'Impostazioni');
    await phone.locator('#iphone-timer-setup summary').click();
    assert.equal(await phone.locator('#iphone-return-address').textContent(),webAppURL);
    assert.equal(await phone.locator('#iphone-return-web-app').isVisible(),true);
    assert.equal(await phone.locator('#iphone-return-browser').isVisible(),false);
    await phone.getByLabel('Timer delle pause').selectOption('iphone-direct');
    await phone.getByRole('button',{name:'Applica',exact:true}).click();
    const direct = phone.getByRole('link',{name:'Avvia timer iPhone da 0:04',exact:true});
    await direct.tap();
    const directURL = new URL(await phone.evaluate(() => window.timerLaunch));
    assert.equal(directURL.searchParams.get('text'),'4');
    assert.equal(directURL.searchParams.get('x-success'),webAppURL);
    await menuAction(phone,'Impostazioni');
    await phone.getByLabel('Timer delle pause').selectOption('quadro');
    await phone.getByRole('button',{name:'Applica',exact:true}).click();
    await countdown.waitFor();
    assert.equal(await link.isVisible(),false);
    return true;
  } finally { await ctx.close(); }
}

async function connectedGoogleTest() {
  const ctx = await browser.newContext({ viewport: { width:390, height:844 }, isMobile: true, serviceWorkers:'block' });
  try {
    await ctx.addInitScript({ path:fixtureScript });
    await ctx.route('https://apis.google.com/js/api.js', route => route.fulfill({ contentType: 'application/javascript', body:
      'window.gapi={load:(_,opts)=>opts.callback()}; window.google={picker:{DocsView:class{setMimeTypes(){return this}},PickerBuilder:class{' +
      'addView(){return this}setAppId(){return this}setDeveloperKey(){return this}setOAuthToken(){return this}setOrigin(){return this}setTitle(){return this}' +
      'setCallback(callback){this.callback=callback;return this}build(){return this}setVisible(on){if(on)this.callback({action:window.googleTest.pickerError?"error":"picked",docs:[{id:"fake-book",name:"Copia"}]})}},' +
      'ViewId:{SPREADSHEETS:1},Response:{ACTION:"action",DOCUMENTS:"docs"},Action:{PICKED:"picked",CANCEL:"cancel",ERROR:"error"},Document:{ID:"id",NAME:"name"}}};' }));
    await ctx.addInitScript(() => {
      if (navigator.serviceWorker) navigator.serviceWorker.register = async () => ({});
      sessionStorage.setItem('scheda:oauth:token', JSON.stringify({ value: 'sample', until: Date.now()+60000 }));
      const request = window.fetch.bind(window);
      let mock;
      const observed = window.googleTest = { reads:0, guardReads:0, metaReads:0, writes:[], clears:[], guarded:false,
        conflict:false, pickerError:false, inactive:false, readError:false, writeError:false, newMenu:false, unauthorized:false, protected:false };
      const changed = new Map();
      const json = (body,status=200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
      const nativeRule = ref => ['A9','B9'].includes(ref) ? undefined : ref === 'F5' ? { strict:true, condition:{ type:'ONE_OF_LIST',
        values:(observed.newMenu ? ['Completato','Nota aggiornata'] : ['Completato','Parziale','Saltato']).map(userEnteredValue => ({ userEnteredValue })) } } :
        { strict:true, condition:{ type:'NUMBER_BETWEEN', values:[{userEnteredValue:'0'},{userEnteredValue:'90'}] } };
      window.fetch = (input, config) => {
        const url = new URL(input, location.href);
        const path = url.pathname;
        if (!url.hostname.endsWith('.googleapis.com')) return request(input, config);
        if (path.endsWith('/export')) return Promise.resolve(new Response(window.QuadroDemo()));
        if (path === '/drive/v3/files') return Promise.resolve(json({ files:[
          { id:'fake-book', name:'Copia autorizzata', isAppAuthorized:true },
          { id:'filtered', name:'Foglio senza permesso', isAppAuthorized:false }
        ] }));
        if (path.startsWith('/drive/')) return Promise.resolve(json({ name:'Copia Google collegata', capabilities:{ canEdit:true } }));
        if (observed.unauthorized) return Promise.resolve(json({ error:{ message:'Invalid credentials' } },401));
        const sheet = { properties: { title: 'Allenamento A',sheetId:0,gridProperties:{rowCount:50,columnCount:18} } };
        const ranges = url.searchParams.getAll('ranges');
        if (path.endsWith('values:batchUpdate')) {
          if (observed.writeError) return Promise.resolve(json({error:{message:'Number failed validation'}},400));
          const body = JSON.parse(config.body);
          observed.writes.push(body);
          for (const e of body.data) changed.set(e.range.split('!')[1], e.values[0][0]);
          changed.set('B7',10);
          return Promise.resolve(json({ totalUpdatedCells:1 }));
        }
        if (path.endsWith('values:batchClear')) {
          const { ranges } = JSON.parse(config.body);
          observed.clears.push(...ranges);
          for (const range of ranges) changed.set(range.split('!')[1],'');
          return Promise.resolve(json({ clearedRanges:ranges }));
        }
        mock ??= window.QuadroBook.open(window.QuadroDemo()).sheet('Allenamento A');
        const get = name => changed.has(name) ? changed.get(name) : mock.cells.get(name)?.value ?? '';
        const asValue = value => value === '' ? undefined :
          typeof value === 'number' ? { numberValue:value } : { stringValue:value };
        if (ranges.length && url.searchParams.get('fields')?.includes('formattedValue')) {
          observed.reads++;
          if (observed.readError) return Promise.resolve(json({ error:{ message:'Unable to parse range' } },400));
          return Promise.resolve(json({ sheets:[{ ...sheet, data:ranges.map(range => {
            const [a,b] = range.split('!')[1].split(':').map(window.QuadroBook.address);
            return { startRow:a.row-1, startColumn:a.col-1, rowData:Array.from({ length:b.row-a.row+1 }, (_,i) =>
              ({ values:Array.from({ length:b.col-a.col+1 }, (_,j) => {
                const ref = window.QuadroBook.colName(a.col+j)+(a.row+i), value = get(ref);
                const hyperlink = { A8:'https://docs.google.com/spreadsheets/u/1/d/fake-book/edit?gid=5&range=%24A%2412',
                  D8:'https://docs.google.com/spreadsheets/d/fake-book/edit#gid=9001&range=A1' }[ref];
                return { userEnteredValue:ref === 'B7' ? { formulaValue:'=SUM(B3:B6)' } : asValue(value),
                  effectiveValue:asValue(value), formattedValue:ref === 'A8' ? 'Riepilogo aggiornato' : String(value), hyperlink,
                  dataValidation:['C3','C4','E7','F5'].includes(ref) ? nativeRule(ref) : undefined, ...(ref === 'B7' ?
                  { effectiveFormat:{ backgroundColorStyle:{ themeColor:'ACCENT1' } } } : {}) };
              }) })) };
          }) }] }));
        }
        if (ranges.length) {
          if (!['protectedRanges(', 'themeColors(colorType,color)'].every(field => url.searchParams.get('fields')?.includes(field))) {
            return Promise.resolve(json({error:{message:'Controllo di salvataggio incompleto'}},400));
          }
          observed.guardReads++;
          const [left,right] = ranges[0].split('!')[1].split(':'), name = right || left;
          const value = observed.conflict && name === 'C4' ? 77 : get(name);
          const cell = { userEnteredValue: observed.guarded && name === 'C3' ? { formulaValue:'=40+22.5' } :
            asValue(value),
          dataValidation:nativeRule(name),
          ...(observed.inactive && name === 'C4' ? { effectiveFormat:{ backgroundColorStyle:{
            rgbColor:{ red:238/255,green:242/255,blue:245/255 } } } } : {}),
          userEnteredFormat:{ backgroundColorStyle:{ rgbColor:{ red:1,green:.945,blue:.74 } } } };
          const values = right ? [{ userEnteredValue:asValue(get(left)) },cell] : [cell];
          const protectedRanges = observed.protected ? [{ range:{ startRowIndex:3,endRowIndex:4,startColumnIndex:2,endColumnIndex:3 } }] : [];
          return Promise.resolve(json({ sheets:[{ ...sheet, protectedRanges,data:[{ rowData:[{ values }] }] }] }));
        }
        if (!url.searchParams.get('fields')?.includes('themeColors(colorType,color)')) {
          return Promise.resolve(json({ error:{ message:'Request contains an invalid argument.' } },400));
        }
        observed.metaReads++;
        return Promise.resolve(json({ properties:{ spreadsheetTheme:{ themeColors:[{ colorType:'ACCENT1',
          color:{ rgbColor:{ red:.5,green:.75,blue:.25 } } }] } }, sheets:[sheet,
          { properties:{title:'Riepilogo',sheetId:5,gridProperties:{rowCount:20,columnCount:10}} }] }));
      };
    });
    const live = await ctx.newPage();
    live.on('pageerror', error => console.error(error));
    live.setDefaultTimeout(12000);
    await live.goto(origin);
    await menuAction(live, 'Apri foglio');
    await live.getByRole('button', { name:/Scegli un foglio Google/ }).click();
    assert.equal(await live.getByRole('button', { name:'Foglio senza permesso', exact:true }).count(), 0);
    await live.getByRole('button', { name:'Copia autorizzata', exact:true }).click();
    try { await live.waitForFunction(() => document.getElementById('file-name').textContent === 'Copia Google collegata'); }
    catch (error) { throw new Error('Collegamento simulato: ' + await live.locator('#status').textContent(), { cause:error }); }
    await live.waitForFunction(() => window.googleTest.reads > 0);
    await live.getByRole('button', { name:'Riepilogo aggiornato',exact:true }).click();
    await live.getByRole('heading', { name:'Riepilogo',exact:true }).waitFor();
    const destination = await live.evaluate(() => ({
      target:document.querySelector('.target')?.dataset.cell,
      rows:[...document.querySelectorAll('tr[data-row]')].map(tr => tr.dataset.row),
      tab:document.querySelector('#sheet-name').textContent
    }));
    assert.equal(destination.target, 'A12', JSON.stringify(destination));
    await setHome(live,'Riepilogo');
    await setCoordinates(live,false);
    assert.equal(await live.locator('.coordinates,.row-number').count(),0);
    const oldTarget = await live.locator('[data-cell=A12].target').elementHandle();
    await menuAction(live,'Aggiorna da Google');
    await live.waitForFunction(el => !el.isConnected,oldTarget);
    await live.locator('[data-cell=A12].target').waitFor();
    await live.getByRole('button', { name:'Torna al link precedente',exact:true }).click();
    await live.locator('[data-cell=D8] button.is-link').click();
    await live.getByRole('heading', { name:'Allenamento B',exact:true }).waitFor();
    await live.evaluate(() => { window.googleTest.readError = true; });
    await live.getByRole('button', { name:'Torna al link precedente',exact:true }).click();
    await live.getByText(/Aggiornamento di «Allenamento A» non riuscito.*Unable to parse range/).waitFor();
    await live.evaluate(() => { window.googleTest.readError = false; });
    const metadataBefore = await live.evaluate(() => window.googleTest.metaReads);
    await live.getByRole('button', { name:/^Modifica C3/ }).click();
    await live.locator('#edit-value').fill('64,5');
    await live.getByRole('button', { name:'Salva', exact:true }).click();
    await live.getByText('Salvato in Google Fogli.').waitFor();
    await live.waitForFunction(() => document.querySelector('[data-cell=B7]').textContent === '10');
    assert.equal(await live.locator('[data-cell=B7]').evaluate(el => el.style.getPropertyValue('--fill')), '#80bf40');
    const sent = await live.evaluate(() => window.googleTest.writes);
    assert.deepEqual(sent, [{ valueInputOption:'RAW', data:[{ range:"'Allenamento A'!C3", values:[[64.5]] }] }]);
    assert.deepEqual(await live.evaluate(() => [window.googleTest.guardReads,window.googleTest.metaReads]),[1,metadataBefore]);
    assert.equal(await live.locator('.coordinates,.row-number').count(),0,'Le letture e i salvataggi devono funzionare senza intestazioni');
    await live.evaluate(() => { window.googleTest.guarded = true; });
    await live.getByRole('button', { name:/^Modifica C3/ }).click();
    await live.locator('#edit-value').fill('65');
    await live.getByRole('button', { name:'Salva', exact:true }).click();
    await live.getByText(/La cella appartiene a un calcolo/).waitFor();
    await live.getByRole('button', { name:'Chiudi' }).click();
    await live.evaluate(() => { window.googleTest.conflict = true; });
    await live.getByRole('button', { name:/^Modifica C4/ }).click();
    await live.locator('#edit-value').fill('55');
    await live.getByRole('button', { name:'Salva', exact:true }).click();
    await live.getByText(/La cella è cambiata in Google Fogli/).waitFor();
    assert.equal(await live.evaluate(() => window.googleTest.writes.length), 1);
    await live.getByRole('button', { name:'Chiudi' }).click();
    await live.evaluate(() => { window.googleTest.protected = true; });
    await live.getByRole('button',{name:/^Modifica C4/}).click();
    await live.locator('#edit-value').fill('56');
    await live.getByRole('button',{name:'Salva',exact:true}).click();
    await live.getByText(/La cella è protetta o il foglio è stato spostato/).waitFor();
    await live.getByRole('button',{name:'Chiudi',exact:true}).click();
    await live.evaluate(() => { window.googleTest.protected = false; });
    await live.evaluate(() => { window.googleTest.inactive = true; });
    await live.getByRole('button', { name:/^Modifica C4/ }).click();
    await live.locator('#edit-value').fill('56');
    await live.getByRole('button', { name:'Salva', exact:true }).click();
    await live.getByText(/Il foglio ha disattivato questa cella/).waitFor();
    assert.equal(await live.evaluate(() => window.googleTest.writes.length), 1);
    await live.getByRole('button', { name:'Chiudi' }).click();
    await live.evaluate(() => { window.googleTest.guarded = false; window.googleTest.writeError = true; });
    await live.getByRole('button', { name:/^Modifica C3/ }).click();
    await live.locator('#edit-value').fill('66,5');
    await live.getByRole('button', { name:'Salva', exact:true }).click();
    await live.getByText(/Allenamento A · C3.*ha respinto il salvataggio.*Number failed validation/).waitFor();
    assert.equal(await live.locator('#edit-value').inputValue(), '66,5');
    await live.getByRole('button', { name:'Chiudi' }).click();
    await live.evaluate(() => { window.googleTest.writeError = false; });
    await live.getByRole('button', { name:/^Modifica F5/ }).click();
    await live.evaluate(() => { window.googleTest.newMenu = true; });
    await live.getByRole('button', { name:'Parziale',exact:true }).click();
    await live.getByText(/Il menu è cambiato/).waitFor();
    await live.getByRole('button', { name:'Nota aggiornata',exact:true }).click();
    await live.getByText('Salvato in Google Fogli.').waitFor();
    assert.equal(await live.locator('[data-cell=F5]').innerText(), 'Nota aggiornata');
    await live.getByRole('button', { name:/^Modifica F5/ }).click();
    await live.getByRole('button', { name:'Svuota',exact:true }).click();
    await live.getByText('Salvato in Google Fogli.').waitFor();
    assert.deepEqual(await live.evaluate(() => window.googleTest.clears), ["'Allenamento A'!F5"]);
    await live.getByRole('button', { name:/^Modifica E7/ }).click();
    await live.locator('#edit-value').fill('12');
    await live.getByRole('button', { name:'Salva',exact:true }).click();
    await live.getByText('Salvato in Google Fogli.').waitFor();
    await live.getByRole('button', { name:/^Modifica B9/ }).click();
    await live.locator('#edit-value').fill('012');
    await live.getByRole('button', { name:'Salva',exact:true }).click();
    await live.getByText('Salvato in Google Fogli.').waitFor();
    assert.deepEqual(await live.evaluate(() => window.googleTest.writes.at(-1).data[0].values), [['012']]);
    await live.evaluate(() => { window.googleTest.pickerError = true; });
    await menuAction(live, 'Apri foglio');
    await live.getByRole('button', { name:/Scegli un foglio Google/ }).click();
    await live.getByRole('button', { name:'Scegli da Drive', exact:true }).click();
    await live.getByText('Google non è riuscito ad aprire il selettore dei fogli.', { exact:true }).waitFor();
    await live.getByRole('button', { name:'Copia indirizzo di Quadro', exact:true }).waitFor();
    await live.getByRole('button',{ name:'Chiudi',exact:true }).click();
    await ctx.route('https://accounts.google.com/o/oauth2/v2/auth**', route => {
      const auth = new URL(route.request().url()), redirect = new URL('../',origin);
      redirect.hash = new URLSearchParams({ access_token:'renewed-sample', expires_in:'3600',
        state:auth.searchParams.get('state'), scope:'https://www.googleapis.com/auth/drive.file' });
      return route.fulfill({ contentType:'text/html', body:'<script>location.replace(' + JSON.stringify(redirect.href) + ')</script>' });
    });
    await live.getByRole('button', { name:/^Modifica C5/ }).click();
    await live.locator('#edit-value').fill('10,25');
    await live.evaluate(() => { window.googleTest.unauthorized = true; });
    await live.getByRole('button', { name:'Salva',exact:true }).click();
    await live.locator('#google-session').getByText('Google scollegato',{ exact:true }).waitFor();
    assert.equal(await live.locator('#edit-value').inputValue(), '10,25');
    assert.equal(await live.getByRole('button', { name:'Salva',exact:true }).isDisabled(), true);
    await live.locator('#edit-reconnect').click();
    await live.getByText(/Bozza recuperata/).waitFor();
    assert.equal(await live.locator('#edit-value').inputValue(), '10,25');
    assert.equal(await live.evaluate(() => window.googleTest.writes.length), 0);
    await live.getByRole('button', { name:'Salva',exact:true }).click();
    await live.getByText('Salvato in Google Fogli.').waitFor();
    assert.deepEqual(await live.evaluate(() => window.googleTest.writes[0].data), [{range:"'Allenamento A'!C5", values:[[10.25]]}]);
    await menuAction(live,'Disconnetti Google');
    await live.getByRole('heading',{ name:'Riepilogo',exact:true }).waitFor();
    assert.match(await live.locator('#file-info').textContent(),/sola lettura/);
    return { writes:5, clears:1, resumedDraft:true, nativeOnlyValidation:true, labelledNote:true,
      internalGoogleLinks:true, readError:true, writeError:true, changedMenu:true,
      officialFormula:true, blockedFormula:true, blockedConflict:true, blockedInactive:true, authorizedWithoutPicker:true, pickerErrorRecovery:true };
  } finally { await ctx.close(); }
}
async function callbackTest() {
  const ctx = await browser.newContext();
  try {
    const callback = await ctx.newPage();
    await callback.goto(origin);
    await callback.evaluate(() => sessionStorage.setItem('scheda:oauth:state', JSON.stringify({
      route:'fogli', state:'test-state', at:Date.now()
    })));
    const redirect = new URL('../', origin);
    redirect.hash = new URLSearchParams({ access_token:'sample', expires_in:'3600', state:'test-state',
      scope:'https://www.googleapis.com/auth/drive.file' });
    await callback.goto(redirect.href);
    await callback.getByRole('button', { name:/Scegli un foglio Google/ }).waitFor();
    assert.equal(callback.url(), new URL(origin).href);
    assert.equal(await callback.evaluate(() => Boolean(sessionStorage.getItem('scheda:oauth:token'))), true);
    await callback.close();
    const reopened = await ctx.newPage();
    await reopened.goto(origin);
    await menuAction(reopened,'Apri foglio');
    await reopened.getByRole('button',{ name:/Scegli un foglio Google/ }).waitFor();
    return true;
  } finally { await ctx.close(); }
}
try {
  await page.goto(origin);
  await page.locator('#empty-open').waitFor();
  assert.equal(await page.locator('#content table').count(),0);
  await menuAction(page,'Apri foglio');
  const openPanel = await checkDialog(page,'Apri il tuo foglio','apri-mobile');
  assert.equal(openPanel.animation,'sheet-in');
  assert.equal(openPanel.iconAnimation,'icon-in');
  assert.equal(Math.round(openPanel.bottom),844);
  const fixture = await page.evaluate(() => Array.from(window.QuadroDemo()));
  await page.locator('#file').setInputFiles({ name:'Collaudo.xlsx',
    mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(fixture) });
  await page.getByRole('heading', { name: 'Allenamento A' }).waitFor();
  const demoTime = performance.now() - ready;
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  const touchActions = await page.evaluate(() => [document.documentElement, document.getElementById('content'),
    document.getElementById('menu')].map(el => getComputedStyle(el).touchAction));
  assert.ok(touchActions.every(action => action === 'manipulation' || action.includes('pinch-zoom')));
  const viewportOptions = await page.locator('meta[name=viewport]').getAttribute('content');
  assert.doesNotMatch(viewportOptions,/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(?:\D|$)/i);
  assert.deepEqual(await page.locator('#content').evaluate(grid => {
    const r = grid.getBoundingClientRect();
    return [r.x, r.y, r.width, r.height];
  }), [0,0,390,844]);
  assert.equal(await page.getByRole('button', { name: 'Apri foglio', exact:true }).isVisible(), false);
  assert.equal(await page.getByRole('button', { name: 'Torna al link precedente', exact:true }).isVisible(), false);
  if (process.env.QUADRO_SCREEN) await page.screenshot({ path: process.env.QUADRO_SCREEN, fullPage: true });
  const entryMotion = await page.locator('#menu').evaluate(button => {
    button.click();
    const dialog = document.getElementById('menu-dialog');
    const entry = dialog.getAnimations().find(animation => animation.id === 'menu-enter');
    return { dots:[...button.querySelectorAll('circle')].filter(dot => dot.getAnimations().length).length,
      duration:entry?.effect.getTiming().duration, transform:entry?.effect.getKeyframes()[0].transform };
  });
  assert.deepEqual(entryMotion,{dots:3,duration:360,transform:'translateY(50px)'});
  await checkDialog(page,'Fogli','menu-mobile');
  assert.equal(await page.locator('#menu-dialog .dialog-head #order-tabs').isVisible(),true);
  assert.equal(await page.locator('#order-hint').isVisible(),false);
  await page.getByRole('navigation').locator('[aria-current=page] svg.selection-icon').waitFor();
  assert.equal(await page.locator('#find-sheet').isVisible(),false);
  assert.equal(await coordinates(page).isVisible(),false);
  assert.equal(await page.locator('.coordinates,.row-number').count(),0);
  assert.equal((await page.locator('[data-cell=A3]').boundingBox()).x,0);
  assert.equal(await page.locator('#menu').getAttribute('aria-expanded'), 'true');
  const closeAnimation = await page.getByRole('dialog',{name:'Fogli',exact:true}).evaluate(dialog => {
    dialog.querySelector('[data-close]').click();
    return [dialog.open,getComputedStyle(dialog).animationName,dialog.classList.contains('closing')];
  });
  assert.deepEqual(closeAnimation,[true,'sheet-out',true]);
  await page.getByRole('dialog',{ name:'Fogli',exact:true }).waitFor({ state:'hidden' });
  await setCoordinates(page,true);
  assert.ok(await page.locator('.row-number').count());
  await setCoordinates(page,false);
  assert.equal(await page.locator('.coordinates,.row-number').count(),0);
  await showMenu(page);
  await page.getByRole('button',{name:'Riordina',exact:true}).click();
  await page.getByRole('button',{name:'Sposta Riepilogo in alto',exact:true}).click();
  const ordered = () => page.locator('#tabs .order-name').allTextContents();
  assert.deepEqual(await ordered(),['Allenamento A','Riepilogo','Allenamento B']);
  const grip = await page.locator('[data-tab="Allenamento A"] .order-grip').boundingBox();
  const last = await page.locator('[data-tab="Allenamento B"]').boundingBox();
  await page.mouse.move(grip.x+grip.width/2,grip.y+grip.height/2);
  await page.mouse.down();
  await page.mouse.move(last.x+last.width/2,last.y+last.height*.8,{steps:5});
  await page.waitForFunction(() => document.querySelector('#tabs').lastElementChild.dataset.tab === 'Allenamento A');
  await page.mouse.up();
  assert.deepEqual(await ordered(),['Riepilogo','Allenamento B','Allenamento A']);
  await page.getByRole('button',{name:'Fatto',exact:true}).click();
  await page.getByRole('button',{name:'Chiudi',exact:true}).click();
  await page.locator('#menu-dialog').waitFor({state:'hidden'});
  await page.reload();
  await page.getByRole('heading',{name:'Allenamento A',exact:true}).waitFor();
  await showMenu(page);
  assert.deepEqual(await page.locator('#tabs button').allTextContents(),['Riepilogo','Allenamento B','Allenamento A']);
  await checkDialog(page,'Fogli');
  await page.mouse.click(10,10);
  await page.getByRole('dialog',{ name:'Fogli',exact:true }).waitFor({ state:'hidden' });
  await page.waitForFunction(() => document.getElementById('menu').getAttribute('aria-expanded') === 'false');
  await page.setViewportSize({ width:844,height:390 });
  await page.emulateMedia({ reducedMotion:'reduce' });
  await showMenu(page);
  const landscapePanel = await checkDialog(page,'Fogli','menu-orizzontale');
  assert.equal(landscapePanel.animation,'none');
  assert.equal(landscapePanel.iconAnimation,'none');
  await page.keyboard.press('Escape');
  await page.getByRole('dialog',{ name:'Fogli',exact:true }).waitFor({ state:'hidden' });
  await page.emulateMedia({ reducedMotion:'no-preference' });
  await page.setViewportSize({ width:390,height:844 });
  const durations = await page.evaluate(() => [
    'Pausa 3:00','Recupero: 2 min 30 s','Cyclette a fine seduta: 12 min','Cyclette fatta · 11 min','Pausa 3:00–5:00','Pausa 0:00'
  ].map(window.QuadroTimer.durationIn));
  assert.deepEqual(durations,[180,150,720,0,0,0]);
  await page.getByRole('button',{name:'Avvia timer da 0:04',exact:true}).click();
  await page.getByRole('button',{name:'Metti in pausa il timer',exact:true}).click();
  await page.getByText('In pausa',{exact:true}).waitFor();
  await page.reload();
  await page.getByRole('button',{name:'Riprendi timer',exact:true}).click();
  await page.getByText('Tempo scaduto',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Chiudi timer',exact:true}).click();
  assert.equal(await page.locator('[data-cell=B7] button').count(), 0, 'Una formula gialla resta protetta');
  assert.equal(await page.locator('[data-cell=B3] button').count(), 0, 'Una cella grigia resta protetta');
  const clickAt = performance.now();
  await page.getByRole('button', { name: 'Modifica F5' }).click();
  await checkDialog(page,'Scegli un valore','selettore-mobile');
  assert.equal(await page.getByRole('button',{ name:'Svuota',exact:true }).isVisible(),false);
  await page.getByRole('button', { name: 'Parziale', exact: true }).click();
  await page.locator('#edit-dialog').waitFor({ state:'hidden' });
  const pickerTime = performance.now() - clickAt;
  assert.equal(await page.locator('[data-cell=F5]').innerText(), 'Parziale');

  await checkNumericKeyboard(page,'E6','numeric','12');
  await page.getByRole('button',{name:'Chiudi',exact:true}).click();
  await page.locator('#edit-dialog').waitFor({state:'hidden'});
  await page.getByRole('button',{name:/^Modifica B9/}).tap();
  assert.equal(await page.locator('#edit-value').getAttribute('inputmode'),null);
  assert.equal(await page.locator('#edit-keyboard').isVisible(),false);
  await page.getByRole('button',{name:'Chiudi',exact:true}).click();
  await page.locator('#edit-dialog').waitFor({state:'hidden'});

  await checkNumericKeyboard(page,'C3','decimal','64,5');
  await checkDialog(page,'Modifica valore','modifica-mobile');
  await page.locator('#edit-value').fill('900');
  await page.getByRole('button', { name: 'Salva', exact: true }).click();
  await page.getByText('Il valore è fuori dai limiti del foglio.').waitFor();
  await page.locator('#edit-value').fill('65,5');
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    window.quadroStoredKeys = [];
    IDBObjectStore.prototype.put = function (value,key) {
      window.quadroStoredKeys.push(key);
      return put.call(this,value,key);
    };
  });
  await page.getByRole('button', { name: 'Salva', exact: true }).click();
  await page.locator('#edit-dialog').waitFor({ state:'hidden' });
  assert.equal(await page.locator('[data-cell=C3]').innerText(), '65,5');
  assert.equal(await page.locator('[data-cell=C3]').evaluate(el => getComputedStyle(el).boxShadow),'none');
  assert.deepEqual(await page.evaluate(() => window.quadroStoredKeys),['current']);

  const save = page.waitForEvent('download');
  await menuAction(page, 'Scarica copia');
  const download = await save;
  const bytes = [...await readFile(await download.path())];
  const observed = await page.evaluate(bytes => {
    const book = window.QuadroBook.open(Uint8Array.from(bytes));
    const sheet = book.sheet('Allenamento A');
    return [sheet.cells.get('C3').value, sheet.cells.get('F5').value, sheet.cells.get('B7').formula, sheet.cells.get('A8').link.internal.sheet];
  }, bytes);
  assert.deepEqual(observed, [65.5,'Parziale',true,'Riepilogo']);

  await page.getByRole('button', { name: 'Apri il riepilogo' }).click();
  await page.getByRole('heading', { name: 'Riepilogo', exact: true }).waitFor();
  await page.clock.setFixedTime(new Date(2026,11,2,12));
  await setHome(page,'Riepilogo');
  await page.getByRole('button', { name: 'Torna al link precedente',exact: true }).click();
  await page.getByRole('heading', { name: 'Allenamento A',exact: true }).waitFor();
  const homeButton = page.getByRole('button',{name:'Vai alla scheda iniziale',exact:true});
  await homeButton.tap();
  await page.getByRole('heading',{name:'Riepilogo',exact:true}).waitFor();
  assert.equal(await homeButton.isVisible(),false);
  await showMenu(page);
  await page.getByRole('navigation',{name:'Fogli della cartella'}).getByRole('button',{name:'Allenamento A',exact:true}).click();
  await page.getByRole('heading',{ name:'Allenamento A',exact:true }).waitFor();
  await page.reload();
  await page.getByRole('heading',{ name:'Allenamento A',exact:true }).waitFor();
  await page.clock.setFixedTime(new Date(2026,11,3,7));
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await page.getByRole('heading',{ name:'Riepilogo',exact:true }).waitFor();
  await showMenu(page);
  await page.getByRole('navigation',{name:'Fogli della cartella'}).getByRole('button',{name:'Allenamento A',exact:true}).click();
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await page.getByRole('heading',{ name:'Allenamento A',exact:true }).waitFor();
  await page.clock.setFixedTime(new Date(2026,11,4,7));
  await page.reload();
  await page.getByRole('heading',{ name:'Riepilogo',exact:true }).waitFor();
  await setHome(page,'');
  await showMenu(page);
  await page.getByRole('navigation',{name:'Fogli della cartella'}).getByRole('button',{name:'Allenamento A',exact:true}).click();
  await page.getByRole('heading',{ name:'Allenamento A',exact:true }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Torna al link precedente', exact:true }).isVisible(), false);
  assert.equal(await page.locator('[data-cell=B3]').innerText(), '3', 'La griglia completa conserva i valori protetti');
  await page.locator('.grid').getByText('Panca piana').waitFor();
  await page.getByRole('button', { name: 'Apri il riepilogo' }).waitFor();
  await menuAction(page, 'Impostazioni');
  await checkDialog(page,'Impostazioni','impostazioni-mobile');
  assert.equal(await page.getByLabel('Timer delle pause').isVisible(),false,'Su Android resta il timer in Quadro');
  await page.locator('#mode').selectOption('read');
  await page.getByRole('button', { name: 'Applica' }).click();
  assert.equal(await page.getByRole('button', { name: /^Modifica / }).count(), 0);

  let real;
  if (process.env.QUADRO_XLSX) {
    await menuAction(page, 'Apri foglio');
    const at = performance.now();
    await page.locator('#file').setInputFiles(process.env.QUADRO_XLSX);
    await page.getByRole('heading', { name: 'GUIDA', exact: true }).waitFor();
    const importMs = Math.round(performance.now()-at);
    await page.getByRole('button', { name: /Vai a INIZIA QUI/ }).click();
    await page.getByRole('heading', { name: 'INIZIA QUI', exact: true }).waitFor();
    await page.setViewportSize({ width:320,height:680 });
    await showMenu(page);
    await checkDialog(page,'Fogli','menu-scheda-320');
    const compact = await page.locator('#menu-dialog').evaluate(dialog => {
      const head = dialog.querySelector('.dialog-head'), list = dialog.querySelector('#tabs');
      return head.contains(dialog.querySelector('#order-tabs')) && list.clientHeight > innerHeight * .4;
    });
    assert.equal(compact,true,'Il riordino lascia almeno il 40% dello schermo all’elenco delle schede');
    const search = page.getByRole('searchbox',{ name:'Cerca scheda',exact:true });
    await search.fill('senza risultati');
    await page.getByText('Nessuna scheda corrisponde alla ricerca.',{ exact:true }).waitFor();
    await search.fill('  SPÀLLE ');
    assert.deepEqual(await page.locator('#tabs button:not([hidden])').allTextContents(),['Spalle (fac.)']);
    await search.press('Enter');
    await page.getByRole('heading', { name:'Spalle (fac.)',exact:true }).waitFor();
    await showMenu(page);
    assert.equal(await search.inputValue(),'');
    await search.fill('spinta');
    await search.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.getByRole('heading', { name: 'Spinta', exact: true }).waitFor();
    await page.setViewportSize({ width:1280,height:800 });
    await showMenu(page);
    const desktopPanel = await checkDialog(page,'Fogli','menu-desktop');
    assert.ok(desktopPanel.width < desktopPanel.screenWidth / 2);
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width:390,height:844 });
    const before = await page.locator('#content').evaluate(el => el.scrollHeight);
    await page.locator('#content').evaluate(el => { el.scrollTop = el.scrollHeight * .65; });
    await page.waitForFunction(() => Number(document.querySelector('tr[data-row]')?.dataset.row) > 500);
    assert.ok(before > 30000);
    assert.ok(await page.locator('tr[data-row]').count() < 90);
    await page.locator('#content').evaluate(el => { el.scrollTop = 0; });
    await page.getByRole('button', { name:'SETT. 24', exact:true }).click();
    await page.locator('[data-cell=A1741].target').waitFor();
    assert.equal(await page.locator('[data-cell=A1741].target').evaluate(el => getComputedStyle(el).outlineStyle),'none');
    const scrollAfterJump = await page.locator('#content').evaluate(el => el.scrollTop);
    assert.ok(scrollAfterJump > 30000);
    await setCoordinates(page,false);
    await page.locator('[data-cell=A1741].target').waitFor();
    assert.equal(await page.locator('.coordinates,.row-number').count(),0);
    await page.getByRole('button', { name:'Torna al link precedente', exact:true }).click();
    assert.ok(await page.locator('#content').evaluate(el => el.scrollTop) < 400);
    await page.locator('#content').evaluate(el => { el.scrollTop = 950; });
    const input = page.locator('[data-cell=D34] button');
    await input.click();
    await page.getByRole('button', { name: 'In Spinta', exact: true }).click();
    await page.locator('#edit-dialog').waitFor({ state:'hidden' });
    assert.equal(await page.locator('[data-cell=D34]').innerText(), 'In Spinta');
    await page.reload();
    await page.getByRole('heading', { name: 'Spinta', exact: true }).waitFor();
    assert.equal(await page.locator('.coordinates,.row-number').count(),0,'La preferenza deve restare dopo la riapertura');
    await page.locator('#content').evaluate(el => { el.scrollTop = 950; });
    assert.equal(await page.locator('[data-cell=D34]').innerText(), 'In Spinta');
    const saveReal = page.waitForEvent('download');
    await menuAction(page, 'Scarica copia');
    const output = await saveReal;
    const actual = await readFile(await output.path());
    const after = await page.evaluate(async data => {
      const file = await (await fetch(data)).arrayBuffer();
      const reopened = window.QuadroBook.open(file);
      const tab = reopened.sheet('Spinta');
      return [tab.cells.get('D34').value, tab.cells.get('D34').rule.type, reopened.sheet('GUIDA').cells.get('A4').link.internal.sheet];
    }, 'data:application/octet-stream;base64,' + actual.toString('base64'));
    assert.deepEqual(after, ['In Spinta','list','INIZIA QUI']);
    real = { importMs, nativeLink: true, validation: true, restored: true, export: true, continuousScroll: true, distantLink: true };
  }
  const anonymous = await browser.newPage({ viewport: { width:390, height:844 }, isMobile: true });
  try {
    await anonymous.goto(origin);
    await menuAction(anonymous, 'Apri foglio');
    await anonymous.locator('#url').fill('https://example.com/spreadsheets/d/falso/edit');
    await anonymous.getByRole('button', { name: 'Apri', exact: true }).click();
    await anonymous.getByText('Incolla un link di condivisione Google Fogli da docs.google.com.').waitFor();
    if (process.env.QUADRO_PUBLIC_TEST === '1') {
      await anonymous.locator('#url').fill('https://docs.google.com/spreadsheets/d/1XWJLkAwch5GXAt_7zOFDcg8Wm8Xv29_8PWuuW15qmAE/edit');
      await anonymous.getByRole('button', { name: 'Apri', exact: true }).click();
      await anonymous.waitForFunction(() => document.getElementById('file-info').textContent.includes('Copia dal link'), null, { timeout:18000 });
    }
  } finally { await anonymous.context().close(); }
  assert.deepEqual(errors, []);
  const entry = await browser.newPage();
  try {
    await entry.goto(new URL('../', origin).href);
    await entry.locator('#empty-open').waitFor();
    assert.equal(entry.url(), new URL(origin).href);
    assert.equal(await entry.locator('header, aside').count(), 0);
  } finally { await entry.context().close(); }
  const live = process.env.QUADRO_LIVE_TEST === '1' ? await connectedGoogleTest() : null;
  const callback = live ? await callbackTest() : null;
  const iPhoneTimer = await iPhoneTimerTest();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const cachedSheet = await page.locator('#sheet-name').textContent();
  await context.setOffline(true);
  await page.reload({ waitUntil:'domcontentloaded' });
  await page.getByRole('heading', { name:cachedSheet, exact:true }).waitFor();
  await context.setOffline(false);
  console.log(JSON.stringify({ demoMs: Math.round(demoTime), pickerMs: Math.round(pickerTime), download: true,
    publicGoogle: process.env.QUADRO_PUBLIC_TEST === '1', real, live, callback, iPhoneTimer, offline:true,
    numericKeyboard:true, order:true, menuOpening:true, defaultHiddenCoordinates:true, lightweightSave:true, viewport:'390x844', engine }));
} finally {
  await context.close();
  await browser.close();
}
