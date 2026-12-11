import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';

const pw = await import(process.env.PW_MODULE ? pathToFileURL(process.env.PW_MODULE) : 'playwright');
const engine = process.env.QUADRO_ENGINE || 'webkit';
const browser = await pw[engine].launch({ channel:process.env.QUADRO_CHANNEL });
const origin = process.env.QUADRO_URL || 'http://127.0.0.1:8769/sheets/';
const context = await browser.newContext({ viewport:{ width:390, height:844 }, isMobile:true, hasTouch:true, acceptDownloads:true, locale:'it-IT',
  userAgent:'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' });
const page = await context.newPage();
const fixtureScript = fileURLToPath(new URL('./quadro-fixture.js',import.meta.url));
await context.addInitScript({ path:fixtureScript });
const errors = [];
page.on('pageerror', err => errors.push(err.message));
page.setDefaultTimeout(12000);
const ready = performance.now();
const showMenu = tab => tab.getByRole('button', { name:'Menu foglio', exact:true }).click();
async function tapThroughSelector(tab, controlId) {
  await tab.locator('[data-cell=F5] button.select').evaluate((selector,id) => {
    const control = document.getElementById(id);
    const { left, top, width, height } = control.getBoundingClientRect();
    const tap = { bubbles:true, cancelable:true, clientX:left+width/2, clientY:top+height/2,
      pointerId:1, pointerType:'touch', isPrimary:true, detail:1 };
    // Reproduce a touch reported against the grid at the position of a floating control.
    selector.dispatchEvent(new PointerEvent('pointerdown',tap));
    selector.dispatchEvent(new PointerEvent('pointerup',tap));
    selector.dispatchEvent(new MouseEvent('click',tap));
  },controlId);
}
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
  await tab.locator('#workbook-loading').waitFor({state:'hidden'});
  if (name === 'Apri foglio' && await tab.locator('#empty-open').isVisible()) {
    await tab.locator('#empty-open').click();
  } else {
    await showMenu(tab);
    await tab.getByRole('dialog', { name:'Fogli', exact:true }).getByRole('button', { name, exact:true }).click();
  }
  if (name === 'Apri foglio') await tab.locator('#open-dialog').waitFor();
}
async function downloadCopy(tab) {
  await menuAction(tab,'Apri foglio');
  if (!await tab.locator('#download').isVisible()) await tab.locator('#excel-files summary').click();
  await tab.getByRole('button',{name:'Scarica copia',exact:true}).click();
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
  await tab.locator('.row-number').first().waitFor({state:enabled ? 'visible' : 'hidden'});
}
const editButton = (tab, cell) => tab.locator('[data-cell="' + cell + '"] [data-edit-cell]');
async function checkNumericKeyboard(tab, cell, mode, value) {
  await editButton(tab,cell).tap();
  const field = tab.locator('#edit-value');
  assert.equal(await field.getAttribute('inputmode'),mode);
  assert.equal(await field.evaluate(input => input === document.activeElement),true);
  await field.fill(value);
  const numeric = await field.elementHandle();
  await numeric.evaluate(input => input.setSelectionRange(1,2));
  const keyboard = tab.getByRole('button',{name:'Tastiera completa',exact:true});
  assert.equal(await keyboard.locator('use').getAttribute('href'),'#i-keyboard');
  assert.equal((await keyboard.textContent()).trim(),'');
  const size = await keyboard.boundingBox();
  assert.ok(size.width >= 44 && size.width <= 48 && size.height >= 44);
  await keyboard.tap();
  assert.equal(await numeric.evaluate(input => input.isConnected),false);
  assert.equal(await field.getAttribute('inputmode'),'text');
  assert.equal(await field.inputValue(),value);
  assert.deepEqual(await field.evaluate(input => [input === document.activeElement,input.selectionStart,input.selectionEnd]),[true,1,2]);
  const full = await field.elementHandle();
  const keypad = tab.getByRole('button',{name:'Tastierino numerico',exact:true});
  assert.equal(await keypad.locator('use').getAttribute('href'),'#i-keypad');
  await keypad.tap();
  assert.equal(await keyboard.locator('use').getAttribute('href'),'#i-keyboard');
  assert.equal(await full.evaluate(input => input.isConnected),false);
  assert.equal(await field.getAttribute('inputmode'),mode);
  assert.equal(await field.inputValue(),value);
  assert.deepEqual(await field.evaluate(input => [input === document.activeElement,input.selectionStart,input.selectionEnd]),[true,1,2]);
}
async function checkEditorAgainstViewport(tab, geometry, event) {
  await tab.evaluate(({geometry,event}) => {
    const viewport = window.visualViewport;
    for (const [key,value] of Object.entries(geometry)) Object.defineProperty(viewport,key,{configurable:true,value});
    if (event) viewport.dispatchEvent(new Event(event));
  },{geometry,event});
  await tab.waitForFunction(() => {
    const { height, width, offsetTop, offsetLeft } = window.visualViewport;
    const field = document.getElementById('edit-value');
    const bounds = field.getBoundingClientRect();
    return field === document.activeElement && bounds.top >= offsetTop && bounds.bottom <= offsetTop + height &&
      bounds.left >= offsetLeft && bounds.right <= offsetLeft + width;
  },null,{timeout:1800});
  await tab.evaluate(geometry => {
    for (const key of Object.keys(geometry)) delete window.visualViewport[key];
    window.visualViewport.dispatchEvent(new Event('resize'));
  },geometry);
}
async function iPhoneTimerTest() {
  const ctx = await browser.newContext({ ...pw.devices['iPhone 13'], locale:'it-IT' });
  try {
    await ctx.addInitScript({path:fixtureScript});
    await ctx.addInitScript(() => Object.defineProperty(navigator,'standalone',{configurable:true,value:true}));
    await ctx.addInitScript(() => document.addEventListener('click', event => {
      const anchor = event.target.closest('a.quick-timer,#iphone-timer-test');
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
    for (const [cell,mode] of [['B11','numeric'],['D11','numeric'],['B15','numeric'],['C15','numeric'],['D15','decimal']]) {
      await editButton(phone,cell).tap();
      assert.equal(await phone.locator('#edit-value').getAttribute('inputmode'),mode,cell);
      assert.equal(await phone.locator('#edit-value').evaluate(input => input === document.activeElement),true,cell);
      assert.equal(await phone.locator('#edit-dialog.viewport-fit').isVisible(),true,'Fallback con dati tastiera in ritardo');
      await phone.getByRole('button',{name:'Chiudi',exact:true}).click();
      await phone.locator('#edit-dialog').waitFor({state:'hidden'});
    }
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
    // The edit stays visible at a non-1 scale, even when WebKit does not dispatch resize.
    await checkEditorAgainstViewport(phone,{height:170,width:285,offsetTop:54,offsetLeft:36,scale:1.35});
    const portrait = phone.viewportSize();
    await phone.setViewportSize({width:portrait.height,height:portrait.width});
    await checkEditorAgainstViewport(phone,{height:145,width:portrait.height,offsetTop:0,offsetLeft:0,scale:1},'resize');
    await phone.setViewportSize(portrait);
    assert.equal(await phone.locator('#edit-value').inputValue(),'12,5');
    await phone.getByRole('button',{name:'Chiudi',exact:true}).click();
    await phone.locator('#edit-dialog').waitFor({state:'hidden'});
    await phone.evaluate(() => { delete navigator.standalone; });
    await phone.getByRole('button',{name:'Avvia timer da 0:04',exact:true}).waitFor();
    await menuAction(phone,'Impostazioni');
    await phone.getByLabel('Timer delle pause').selectOption('iphone');
    await checkDialog(phone,'Impostazioni','timer-iphone');
    const testLink = phone.getByRole('link',{name:'Prova 5 secondi',exact:true});
    const setupURL = new URL(await testLink.getAttribute('href'));
    assert.equal(setupURL.searchParams.get('text'),'5');
    assert.equal(new URL(setupURL.searchParams.get('x-success')).hash,'#ritorno-timer');
    assert.equal(await phone.getByRole('link',{name:'Aggiungi Timer Quadro',exact:true}).getAttribute('href'),
      'https://www.icloud.com/shortcuts/d1c1385c7af04743afa9ad81454c1185');
    assert.match(await phone.locator('#iphone-timer-setup').innerText(),/Aggiungi comando rapido/);
    await testLink.tap();
    const testURL = new URL(await phone.evaluate(() => window.timerLaunch));
    const testReturn = await ctx.newPage();
    await testReturn.goto(testURL.searchParams.get('x-success'));
    await testReturn.getByRole('dialog',{name:'Impostazioni',exact:true}).waitFor();
    assert.equal(await testReturn.getByLabel('Timer delle pause').inputValue(),'iphone');
    await testReturn.close();
    const chromeReturn = await phone.evaluate(() => {
      Object.defineProperty(navigator,'userAgent',{ configurable:true,value:navigator.userAgent.replace('Version/','CriOS/') });
      const url = window.QuadroTimer.callbackURL(new URL('https://example.com/sheets/'));
      delete navigator.userAgent;
      return url;
    });
    assert.equal(chromeReturn,'googlechromes://example.com/sheets/');
    await phone.getByRole('button',{name:'Applica',exact:true}).click();
    const link = phone.getByRole('link',{name:'Avvia timer iPhone da 0:04',exact:true});
    const countdown = phone.getByRole('button',{name:'Avvia timer da 0:04',exact:true});
    await phone.getByRole('button',{name:'Apri il riepilogo',exact:true}).click();
    await phone.locator('[data-cell=A3]').getByRole('button',{name:'Allenamento A',exact:true}).click();
    await phone.locator('.target[data-cell=A1]').waitFor();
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
    assert.equal(await phone.locator('#rest-timer').isVisible(),false);
    assert.equal(await phone.evaluate(() => new URL(window.QuadroTimer.clockURL(210)).searchParams.get('text')),'210');
    await phone.getByRole('button',{name:'Torna al link precedente',exact:true}).click();
    await phone.locator('[data-cell=A3]').getByRole('button',{name:'Allenamento A',exact:true}).click();
    await ctx.addInitScript(() => Object.defineProperty(navigator,'standalone',{value:true}));
    await phone.reload();
    await phone.getByRole('button',{name:'Apri il riepilogo',exact:true}).tap();
    await phone.locator('[data-cell=A3]').getByRole('button',{name:'Allenamento A',exact:true}).tap();
    await phone.locator('.target[data-cell=A1]').waitFor();
    await link.tap();
    const standaloneURL = new URL(await phone.evaluate(() => window.timerLaunch));
    assert.equal(standaloneURL.searchParams.get('text'),'4');
    assert.equal(standaloneURL.searchParams.has('x-success'),false);
    await menuAction(phone,'Impostazioni');
    await testLink.waitFor();
    assert.doesNotMatch(await phone.locator('#iphone-timer-setup').innerText(),/rientro|web app|Apri URL/i);
    assert.deepEqual(await phone.locator('#timer-mode option').allTextContents(),['Timer di Quadro','Timer iPhone']);
    await phone.getByLabel('Timer delle pause').selectOption('quadro');
    assert.equal(await testLink.isVisible(),false);
    await phone.getByRole('button',{name:'Applica',exact:true}).click();
    await countdown.waitFor();
    assert.equal(await link.isVisible(),false);
    return true;
  } finally { await ctx.close(); }
}

async function mockGoogleSheets(ctx) {
  await ctx.addInitScript({ path:fixtureScript });
  await ctx.addInitScript(() => {
    sessionStorage.setItem('scheda:oauth:token', JSON.stringify({ value: 'sample', until: Date.now()+3600000 }));
    const request = window.fetch.bind(window);
    let mock;
    const observed = window.googleTest = { reads:0, guardReads:0, metaReads:0, writes:[], guarded:false,
      conflict:false, pickerError:false, inactive:false, readError:false, writeError:false, lostReply:false, newMenu:false,
      unauthorized:false, protected:false, offlineRequests:0, readNetworkError:false };
    const changed = new Map();
    const json = (body,status=200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
    const nativeRule = ref => ['A9','B9'].includes(ref) ? undefined : ref === 'F5' ? { strict:true, condition:{ type:'ONE_OF_LIST',
      values:(observed.newMenu ? ['Completato', '', ...Array.from({ length: 10 }, (_, i) => 'Nota ' + (i + 1)), 'Nota aggiornata'] :
        ['Completato','Parziale','Saltato']).map(userEnteredValue => ({ userEnteredValue })) } } :
      { strict:true, condition:{ type:'NUMBER_BETWEEN', values:[{userEnteredValue:'0'},{userEnteredValue:'90'}] } };
    window.fetch = (input, config) => {
      const url = new URL(input, location.href);
      const path = url.pathname;
      if (!url.hostname.endsWith('.googleapis.com')) return request(input, config);
      if (!navigator.onLine) {
        observed.offlineRequests++;
        return Promise.reject(new TypeError('Simulated client is offline'));
      }
      if (path.endsWith('/export')) return Promise.resolve(new Response(window.QuadroDemo()));
      if (path === '/drive/v3/files') return Promise.resolve(json({ files:[
        { id:'fake-book', name:'Copia autorizzata', isAppAuthorized:true },
        { id:'filtered', name:'Foglio senza permesso', isAppAuthorized:false }
      ] }));
      if (path.startsWith('/drive/')) return Promise.resolve(json({ name:'Copia Google collegata', capabilities:{ canEdit:true } }));
      if (observed.unauthorized) return Promise.resolve(json({ error:{ message:'Invalid credentials' } },401));
      const names = { 'Allenamento A':0,'Allenamento B':9001,'Riepilogo':5 };
      const sheet = title => ({ properties:{ title,sheetId:names[title],gridProperties:{rowCount:50,columnCount:18} } });
      const ranges = url.searchParams.getAll('ranges');
      if (path.endsWith('values:batchUpdate')) {
        if (observed.writeError) return Promise.resolve(json({error:{message:'Number failed validation'}},400));
        const body = JSON.parse(config.body);
        observed.writes.push(body);
        for (const e of body.data) changed.set(e.range,e.values[0][0]);
        changed.set("'Allenamento A'!B7",10);
        if (observed.lostReply) return Promise.reject(new TypeError('Connection lost after write'));
        return Promise.resolve(json({ totalUpdatedCells:body.data.length }));
      }
      mock ??= window.QuadroBook.open(window.QuadroDemo());
      const get = (name,ref) => changed.get("'" + name + "'!" + ref) ?? mock.sheet(name).cells.get(ref)?.value ?? '';
      const asValue = value => value === '' ? undefined :
        typeof value === 'number' ? { numberValue:value } : { stringValue:value };
      if (ranges.length) {
        const fields = url.searchParams.get('fields');
        const appearance = fields?.includes('formattedValue');
        if (appearance) {
          observed.reads++;
          if (observed.readNetworkError) return Promise.reject(new TypeError('Simulated unstable connection'));
          if (observed.readError) return Promise.resolve(json({error:{message:'Unable to parse range'}},400));
        } else {
          observed.guardReads++;
          observed.guardFields = fields;
          if (!['protectedRanges(', 'themeColors(colorType,color)'].every(field => fields?.includes(field))) {
            return Promise.resolve(json({error:{message:'Controllo di salvataggio incompleto'}},400));
          }
        }
        const tabs = new Map();
        for (const range of ranges) {
          const [tabName,refs] = range.match(/^'(.+)'!(.+)$/).slice(1);
          const [a,b = a] = refs.split(':').map(window.QuadroBook.address);
          const tab = tabs.get(tabName) || { ...sheet(tabName), data:[],
            protectedRanges:observed.protected && tabName === 'Allenamento A' ?
              [{range:{startRowIndex:3,endRowIndex:4,startColumnIndex:2,endColumnIndex:3}}] : [] };
          tab.data.push({ startRow:a.row-1,startColumn:a.col-1,rowData:Array.from({ length:b.row-a.row+1 },(_,i) =>
            ({ values:Array.from({ length:b.col-a.col+1 },(_,j) => {
              const ref = window.QuadroBook.colName(a.col+j)+(a.row+i);
              const isA = tabName === 'Allenamento A';
              const value = !appearance && isA && observed.conflict && ref === 'C4' ? 77 : get(tabName,ref);
              const formula = ref === 'B7' && tabName !== 'Riepilogo' || !appearance && isA && observed.guarded && ref === 'C3';
              const userEnteredValue = formula ? {formulaValue:'=40+22.5'} : asValue(value);
              if (appearance) {
                const hyperlink = isA ? { A8:'https://docs.google.com/spreadsheets/u/1/d/fake-book/edit?gid=5&range=%24A%2412',
                  D8:'https://docs.google.com/spreadsheets/d/fake-book/edit#gid=9001&range=A1' }[ref] : undefined;
                return { userEnteredValue,effectiveValue:asValue(value),formattedValue:hyperlink && ref === 'A8' ? 'Riepilogo aggiornato' : String(value),hyperlink,
                  dataValidation:['C3','C4','E7','F5'].includes(ref) ? nativeRule(ref) : undefined, ...(ref === 'B7' ?
                  { effectiveFormat:{backgroundColorStyle:{themeColor:'ACCENT1'}} } : {}) };
              }
              return { userEnteredValue,dataValidation:nativeRule(ref),
                ...(observed.inactive && isA && ref === 'C4' && fields.includes('effectiveFormat') ? { effectiveFormat:{backgroundColorStyle:{
                  rgbColor:{red:238/255,green:242/255,blue:245/255}}} } : {}),
                userEnteredFormat:{backgroundColorStyle:{rgbColor:{red:1,green:.945,blue:.74}}} };
            }) })) });
          tabs.set(tabName,tab);
        }
        return Promise.resolve(json({sheets:[...tabs.values()]}));
      }
      if (!url.searchParams.get('fields')?.includes('themeColors(colorType,color)')) {
        return Promise.resolve(json({ error:{ message:'Request contains an invalid argument.' } },400));
      }
      observed.metaReads++;
      return Promise.resolve(json({ properties:{ spreadsheetTheme:{ themeColors:[{ colorType:'ACCENT1',
        color:{ rgbColor:{ red:.5,green:.75,blue:.25 } } }] } }, sheets:Object.keys(names).map(sheet) }));
    };
  });
}

async function connectedGoogleTest() {
  const ctx = await browser.newContext({ viewport:{ width:390, height:844 }, isMobile:true,hasTouch:true,serviceWorkers:'block',locale:'it-IT' });
  try {
    await ctx.route('https://apis.google.com/js/api.js', route => route.fulfill({ contentType: 'application/javascript', body:
      'window.gapi={load:(_,opts)=>opts.callback()}; window.google={picker:{DocsView:class{setMimeTypes(){return this}},PickerBuilder:class{' +
      'addView(){return this}setAppId(){return this}setDeveloperKey(){return this}setOAuthToken(){return this}setOrigin(){return this}setTitle(){return this}' +
      'setCallback(callback){this.callback=callback;return this}build(){return this}setVisible(on){if(on)this.callback({action:window.googleTest.pickerError?"error":"picked",docs:[{id:"fake-book",name:"Copia"}]})}},' +
      'ViewId:{SPREADSHEETS:1},Response:{ACTION:"action",DOCUMENTS:"docs"},Action:{PICKED:"picked",CANCEL:"cancel",ERROR:"error"},Document:{ID:"id",NAME:"name"}}};' }));
    await mockGoogleSheets(ctx);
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
    for (const [cell,label] of [['B11','Serie 1'],['D11','Serie 2'],['D10','RIR finale'],['C3','Carico (kg)']]) {
      await editButton(live,cell).tap();
      assert.equal(await live.locator('#edit-title').innerText(),label);
      assert.equal(await live.locator('#edit-value').getAttribute('inputmode'),cell === 'C3' ? 'decimal' : 'numeric');
      await live.getByRole('button',{name:'Annulla modifica',exact:true}).tap();
      await live.locator('#edit-dialog').waitFor({state:'hidden'});
    }
    for (const width of [320,390]) {
      await live.setViewportSize({width,height:844});
      await editButton(live,'C3').tap();
      const cancel = await live.getByRole('button',{name:'Annulla modifica',exact:true}).boundingBox();
      const confirm = await live.getByRole('button',{name:'Conferma',exact:true}).boundingBox();
      const field = await live.locator('#edit-value').boundingBox();
      const clear = await live.getByRole('button',{name:'Svuota',exact:true}).boundingBox();
      assert.ok(cancel && confirm && cancel.width >= 44 && cancel.height >= 44);
      assert.ok(confirm.x - (cancel.x + cancel.width) >= 100 && cancel.y + cancel.height <= confirm.y,
        'Annulla e Conferma devono stare su lati e righe opposti a ' + width + ' px.');
      assert.ok(field && field.y - (cancel.y + cancel.height) >= 6,
        'Annulla deve avere un margine verticale dal campo di inserimento a ' + width + ' px.');
      assert.ok(clear && clear.height >= 44 && Math.abs(clear.y - field.y) <= 1 && clear.x + clear.width < field.x &&
        confirm.x - (clear.x + clear.width) >= 100,
        'Svuota deve stare a sinistra del campo, sulla stessa riga e lontano dalla spunta a ' + width + ' px.');
      await live.getByRole('button',{name:'Annulla modifica',exact:true}).tap();
      await live.locator('#edit-dialog').waitFor({state:'hidden'});
    }
    const stage = async (cell,value) => {
      await editButton(live,cell).tap();
      assert.equal(await live.locator('#edit-value').evaluate(input => input === document.activeElement),true);
      await live.locator('#edit-value').fill(value);
    };
    const manual = () => live.locator('#batch-save').click();
    const seenWrites = () => live.evaluate(() => window.googleTest.writes);
    const sortedWrites = values => [...values].sort((a,b) => a.range.localeCompare(b.range));
    const checkWrites = (actual,expected) => assert.deepEqual(sortedWrites(actual),sortedWrites(expected));
    const saved = count => live.getByText(count + (count === 1 ? ' modifica salvata in Google Fogli.' : ' modifiche salvate in Google Fogli.'),{exact:true}).waitFor();
    const review = live.getByRole('dialog',{name:'Modifiche da salvare',exact:true});
    const drop = async () => {
      await review.getByRole('button',{name:'Rimuovi dalla bozza',exact:true}).click();
      await review.waitFor({state:'hidden'});
    };
    const metadataBefore = await live.evaluate(() => window.googleTest.metaReads);
    await stage('C3','64,5');
    assert.equal(await live.locator('#edit-dialog:modal').count(),0,'La griglia deve restare accessibile durante la compilazione');
    assert.deepEqual(await live.locator('.cell.is-editing').evaluateAll(cells => cells.map(cell => cell.dataset.cell)),['C3']);
    await stage('C4','55');
    assert.deepEqual(await live.locator('.cell.is-editing').evaluateAll(cells => cells.map(cell => cell.dataset.cell)),['C4']);
    assert.equal(await live.locator('#edit-address').isVisible(),false);
    assert.equal(await live.locator('#edit-address').textContent(),'');
    assert.doesNotMatch(await editButton(live,'C4').getAttribute('aria-label'),/\bC4\b/);
    assert.equal(await live.getByRole('button',{name:'Tastiera completa',exact:true}).locator('use').getAttribute('href'),'#i-keyboard');
    if (dialogShots) await live.screenshot({path:join(dialogShots,'compilazione-rapida.png')});
    await stage('B9','012');
    await checkEditorAgainstViewport(live,{height:290,width:300,offsetTop:36,offsetLeft:24,scale:1.25},'scroll');
    assert.equal(await live.locator('#edit-value').inputValue(),'012');
    await live.evaluate(() => {
      const viewport = window.visualViewport;
      Object.defineProperty(viewport,'height',{ configurable:true,value:viewport.height-350 });
      viewport.dispatchEvent(new Event('resize'));
    });
    await live.waitForFunction(() => {
      const cell = document.querySelector('.cell.is-editing');
      return cell?.dataset.cell === 'B9' && cell.getBoundingClientRect().bottom <= document.querySelector('#edit-dialog').getBoundingClientRect().top + 1;
    });
    await live.evaluate(() => {
      delete window.visualViewport.height;
      window.visualViewport.dispatchEvent(new Event('resize'));
    });
    assert.equal((await seenWrites()).length,0);
    assert.equal(await live.locator('[data-cell=C3]').innerText(),'64,5');
    await manual();
    await saved(3);
    await live.waitForFunction(() => document.querySelector('[data-cell=B7]').textContent === '10');
    assert.equal(await live.locator('[data-cell=B7]').evaluate(el => el.style.getPropertyValue('--fill')),'#80bf40');
    const first = await seenWrites();
    assert.equal(first.length,1);
    assert.equal(first[0].valueInputOption,'RAW');
    checkWrites(first[0].data,[
      {range:"'Allenamento A'!C3",values:[[64.5]]}, {range:"'Allenamento A'!C4",values:[[55]]},
      {range:"'Allenamento A'!B9",values:[['012']]}
    ]);
    assert.deepEqual(await live.evaluate(() => [window.googleTest.guardReads,window.googleTest.metaReads]),[1,metadataBefore]);
    assert.equal(await live.locator('.coordinates,.row-number').count(),0);
    const setFlag = (name,value) => live.evaluate(({name,value}) => { window.googleTest[name] = value; },{name,value});
    const blocked = async (name,cell,value,pattern) => {
      await setFlag(name,true);
      const writes = (await seenWrites()).length;
      await stage(cell,value);
      await manual();
      await review.getByText(pattern).waitFor();
      assert.equal((await seenWrites()).length,writes);
      await drop();
      await setFlag(name,false);
    };
    await blocked('guarded','C3','65',/La cella appartiene a un calcolo/);
    await setFlag('conflict',true);
    await stage('C4','56');
    await manual();
    await review.getByText(/La cella è cambiata in Google Fogli/).waitFor();
    assert.equal((await seenWrites()).length,1);
    assert.doesNotMatch(await review.locator('.batch-item strong').innerText(),/\bC4\b/);
    await review.getByRole('button',{name:'Rivedi',exact:true}).click();
    await live.locator('#edit-dialog').getByText(/Ora contiene 77/).waitFor();
    assert.equal(await live.locator('#edit-value').inputValue(),'56');
    await live.getByRole('button',{name:'Conferma',exact:true}).click();
    await manual();
    await saved(1);
    await setFlag('conflict',false);
    await blocked('protected','C4','57',/La cella è protetta o il foglio è stato spostato/);
    // A recent read lets the save guard skip computed fields; without one it still checks the live format.
    assert.doesNotMatch(await live.evaluate(() => window.googleTest.guardFields),/effective|hyperlink/);
    await setFlag('inactive',true);
    const writesBeforeGuard = (await seenWrites()).length;
    const guard = await live.evaluate(async () => {
      const source = { id:'fake-book', canEdit:true };
      const cell = { row:4, col:3, name:'C4', style:{} };
      const attempt = async seen => {
        try { await window.QuadroGoogle.writeBatch(source,[{ sheet:'Allenamento A',name:'C4',cell,value:58,expected:'diverso',seen }],{ mode:'auto' }); return 'salvato'; }
        catch (error) { return (error.issues || []).map(issue => issue.message).join(' ') || error.message; }
      };
      const stale = await attempt(undefined);
      const staleFields = window.googleTest.guardFields;
      const fresh = await attempt({ style:{ fill:'#fff1bd' } });
      return { stale, staleFields, fresh, freshFields:window.googleTest.guardFields };
    });
    assert.match(guard.stale,/Il foglio ha disattivato questa cella/);
    assert.match(guard.staleFields,/effectiveFormat/);
    assert.match(guard.fresh,/La cella è cambiata in Google Fogli/);
    assert.doesNotMatch(guard.freshFields,/effective/);
    assert.equal((await seenWrites()).length,writesBeforeGuard);
    await setFlag('inactive',false);
    await setFlag('writeError',true);
    await stage('C3','66,5');
    await manual();
    await live.getByText(/ha respinto il salvataggio.*Number failed validation/).waitFor();
    assert.equal(await live.locator('[data-cell=C3]').innerText(),'66,5');
    await live.locator('#batch-review').click();
    await drop();
    await setFlag('writeError',false);
    await editButton(live,'F5').click();
    await setFlag('newMenu',true);
    await live.getByRole('button',{name:'Parziale',exact:true}).click();
    await manual();
    await review.getByText(/Il menu è cambiato/).waitFor();
    await review.getByRole('button',{name:'Rivedi',exact:true}).click();
    const updatedChoices = live.getByRole('group',{name:'Valori disponibili',exact:true});
    await updatedChoices.waitFor();
    assert.equal(await updatedChoices.getByRole('button').count(),12);
    await updatedChoices.getByRole('button',{name:'Nota aggiornata',exact:true}).click();
    await manual();
    await saved(1);
    await editButton(live,'F5').click();
    await live.getByRole('button',{name:'Svuota',exact:true}).click();
    await stage('E7','12');
    await manual();
    await saved(2);
    checkWrites((await seenWrites()).at(-1).data,[
      {range:"'Allenamento A'!F5",values:[['']]}, {range:"'Allenamento A'!E7",values:[[12]]}
    ]);
    const writesAfterClear = (await seenWrites()).length;
    await editButton(live,'F5').tap();
    assert.equal(await live.getByRole('button',{name:'Svuota',exact:true}).isVisible(),false);
    await live.getByRole('button',{name:'Chiudi',exact:true}).tap();
    await live.locator('#edit-dialog').waitFor({state:'hidden'});
    assert.equal(await live.locator('#batch-save').isVisible(),false);
    assert.equal((await seenWrites()).length,writesAfterClear);
    await setFlag('lostReply',true);
    await stage('C3','70');
    await manual();
    await live.getByText(/Connessione a Google non disponibile/).waitFor();
    await live.locator('#google-session').getByText('Sincronizzazione in attesa. Puoi continuare sul dispositivo.',{exact:true}).waitFor();
    assert.equal(await live.locator('#batch-review').innerText(),'1 sul dispositivo');
    assert.equal(await live.locator('#batch-save').innerText(),'Riprova invio');
    const afterLostReply = (await seenWrites()).length;
    await setFlag('lostReply',false);
    await saved(1);
    assert.equal((await seenWrites()).length,afterLostReply,'Un invio già applicato non viene duplicato');
    await setFlag('pickerError',true);
    await menuAction(live,'Apri foglio');
    await live.getByRole('button',{name:/Scegli un foglio Google/}).click();
    await live.getByRole('button',{name:'Scegli da Drive',exact:true}).click();
    await live.getByText('Google non è riuscito ad aprire il selettore dei fogli.',{exact:true}).waitFor();
    await live.getByRole('button',{name:'Copia indirizzo di Quadro',exact:true}).waitFor();
    await live.getByRole('button',{name:'Chiudi',exact:true}).click();
    await live.locator('#open-dialog').waitFor({state:'hidden'});
    await ctx.route('https://accounts.google.com/o/oauth2/v2/auth**',route => {
      const auth = new URL(route.request().url()), redirect = new URL('../',origin);
      assert.equal(auth.searchParams.has('prompt'),false,'Il rinnovo non forza la scelta account');
      redirect.hash = new URLSearchParams({access_token:'renewed-sample',expires_in:'3600',
        state:auth.searchParams.get('state'),scope:'https://www.googleapis.com/auth/drive.file'});
      return route.fulfill({ contentType:'text/html',body:'<script>location.replace(' + JSON.stringify(redirect.href) + ')</script>' });
    });
    await stage('C5','10,25');
    await setFlag('unauthorized',true);
    await manual();
    await live.locator('#google-session').getByText('Google scollegato',{exact:true}).waitFor();
    assert.equal(await live.locator('#batch-save').isDisabled(),true);
    await stage('D6','9');
    await live.locator('#google-reconnect').click();
    await saved(2);
    checkWrites((await seenWrites())[0].data,[
      {range:"'Allenamento A'!C5",values:[[10.25]]}, {range:"'Allenamento A'!D6",values:[[9]]}
    ]);
    await stage('D4','abc');
    await editButton(live,'E4').click();
    await live.getByText('Inserisci un numero valido.',{exact:true}).waitFor();
    assert.equal(await live.locator('#edit-value').inputValue(),'abc');
    assert.equal(await live.locator('#edit-value').getAttribute('aria-invalid'),'true');
    await live.locator('#edit-value').fill('9');
    const writesBeforeIdle = (await seenWrites()).length;
    const check = live.getByRole('button',{name:'Conferma',exact:true});
    assert.equal(await live.getByRole('button',{name:'Avanti',exact:true}).count(),0);
    assert.equal(await check.locator('use').getAttribute('href'),'#i-check');
    assert.ok((await check.boundingBox()).width <= 48);
    await check.tap();
    await live.locator('#edit-dialog').waitFor({state:'hidden'});
    assert.equal(await live.locator('.cell.is-editing').count(),0);
    assert.equal((await seenWrites()).length,writesBeforeIdle,'La spunta chiude e accoda localmente');
    await live.waitForFunction(() => document.querySelector('[data-cell=D4]')?.innerText === '9');
    const rIRBefore = await live.locator('[data-cell=E4]').innerText();
    await stage('E4','3');
    await live.waitForFunction(count => window.googleTest.writes.length > count,writesBeforeIdle);
    await live.getByText('1 da salvare',{exact:true}).waitFor();
    checkWrites((await seenWrites()).at(-1).data,[
      {range:"'Allenamento A'!D4",values:[[9]]}
    ]);
    assert.equal(await live.locator('#edit-dialog').isVisible(),true,'L’invio automatico non chiude il campo');
    assert.equal(await live.locator('#edit-value').evaluate(input => input === document.activeElement),true);
    await live.getByRole('button',{name:'Annulla modifica',exact:true}).tap();
    await live.locator('#edit-dialog').waitFor({state:'hidden'});
    await live.locator('#batch-bar').waitFor({state:'hidden'});
    assert.equal(await live.locator('[data-cell=E4]').innerText(),rIRBefore);
    assert.equal((await seenWrites()).length,writesBeforeIdle + 1,'La × scarta il valore anche dopo l’invio di altre celle');

    await stage('D4','');
    assert.equal(await live.locator('#batch-bar').isVisible(),false);
    await check.tap();
    await live.locator('#edit-dialog').waitFor({state:'hidden'});
    assert.equal(await live.locator('[data-cell=D4]').innerText(),'9');
    await editButton(live,'B9').tap();
    assert.equal(await live.locator('#edit-value').inputValue(),'');
    await check.tap();
    await live.locator('#edit-dialog').waitFor({state:'hidden'});
    assert.equal(await live.locator('#batch-bar').isVisible(),false);
    assert.equal((await seenWrites()).length,writesBeforeIdle + 1,'Una cella lasciata vuota non viene inviata');

    await editButton(live,'D4').tap();
    await live.getByRole('button',{name:'Svuota',exact:true}).tap();
    await stage('E4','0');
    await manual();
    await saved(2);
    checkWrites((await seenWrites()).at(-1).data,[
      {range:"'Allenamento A'!D4",values:[['']]}, {range:"'Allenamento A'!E4",values:[[0]]}
    ]);
    await menuAction(live,'Disconnetti Google');
    await live.getByRole('heading',{name:'Riepilogo',exact:true}).waitFor();
    assert.match(await live.locator('#file-info').textContent(),/bozza locale/);
    return { batch:true,directCellSwitch:true,activeCellFrame:true,checkClosesEditor:true,discardWhileEditing:true,ignoreEmpty:true,explicitClear:true,zero:true,quickValidation:true,automaticAfterReopen:true,rawDraftRestored:true,reconnect:true,retryWithoutDuplicate:true,
      atomicPrecheck:true,clearAndWrite:true,formulaProtection:true,conflictReview:true,blockedInactive:true,nativeOnlyValidation:true,
      labelledNote:true,updatedMenu:true,internalGoogleLinks:true,pickerErrorRecovery:true };
  } finally { await ctx.close(); }
}
async function offlineGoogleTest() {
  const ctx = await browser.newContext({ viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'it-IT' });
  try {
    await mockGoogleSheets(ctx);
    let viewer = await ctx.newPage();
    await viewer.goto(origin);
    await menuAction(viewer,'Apri foglio');
    await viewer.getByRole('button',{name:/Scegli un foglio Google/}).click();
    await viewer.getByRole('button',{name:'Copia autorizzata',exact:true}).click();
    await viewer.waitForFunction(() => document.getElementById('file-info').textContent.includes('Disponibile offline'));
    await ctx.setOffline(true);
    await viewer.locator('#google-session').getByText('Sei offline',{exact:true}).waitFor();
    await editButton(viewer,'C6').tap();
    await viewer.locator('#edit-value').fill('11,25');
    await editButton(viewer,'D5').tap();
    await viewer.locator('#edit-value').fill('13');
    await viewer.close();

    viewer = await ctx.newPage();
    await viewer.goto(origin,{waitUntil:'domcontentloaded'});
    await viewer.getByRole('heading',{name:'Allenamento A',exact:true}).waitFor();
    await viewer.getByText('2 sul dispositivo',{exact:true}).waitFor();
    assert.equal(await viewer.locator('[data-cell=C6]').innerText(),'11,25');
    assert.equal(await viewer.locator('[data-cell=D5]').innerText(),'13');
    assert.equal(await viewer.locator('#batch-save').isDisabled(),true);
    assert.deepEqual(await viewer.evaluate(() => [window.googleTest.offlineRequests,window.googleTest.writes.length]),[0,0]);
    await ctx.setOffline(false);
    await viewer.getByText('2 modifiche salvate in Google Fogli.',{exact:true}).waitFor();
    assert.deepEqual(await viewer.evaluate(() => [...window.googleTest.writes[0].data].sort((a,b) => a.range.localeCompare(b.range))),[
      {range:"'Allenamento A'!C6",values:[[11.25]]}, {range:"'Allenamento A'!D5",values:[[13]]}
    ]);

    await viewer.evaluate(() => { window.googleTest.readNetworkError = true; });
    await viewer.getByRole('button',{name:'Riepilogo aggiornato',exact:true}).click();
    await viewer.locator('#google-session').getByText('Aggiornamento in corso…',{exact:true}).waitFor();
    assert.equal(await viewer.locator('#google-retry-read').isVisible(),false);
    await viewer.locator('#google-session').getByText('Sincronizzazione in attesa. Puoi continuare sul dispositivo.',{exact:true}).waitFor();
    await viewer.evaluate(() => { window.googleTest.readNetworkError = false; });
    await viewer.locator('#google-retry-read').click();
    await viewer.locator('#google-session').waitFor({state:'hidden'});
    return { relaunchedOffline:true,automaticSync:true,retriedRead:true };
  } finally { await ctx.close(); }
}
async function callbackTest() {
  const ctx = await browser.newContext({locale:'it-IT'});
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
async function languageTest() {
  const ctx = await browser.newContext({ ...pw.devices['iPhone 13'], locale:'en-GB' });
  try {
    await ctx.addInitScript({path:fixtureScript});
    const viewer = await ctx.newPage();
    const waitLanguage = language => viewer.waitForFunction(value =>
      window.QuadroLocale?.language === value && document.documentElement.lang === value,language);
    await viewer.goto(origin);
    await waitLanguage('en');
    await viewer.getByRole('button',{name:'Settings',exact:true}).tap();
    const settings = viewer.locator('#settings-dialog');
    await settings.waitFor();
    assert.equal(await viewer.getByLabel('Language',{exact:true}).inputValue(),'system');
    assert.equal(await viewer.getByLabel('Home sheet',{exact:true}).isVisible(),false);
    await viewer.getByLabel('Language',{exact:true}).selectOption('it');
    await settings.getByRole('button',{name:'Apply',exact:true}).click();
    await waitLanguage('it');
    await viewer.getByRole('button',{name:'Apri foglio',exact:true}).click();
    const bytes = await viewer.evaluate(() => Array.from(window.QuadroDemo()));
    await viewer.locator('#file').setInputFiles({name:'Copy.xlsx',
      mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(bytes)});
    await viewer.getByRole('heading',{name:'Allenamento A',exact:true}).waitFor();
    await editButton(viewer,'C3').tap();
    await viewer.locator('#edit-value').fill('64,5');
    await viewer.getByRole('button',{name:'Salva',exact:true}).tap();
    await viewer.locator('#edit-dialog').waitFor({state:'hidden'});

    await menuAction(viewer,'Impostazioni');
    await settings.waitFor();
    assert.equal(await viewer.getByLabel('Lingua',{exact:true}).inputValue(),'it');
    await viewer.getByLabel('Lingua',{exact:true}).selectOption('en');
    await settings.getByRole('button',{name:'Applica',exact:true}).click();
    await waitLanguage('en');
    await viewer.getByRole('heading',{name:'Allenamento A',exact:true}).waitFor();
    assert.equal(await editButton(viewer,'C3').innerText(),'64.5');
    await editButton(viewer,'C3').tap();
    assert.equal(await viewer.locator('#edit-value').inputValue(),'64.5');
    await viewer.locator('#edit-value').fill('900');
    await viewer.getByRole('button',{name:'Save',exact:true}).click();
    await viewer.getByText('The value is outside the range allowed by the spreadsheet.',{exact:true}).waitFor();
    await viewer.getByRole('button',{name:'Close',exact:true}).click();
    await viewer.locator('#edit-dialog').waitFor({state:'hidden'});
    await editButton(viewer,'F5').tap();
    await viewer.getByRole('dialog',{name:'Choose a value',exact:true}).waitFor();
    await viewer.getByRole('button',{name:'Parziale',exact:true}).waitFor();
    await viewer.getByRole('button',{name:'Close',exact:true}).click();
    await viewer.locator('#edit-dialog').waitFor({state:'hidden'});
    assert.deepEqual(await viewer.evaluate(() => ['Rest 3 minutes 30 seconds','Recovery: 45 seconds','Pausa 3:00']
      .map(window.QuadroTimer.durationIn)),[210,45,180]);

    await viewer.getByRole('button',{name:'Spreadsheet menu',exact:true}).tap();
    await viewer.getByRole('button',{name:'Settings',exact:true}).click();
    await checkDialog(viewer,'Settings','impostazioni-inglese');
    await viewer.getByLabel('Language',{exact:true}).selectOption('system');
    await settings.getByRole('button',{name:'Apply',exact:true}).click();
    await settings.waitFor({state:'hidden'});
    assert.equal(await viewer.evaluate(() => localStorage.getItem('quadro:language')),null);
    const privacy = await ctx.newPage();
    await privacy.goto(new URL('../privacy.html',origin).href);
    await privacy.getByRole('heading',{name:'Privacy notice',exact:true}).waitFor();
    assert.equal(await privacy.getByRole('link',{name:'Back to the spreadsheet'}).getAttribute('href'),'./sheets/');
    return true;
  } finally { await ctx.close(); }
}
async function startupLoadingTest() {
  const ctx = await browser.newContext({ ...pw.devices['iPhone 13'], locale:'it-IT' });
  try {
    await ctx.addInitScript({path:fixtureScript});
    await ctx.addInitScript(() => {
      const open = indexedDB.open.bind(indexedDB);
      indexedDB.open = (name, version) => {
        const request = open(name, version);
        if (name === 'quadro-fogli') {
          indexedDB.open = open;
          // Hold the first database-open callback while the rest of the shell loads.
          Object.defineProperty(request, 'onsuccess', { set(callback) {
            request.addEventListener('success', () => {
              window.resumeWorkbookRestore = () => callback.call(request);
            });
          } });
        }
        return request;
      };
    });
    const viewer = await ctx.newPage();
    const loading = viewer.locator('#workbook-loading');
    async function checkLoading(animation) {
      await viewer.waitForFunction(() => window.resumeWorkbookRestore);
      await loading.waitFor();
      assert.equal(await loading.getByText('Caricamento di Quadro…').isVisible(), true);
      assert.equal(await viewer.locator('#content').getAttribute('aria-busy'), 'true');
      assert.equal(await viewer.locator('#empty-open, #empty-settings').evaluateAll(nodes => nodes.some(el => el.getClientRects().length)), false);
      assert.equal(await loading.locator('.workbook-spinner').evaluate(el => getComputedStyle(el).animationName), animation);
      await viewer.evaluate(() => window.resumeWorkbookRestore());
      await loading.waitFor({state:'hidden'});
      assert.equal(await viewer.locator('#content').getAttribute('aria-busy'), 'false');
    }
    await viewer.goto(origin);
    await checkLoading('spin');
    await viewer.locator('#empty-open').waitFor();
    assert.equal(await viewer.locator('#restore-error').isVisible(), false);
    await menuAction(viewer,'Apri foglio');
    const bytes = await viewer.evaluate(() => Array.from(window.QuadroDemo()));
    await viewer.locator('#file').setInputFiles({name:'Ripristino.xlsx',mimeType:'application/octet-stream',buffer:Buffer.from(bytes)});
    await viewer.getByRole('heading',{name:'Allenamento A',exact:true}).waitFor();
    await viewer.waitForFunction(() => document.getElementById('file-info').textContent.includes('Disponibile offline'));

    await viewer.emulateMedia({reducedMotion:'reduce'});
    await ctx.setOffline(true);
    await viewer.reload();
    await checkLoading('none');
    await viewer.getByRole('heading',{name:'Allenamento A',exact:true}).waitFor();
    assert.equal(await viewer.locator('#empty-open').isVisible(), false);
    await ctx.setOffline(false);

    await viewer.evaluate(() => new Promise((resolve,reject) => {
      const request = indexedDB.open('quadro-fogli',1);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction('session','readwrite');
        tx.objectStore('session').delete('workbook');
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onabort = () => { db.close(); reject(tx.error); };
      };
    }));
    await viewer.reload();
    await checkLoading('none');
    await viewer.getByRole('alert').getByText('Quadro non ha potuto riaprire il foglio salvato sul dispositivo.').waitFor();
    await viewer.locator('#restore-retry').waitFor();
    await viewer.locator('#empty-open').waitFor();
    return true;
  } finally { await ctx.close(); }
}
async function scrollPositionTest() {
  const ctx = await browser.newContext({ ...pw.devices['iPhone 13'], locale:'it-IT' });
  try {
    await ctx.addInitScript({path:fixtureScript});
    let viewer = await ctx.newPage();
    await viewer.goto(origin);
    await menuAction(viewer,'Apri foglio');
    const bytes = await viewer.evaluate(() => {
      const { unzipSync, zipSync, strFromU8, strToU8 } = window.fflate;
      const files = unzipSync(window.QuadroDemo());
      for (const n of [1,2]) {
        const path = `xl/worksheets/sheet${n}.xml`;
        const rows = Array.from({length:100},(_,i) => {
          const row = i+12;
          return `<row r="${row}" ht="${i%3 ? 26 : 38}" customHeight="1"><c r="A${row}" t="inlineStr"><is><t>Serie ${row}</t></is></c></row>`;
        }).join('');
        files[path] = strToU8(strFromU8(files[path]).replace('</sheetData>',rows+'</sheetData>'));
      }
      return Array.from(zipSync(files));
    });
    await viewer.locator('#file').setInputFiles({name:'Posizioni.xlsx',mimeType:'application/octet-stream',buffer:Buffer.from(bytes)});
    await viewer.getByRole('heading',{name:'Allenamento A',exact:true}).waitFor();
    await viewer.waitForFunction(() => document.getElementById('file-info').textContent.includes('Disponibile offline'));
    const topButton = () => viewer.getByRole('button',{name:'Torna in cima al foglio',exact:true});
    const content = () => viewer.locator('#content');
    const openTab = async name => {
      await showMenu(viewer);
      await viewer.locator('#tabs button').filter({hasText:name}).click();
      await viewer.getByRole('heading',{name,exact:true}).waitFor();
    };
    const scrollTo = async top => content().evaluate((el,n) => { el.scrollTop = n; },top);
    const y = async () => content().evaluate(el => el.scrollTop);
    const visibleRow = () => content().evaluate(el => {
      const top = el.getBoundingClientRect().top;
      return [...el.querySelectorAll('tr[data-row]')].find(row => row.getBoundingClientRect().bottom > top)?.dataset.row;
    });
    await topButton().waitFor({state:'hidden'});
    await scrollTo(2010);
    await topButton().waitFor();
    const rowA = await visibleRow();
    const geometry=await viewer.evaluate(()=>{
      const grid=document.getElementById('content'),bars=[...document.querySelectorAll('#top-bars > div')];
      const initial=bars.map(b=>b.hidden);
      const row=[...grid.querySelectorAll('tr[data-row]')].find(r=>r.getBoundingClientRect().top>=100);
      const measure=()=>[grid.scrollTop,grid.scrollLeft,grid.scrollHeight,getComputedStyle(grid).paddingTop,row.getBoundingClientRect().top];
      const before=measure(),after=[];
      try{
        for(const bar of bars){bar.hidden=false;after.push(measure());bar.hidden=true;after.push(measure());}
        bars.forEach(b=>b.hidden=false);after.push(measure());
        return {before,after,pointer:getComputedStyle(document.getElementById('top-bars')).pointerEvents};
      }finally{bars.forEach((b,j)=>b.hidden=initial[j]);}
    });
    for(const state of geometry.after)assert.deepEqual(state,geometry.before,'floating notices must not move any row');
    assert.equal(geometry.pointer,'none');
    const menuBox = await viewer.locator('#menu').boundingBox();
    const topBox = await topButton().boundingBox();
    assert.ok(menuBox.y - (topBox.y + topBox.height) >= 15);
    await topButton().evaluate(el => {
      const {x,y,width,height} = el.getBoundingClientRect();
      const point = {clientX:x+width/2,clientY:y+height/2,bubbles:true,cancelable:true,button:0,detail:1};
      el.dispatchEvent(new PointerEvent('pointerdown',{...point,isPrimary:true,pointerType:'touch',pointerId:1}));
      el.dispatchEvent(new MouseEvent('click',{...point,clientY:point.clientY+15}));
    });
    assert.equal(await visibleRow(),rowA);
    await openTab('Allenamento B');
    assert.equal(await y(),0);
    await scrollTo(1280);
    await topButton().waitFor();
    const rowB = await visibleRow();
    await openTab('Allenamento A');
    assert.equal(await visibleRow(),rowA);
    await openTab('Allenamento B');
    assert.equal(await visibleRow(),rowB);

    await viewer.close();
    viewer = await ctx.newPage();
    await viewer.goto(origin);
    await viewer.getByRole('heading',{name:'Allenamento B',exact:true}).waitFor();
    await topButton().waitFor();
    assert.equal(await visibleRow(),rowB);
    await viewer.waitForFunction(() => !!navigator.serviceWorker.controller);
    await ctx.setOffline(true);
    await viewer.reload();
    await viewer.getByRole('heading',{name:'Allenamento B',exact:true}).waitFor();
    assert.equal(await visibleRow(),rowB);
    await topButton().tap();
    assert.equal(await y(),0);
    await topButton().waitFor({state:'hidden'});
    await scrollTo(1280);
    await topButton().waitFor();
    await topButton().evaluate(el=>el.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1})));
    await viewer.waitForFunction(()=>document.getElementById('content').scrollTop===0);
    await viewer.waitForTimeout(100);
    assert.equal(await y(),0);
    await viewer.reload();
    await viewer.getByRole('heading',{name:'Allenamento B',exact:true}).waitFor();
    assert.equal(await y(),0);

    await ctx.setOffline(false);
    await setHome(viewer,'Allenamento A');
    await scrollTo(1280);
    await topButton().waitFor();
    await viewer.evaluate(() => {
      const key = 'quadro:view:home:file:Posizioni.xlsx';
      const home = JSON.parse(localStorage.getItem(key));
      localStorage.setItem(key,JSON.stringify({...home,day:'2000-1-1'}));
    });
    await viewer.reload();
    await viewer.getByRole('heading',{name:'Allenamento A',exact:true}).waitFor();
    assert.equal(await y(),0);
    return true;
  } finally { await ctx.close(); }
}
try {
  const startupLoading = await startupLoadingTest();
  const scrollPosition = await scrollPositionTest();
  await page.goto(origin);
  await page.locator('#empty-open').waitFor();
  assert.equal(await page.locator('#content table').count(),0);
  await menuAction(page,'Apri foglio');
  const openPanel = await checkDialog(page,'Apri il tuo foglio','apri-mobile');
  assert.equal(openPanel.animation,'sheet-in');
  assert.equal(openPanel.iconAnimation,'icon-in');
  assert.equal(Math.round(openPanel.bottom),844);
  assert.equal(await page.locator('#choose').isVisible(),false);
  await page.getByText('File Excel',{exact:true}).click();
  assert.equal(await page.locator('#choose').isVisible(),true);
  assert.equal(await page.locator('#download').isVisible(),false);
  const fixture = await page.evaluate(() => Array.from(window.QuadroDemo()));
  const [filePicker] = await Promise.all([page.waitForEvent('filechooser'),page.locator('#choose').click()]);
  await filePicker.setFiles({ name:'Collaudo.xlsx',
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
  await tapThroughSelector(page,'menu');
  assert.equal(await page.locator('#menu-dialog').isVisible(),true,'Il tocco sui tre puntini apre solo Fogli');
  assert.equal(await page.locator('#edit-dialog').isVisible(),false);
  await page.getByRole('dialog',{name:'Fogli',exact:true}).getByRole('button',{name:'Chiudi',exact:true}).click();
  await page.locator('#menu-dialog').waitFor({state:'hidden'});
  await setCoordinates(page,true);
  assert.ok(await page.locator('.row-number').count());
  const coordinateCell = editButton(page,'F5');
  assert.match(await coordinateCell.getAttribute('aria-label'),/^Modifica F5/);
  await coordinateCell.click();
  assert.equal(await page.locator('#edit-address').isVisible(),true);
  assert.match(await page.locator('#edit-address').innerText(),/ · F5$/);
  await page.getByRole('button',{name:'Chiudi',exact:true}).click();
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
  await tapThroughSelector(page,'timer-close');
  assert.equal(await page.locator('#rest-timer').isVisible(),false);
  assert.equal(await page.locator('#edit-dialog').isVisible(),false);
  assert.equal(await page.locator('[data-cell=B7] button').count(), 0, 'Una formula gialla resta protetta');
  assert.equal(await page.locator('[data-cell=B3] button').count(), 0, 'Una cella grigia resta protetta');
  const clickAt = performance.now();
  await editButton(page,'F5').click();
  await checkDialog(page,'Scegli un valore','selettore-mobile');
  assert.equal(await page.locator('#edit-address').isVisible(),false);
  assert.equal(await page.getByRole('button',{ name:'Svuota',exact:true }).isVisible(),false);
  await page.getByRole('button', { name: 'Parziale', exact: true }).click();
  await page.locator('#edit-dialog').waitFor({ state:'hidden' });
  const pickerTime = performance.now() - clickAt;
  assert.equal(await page.locator('[data-cell=F5]').innerText(), 'Parziale');

  const choices = page.getByRole('group',{name:'Valori disponibili',exact:true});
  const clearChoice = page.getByRole('button',{name:'Svuota',exact:true});
  const closeChoice = page.getByRole('button',{name:'Chiudi',exact:true});
  await editButton(page,'F6').tap();
  await choices.getByRole('button',{name:'Opzione 1',exact:true}).waitFor();
  assert.equal(await choices.getByRole('button').count(),16);
  assert.equal(await choices.evaluate(el => el.scrollHeight > el.clientHeight),true);
  assert.equal(await clearChoice.isVisible(),false);
  await closeChoice.click();
  await choices.waitFor({state:'hidden'});
  assert.equal(await editButton(page,'F6').innerText(),'Scegli');
  await editButton(page,'F6').tap();
  await choices.getByRole('button',{name:'Opzione 16',exact:true}).click();
  await choices.waitFor({state:'hidden'});
  assert.equal(await editButton(page,'F6').innerText(),'Opzione 16');
  await editButton(page,'F6').tap();
  assert.equal(await choices.getByRole('button',{name:'Opzione 16',exact:true}).getAttribute('aria-pressed'),'true');
  assert.ok(await choices.evaluate(el => el.scrollTop > 0),'La scelta attuale deve essere in vista alla riapertura');
  await checkDialog(page,'Scegli un valore','selettore-lungo-mobile');
  await clearChoice.tap();
  await choices.waitFor({state:'hidden'});
  assert.equal(await editButton(page,'F6').innerText(),'Scegli');
  await editButton(page,'F4').tap();
  assert.equal(await choices.getByRole('button').count(),3);
  assert.equal(await clearChoice.isVisible(),false);
  await closeChoice.click();
  await choices.waitFor({state:'hidden'});
  assert.equal(await editButton(page,'F4').innerText(),'Completato');

  await checkNumericKeyboard(page,'E6','numeric','12');
  await page.getByRole('button',{name:'Chiudi',exact:true}).click();
  await page.locator('#edit-dialog').waitFor({state:'hidden'});
  await editButton(page,'B9').tap();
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
  await downloadCopy(page);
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
  await tapThroughSelector(page,'go-home');
  assert.equal(await page.locator('#edit-dialog').isVisible(),false);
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
      const order = head.querySelector('#order-tabs')?.getBoundingClientRect();
      const title = head.querySelector('.dialog-heading').getBoundingClientRect();
      const x = head.querySelector('[data-close]').getBoundingClientRect();
      return order && order.right <= title.left && title.right <= x.left &&
        Math.abs((x.top + x.bottom) - (order.top + order.bottom)) < 2 && list.clientHeight > innerHeight * .4;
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
    await downloadCopy(page);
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
  const anonymous = await browser.newPage({ viewport: { width:390, height:844 }, isMobile: true, locale:'it-IT' });
  try {
    await anonymous.goto(origin);
    await menuAction(anonymous, 'Apri foglio');
    await anonymous.locator('#url').fill('https://example.com/spreadsheets/d/falso/edit');
    await anonymous.getByRole('button', { name: 'Apri', exact: true }).click();
    await anonymous.getByText('Incolla un link di condivisione Google Fogli da docs.google.com.').waitFor();
    if (process.env.QUADRO_PUBLIC_TEST === '1') {
      await anonymous.locator('#url').fill('https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/edit');
      await anonymous.getByRole('button', { name: 'Apri', exact: true }).click();
      await anonymous.waitForFunction(() => document.getElementById('file-info').textContent.includes('Copia dal link'), null, { timeout:18000 });
    }
  } finally { await anonymous.context().close(); }
  assert.deepEqual(errors, []);
  const entry = await browser.newPage({locale:'fr-FR'});
  try {
    await entry.goto(new URL('../', origin).href);
    await entry.locator('#empty-open').waitFor();
    assert.equal(entry.url(), new URL(origin).href);
    assert.equal(await entry.locator('html').getAttribute('lang'),'en');
    assert.equal(await entry.locator('header, aside').count(), 0);
    const manifest = await (await entry.request.get(new URL('../manifest.webmanifest',origin).href)).json();
    assert.deepEqual([manifest.id,manifest.scope,manifest.start_url],['./','./','./sheets/']);
  } finally { await entry.context().close(); }
  const live = process.env.QUADRO_LIVE_TEST === '1' ? await connectedGoogleTest() : null;
  const offlineGoogle = live ? await offlineGoogleTest() : null;
  const callback = live ? await callbackTest() : null;
  const iPhoneTimer = await iPhoneTimerTest();
  const languages = await languageTest();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const cachedSheet = await page.locator('#sheet-name').textContent();
  await context.setOffline(true);
  await page.reload({ waitUntil:'domcontentloaded' });
  await page.getByRole('heading', { name:cachedSheet, exact:true }).waitFor();
  const oldAddress = new URL('../fogli/?source=legacy#bookmark',origin);
  const newAddress = new URL('./?source=legacy#bookmark',origin);
  await page.goto(oldAddress.href,{waitUntil:'domcontentloaded'});
  await page.getByRole('heading', { name:cachedSheet, exact:true }).waitFor();
  assert.equal(page.url(),newAddress.href);
  await menuAction(page,'Apri foglio');
  await page.locator('#file').setInputFiles({ name:'Collaudo offline.xlsx',
    mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(fixture) });
  await page.getByRole('heading',{name:'Allenamento A',exact:true}).waitFor();
  await editButton(page,'C3').tap();
  await page.locator('#edit-value').fill('66,5');
  await page.getByRole('button',{name:'Salva',exact:true}).tap();
  await page.locator('#edit-dialog').waitFor({state:'hidden'});
  const offlineDownload = page.waitForEvent('download');
  await downloadCopy(page);
  const offlineBytes = [...await readFile(await (await offlineDownload).path())];
  assert.equal(await page.evaluate(data => window.QuadroBook.open(Uint8Array.from(data)).sheet('Allenamento A').cells.get('C3').value,offlineBytes),66.5);
  await context.setOffline(false);
  console.log(JSON.stringify({ demoMs: Math.round(demoTime), pickerMs: Math.round(pickerTime), download: true,
    publicGoogle: process.env.QUADRO_PUBLIC_TEST === '1', real, live, offlineGoogle, callback, iPhoneTimer, languages, offline:true, offlineExcelDownload:true, legacyRedirect:true,
    startupLoading, scrollPosition, numericKeyboard:true, order:true, menuOpening:true, defaultHiddenCoordinates:true, lightweightSave:true, viewport:'390x844', engine }));
} finally {
  await context.close();
  await browser.close();
}
