(function () {
  'use strict';
  const W = window.QuadroBook;
  const google = window.QuadroGoogle;
  const timer = window.QuadroTimer;
  const locale = window.QuadroLocale;
  const { t } = locale;
  const inputNumber = new Intl.NumberFormat(locale.formatLocale,{useGrouping:false,maximumSignificantDigits:21});
  const $ = id => document.getElementById(id);
  const coordinatesKey = 'quadro:view:coordinates';
  let showCoordinates = false;
  const presentationKey = 'quadro:view:presentation';
  let presentationMode = 'auto';
  try { if (localStorage.getItem(presentationKey) === 'grid') presentationMode = 'grid'; } catch {}
  try { showCoordinates = localStorage.getItem(coordinatesKey) === 'shown'; } catch {}
  const indexWidth = () => showCoordinates ? 35 : 0;
  const headerHeight = () => showCoordinates ? 29 : 0;
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  // The workout template links its return confirmation to the mode menu; accept any arrow style.
  const returnConfirmation = /^Conferma Rientro(?:\s*(?:→|➡️?))?$/u;
  const draftKey = 'quadro:google:draft';
  const pendingPrefix = 'quadro:google:pending:';
  const renewLead = 2 * 60 * 1000;
  const timerReturnKey = 'quadro:timer:return';
  let book, source, bookBytes, bookId, active, focused, edited, editExpected;
  let googleConnected = false, googleReadFailed = false, googleReadRetry, readFailures = 0;
  let returnEditorFocus = false;
  let googleSessionTimer, reconnecting = false;
  let rule = { mode: 'auto', color: '' };
  let changes = new Map(), remote = new Map(), appearance = new Map(), linkHistory = [], reading, saving = false;
  // When each sheet's appearance was last read from Google in this session; saves trust it for a few minutes.
  const appearanceReadAt = new Map(), appearanceTrust = 10 * 60 * 1000;
  let pending = new Map(), batchIssues = new Map();
  let sending = new Map();
  let batchTimer, batchPaused = false, batchRetry = 0, rawDirty = false;
  let editorText = '', editorSheet, editorFrame;
  let editorViewportChecks = [];
  const iosStandalone = (navigator.standalone || matchMedia('(display-mode: standalone)').matches) &&
    (/iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  let changedCopy = false, snapshotStored = false, opening = false, dbPromise, googleListRequest = 0;
  let restoring = true;
  let orderingTabs = false, tabDrag;
  const expandedCalendars = new Set();
  const calendarKey = () => homeKey(source) + ':' + active.name;
  let rows = [], columns = [], rowTape = [0], colTape = [0], mounted, measured = new Map();
  let pageTransition;
  let presentationGrid = false, dashboardRows = null, sectionRows = new Map(), sessionRows = new Map();
  let frame = 0, readTimer = 0, toastTimer = 0, readSignature = '', scrollSaveTimer = 0;

  function node(tag, attrs, ...content) {
    const el = document.createElement(tag);
    for (const [k,v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'click') el.addEventListener('click', v);
      else if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    el.append(...content.flat().filter(x => x != null)); return el;
  }
  function icon(name, classes = '') {
    const namespace = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(namespace, 'svg');
    const use = document.createElementNS(namespace, 'use');
    svg.setAttribute('class', ('ui-icon ' + classes).trim());
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', '#i-' + name);
    svg.append(use);
    return svg;
  }
  const currentValue = (sheet, name) => {
    const values = source.kind === 'google' ? remote.get(sheet) : changes.get(sheet);
    return values?.get(name);
  };
  const entryKey = (sheet,name) => JSON.stringify([sheet,name]);
  const pendingEntry = (sheet,name) => pending.get(entryKey(sheet,name));
  const quickEditing = () => $('edit-dialog').open && $('edit-dialog').classList.contains('quick-edit');
  const typedEditorValue = () => $('edit-value')?.value?.trim();
  const valueOf = cell => pendingEntry(active.name,cell.name)?.value ?? currentValue(active.name,cell.name) ?? cell.value;
  const mutable = (cell, tab = active) => {
    if (!cell || tab.hidden || source.kind === 'google' && !source.canEdit) return false;
    const original = tab.cells.get(cell.name);
    return W.editable(original && original !== cell ? { ...cell,style:original.style } : cell,rule);
  };
  const meaningful = cell => cell.value !== '' || cell.formula || cell.link || mutable(cell) ||
    changes.get(active.name)?.has(cell.name) || pendingEntry(active.name,cell.name);
  const changeCount = () => [...changes.values()].reduce((sum, group) => sum + group.size, 0);
  const homeKey = target => 'quadro:view:home:' + (target.id ? 'google:' + target.id : 'file:' + target.name);
  const orderKey = target => homeKey(target).replace(':home:', ':order:');
  const lastSheetKey = target => homeKey(target).replace(':home:', ':last:');
  function localDay() {
    const now = new Date();
    return [now.getFullYear(),now.getMonth()+1,now.getDate()].join('-');
  }
  function homePreference(target) {
    try { return JSON.parse(localStorage.getItem(homeKey(target))); } catch { return null; }
  }
  const homeName = target => homePreference(target)?.name;
  function rememberSheet(target, name) {
    try {
      const preference = homePreference(target);
      if (preference?.name && preference.last !== name) {
        localStorage.setItem(homeKey(target),JSON.stringify({ ...preference,last:name }));
      } else if (!preference?.name && localStorage.getItem(lastSheetKey(target)) !== name) {
        localStorage.setItem(lastSheetKey(target),name);
      }
    } catch {}
  }
  function lastSheet(target) {
    try { return localStorage.getItem(lastSheetKey(target)); } catch { return null; }
  }
  function markHomeDay(target, name, day) {
    try {
      const preference = homePreference(target);
      if (preference?.name === name) localStorage.setItem(homeKey(target),JSON.stringify({ ...preference,day }));
    } catch {}
  }
  function toggleDialog(id) {
    const dialog = $(id);
    if (dialog.open) return;
    if (id === 'menu-dialog') {
      orderingTabs = false;
      renderSheetList();
    }
    dialog.showModal();
    if (id === 'menu-dialog') {
      $('menu').setAttribute('aria-expanded', 'true');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const mobile = matchMedia('(max-width: 610px) and (orientation: portrait)').matches;
      dialog.animate(reduced ? [{ opacity:.3 },{ opacity:1 }] : [
        { opacity:.15, transform:mobile ? 'translateY(50px)' : 'translateY(18px) scale(.97)' },
        { opacity:1, transform:'none' }
      ], { id:'menu-enter',duration:reduced ? 150 : 360,easing:'cubic-bezier(.2,.72,.25,1)',fill:'backwards' });
      const list = $('tabs'), current = list.querySelector('[aria-current]');
      if (current && current.offsetTop + current.offsetHeight > list.clientHeight) {
        list.scrollTop = current.offsetTop - Math.floor(list.clientHeight / 3);
      }
    }
  }
  function orderedSheets() {
    const visible = new Map(book.sheets.filter(sheet => !sheet.hidden).map(sheet => [sheet.name,sheet]));
    let order;
    try { order = JSON.parse(localStorage.getItem(orderKey(source))); } catch {}
    const sheets = [];
    for (const name of Array.isArray(order) ? order : []) {
      if (!visible.has(name)) continue;
      sheets.push(visible.get(name)); visible.delete(name);
    }
    return [...sheets,...visible.values()];
  }
  function renderSheetList() {
    const visible = orderedSheets(), list = $('tabs'), order = $('order-tabs');
    const home = homeName(source);
    order.hidden = visible.length < 2;
    $('menu-sheet-icon').hidden = !order.hidden;
    order.title = orderingTabs ? t('Fatto') : t('Riordina');
    order.setAttribute('aria-label',order.title);
    order.querySelector('use')?.setAttribute('href',orderingTabs ? '#i-check' : '#i-order');
    order.classList.toggle('is-ordering',orderingTabs);
    $('order-hint').hidden = !orderingTabs;
    $('sheet-search').hidden = orderingTabs || visible.length < 8;
    $('find-sheet').value = '';
    $('sheet-no-results').hidden = true;
    $('order-status').textContent = '';
    list.classList.toggle('ordering',orderingTabs);
    list.replaceChildren(...visible.map(sheet => {
      const isCurrent = sheet.name === active.name;
      const isHome = sheet.name === home;
      if (orderingTabs) {
        const move = direction => node('button', { type:'button',
          'aria-label':t(direction === -1 ? 'Sposta {sheet} in alto' : 'Sposta {sheet} in basso',{sheet:sheet.name}),
          'data-order-step': direction },icon(direction === -1 ? 'arrow-up' : 'arrow-down'));
        return node('div',{ class:'tab-order-row','data-tab':sheet.name },
          node('span',{ class:'order-grip','data-order-grip':true },icon('grip')),
          node('span',{ class:'order-name' },sheet.name),move(-1),move(1));
      }
      return node('button', { type:'button', 'aria-current':isCurrent ? 'page' : null,
        'aria-description':isHome ? t('Scheda iniziale') : null, title:isHome ? t('Scheda iniziale') : null,
        click:() => dismiss($('menu-dialog'),() => { if (!isCurrent) switchSheet(sheet.name); }) },
      icon(isHome ? 'home' : 'sheet', 'tab-icon'), node('span', null, sheet.name), isCurrent ? icon('check', 'selection-icon') : null);
    }));
    list.scrollTop = 0;
    if (orderingTabs) updateOrderButtons();
  }
  function updateOrderButtons() {
    for (const row of $('tabs').children) {
      row.querySelector('[data-order-step="-1"]').disabled = !row.previousElementSibling;
      row.querySelector('[data-order-step="1"]').disabled = !row.nextElementSibling;
    }
  }
  function saveTabOrder(row) {
    const names = [...$('tabs').children].map(item => item.dataset.tab);
    try {
      localStorage.setItem(orderKey(source),JSON.stringify(names));
      $('order-status').textContent = t('{sheet} in posizione {position} di {count}.',{
        sheet:row.dataset.tab, position:names.indexOf(row.dataset.tab)+1, count:names.length
      });
    } catch { $('order-status').textContent = t('Il browser non ha conservato il nuovo ordine.'); }
    updateOrderButtons();
  }
  function dragTabs() {
    if (!tabDrag) return;
    const list = $('tabs'), rect = list.getBoundingClientRect();
    const y = Math.max(rect.top+1,Math.min(rect.bottom-1,tabDrag.y));
    const scroll = y < rect.top+26 ? -7 : y > rect.bottom-26 ? 7 : 0;
    if (scroll) list.scrollTop += scroll;
    const other = document.elementFromPoint(rect.left+rect.width/2,y)?.closest('.tab-order-row');
    if (other && other !== tabDrag.row) {
      const bounds = other.getBoundingClientRect();
      const after = y > bounds.top+bounds.height/2;
      const before = after ? other.nextElementSibling : other;
      if (before !== tabDrag.row && before !== tabDrag.row.nextElementSibling) list.insertBefore(tabDrag.row,before);
    }
    tabDrag.frame = scroll ? requestAnimationFrame(dragTabs) : 0;
  }
  function finishTabDrag(event) {
    if (tabDrag?.pointer !== event.pointerId) return;
    cancelAnimationFrame(tabDrag.frame);
    tabDrag.row.classList.remove('dragging');
    saveTabOrder(tabDrag.row);
    tabDrag = null;
  }
  const searchKey = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
  function filterSheetList() {
    const query = searchKey($('find-sheet').value);
    for (const button of $('tabs').children) button.hidden = !searchKey(button.textContent).includes(query);
    $('sheet-no-results').hidden = !!$('tabs').querySelector('button:not([hidden])');
    $('tabs').scrollTop = 0;
  }
  function dismiss(dialog, afterClose) {
    if (!dialog.open || dialog.classList.contains('closing') || dialog.getAttribute('aria-busy') === 'true') return;
    const style = getComputedStyle(dialog);
    dialog.style.setProperty('--exit-opacity',style.opacity);
    dialog.style.setProperty('--exit-transform',style.transform);
    dialog.getAnimations?.().find(animation => animation.id === 'menu-enter')?.cancel();
    dialog.classList.add('closing');
    const finish = () => {
      dialog.close();
      dialog.classList.remove('closing');
      dialog.style.removeProperty('--exit-opacity');
      dialog.style.removeProperty('--exit-transform');
      afterClose?.();
    };
    const animation = dialog.getAnimations?.().find(item => item.effect?.target === dialog && /-out$/.test(item.animationName));
    if (animation) animation.finished.then(finish,finish);
    else finish();
  }
  function message(el, text, bad = false) {
    el.hidden = !text;
    el.textContent = text || '';
    el.classList.toggle('bad', bad);
  }
  function status(text, bad) {
    clearTimeout(toastTimer);
    message($('status'), text, bad);
    if (text) toastTimer = setTimeout(() => message($('status'), ''), bad ? 7000 : 3600);
  }
  function syncEditConnection() {
    if (!$('edit-dialog').open || source?.kind !== 'google' || !edited || saving) return;
    $('edit-reconnect').hidden = quickEditing() || googleConnected || !navigator.onLine;
    if (quickEditing()) return;
    if (!googleConnected && !$('edit-error').textContent) {
      message($('edit-error'), t('Puoi confermare nella bozza. L’invio sarà disponibile quando Google sarà collegato.'));
    }
  }
  function updateBatchBar() {
    const activeDraft = quickEditing() && rawDirty && edited && typedEditorValue();
    const count = pending.size + (activeDraft && !pendingEntry(active.name,edited.name) ? 1 : 0);
    const review = $('batch-review');
    $('batch-bar').hidden = source?.kind !== 'google' || !count;
    const waitingForGoogle = !googleConnected || googleReadFailed || batchRetry > 0;
    review.textContent = t(batchIssues.size || batchPaused ? '{count} da rivedere' :
      waitingForGoogle ? '{count} sul dispositivo' : '{count} da salvare',{count});
    review.setAttribute('aria-label',t('{summary}. Rivedi le modifiche',{summary:review.textContent}));
    review.disabled = !pending.size && !activeDraft;
    $('batch-save').disabled = saving || opening || !googleConnected || !source?.canEdit;
    $('batch-save').textContent = saving ? t('Salvataggio…') :
      waitingForGoogle && googleConnected ? t('Riprova invio') : t('Salva modifiche');
    $('batch-confirm').disabled = $('batch-save').disabled || !count;
    $('batch-reconnect').hidden = googleConnected || !navigator.onLine;
    $('google-retry-read').hidden = restoring || !active || !googleConnected || !googleReadFailed || readFailures < 2 || !!pending.size || saving || opening;
    // Floating notices never participate in the workbook geometry.
  }
  function syncGoogleSession(redraw = false) {
    clearTimeout(googleSessionTimer);
    const googleSource = source?.kind === 'google';
    const remaining = googleSource ? (google.expiresAt?.() || 0) - Date.now() : 0;
    const connected = googleSource && navigator.onLine && remaining > 0;
    const changed = googleConnected !== connected;
    googleConnected = connected;
    const banner = $('google-session'), label = $('google-session-label');
    const syncInterrupted = readFailures >= 2 || batchRetry > 0;
    let text = '';
    if (googleSource) {
      if (!navigator.onLine) text = t('Sei offline');
      else if (!connected) text = t('Google scollegato');
      else if (syncInterrupted) text = t('Sincronizzazione in attesa. Puoi continuare sul dispositivo.');
      else if (googleReadFailed) text = t('Aggiornamento in corso…');
      else if (remaining <= renewLead) text = t('Accesso Google in scadenza');
    }
    banner.hidden = restoring || !active || !text;
    banner.dataset.state = navigator.onLine && (!connected || syncInterrupted || remaining <= renewLead) ? 'attention' : 'neutral';
    $('google-reconnect').hidden = banner.hidden || !navigator.onLine || connected && (syncInterrupted || remaining > renewLead);
    if (label.textContent !== text) label.textContent = text;
    updateBatchBar();
    if (remaining > 0) {
      googleSessionTimer = setTimeout(() => syncGoogleSession(true),remaining > renewLead ? remaining-renewLead : remaining);
    }
    if (changed) {
      updateFileInfo();
      syncEditConnection();
    }
    if (changed && connected) scheduleBatch();
    if (redraw && changed) {
      redrawAtScroll();
      if (connected) refreshVisible();
    }
  }

  function temporaryGoogleError(error) {
    return error.status === 0 || error.status === 429 || error.status >= 500;
  }
  function retryGoogleRead() {
    clearTimeout(googleReadRetry);
    if (!googleReadFailed || !googleConnected || pending.size || document.hidden) return;
    googleReadRetry = setTimeout(() => {
      if (!document.hidden && !pending.size) activateGoogleView();
    },Math.min(12000,1500*2**Math.max(0,readFailures-1)));
  }
  async function retryOpeningRead(task) {
    const started=Date.now();
    for(let attempt=0;;attempt++){
      try { return await task(); }
      catch(error){
        if(!navigator.onLine || !google.valid() || !temporaryGoogleError(error) || attempt>=2 || Date.now()-started>=12000) throw error;
        await new Promise(resolve=>setTimeout(resolve,(error.status===429?2000:750)*(attempt+1)));
        if(!navigator.onLine || !google.valid()) throw error;
      }
    }
  }
  function database() {
    if (!dbPromise) dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open('quadro-fogli', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('session');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return dbPromise;
  }
  async function lastSession() {
    const db = await database();
    return new Promise((resolve,reject) => {
      const tx = db.transaction('session'), store = tx.objectStore('session');
      const request = store.get('current');
      tx.onerror = tx.onabort = () => reject(tx.error);
      request.onsuccess = () => {
        const saved = request.result;
        if (!saved || saved.bytes) { resolve(saved); return; }
        const file = store.get('workbook');
        file.onsuccess = () => resolve({ ...saved,bytes:file.result });
      };
    });
  }
  async function persist() {
    if (!source) return false;
    const bytes = bookBytes;
    const item = { source, bookId, name: active.name, rule, changes, remote, appearance, changedCopy };
    if (!active.hidden) rememberSheet(source,active.name);
    try {
      const db = await database();
      await new Promise((resolve,reject) => {
        const tx = db.transaction('session', 'readwrite');
        const store = tx.objectStore('session'), currentBook = store.get('workbook-id');
        currentBook.onsuccess = () => {
          if (currentBook.result !== item.bookId) {
            store.put(bytes,'workbook');
            store.put(item.bookId,'workbook-id');
          }
          store.put(item,'current');
        };
        tx.oncomplete = resolve;
        tx.onerror = tx.onabort = () => reject(tx.error);
      });
      if (source === item.source && bookId === item.bookId && !snapshotStored) {
        snapshotStored = true;
        updateFileInfo();
      }
      return true;
    } catch {
      status(t('Il browser non può conservare la copia. Scaricala prima di chiudere.'), true);
      return false;
    }
  }
  function load(bytes, meta, saved, view) {
    const next = W.open(bytes, { sourceId:meta.id, gids:meta.gids });
    const visible = next.sheets.filter(sheet => !sheet.hidden);
    const today = localDay(), home = view ? null : homePreference(meta);
    const dailyHome = home?.day !== today && !document.hidden && visible.find(sheet => sheet.name === home?.name);
    const last = view ? saved?.name : home?.last || lastSheet(meta);
    const known = dailyHome || visible.find(sheet => sheet.name === last) || visible.find(sheet => sheet.name === saved?.name) ||
      visible.find(sheet => sheet.name === home?.name) || visible[0];
    const nextSheet = next.sheet(known.name);
    saveScrollPosition();
    book = next; active = nextSheet; bookBytes = bytes; source = meta;
    snapshotStored = !!saved?.bytes;
    googleReadFailed = false;
    readFailures=0;
    clearTimeout(googleReadRetry);
    pending = readPending(meta);
    batchIssues = new Map();
    batchPaused = false; batchRetry = 0;
    bookId = saved?.bookId || (crypto.randomUUID?.() ?? Date.now() + '-' + Math.random());
    changes = saved?.changes instanceof Map ? saved.changes : new Map();
    remote = saved?.remote instanceof Map ? saved.remote : new Map();
    appearance = saved?.appearance instanceof Map ? saved.appearance : new Map();
    changedCopy = !!saved?.changedCopy;
    rule = saved?.rule && saved.rule.mode !== 'yellow' ? saved.rule : { mode: 'auto', color: '' };
    const sameTab = view && known.name === saved?.name;
    focused = sameTab ? view.focused : null;
    linkHistory = sameTab ? view.history.filter(entry => next.sheets.some(tab => tab.name === entry.name)) : [];
    reading = null; readSignature = '';
    measured = new Map();
    const name = meta.kind === 'link' ? (book.title || t('Google Fogli')) : meta.name;
    $('file-name').textContent = name;
    status(meta.kind === 'link' ? t('Copia da Google Fogli. Puoi aprire l’originale dal menu Apri foglio.') :
      meta.kind === 'google' && !google?.valid() ? t('Ultima lettura disponibile. Ricollega Google per aggiornare i dati.') : '');
    draw(sameTab ? { anchor:view.anchor } : { verticalAnchor:dailyHome ? null : savedScrollPosition() });
    scheduleBatch();
    const stored = persist();
    if (dailyHome) markHomeDay(meta,dailyHome.name,today);
    return stored;
  }
  function switchSheet(name, fromLink = false) {
    const target = book.sheet(name);
    if (!target || target.hidden && !fromLink) {
      status(t('Il collegamento punta a un foglio non disponibile.'), true); return false;
    }
    saveScrollPosition();
    cancelTopJump();
    active = target; focused = null; measured = new Map();
    if (!fromLink) { draw({ verticalAnchor:savedScrollPosition(), navigate:true }); persist(); refreshVisible(); }
    return true;
  }
  function go(target) {
    if (!target) return false;
    const previous = { name:active.name, focused, anchor:gridAnchor() };
    if (target.sheet && target.sheet !== active.name && !switchSheet(target.sheet, true)) return false;
    linkHistory.push(previous);
    focused = target;
    draw({ target, navigate:true }); persist(); refreshVisible();
    return true;
  }
  function backToLink() {
    const from = linkHistory.pop();
    if (!from || !switchSheet(from.name, true)) return;
    focused = from.focused;
    draw({ anchor:from.anchor, navigate:true }); persist(); refreshVisible();
  }
  function returnHome(name, day) {
    const target = source;
    if (!book.sheets.some(tab => !tab.hidden && tab.name === name)) return false;
    linkHistory = [];
    switchSheet(name,true);
    draw({ navigate:true });
    persist();
    markHomeDay(target,name,day);
    refreshVisible();
    return true;
  }
  function checkDailyHome() {
    if (!active || document.hidden || saving || opening || document.querySelector('dialog[open]')) return;
    const preference = homePreference(source), today = localDay();
    if (preference?.name && preference.day !== today) returnHome(preference.name,today);
  }
  function availableRows() {
    let bottom = Math.max(focused?.row || 0, ...active.charts.map(chart => chart.row));
    for (const [row, cells] of active.rows) {
      if (row > bottom && cells.some(meaningful)) bottom = row;
    }
    const keys = [];
    const calendar = weeklyCalendar();
    for (let row = 1; row <= bottom; row++) {
      if (calendar && row !== focused?.row && !expandedCalendars.has(calendarKey()) && row > calendar && row <= calendar + 7) continue;
      if (row !== focused?.row && active.charts.some(chart => row > chart.row && row < chart.end) &&
        !(active.rows.get(row) || []).some(meaningful)) continue;
      if (row === focused?.row || active.rowNodes.get(row)?.getAttribute('hidden') !== '1') keys.push(row);
    }
    return keys;
  }
  function weeklyCalendar() {
    if (showCoordinates) return 0;
    for (const row of [4,6]) {
      const marker = active.cells.get('A' + row);
      if (marker?.value !== 'Altre settimane' && marker?.formatted !== 'Altre settimane') continue;
      const week = active.rows.get(row + 1) || [];
      if (week.filter(cell => /^(?:SETT\.|WEEK)\s+\d+$/i.test(String(cell.formatted ?? cell.value ?? '').trim())).length === 4) return row;
    }
    return 0;
  }
  function visibleCols(last) {
    const visible = [];
    for (let c = 1; c <= last; c++) {
      if (!active.columns.some(x => x.hidden && c >= x.min && c <= x.max)) visible.push(c);
    }
    if (focused && !visible.includes(focused.col)) visible.push(focused.col);
    return visible.sort((a,b)=>a-b);
  }
  function lastRelevantCol() {
    let max = focused?.col || 1;
    for (const cells of active.rows.values()) for (const cell of cells) {
      if (meaningful(cell)) max = Math.max(max, cell.col);
    }
    return max;
  }
  function locationHint(cell, tab = active, columnOnly = false) {
    const labelText = candidate => {
      if (!candidate || candidate.link || mutable(candidate,tab)) return '';
      const value = currentValue(tab.name,candidate.name) ?? candidate.value;
      return typeof value === 'string' && !/[\r\n]/.test(value.trim()) ? value.trim() : '';
    };
    const left = !columnOnly && cell.col > 1 ? labelText(tab.cells.get(W.colName(cell.col-1) + cell.row)) : '';
    if (left) return left;
    const column = W.colName(cell.col);
    for (let row = cell.row - 1; row >= Math.max(1,cell.row - 8); row--) {
      const heading = tab.cells.get(column + row);
      if (!heading?.style.bold || heading.formula || !labelText(heading)) continue;
      // Only reuse a column label from a row of headers, not a value from a previous input row.
      const peers = tab.rows.get(row) || [];
      if (!peers.some(candidate => mutable(candidate,tab)) &&
          peers.some(candidate => candidate !== heading && candidate.style.bold && !candidate.formula && labelText(candidate))) {
        return labelText(heading);
      }
    }
    return '';
  }
  function numberInputMode(cell, current, label) {
    const type = cell.rule?.type;
    if (cell.style.date || ['date','list','textLength'].includes(type) || (cell.inputLabel && (!type || type === 'custom'))) return;
    if (type === 'whole') return 'numeric';
    const forLabel = hint => {
      const text = hint.trim().replace(/\s+/g,' ');
      if (/^(?:rir(?: final[ei]?| ultim[oa])?|final rir|reps? in reserve|ripetizioni in riserva|rip\.?|ripetizioni|reps?\.?|(?:serie|set)\s*\d+)$/i.test(text)) return 'numeric';
      const weight = /^(?:(?:carico|peso|zavorra)(?:\s+(?:corporeo|effettivo|iniziale|totale))?\s*(?:\(kg\)|kg)?|(?:body ?weight|weight|load)\s*(?:\(kg\)|kg)?|(?:delta|taglio) kg|kg(?:\s*\/\s*(?:mano|hand)| (?:aggiunti|totali|usati|per manubrio\.?))?)$/i;
      const duration = /^(?:min\.?|minutes?|minuti(?: reali| di cardio| di cyclette| cardio)?|budget minuti|(?:cardio|cyclette|durata(?: reale)?)\s*\(min\))$/i;
      if (weight.test(text) || duration.test(text)) return 'decimal';
    };
    const labelled = forLabel(label) || forLabel(locationHint(cell,active,true));
    if (labelled) return labelled;
    if (type === 'decimal') return 'decimal';
    if (typeof current === 'number' || (current === '' && cell.style.numeric)) {
      return cell.style.numeric?.maximumFractionDigits === 0 && !cell.style.percent ? 'numeric' : 'decimal';
    }
  }
  // Visual semantics only: explicit status in source text never changes a link or formula.
  function dashboardActionState(text) {
    if (typeof text !== 'string') return 'neutral';
    const details = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean).slice(1);
    for (const detail of details) {
      const normalized = detail.replace(/^[✓✔✅▶►▸→➡\uFE0F\s]+/u,'').replace(/[.!\s✓✔✅▶►▸→➡\uFE0F]+$/u,'').trim().toLowerCase();
      if (/^(completat[aoe]|seduta completata|completed|done)$/.test(normalized)) return 'complete';
      if (/^(prossima seduta|prossimo allenamento|next session|next workout|in corso|in progress)$/.test(normalized)) return 'primary';
      if (/^(da fare|to do|pending)$/.test(normalized)) return 'secondary';
    }
    return 'neutral';
  }
  function linkClass(cell,text) {
    const state = dashboardRows?.get(cell.row)?.role === 'link' && cell.link && !cell.link.missing
      ? ' action-' + dashboardActionState(text) : '';
    return 'cell-content hit is-link' + state;
  }
  function linkContent(cell, text) {
    // All copy comes from the source sheet; visual affordances do not change links.
    if (!dashboardRows || !cell.link || typeof text !== 'string') return text || t('Apri collegamento');
    const parts = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    if (!parts.length) return t('Apri collegamento');
    // The card itself signals interactivity. Do not append an arrow or label.
    return [
      node('span', { class:'dashboard-link-copy' },
        node('span', { class:'dashboard-title' }, parts[0]),
        ...parts.slice(1).map(line => node('span', { class:'dashboard-detail' }, line)))
    ];
  }
  function presentationContent(cell, text) {
    if (typeof text !== 'string') return text == null ? '\u00a0' : String(text);
    if (dashboardRows) {
      // A sequence of filled/empty dots is a generic, source-authored progress legend.
      const progress = /^([●○]+)\s*\r?\n([\s\S]+)$/.exec(text);
      if (progress && progress[1].length <= 48) return [
        node('span', { class:'dashboard-progress', role:'img', 'aria-label':progress[1] },
          [...progress[1]].map(mark => node('span', { class:mark === '●' ? 'progress-segment filled' : 'progress-segment', 'aria-hidden':'true' }))),
        node('span', { class:'dashboard-progress-copy' }, progress[2])
      ];
      if (dashboardRows.get(cell.row)?.role === 'footer') {
        const lines = text.split(/\r?\n/).filter(Boolean);
        if (lines.length > 1) return [
          node('span', { class:'dashboard-footer-main' }, lines[0]),
          ...lines.slice(1).map(line => node('span', { class:'dashboard-footer-detail' }, line))
        ];
      }
    }
    if (sectionRows.get(cell.row)?.role === 'summary') {
      // Only explicit source separators become individual prescription tiles.
      const parts = text.split(/\r?\n|\s+·\s+/).map(part => part.trim()).filter(Boolean);
      if (parts.length > 1 && parts.length <= 8 && parts.every(part => part.length <= 55)) return node('span',{class:'prescription-tiles'},parts.map(part => node('span',{class:'prescription-tile'},part)));
    }
    return text || '\u00a0';
  }
  function innerCell(cell) {
    if (!cell) return node('span', { class: 'cell-content' }, '\u00a0');
    const value = valueOf(cell);
    const text = (pendingEntry(active.name,cell.name) ? null : cell.formatted) ?? book.display(cell,value);
    if (cell.col === 1 && text === 'Altre settimane' && weeklyCalendar() === cell.row) {
      const key = calendarKey(), expanded = expandedCalendars.has(key);
      const label = t(expanded ? 'Nascondi settimane' : 'Altre settimane');
      return node('button', { type:'button', class:'cell-content hit calendar-toggle', 'aria-expanded':String(expanded), 'aria-label':label, click:() => {
        if (expanded) expandedCalendars.delete(key); else expandedCalendars.add(key);
        draw({ anchor:gridAnchor() });
        $('content').querySelector('.calendar-toggle')?.focus({ preventScroll:true });
      } }, label);
    }
    if (cell.link) {
      const destination = cell.link.internal;
      if (destination && (!destination.sheet || destination.sheet === active.name) && returnConfirmation.test(String(text).trim())) {
        const mode = presentCell(active.cells.get(destination.name));
        if (mode && valueOf(mode) === 'Rientro') return node('span', { class:'cell-content' }, t('Rientro registrato'));
        if (mode && mutable(mode)) return node('button', { type:'button', class:'cell-content hit is-link', click:() => edit(mode) }, t('Conferma Rientro'));
      }
      if (cell.link.internal) return node('button', { type: 'button', class: linkClass(cell,text), click: () => go(cell.link.internal) }, linkContent(cell,text));
      if (cell.link.missing) return node('button', { type:'button', class:linkClass(cell,text),
        click:() => status(source.kind === 'link' ?
          t('Questa copia non contiene la destinazione. Apri lo stesso foglio con Collega Google Fogli.') :
          t('Destinazione non disponibile. Aggiorna il foglio e riprova.'), true) }, linkContent(cell,text));
      return node('a', { class: linkClass(cell,text), href: cell.link.url, rel: 'noopener noreferrer', target: '_blank' }, linkContent(cell,text));
    }
    if (mutable(cell)) return node('button', {
      type: 'button', class: 'cell-content hit' + (cell.rule?.type === 'list' ? ' select' : ''), 'data-edit-cell': true,
      'aria-label': t('Modifica {field}',{field:showCoordinates ? cell.name : locationHint(cell) || t('valore')}) + (text ? ', ' + text : ''),
      click: event => edit(cell,event.detail === 0)
    }, presentationGrid && sectionRows.get(cell.row)?.pairs?.length
      ? [
        node('span',{class:'control-value'},text !== '' && text != null ? String(text) :
          node('span',{class:'empty-value'},cell.rule?.type === 'list' ? selectCaption(cell) || t('Scegli') : '—')),
        cell.rule?.type !== 'list' ? node('span',{class:'control-edit-mark','aria-hidden':'true'},icon('edit')) : null
      ]
      : text || node('span', { class: 'empty-value' }, cell.rule?.type === 'list' ? selectCaption(cell) || t('Scegli') : '—'));
    return node('span', { class: 'cell-content', title: cell.formula ? t('Formula protetta') : cell.inactive ? t('Campo disattivato nel foglio') : null }, presentationContent(cell,text));
  }
  function presentCell(original) {
    let cell = book.present(active,original,currentValue);
    const live = cell && appearance.get(active.name)?.get(cell.name);
    if (live) {
      cell = { ...cell, style:{ ...cell.style,...live.style }, formatted:live.text,
        formula:cell.formula || live.calculated, rule:google.editorRule(live.validation,cell.rule),
        inactive:live.style.fill ? W.disabledFill(original,live.style.fill) : cell.inactive,
        link:live.hyperlink ? book.resolveLink(live.hyperlink,active.name,cell.link) : cell.link };
    }
    return cell;
  }
  function timerButton(cell) {
    if (!cell || mutable(cell) || !timer) return null;
    const seconds = timer.durationIn(cell.formatted ?? valueOf(cell));
    if (!seconds) return null;
    const duration = timer.format(seconds);
    const refined = presentationGrid && sectionRows.get(cell.row)?.role === 'summary';
    const timerContent = kind => refined ? [icon(kind),node('span',{class:'timer-action-label'},t('Avvia timer')),node('span',{class:'timer-action-duration'},duration),icon('play','timer-action-play')] : [icon(kind),duration];
    if (timer.mode() === 'iphone') {
      return node('a', { class:'quick-timer', href:timer.clockURL(seconds), 'aria-label':t('Avvia timer iPhone da {duration}',{duration}),
        click:() => rememberTimerReturn() },timerContent('clock'));
    }
    return node('button', { class:'quick-timer', type:'button', 'aria-label':t('Avvia timer da {duration}',{duration}),
      click:() => timer.start(seconds) }, timerContent('timer'));
  }
  function rememberTimerReturn(testMode = '') {
    const address = timer.returnPage();
    if (!active || !timer.callbackURL(address)) return;
    try {
      localStorage.setItem(timerReturnKey,JSON.stringify({
        hash:address.hash, key:homeKey(source), name:active.name, anchor:gridAnchor(),
        focused, history:linkHistory, testMode, at:Date.now()
      }));
    } catch {}
  }
  function takeTimerReturn() {
    const hash = location.hash.split(/[?&]/,1)[0];
    const explicit = hash === timer?.returnPage().hash || hash.startsWith('#timer-return-');
    if (!explicit) return null;
    const address = new URL(location.href);
    const outcome = address.searchParams.get('timer-esito');
    address.searchParams.delete('result');
    address.searchParams.delete('timer-esito');
    address.searchParams.delete('errorMessage');
    history.replaceState(null,'',address.pathname + address.search);
    try {
      const request = JSON.parse(localStorage.getItem(timerReturnKey));
      if (request?.hash !== hash) return null;
      localStorage.removeItem(timerReturnKey);
      if (Date.now() - request.at <= 5 * 60 * 1000) return { ...request,outcome };
    } catch {}
    return null;
  }
  function finishTimerReturn(request) {
    if (!request || !source || request.key !== homeKey(source)) return;
    const testMode = request.testMode || (request.test ? 'iphone' : '');
    if (testMode && !$('settings-dialog').open) showSettings(testMode);
    const text = request.outcome === 'annullato' ? t('Timer iPhone annullato.') : request.outcome === 'errore' ?
      t('Orologio non ha avviato il timer. Puoi continuare con il timer di Quadro.') : '';
    if (text && testMode) message($('iphone-timer-status'),text,true);
    else if (text) status(text,true);
  }
  function styleCell(el, cell) {
    if (!cell) return;
    if (cell.style.fill) el.style.setProperty('--fill', cell.style.fill);
    if (cell.style.color) el.style.setProperty('--cell-color', cell.style.color);
    else if (W.dark(cell.style.fill)) el.style.setProperty('--cell-color', '#fff');
    if (cell.style.bold) el.style.fontWeight = '700';
    if (cell.style.italic) el.style.fontStyle = 'italic';
    if (cell.style.points) el.style.setProperty('--cell-font', Math.min(24, Math.max(13, cell.style.points * 4/3)) + 'px');
    if (cell.style.horizontal) el.style.setProperty('--cell-align', cell.style.horizontal);
    if (cell.style.vertical) el.style.verticalAlign = cell.style.vertical;
    const canEdit = mutable(cell);
    el.classList.toggle('is-editable', canEdit);
    if (presentationGrid) {
      el.classList.toggle('source-dark',W.dark(cell.style.fill));
      // Put color on the actual control, not on the rectangular table cell behind it.
      const link = el.querySelector(':scope > .hit.is-link');
      if (link && !el.querySelector(':scope > .quick-timer')) el.classList.add('adaptive-link-cell');
      if (canEdit && el.querySelector(':scope > .hit')) el.classList.add('adaptive-input-cell');
    }
    if (presentationGrid && canEdit) {
      const val=valueOf(cell);
      el.classList.toggle('is-empty-input',val == null || typeof val === 'string' && !val.trim());
    }
    el.classList.toggle('is-formula', cell.formula && !cell.link);
    el.classList.toggle('is-number', typeof valueOf(cell) === 'number');
    el.classList.toggle('is-editing', isEditedCell(cell.name));
  }
  function isEditedCell(name) {
    return edited?.name === name && editorSheet === active?.name && $('edit-dialog').open;
  }
  function editedElement() {
    return edited && isEditedCell(edited.name) ? $('content').querySelector('[data-cell="' + edited.name + '"]') : null;
  }
  function markEditedCell() {
    const cell = editedElement();
    const previous = $('content').querySelector('.cell.is-editing');
    if (previous !== cell) previous?.classList.remove('is-editing');
    cell?.classList.add('is-editing');
  }
  function revealEditedCell() {
    const viewport = window.visualViewport;
    if (!quickEditing() || (viewport && viewport.scale !== 1)) return;
    const cell = editedElement();
    if (!cell) return;
    const grid = $('content'), bounds = grid.getBoundingClientRect(), box = cell.getBoundingClientRect();
    const pinned = cell.parentElement.querySelector('.first-column');
    const left = pinned && pinned !== cell ? pinned.getBoundingClientRect().right : bounds.left + indexWidth();
    const top = Math.max(bounds.top+(parseFloat(getComputedStyle(grid).paddingTop)||0),viewport?.offsetTop || 0) + headerHeight();
    const bottom = Math.min(bounds.bottom,$('edit-dialog').getBoundingClientRect().top);
    if (bottom <= top) return;
    const dx = box.width > bounds.right - left ? 0 : box.left < left ? box.left - left : Math.max(0,box.right - bounds.right);
    const dy = box.height > bottom - top || box.top < top ? box.top - top : Math.max(0,box.bottom - bottom);
    if (dx || dy) grid.scrollBy(dx,dy);
  }
  function titleSpans(pageRows) {
    const first = columns[0];
    if (!first || columns.length<2) return [];
    return pageRows.flatMap(row => {
      const cell = active.cells.get(W.colName(first)+row);
      if (!cell?.style.bold || cell.style.points<13 || typeof cell.value !== 'string' || !cell.value.trim() || cell.link || cell.formula) return [];
      const existing = active.merges.filter(area => area.top<=row && area.bottom>=row);
      if (existing.some(area => area.left<=first && area.right>=first)) return [];
      let end = first;
      for (const col of columns.slice(1,4)) {
        const next = active.cells.get(W.colName(col)+row);
        if (next && (meaningful(next) || next.style.fill && next.style.fill!==cell.style.fill)) break;
        if (existing.some(area => area.left<=col && area.right>=col)) break;
        end = col;
      }
      return end>first ? [{ left:first,right:end,top:row,bottom:row }] : [];
    });
  }
  // Geometry-only recognition. No exercise names, week numbers or required template.
  // A horizontal merge or an otherwise empty, uniformly formatted row is eligible.
  function presentationGeometry() {
    const horizontal = new Map(), vertical = [], first = columns[0], last = columns.at(-1);
    for (const area of active.merges) {
      if (area.top !== area.bottom) {
        vertical.push(area);
      } else {
        const existing = horizontal.get(area.top) || [];
        existing.push(area); horizontal.set(area.top,existing);
      }
    }
    const cache = new Map();
    return row => {
      if (cache.has(row)) return cache.get(row);
      const all = (active.rows.get(row) || []).filter(cell => columns.includes(cell.col));
      const cells = all.filter(cell => meaningful(cell) || cell.rule);
      const cell = cells.length === 1 && cells[0].col === first ? cells[0] : null;
      const spans = horizontal.get(row) || [];
      const merge = spans.find(area => area.left === first && area.right >= last);
      const full = !!cell && !vertical.some(area => area.top <= row && row <= area.bottom) && (columns.length === 1 || !!merge ||
        !spans.length && all.every(other => other === cell ||
          (!meaningful(other) && !other.rule && (!other.style.fill || other.style.fill === cell.style.fill))));
      const inputs = cells.filter(c => !c.formula && !c.link && (c.rule || mutable(c)));
      const info = {cells,cell,full,merge,inputs,hasMerge:spans.length>0 || vertical.some(area => area.top <= row && row <= area.bottom)};
      cache.set(row,info); return info;
    };
  }
  function adaptiveDashboard(width, geometry) {
    if (!presentationGrid || rows.length < 2 || !columns.length || active.charts.length ||
        active.merges.some(area => area.top !== area.bottom)) return null;
    const entries = [];
    let links = 0;
    for (const row of rows) {
      const {cells,cell,full,inputs,merge} = geometry(row);
      if (cells.length > 1 || inputs.length || (cells.length && !full)) return null;
      if (!cell) { entries.push({row,empty:true,minimum:8,weight:0}); continue; }
      const rendered = presentCell(cell);
      const isLink = !!(rendered?.link || cell.linkFormula);
      if (isLink) links++;
      const text = String(rendered?.formatted ?? (rendered ? book.display(rendered,valueOf(rendered)) : '') ?? '');
      const font = Math.min(24,Math.max(13,(cell.style.points || 11)*4/3));
      const perLine = Math.max(12,Math.floor((width-(isLink?60:44))/(font*.56)));
      const lines = text.split(/\r?\n/).filter(Boolean).reduce((sum,line) => sum + Math.max(1,Math.ceil(line.length/perLine)),0);
      entries.push({row,empty:false,link:isLink,merge,minimum:Math.max(isLink?76:38,Math.ceil(lines*font*1.17+20)),weight:isLink?3:1});
    }
    if (links < 2) return null;
    const firstLink = entries.findIndex(item => item.link);
    const lastLink = entries.length - 1 - [...entries].reverse().findIndex(item => item.link);
    const firstText = entries.findIndex(item => !item.empty);
    const pane = $('content');
    const css = getComputedStyle(pane);
    const top = parseFloat(css.paddingTop)||0;
    const target = Math.max(0,pane.clientHeight-top-(parseFloat(css.paddingBottom)||0)-72);
    const base = entries.reduce((sum,item) => sum+item.minimum,0);
    const weight = entries.reduce((sum,item) => sum+item.weight,0);
    const extra = Math.max(0,target-base);
    return new Map(entries.map((item,i) => [item.row,{
      empty:item.empty,merge:item.merge,full:!item.empty,
      role:item.empty?'spacer':item.link?'link':i===firstText?'hero':i<firstLink?'intro':i>lastLink?'footer':'text',
      height:Math.round(item.minimum+extra*item.weight/weight)
    }]));
  }
  // Recognize a visual section only when a full-width title is followed by
  // a full-width description and genuine input rows. Keep original addresses,
  // edit rules and arbitrary row counts. Ordinary tables keep their layout.
  // Pair adjacent static labels with their source input cells. If even one
  // populated cell cannot be paired, keep that row in the original grid.
  function fieldPairs(info) {
    if (info.hasMerge || columns.length < 2) return null;
    const byCol = new Map(info.cells.map(cell => [cell.col,cell]));
    const editable = new Set(info.inputs.map(cell => cell.col));
    const pairs = [];
    for (let i=0;i<columns.length;) {
      const label = byCol.get(columns[i]);
      if (!label) {
        if (columns.slice(i).some(col => byCol.has(col))) return null;
        break;
      }
      const input = byCol.get(columns[i+1]);
      if (!input || !editable.has(input.col) || editable.has(label.col) ||
          label.rule || label.link || label.linkFormula || label.formula ||
          typeof label.value !== 'string' || !label.value.trim()) return null;
      pairs.push({label:label.col,input:input.col,span:2});
      i += 2;
    }
    if (!pairs.length || pairs.length*2 !== info.cells.length) return null;
    const last = pairs[pairs.length-1];
    last.span += columns.length-pairs.length*2;
    return pairs;
  }
  function sectionInputProgress(section) {
    let count=0, filled=0;
    for (const address of section.inputs || []) {
      const cell = presentCell(active.cells.get(address));
      if (!cell || cell.inactive) continue;
      count++;
      const value = valueOf(cell);
      if (value !== '' && value !== null && value !== undefined &&
          !(typeof value === 'string' && !value.trim())) filled++;
    }
    return {count,filled};
  }
  function sectionProgress(section) {
    const {count,filled} = sectionInputProgress(section);
    if (!count) return null;
    return node('span',{class:'section-registration'},
      node('span',{class:'section-registration-track','aria-hidden':'true'},
        node('span',{class:'section-registration-fill',style:'width:'+Math.round(filled/count*100)+'%'})),
      node('span',{class:'section-registration-count'}, t('{done}/{total} campi compilati',{done:filled,total:count})));
  }
  function adaptiveSections(geometry) {
    const result = new Map();
    if (!presentationGrid || dashboardRows || columns.length < 2) return result;
    const title = info => info.full && info.cell?.style.bold && info.cell.style.points >= 13 &&
      !info.cell.rule && !info.cell.link && !info.cell.linkFormula && !info.inputs.length;
    const description = info => info.full && !title(info) && !info.inputs.length &&
      !info.cell?.link && !info.cell?.linkFormula;
    const fields = info => info.inputs.length > 0 && !info.full;
    for (let i=0;i<rows.length;i++) {
      const start = geometry(rows[i]);
      if (!title(start)) continue;
      let j=i+1;
      while (j<rows.length && description(geometry(rows[j]))) j++;
      if (j===i+1 || j===rows.length || !fields(geometry(rows[j]))) continue;
      const firstField=j;
      while (j<rows.length && fields(geometry(rows[j]))) j++;
      const inputs = rows.slice(firstField,j).flatMap(row => geometry(row).inputs.map(cell => cell.name || W.colName(cell.col)+row));
      result.set(rows[i],{role:'heading',full:true,merge:start.merge,inputs});
      for (let k=i+1;k<firstField;k++) result.set(rows[k],{role:'summary',full:true,merge:geometry(rows[k]).merge});
      for (let k=firstField;k<j;k++) result.set(rows[k],{role:'fields',end:k===j-1,pairs:fieldPairs(geometry(rows[k]))});
      i=j-1;
    }
    return result;
  }
  // Optional explicit heading convention; no fixed week count or session names.
  function parseSessionHeading(text) {
    if (typeof text !== 'string') return null;
    const match = /^(sett(?:imana|\.)?|week)\s+(\d+)(?:\s*\/\s*(\d+))?\s*(?:\r?\n|\s*·\s*)\s*([^\r\n]+)$/iu.exec(text.trim());
    if (!match || !match[4].trim()) return null;
    const week = match[1][0].toLowerCase() === 'w' ? 'Week' : 'Settimana';
    return {period:week+' '+match[2]+(match[3]?' / '+match[3]:''),title:match[4].trim()};
  }
  function adaptiveSessionHeaders(geometry) {
    const result = new Map();
    if (!presentationGrid || dashboardRows) return result;
    for (const row of rows) {
      const info = geometry(row), c = info.cell;
      if (!info.full || !c?.style.bold || c.style.points < 13 || c.rule ||
          c.link || c.linkFormula || info.inputs.length || sectionRows.has(row)) continue;
      const rendered = presentCell(c);
      if (!rendered || rendered.link || mutable(rendered)) continue;
      const parts = parseSessionHeading(rendered.formatted ?? book.display(rendered,valueOf(rendered)));
      if (parts) result.set(row,{...parts,full:true,merge:info.merge});
    }
    return result;
  }
  function renderSessionHeader(heading) {
    return node('div',{class:'session-banner'},
      node('span',{class:'session-period'},heading.period),
      node('span',{class:'session-title',role:'heading','aria-level':'2'},heading.title));
  }
  function adaptiveSpans(pageRows) {
    if (columns.length < 2) return [];
    return pageRows.flatMap(row => {
      const entry = dashboardRows?.get(row) || sessionRows.get(row) || sectionRows.get(row);
      return entry?.full && !entry.merge ? [{left:columns[0],right:columns.at(-1),top:row,bottom:row}] : [];
    });
  }
  function renderFieldPairs(row,section,r) {
    for (const pair of section.pairs) {
      const labelKey=W.colName(pair.label)+r, inputKey=W.colName(pair.input)+r;
      const label=presentCell(active.cells.get(labelKey)), input=presentCell(active.cells.get(inputKey));
      const labelEl=node('div',{class:'cell field-label','data-cell':labelKey},innerCell(label),timerButton(label));
      const inputEl=node('div',{class:'cell field-input','data-cell':inputKey},innerCell(input),timerButton(input));
      styleCell(labelEl,label); styleCell(inputEl,input);
      if (focused?.name===labelKey) labelEl.classList.add('target');
      if (focused?.name===inputKey) inputEl.classList.add('target');
      if (input?.inactive) inputEl.classList.add('field-disabled');
      row.append(node('td',{class:'field-pair',colspan:pair.span},node('div',{class:'field-stack'},labelEl,inputEl)));
    }
  }
  function drawGrid(y, x) {
    const pageRows = rows.slice(y.start, y.end);
    const cols = columns.slice(x.start, x.end);
    const before = colTape[x.start], after = colTape.at(-1) - colTape[x.end];
    const sizes = cols.map((_, i) => colTape[x.start + i + 1] - colTape[x.start + i]);
    const columnStyle = width => node('col', { style: 'width:' + width + 'px' });
    const ghostColumn = className => node(className, { class: 'column-spacer', 'aria-hidden': 'true' });
    const slots = Number(showCoordinates) + sizes.length + Number(!!before) + Number(!!after);
    const table = node('table', { 'aria-label': active.name, class: dashboardRows ? 'presentation-grid dashboard-layout' : sectionRows.size ? 'presentation-grid section-layout' : presentationGrid ? 'presentation-grid' : null });
    const pane = $('content').clientWidth;
    const gutter = indexWidth();
    table.style.width = Math.max(gutter + colTape.at(-1), pane) + 'px';
    const widths = node('colgroup', null, showCoordinates ? columnStyle(gutter) : null, before ? columnStyle(before) : null,
      sizes.map(columnStyle), after ? columnStyle(after) : null);
    table.append(widths);
    if (showCoordinates) table.append(node('thead', null, node('tr', { class: 'coordinates' }, node('th', { class: 'row-number', scope: 'col' }, '#'),
      before ? ghostColumn('th') : null, cols.map((c, i) =>
        node('th', { scope: 'col', class: i === 0 && !before ? 'first-column' : null }, W.colName(c))), after ? ghostColumn('th') : null)));
    const spacer = (id, height) => node('tr', { class: 'spacer', 'aria-hidden': 'true' },
      node('td', { id, colspan: slots, style: 'height:' + height + 'px' }));
    const body = node('tbody', null, spacer('spacer-before', rowTape[y.start]));
    const extraSpans = adaptiveSpans(pageRows);
    const merges = active.merges.concat(titleSpans(pageRows).filter(area => !extraSpans.some(span => span.top === area.top)),extraSpans).filter(area => area.bottom >= pageRows[0] && area.top <= pageRows.at(-1) &&
      area.right >= cols[0] && area.left <= cols.at(-1)).map(area => ({
      ...area, ys: pageRows.filter(r => r >= area.top && r <= area.bottom), xs: cols.filter(c => c >= area.left && c <= area.right)
    })).filter(merge => merge.ys.length && merge.xs.length);
    const fragment = document.createDocumentFragment();
    for (const r of pageRows) {
      for (const chart of active.charts.filter(chart => chart.row === r)) {
        const width = Math.max(1,pane - gutter - 14);
        const element = window.QuadroCharts.show(book, active, chart, currentValue, width);
        element.style.width = width + 'px';
        fragment.append(node('tr', { 'data-chart-for':r }, node('td', { class:'chart-cell', colspan:slots }, element)));
      }
      const row = node('tr', { 'data-row': r }, showCoordinates ? node('th', { scope:'row', class:'row-number' }, String(r)) : null,
        before ? ghostColumn('td') : null);
      if (dashboardRows) {
        const layout = dashboardRows.get(r);
        if (layout) { row.style.height = layout.height + 'px'; row.style.setProperty('--adaptive-row-height',layout.height+'px'); row.classList.add('dashboard-'+layout.role); }
      }
      const session = sessionRows.get(r);
      if (session) row.classList.add('session-header');
      const section = sectionRows.get(r);
      if (section) {
        row.classList.add('section-'+section.role);
        if (section.end) row.classList.add('section-end');
      }
      if (section?.pairs?.length && !before && !after && cols.length===columns.length && !showCoordinates) {
        row.classList.add('section-paired');
        renderFieldPairs(row,section,r);
        fragment.append(row);
        continue;
      }
      const spans = merges.filter(m => r >= m.top && r <= m.bottom);
      for (const c of cols) {
        const merging = spans.find(m => c >= m.left && c <= m.right);
        if (merging && (r !== merging.ys[0] || c !== merging.xs[0])) continue;
        const key = W.colName(merging?.left || c) + (merging?.top || r);
        const cell = presentCell(active.cells.get(key));
        const td = node('td', { class: 'cell', 'data-cell': key, colspan: merging?.xs.length, rowspan: merging?.ys.length },
          session && c === columns[0] ? renderSessionHeader(session) : innerCell(cell), timerButton(cell));
        if (session && c === columns[0]) td.classList.add('session-header-cell');
        if (!before && c === cols[0] && (!merging || merging.xs.length === 1)) td.classList.add('first-column');
        if (merging && merging.xs.length > 1) {
          td.classList.add('merged');
          td.style.setProperty('--merged-width', Math.max(1,pane-gutter-2) + 'px');
        }
        if (focused && (key === focused.name || merging && focused.col >= merging.left && focused.col <= merging.right && focused.row >= merging.top && focused.row <= merging.bottom)) td.classList.add('target');
        styleCell(td, cell);
        // Actual rounded surfaces rather than rounded table cells with thick borders.
        const dashboard = dashboardRows?.get(r);
        if (dashboard && !dashboard.empty && !td.classList.contains('adaptive-link-cell')) {
          td.append(node('div',{class:'adaptive-surface'},...Array.from(td.childNodes)));
          td.classList.add('adaptive-surface-cell');
        }
        if (section?.role === 'heading' && cell && c === columns[0]) {
          const progress=sectionProgress(section);
          if (progress) td.append(progress);
        }
        if (section?.role === 'heading' || section?.role === 'summary') {
          td.append(node('div',{class:'adaptive-section-surface'},...Array.from(td.childNodes)));
          td.classList.add('adaptive-section-cell');
        }
        if (section?.role === 'fields' && cell && !mutable(cell) && !cell.formula && !cell.link && typeof valueOf(cell) === 'string') td.classList.add('section-label');
        row.append(td);
      }
      if (after) row.append(ghostColumn('td'));
      fragment.append(row);
    }
    body.append(fragment, spacer('spacer-after', rowTape.at(-1) - rowTape[y.end] + 58));
    table.append(body);
    return table;
  }

  function makeTape(items, measure) {
    const tape = [0];
    items.forEach((item, index) => tape.push(tape.at(-1) + measure(item, index)));
    return tape;
  }
  function indexAt(tape, point) {
    let first = 0, last = tape.length - 1;
    while (first < last) {
      const mid = Math.floor((first + last + 1) / 2);
      if (tape[mid] <= point) first = mid;
      else last = mid - 1;
    }
    return Math.max(0, Math.min(tape.length - 2, first));
  }
  function band(tape, start, span, margin) {
    return { start: indexAt(tape, Math.max(0, start - margin)), end: indexAt(tape, start + span + margin) + 1 };
  }
  function gridAnchor() {
    if (!mounted) return null;
    const viewport = $('content');
    const i = indexAt(colTape, viewport.scrollLeft), j = indexAt(rowTape, viewport.scrollTop);
    return { col:columns[i], row:rows[j], dx:viewport.scrollLeft-colTape[i], dy:viewport.scrollTop-rowTape[j] };
  }
  const scrollPositionKey = () => 'quadro:view:scroll:' + JSON.stringify([
    source.id ? 'google' : 'file', source.id || bookId, active.name
  ]);
  function saveScrollPosition() {
    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = 0;
    if (!active) return;
    const anchor = gridAnchor();
    if (!anchor) return;
    const position = JSON.stringify({ row:anchor.row, dy:Math.round(anchor.dy), calendar:expandedCalendars.has(calendarKey()) });
    try {
      const key = scrollPositionKey();
      if (localStorage.getItem(key) !== position) localStorage.setItem(key,position);
    } catch {}
  }
  function savedScrollPosition() {
    try {
      const position = JSON.parse(localStorage.getItem(scrollPositionKey()));
      if (!Number.isInteger(position?.row) || position.row < 1 || !Number.isFinite(position.dy)) return null;
      if (position.calendar) expandedCalendars.add(calendarKey());
      return position;
    } catch { return null; }
  }
  function updateScrollTopButton() {
    $('scroll-top').hidden = !active || $('content').scrollTop <= 64;
  }
  function offsetAt(tape, index, delta) {
    if (index < 0) return 0;
    return tape[index] + Math.max(0, Math.min(delta, tape[index+1]-tape[index]-1));
  }
  function rowHeight(row) {
    if (dashboardRows?.has(row)) return Math.max(dashboardRows.get(row).height,measured.get(row)||0);
    if (sessionRows.has(row)) return measured.get(row) || 116;
    if (sectionRows.get(row)?.pairs?.length && !measured.has(row)) return 96;
    if (sectionRows.get(row)?.role === 'heading' && !measured.has(row)) return 90;
    const points = Number(active.rowNodes.get(row)?.getAttribute('ht')) || 0;
    return measured.get(row) || Math.max(35, Math.min(280, Math.round(points * 4 / 3))) +
      active.charts.filter(chart => chart.row === row).length * 220;
  }
  function paint(scroll, force) {
    const viewport = $('content');
    if (!rows.length || !columns.length) {
      viewport.replaceChildren(node('p', { class: 'empty' }, t('Nessuna cella da mostrare.')));
      mounted = null; return;
    }
    const [left, top] = scroll || [viewport.scrollLeft, viewport.scrollTop];
    const viewHeight = Math.max(1, viewport.clientHeight - headerHeight() - (parseFloat(getComputedStyle(viewport).paddingTop)||0));
    const viewWidth = Math.max(1, viewport.clientWidth - indexWidth());
    const nearY = band(rowTape, top, viewHeight, 180), nearX = band(colTape, left, viewWidth, 120);
    if (!force && mounted && mounted.y.start <= nearY.start && mounted.y.end >= nearY.end
      && mounted.x.start <= nearX.start && mounted.x.end >= nearX.end) return;
    const y = dashboardRows && rows.length <= 24 ? {start:0,end:rows.length} : band(rowTape, top, viewHeight, 510);
    const x = band(colTape, left, viewWidth, 340);
    mounted = { y, x };
    const currentRow = indexAt(rowTape, top), anchor = rowTape[currentRow];
    viewport.replaceChildren(drawGrid(y, x));
    let changed = false;
    const sizes = new Map();
    viewport.querySelectorAll('tr[data-row], tr[data-chart-for]').forEach(tr => {
      const row = Number(tr.dataset.row || tr.dataset.chartFor);
      sizes.set(row, (sizes.get(row) || 0) + tr.getBoundingClientRect().height);
    });
    for (const [row,height] of sizes) {
      if (height > 0 && Math.abs(rowHeight(row) - height) > .5) { measured.set(row, height); changed = true; }
    }
    if (changed) {
      rowTape = makeTape(rows, rowHeight);
      $('spacer-before').style.height = rowTape[y.start] + 'px';
      $('spacer-after').style.height = rowTape.at(-1) - rowTape[y.end] + 58 + 'px';
    }
    viewport.scrollTo({left,top:Math.max(0,top + rowTape[currentRow] - anchor),behavior:'instant'});
  }
  function updateFileInfo() {
    if (!source) return;
    const count = book.sheets.filter(sheet => !sheet.hidden).length;
    const type = source.kind === 'google' ? t('Google Fogli') + ' · ' + (source.canEdit ? (googleConnected ? t('collegato') : t('bozza locale')) : t('sola lettura')) :
      source.kind === 'link' ? t('Copia dal link') : t('File sul dispositivo');
    const offline = snapshotStored && navigator.serviceWorker?.controller ? ' · ' + t('Disponibile offline') : '';
    $('file-info').textContent = type + ' · ' + t(count === 1 ? '{count} foglio' : '{count} fogli',{count}) + offline;
  }
  function draw(options = {}) {
    if (!active) return;
    syncGoogleSession();
    updateFileInfo();
    $('menu').hidden = false;
    $('sheet-name').textContent = active.name;
    const home = homeName(source);
    $('go-home').hidden = home === active.name || !book.sheets.some(tab => !tab.hidden && tab.name === home);
    $('content').classList.toggle('no-coordinates', !showCoordinates);
    $('link-back').hidden = !linkHistory.length;
    $('google-refresh').hidden = source.kind !== 'google';
    $('google-refresh-label').textContent = google?.valid() ? t('Aggiorna da Google') : t('Ricollega Google');
    $('google-disconnect').hidden = source.kind !== 'google' || !google?.valid();
    rows = availableRows();
    const width = $('content').clientWidth, small = width <= 610;
    const header = (name) => {
      const cell = active.cells.get(name);
      return cell?.formatted ?? cell?.value;
    };
    const compact = small && !showCoordinates ? (
      header('B6') === 'Motivo pausa' ? { fractions:[.17,.4,.43] } :
      header('A6') === 'Voce' && header('C6') === 'Apri' ? { hide:2, fractions:[.46,.18,.36] } :
      header('C6') === 'Modalità / budget' && header('D6') === 'Previsti (min)' ? { fractions:[.13,.24,.39,.24] } : null) : null;
    columns = visibleCols(lastRelevantCol()).filter(col => col !== compact?.hide || col === focused?.col);
    const leading = Math.min(4, columns.length);
    const firstLimit = Math.min(136, Math.floor(width * .34));
    const usableWidth = width - indexWidth();
    const leadLimit = Math.min(108, Math.max(50, Math.floor((usableWidth - firstLimit) / Math.max(1, leading - 1))));
    const wasDashboard = !!dashboardRows, hadSections = !!sectionRows.size, hadSessions = !!sessionRows.size;
    presentationGrid = presentationMode === 'auto' && small && !showCoordinates && columns.length <= 4;
    const geometry = presentationGrid ? presentationGeometry() : null;
    dashboardRows = geometry ? adaptiveDashboard(usableWidth,geometry) : null;
    sectionRows = geometry ? adaptiveSections(geometry) : new Map();
    sessionRows = geometry ? adaptiveSessionHeaders(geometry) : new Map();
    $('content').classList.toggle('adaptive-canvas',presentationGrid);
    if (wasDashboard !== !!dashboardRows || dashboardRows || hadSections !== !!sectionRows.size || hadSessions !== !!sessionRows.size) measured = new Map();
    rowTape = makeTape(rows, rowHeight);
    const natural = columns.map((col, position) => {
      const native = active.columns.find(x => col >= x.min && col <= x.max)?.width || (col === 1 ? 170 : 121);
      if (!small) return native;
      if (compact?.fractions[position] && (!compact.hide || compact.hide !== focused?.col)) return Math.round(usableWidth * compact.fractions[position]);
      if (sectionRows.size && columns.length === 4) return Math.round(usableWidth * (position % 2 === 0 ? .29 : .21));
      const max = position === 0 ? firstLimit : position < leading ? leadLimit : 108;
      return position < leading ? max : Math.max(53, Math.min(max, Math.round(native * .88)));
    });
    const used = natural.reduce((total, size) => total + size, 0);
    const stretch = used > 0 ? Math.max(1, usableWidth / used) : 1;
    colTape = makeTape(natural, size => size * stretch);
    const position = options.target || options.anchor;
    const vertical = options.verticalAnchor;
    let scroll = options.scroll || [0, 0];
    if (position) {
      scroll = [offsetAt(colTape, columns.indexOf(position.col), position.dx ?? 0),
        offsetAt(rowTape, rows.indexOf(position.row), position.dy ?? 0)];
    } else if (vertical) {
      const nearestRow = rows.findIndex(row => row >= vertical.row);
      scroll = [0, offsetAt(rowTape, nearestRow < 0 ? rows.length - 1 : nearestRow, vertical.dy)];
    }
    paint(scroll, true);
    if (options.navigate) {
      pageTransition?.cancel();
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        pageTransition = $('content').animate([
          { opacity:.35, transform:'translateY(6px)' },
          { opacity:1, transform:'translateY(0)' }
        ], { duration:240, easing:'ease-out' });
      }
    }
    updateScrollTopButton();
    $('download').disabled = !book;
    $('download').title = changeCount() ? t('{count} modifiche nella copia',{count:changeCount()}) : t('Scarica la cartella di lavoro');
  }

  function redrawAtScroll() {
    const viewport = $('content');
    draw({ scroll: [viewport.scrollLeft, viewport.scrollTop] });
  }
  function reflowGrid() {
    const anchor = gridAnchor();
    measured = new Map();
    draw({ anchor });
    refreshVisible(false);
  }
  function acceptRemote(sheet, values) {
    const next = new Map(remote.get(sheet));
    for (const [name, value] of values) next.set(name, value);
    remote.set(sheet, next);
  }
  async function refreshVisible(force = true) {
    if (source?.kind !== 'google' || !googleConnected || !google.valid() || saving || !mounted) return;
    const visibleCols = columns.slice(mounted.x.start, mounted.x.end);
    if (!visibleCols.length) return;
    const viewport = $('content');
    const y = band(rowTape, viewport.scrollTop, viewport.clientHeight, 50);
    const visible = rows.slice(y.start, y.end).filter(row => row <= active.maxRow);
    if (!visible.length) return;
    const signature = [source.id, active.name, visibleCols[0], visibleCols.at(-1), ...visible].join('\u0000');
    if (!force && signature === readSignature) return;
    readSignature = signature;
    const start = Symbol(), target = source, sheet = active;
    reading = start;
    try {
      const { values, appearance: updated } = await google.read(target, sheet.name, visible, visibleCols[0], visibleCols.at(-1));
      if (reading !== start || source !== target || active !== sheet) return;
      googleReadFailed = false;
      readFailures=0;
      clearTimeout(googleReadRetry);
      syncGoogleSession();
      acceptRemote(sheet.name, [...values].filter(([name]) => sheet.cells.has(name)));
      const styles = new Map(appearance.get(sheet.name));
      for (const [name] of values) {
        if (sheet.cells.has(name) && updated.has(name)) styles.set(name, updated.get(name));
        else styles.delete(name);
      }
      appearance.set(sheet.name, styles);
      appearanceReadAt.set(sheet.name, Date.now());
      redrawAtScroll(); persist();
    } catch (error) {
      if (reading === start && source === target && active === sheet) {
        readSignature = '';
        googleReadFailed = temporaryGoogleError(error);
        readFailures=googleReadFailed?Math.min(readFailures+1,4):0;
        syncGoogleSession(true);
        retryGoogleRead();
        if(!googleReadFailed) status(t('Aggiornamento di «{sheet}» non riuscito. Stai vedendo l’ultima copia. {error}',{sheet:sheet.name,error:error.message}), true);
      }
    }
  }
  function setEditBusy(busy) {
    saving = busy;
    const dialog = $('edit-dialog');
    if (busy) dialog.setAttribute('aria-busy','true');
    else dialog.removeAttribute('aria-busy');
    dialog.querySelectorAll('button, input, select').forEach(el => { el.disabled = busy; });
    if (!busy) syncEditConnection();
  }
  const pendingScope = target => pendingPrefix + target.id + ':';
  function readPending(target) {
    const entries = new Map();
    if (target.kind !== 'google') return entries;
    const prefix = pendingScope(target);
    try {
      for (const key of Object.keys(localStorage)) {
        if (!key.startsWith(prefix)) continue;
        const entry = JSON.parse(localStorage.getItem(key));
        if (entry?.sheet && entry.name && entry.stamp) entries.set(entryKey(entry.sheet,entry.name),entry);
      }
    } catch {}
    return entries;
  }
  function stageCell(cell,value) {
    const sheet = active.name, name = cell.name;
    const entry = { sheet,name,value,expected:editExpected,stamp:crypto.randomUUID?.() || Date.now() + '-' + Math.random() };
    const key = entryKey(sheet,name);
    if (Object.is(value,editExpected) && !pending.has(key)) return;
    if (Object.is(value,editExpected) && !batchIssues.has(key) && !sending.has(key)) {
      removePending(pending.get(key));
      return;
    }
    localStorage.setItem(pendingScope(source)+key,JSON.stringify(entry));
    pending.set(key,entry);
    batchIssues.delete(key);
    batchPaused = false;
  }
  function removePending(entry) {
    if (!entry) return;
    const key = entryKey(entry.sheet,entry.name), storageKey = pendingScope(source)+key;
    if (pending.get(key)?.stamp !== entry.stamp) return;
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && saved.stamp !== entry.stamp) {
      pending.set(key,saved);
      return;
    }
    localStorage.removeItem(storageKey);
    pending.delete(key);
    batchIssues.delete(key);
  }
  function acknowledgePending(entry) {
    const key = entryKey(entry.sheet,entry.name), storedKey = pendingScope(source)+key;
    const latest = JSON.parse(localStorage.getItem(storedKey));
    if (latest && latest.stamp !== entry.stamp && Object.is(latest.expected,entry.expected)) {
      latest.expected = entry.value;
      localStorage.setItem(storedKey,JSON.stringify(latest));
      pending.set(key,latest);
    } else removePending(entry);
    if (active.name === entry.sheet && edited?.name === entry.name && Object.is(editExpected,entry.expected)) {
      editExpected = entry.value;
      if (rawDirty) rememberGoogleDraft();
    }
  }
  function renderBatchReview() {
    const dialog = $('batch-dialog');
    if (!dialog.open) return;
    $('batch-list').replaceChildren(...[...pending.values()].map(entry => {
      const issue = batchIssues.get(entryKey(entry.sheet,entry.name));
      const tab = book.sheet(entry.sheet), cell = tab?.cells.get(entry.name);
      const label = showCoordinates ? entry.name : cell && locationHint(cell,tab);
      const heading = node('strong',null,[entry.sheet,label].filter(Boolean).join(' · '));
      const value = node('p',{ class:'muted' },entry.value === '' ? t('Svuota la cella') : String(entry.value));
      return node('li',{ class:'batch-item' },heading,value,issue ? node('p',{ class:'batch-problem' },issue.message) : null,
        node('div',{ class:'batch-item-actions' },
          node('button',{ class:'button secondary',type:'button',disabled:saving,click:() => openPendingCell(entry,issue) },t('Rivedi')),
          node('button',{ class:'button subtle',type:'button',disabled:saving,click:() => {
            try {
              removePending(entry);
              batchPaused = false;
              updateBatchBar(); renderBatchReview(); paint(null,true); scheduleBatch();
            } catch { message($('batch-status'),t('Il browser non ha rimosso la modifica. Riprova.'),true); }
          } },t('Rimuovi dalla bozza'))));
    }));
    if (!pending.size && !saving) dialog.close();
  }
  function openPendingCell(entry,issue) {
    const tab = book.sheet(entry.sheet), target = W.address(entry.name);
    if (!tab || tab.hidden || !target || !tab.cells.has(entry.name)) {
      message($('batch-status'),t('Questa cella non è disponibile. Puoi rimuoverla dalla bozza.'),true);
      return;
    }
    dismiss($('batch-dialog'),() => {
      switchSheet(tab.name,true);
      focused = { ...target,sheet:tab.name };
      draw({target});
      const field = presentCell(tab.cells.get(entry.name));
      if (mutable(field)) edit(field,false,issue);
      else {
        status(t('Questa cella è in sola lettura. Puoi rimuoverla dalla bozza.'),true);
        toggleDialog('batch-dialog'); renderBatchReview();
      }
    });
  }
  function scheduleBatch(delay = 2000) {
    clearTimeout(batchTimer);
    batchTimer = 0;
    if (!pending.size || !googleConnected || !source?.canEdit || saving || opening || batchPaused || batchIssues.size) return;
    batchTimer = setTimeout(() => {
      batchTimer = 0;
      if (!$('edit-dialog').open || quickEditing()) savePendingBatch(true);
    },delay);
  }
  async function savePendingBatch(automatic = false) {
    clearTimeout(batchTimer);
    batchTimer = 0;
    if (source?.kind !== 'google' || !source.canEdit || !pending.size || saving || opening) return;
    syncGoogleSession();
    if (!googleConnected) return;
    saving = true; reading = null;
    updateBatchBar(); renderBatchReview();
    if ($('batch-dialog').open) message($('batch-status'),t('Controllo e invio delle modifiche…'));
    const target = source;
    let retry = 0;
    const flush = async () => {
      pending = readPending(target);
      const entries = [...pending.values()];
      if (!entries.length) return;
      sending = new Map(pending);
      const fresh = sheet => Date.now() - (appearanceReadAt.get(sheet) || 0) < appearanceTrust;
      await google.writeBatch(target,entries.map(entry => ({ ...entry,cell:book.sheet(entry.sheet)?.cells.get(entry.name),
        seen:fresh(entry.sheet) ? appearance.get(entry.sheet)?.get(entry.name) : undefined })),rule);
      for (const entry of entries) {
        acceptRemote(entry.sheet,[[entry.name,entry.value]]);
        appearance.get(entry.sheet)?.delete(entry.name);
        acknowledgePending(entry);
      }
      batchPaused = false; batchRetry = 0; googleReadFailed = false; readFailures=0;
      clearTimeout(googleReadRetry);
      const count = entries.length;
      status(t(count === 1 ? '{count} modifica salvata in Google Fogli.' : '{count} modifiche salvate in Google Fogli.',{count}));
      persist();
    };
    try {
      if (navigator.locks?.request) await navigator.locks.request(pendingScope(target),flush);
      else await flush();
    } catch (error) {
      if (error.issues) {
        batchRetry = 0;
        batchIssues = new Map(error.issues.map(issue => [entryKey(issue.sheet,issue.name),issue]));
        for (const issue of error.issues) {
          if (issue.current !== undefined) acceptRemote(issue.sheet,[[issue.name,issue.current]]);
          if (issue.validation) {
            const styles = appearance.get(issue.sheet) || new Map();
            styles.set(issue.name,{ ...styles.get(issue.name),style:styles.get(issue.name)?.style || {},validation:issue.validation });
            appearance.set(issue.sheet,styles);
          }
        }
        if (!automatic) toggleDialog('batch-dialog');
      } else if (temporaryGoogleError(error)) {
        batchRetry = Math.min(batchRetry + 1,3);
        retry = 5000 * 2 ** (batchRetry - 1);
      } else {
        batchRetry = 0;
        if (error.status !== 401) batchPaused = true;
      }
      const text = error.issues ? error.message : error.message + ' ' + t('Le modifiche restano nella bozza.');
      if ($('batch-dialog').open) message($('batch-status'),text,true);
      else status(text,true);
    } finally {
      sending.clear();
      saving = false;
      syncGoogleSession();
      if ($('batch-dialog').open && !batchIssues.size && !retry && !batchPaused && googleConnected) message($('batch-status'),'');
      renderBatchReview(); paint(null,true);
      if (retry) scheduleBatch(retry);
      else if (pending.size) scheduleBatch();
      else refreshVisible();
    }
  }
  function stageOpenEditor(reportError = false) {
    if (source?.kind !== 'google' || !edited || !rawDirty) return;
    const input = $('edit-value');
    if (!input || input.readOnly || typeof input.value !== 'string') return;
    try {
      if (typedEditorValue()) {
        let value;
        try { value = parseValue(edited,input.value); }
        catch (error) {
          if (reportError) {
            input.setAttribute('aria-invalid','true');
            message($('edit-error'),error.message,true);
            fitEditToViewport();
          }
          return;
        }
        stageCell(edited,value);
        editorText = input.value;
      }
      rawDirty = false;
      input.removeAttribute('aria-invalid');
      clearGoogleDraft(active.name,edited.name);
      updateBatchBar();
      return true;
    } catch {
      if (reportError) {
        message($('edit-error'),t('Il dispositivo non può conservare la bozza. Libera spazio e riprova prima di chiudere.'),true);
        fitEditToViewport();
      }
    }
  }
  function leaveQuickEditor() {
    if (!quickEditing()) return true;
    if (rawDirty && !stageOpenEditor(true)) return false;
    $('edit-dialog').close();
    edited = null;
    markEditedCell();
    updateBatchBar(); scheduleBatch();
    requestAnimationFrame(() => { if (active) paint(null,true); });
    return true;
  }
  function cancelEditor() {
    const dialog = $('edit-dialog');
    if (!dialog.open || dialog.getAttribute('aria-busy') === 'true') return;
    if (source?.kind === 'google' && edited) clearGoogleDraft(editorSheet,edited.name);
    rawDirty = false;
    if (quickEditing()) dialog.close();
    else dismiss(dialog);
    markEditedCell();
    updateBatchBar();
  }
  async function saveCell(value) {
    if (!edited || !mutable(edited) || (saving && source.kind !== 'google')) return;
    const target = edited.name;
    if (source.kind === 'google') {
      try { stageCell(edited,value); }
      catch {
        message($('edit-error'),t('Il dispositivo non può conservare la bozza. Libera spazio e riprova prima di chiudere.'),true);
        return;
      }
      clearGoogleDraft(active.name,target);
      $('edit-dialog').close();
      edited = null;
      updateBatchBar();
      paint(null,true);
      scheduleBatch();
      if (returnEditorFocus) $('content').querySelector('[data-cell="' + target + '"] button')?.focus({ preventScroll:true });
      return;
    }
    let bucket = changes.get(active.name);
    if (!bucket) { bucket = new Map(); changes.set(active.name, bucket); }
    if (Object.is(edited.value, value)) bucket.delete(edited.name);
    else bucket.set(edited.name, value);
    changedCopy = changeCount() > 0;
    $('download').title = changedCopy ? t('{count} modifiche nella copia',{count:changeCount()}) : t('Scarica la cartella di lavoro');
    setEditBusy(true);
    message($('edit-error'), t('Salvataggio della copia…'));
    const stored = await persist();
    setEditBusy(false);
    $('edit-dialog').close(); edited = null;
    paint(null,true);
    if (returnEditorFocus) $('content').querySelector('[data-cell="' + target + '"] button')?.focus({ preventScroll:true });
    if (stored) {
      const count = changeCount();
      status(changedCopy ? t(count === 1 ? '{count} modifica nella copia.' : '{count} modifiche nella copia.',{count}) +
        ' ' + t('I risultati delle formule si aggiornano ricalcolando il file in Excel.') : '');
    }
  }
  function edit(cell, fromKeyboard = false, issue) {
    if (!mutable(cell) || (saving && source.kind !== 'google')) return;
    if (opening) { status(t('Attendi che il foglio finisca di aggiornarsi.')); return; }
    const dialog = $('edit-dialog'), wasQuick = quickEditing();
    if (wasQuick && edited?.name === cell.name) {
      $('edit-value').focus({preventScroll:true});
      settleEditViewport();
      return;
    }
    if (wasQuick && rawDirty) {
      if (!stageOpenEditor(true)) { $('edit-value').focus({preventScroll:true}); return; }
      paint(null,true); scheduleBatch();
    }
    const quick = source.kind === 'google' && !issue && cell.rule?.type !== 'list';
    if (wasQuick && !quick) {
      dialog.close();
      document.body.style.removeProperty('--editor-space');
    }
    dialog.classList.toggle('quick-edit',quick);
    if (!dialog.open) returnEditorFocus = fromKeyboard;
    edited = cell;
    editorSheet = active.name;
    editorFrame = null;
    rawDirty = false;
    const address = $('edit-address');
    address.hidden = !showCoordinates;
    address.textContent = showCoordinates ? (quick ? cell.name : active.name + ' · ' + cell.name) : '';
    const caption = selectCaption(cell);
    const context = caption || locationHint(cell);
    $('edit-title').textContent = caption || (quick && context ? context : cell.rule?.type === 'list' ? t('Scegli un valore') : t('Modifica valore'));
    const current = valueOf(cell), picks = options(cell);
    const staged = pendingEntry(active.name,cell.name);
    editExpected = issue?.current ?? staged?.expected ?? current;
    const submitLabel = $('edit-submit-label');
    submitLabel.textContent = source.kind === 'google' ? t('Conferma') : t('Salva');
    submitLabel.classList.toggle('sr-only',quick);
    $('edit-submit').title = quick ? t('Conferma e chiudi') : '';
    dialog.querySelector('[data-close]').setAttribute('aria-label',quick ? t('Annulla modifica') : t('Chiudi'));
    $('edit-label').textContent = context || t('Valore');
    $('edit-context').textContent = context;
    $('edit-context').hidden = true;
    const hint = $('edit-hint');
    let input;
    let numberMode;
    message($('edit-error'), '');
    $('clear').hidden = current === '' || (cell.rule?.strict && !cell.rule.ignoreBlank);
    $('edit-label').hidden = false;
    $('edit-form').querySelector('[type=submit]').hidden = false;
    if (picks.length) {
      const currentChoice = String(current);
      input = node('div', { id: 'edit-value', class: 'pick-list', role:'group', 'aria-label':t('Valori disponibili'), 'aria-describedby':'edit-context edit-hint' }, picks.map(pick => {
        const selected = currentChoice === pick;
        return node('button', { class: 'button secondary', type: 'button', 'aria-pressed': String(selected), click: () => saveCell(optionValue(cell, pick)) },
          node('span', null, pick), selected ? icon('check', 'selection-icon') : null);
      }));
      message(hint, cell.rule.message || '');
      $('edit-label').hidden = true;
      $('edit-context').hidden = !context;
      $('edit-form').querySelector('[type=submit]').hidden = true;
    } else {
      const type = cell.rule?.type;
      const isDate = type === 'date' || cell.style.date;
      numberMode = numberInputMode(cell,current,context);
      input = node('input', { id: 'edit-value', type: isDate ? 'date' : 'text', inputmode: numberMode,
        'data-number-mode': numberMode, autofocus: !!numberMode, autocomplete: 'off', enterkeyhint: 'done',
        'aria-describedby':'edit-hint edit-error' });
      if (isDate && typeof current === 'number') input.value = book.serialDate(current).toISOString().slice(0,10);
      else if (isDate && datePattern.test(current)) input.value = current;
      else if (!isDate) input.value = typeof current === 'number' ? inputNumber.format(current) : String(current ?? '');
      const notice = cell.rule?.type === 'list' ? t('Elenco dinamico. Apri il file originale per usare le sue opzioni.') :
        cell.rule?.type === 'custom' ? t('Questa cella ha una verifica Excel. Riapri la copia per convalidare il valore.') : '';
      if (cell.rule?.type === 'list' && cell.rule.strict) {
        input.readOnly = true;
        $('edit-form').querySelector('[type=submit]').hidden = true;
      }
      message(hint, cell.rule?.message || notice);
    }
    $('edit-field').replaceChildren(input);
    editorText = input.value;
    const keyboard = $('edit-keyboard');
    keyboard.hidden = !numberMode || !matchMedia('(any-pointer: coarse)').matches;
    updateKeyboardSwitch(false);
    if (quick) {
      if (!dialog.open) dialog.show();
      input.focus({preventScroll:true});
      if (input.type === 'text') input.select();
    } else {
      toggleDialog('edit-dialog');
      input.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:'nearest'});
    }
    markEditedCell();
    fitEditToViewport();
    $('edit-reconnect').hidden = true;
    if (issue) message($('edit-error'),issue.message,true);
    syncEditConnection();
    updateBatchBar();
  }
  function fitEditToViewport() {
    const dialog = $('edit-dialog'), viewport = window.visualViewport;
    if (!dialog.open) return;
    const root = document.documentElement;
    const height = viewport?.height || root.clientHeight, width = viewport?.width || root.clientWidth;
    const top = viewport?.offsetTop || 0, left = viewport?.offsetLeft || 0;
    const input = $('edit-value');
    const focusedInput = input?.tagName === 'INPUT' && !input.readOnly && document.activeElement === input;
    // Installed iOS apps can report their full height until after the keyboard has opened.
    const unmeasured = iosStandalone && focusedInput && root.clientHeight - height * (viewport?.scale || 1) < 48;
    const fitted = unmeasured || Math.abs(root.clientHeight - height) > 2 || Math.abs(root.clientWidth - width) > 2 || top > 1 || left > 1;
    const usableHeight = unmeasured ? Math.min(height, Math.max(112,height * (width > height ? .40 : .54))) : height;
    if (fitted) {
      dialog.style.setProperty('--edit-bottom',top + usableHeight + 'px');
      dialog.style.setProperty('--edit-center',left + width / 2 + 'px');
      dialog.style.setProperty('--edit-width',width + 'px');
      dialog.style.setProperty('--edit-height',usableHeight + 'px');
    }
    dialog.classList.toggle('viewport-fit',fitted);
    const bounds = dialog.getBoundingClientRect();
    if (fitted && focusedInput) {
      const field = input.getBoundingClientRect();
      if (field.bottom > bounds.bottom - 4) dialog.scrollTop += field.bottom - bounds.bottom + 4;
      else if (field.top < bounds.top + 4) dialog.scrollTop += field.top - bounds.top - 4;
    }
    if (quickEditing()) {
      const space = Math.max(0,$('content').getBoundingClientRect().bottom - bounds.top);
      document.body.style.setProperty('--editor-space',space + 'px');
      const frame = [bounds.top,top,width].join(':');
      if (frame !== editorFrame) {
        editorFrame = frame;
        requestAnimationFrame(revealEditedCell);
      }
    }
  }
  function settleEditViewport() {
    editorViewportChecks.forEach(clearTimeout);
    if (!$('edit-dialog').open) { editorViewportChecks = []; return; }
    if (document.activeElement?.tagName !== 'INPUT') resetPageScroll();
    fitEditToViewport();
    // Re-read after the platform has animated the keyboard, even if an event was dropped.
    editorViewportChecks = [50,150,300,550,850,1200,1700].map(delay => setTimeout(fitEditToViewport,delay));
  }
  function resetPageScroll() {
    // The page never scrolls itself; iOS can leave it shifted after the keyboard closes,
    // and the next keyboard then covers the bottom of the editor.
    if (window.scrollX || window.scrollY) window.scrollTo(0,0);
  }
  function options(cell) {
    const choices = cell.rule?.picks ?? book.options(active, cell, source.kind === 'google' ? remote : changes);
    return choices.filter(choice => typeof choice === 'string' && choice.trim() !== '');
  }
  function selectCaption(cell) {
    if (cell.rule?.type !== 'list') return '';
    const choices = options(cell);
    const labels = [
      ['Rientro','Saltata','Modalità seduta'],
      ['In Spinta','5ª seduta','Military questa settimana'],
      ['Dips','Croci','Dips o croci'],
      ['Malattia','Altra pausa','Motivo della pausa']
    ];
    const label = labels.find(([first,second]) => choices.includes(first) && choices.includes(second));
    return label ? t(label[2]) : '';
  }
  function optionValue(cell, raw) {
    const current = valueOf(cell);
    if (raw === '' || !Number.isFinite(Number(raw))) return raw;
    if (typeof current === 'number') return Number(raw);
    // Sheets and Excel store a numeric dropdown choice as a number, so formulas such as ISNUMBER see it.
    const plainNumber = /^[-+]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(raw) && !/^[-+]?0\d/.test(raw);
    return current === '' && plainNumber && !cell.style?.text ? Number(raw) : raw;
  }
  function parseValue(cell, raw) {
    const text = raw.trim();
    if (text === '') {
      if (cell.rule?.strict && !cell.rule.ignoreBlank) throw new Error(t('Questa cella richiede un valore.'));
      return '';
    }
    if (cell.rule?.type === 'list') {
      const choices = options(cell);
      if (cell.rule.strict && !choices.includes(text)) throw new Error(t('Scegli un valore dall’elenco.'));
      return optionValue(cell, text);
    }
    if (!cell.rule && cell.inputLabel) return text;
    if (cell.style.date || cell.rule?.type === 'date') {
      if (!datePattern.test(text)) throw new Error(t('Inserisci una data valida.'));
      const value = book.dateValue(text);
      if (!Number.isFinite(value)) throw new Error(t('Inserisci una data valida.'));
      if (cell.rule?.strict && !W.includesRange(cell.rule, value)) throw new Error(t('La data è fuori dai limiti del foglio.'));
      return value;
    }
    if (typeof cell.value === 'boolean' || /^(VERO|FALSO)$/i.test(text) && cell.type === 'b') {
      if (!/^(vero|falso|true|false)$/i.test(text)) throw new Error(t('Scrivi VERO o FALSO.'));
      return /^(vero|true)$/i.test(text);
    }
    const numeric = /^[-+]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:[eE][-+]?\d+)?$/.test(text);
    const requiresNumber = ['whole','decimal'].includes(cell.rule?.type) || typeof valueOf(cell) === 'number';
    const autocast = valueOf(cell) === '' && cell.rule?.type !== 'textLength' && numeric && !/^0\d/.test(text);
    if (requiresNumber || autocast) {
      const value = Number(text.replace(',', '.'));
      if (!numeric || !Number.isFinite(value)) throw new Error(t('Inserisci un numero valido.'));
      if (cell.rule?.type === 'whole' && !Number.isInteger(value)) throw new Error(t('Inserisci un numero intero.'));
      if (cell.rule?.strict && !W.includesRange(cell.rule, value)) throw new Error(t('Il valore è fuori dai limiti del foglio.'));
      return value;
    }
    if (cell.rule?.type === 'textLength' && cell.rule.strict && !W.includesRange(cell.rule, text.length)) throw new Error(t('La lunghezza del testo è fuori dai limiti del foglio.'));
    return text;
  }

  function mayReplace() {
    if (pending.size) return confirm(t('Ci sono modifiche da inviare a Google. Aprire un altro file e lasciare la bozza su questo dispositivo?'));
    return !changedCopy || confirm(t('Hai modifiche da scaricare. Vuoi aprire un altro foglio e lasciare questa copia?'));
  }
  function updateLoadingView() {
    const loading = restoring || (opening && !active);
    $('workbook-loading').hidden = !loading;
    $('content').setAttribute('aria-busy', String(loading));
    const empty = $('empty-start');
    if (empty) empty.hidden = loading || !!active;
  }
  async function startOpen(task, refresh = false) {
    if (opening || saving || (!refresh && !mayReplace())) return;
    opening = true; $('open-dialog').setAttribute('aria-busy', 'true');
    if (!active) $('workbook-loading-label').textContent = t('Apertura in corso…');
    updateLoadingView();
    updateBatchBar();
    const buttons = document.querySelectorAll('#url-form button, #choose, #google-connect, #google-refresh, #google-picker, #google-list button');
    buttons.forEach(el => { el.disabled = true; });
    message($('open-error'), t('Apertura in corso…'));
    try {
      await new Promise(resolve => setTimeout(resolve, 12));
      await task();
      $('open-dialog').close();
    } catch (error) {
      if (refresh && source?.kind === 'google' && temporaryGoogleError(error)) {
        googleReadFailed = true;
        readFailures=Math.max(2,readFailures);
        syncGoogleSession();
        retryGoogleRead();
      }
      const text = error.message || t('Impossibile aprire il foglio.');
      if ($('open-dialog').open) message($('open-error'), text, true);
      else status(text, true);
    }
    finally {
      opening = false; $('open-dialog').removeAttribute('aria-busy');
      updateLoadingView();
      buttons.forEach(el => { el.disabled = false; });
      updateBatchBar();
      scheduleBatch();
    }
  }
  function openDialog() {
    if ($('menu-dialog').open) { dismiss($('menu-dialog'),openDialog); return; }
    message($('open-error'), '');
    googleListRequest++;
    $('excel-files').open = !navigator.onLine || changedCopy;
    $('download').hidden = !book;
    $('google-connect').hidden = !google?.supported;
    $('google-connect').querySelector('strong').textContent = google?.valid() ? t('Scegli un foglio Google') : t('Collega Google Fogli');
    $('google-help').hidden = !google?.supported;
    $('google-sheets').hidden = true;
    const original = $('source-original');
    original.replaceChildren();
    if (source?.url) original.append(node('a', {
      class: 'button secondary', href: source.url, target: '_blank', rel: 'noopener noreferrer'
    }, icon('link'), t('Apri originale')));
    toggleDialog('open-dialog');
  }
  function showGoogleHelp() {
    $('google-help').hidden = false;
    $('google-help').open = true;
  }
  async function connectGoogle() {
    if (!google?.supported) return;
    if (!google.valid()) {
      try { google.authorize(); }
      catch (error) { message($('open-error'), error.message, true); showGoogleHelp(); }
      return;
    }
    const request = ++googleListRequest;
    const current = () => googleListRequest === request && $('open-dialog').open;
    $('google-sheets').hidden = false;
    $('google-picker').hidden = !google.pickerSupported;
    $('google-list').replaceChildren();
    $('google-list-note').textContent = t('Cerco i fogli già autorizzati…');
    try {
      const files = await google.list();
      if (!current()) return;
      $('google-list-note').textContent = files.length ? t('Fogli già autorizzati') : t('Nessun foglio già autorizzato.');
      $('google-list').replaceChildren(...files.map(file => node('button', {
        type: 'button', click: () => startOpen(() => openGoogleFile(file))
      }, file.name)));
    } catch (error) {
      if (!current()) return;
      $('google-list-note').textContent = error.message;
      if (!google.valid()) {
        $('google-connect').querySelector('strong').textContent = t('Ricollega Google Fogli');
        $('google-picker').hidden = true;
      }
      showGoogleHelp();
    }
  }
  async function openGoogleFile(target) {
    const result = await retryOpeningRead(()=>google.loadFile(target));
    load(result.bytes, result.source, source?.kind === 'google' && source.id === target.id ? { name: active.name, rule } : null);
    refreshVisible();
  }
  function chooseFromDrive() {
    startOpen(async () => {
      googleListRequest++;
      $('open-dialog').close();
      status(t('Scegli un foglio nella finestra di Google.'));
      let target;
      try { target = await google.choose(); }
      catch (error) {
        openDialog(); showGoogleHelp();
        throw error;
      }
      if (!target) { status(''); return; }
      status(t('Leggo il foglio da Google…'));
      await openGoogleFile(target);
    });
  }
  function refreshGoogle() {
    if (!navigator.onLine) {
      status(t('Sei offline. Il foglio già aperto resta disponibile.'));
      return;
    }
    if (!google.valid()) {
      openDialog();
      reconnectGoogle();
      return;
    }
    return startOpen(async () => {
      const result = await retryOpeningRead(()=>google.loadFile(source));
      load(result.bytes, result.source, { name:active.name, rule },
        { anchor:gridAnchor(), focused, history:linkHistory });
      await refreshVisible();
    },true);
  }
  function readGoogleDraft() {
    try { return JSON.parse(localStorage.getItem(draftKey)); } catch { return null; }
  }
  function clearGoogleDraft(sheet, cell) {
    const draft = readGoogleDraft();
    if (draft?.key === homeKey(source) && draft.sheet === sheet && draft.cell === cell) {
      try { localStorage.removeItem(draftKey); } catch {}
    }
  }
  function rememberGoogleDraft() {
    const input = $('edit-value');
    const raw = input.value;
    if (!typedEditorValue()) { clearGoogleDraft(active.name,edited.name); return; }
    localStorage.setItem(draftKey,JSON.stringify({ key:homeKey(source), sheet:active.name, cell:edited.name,
      expected:editExpected,raw }));
  }
  function reconnectGoogle() {
    if (source?.kind !== 'google' || !navigator.onLine || reconnecting) return;
    const editing = edited && $('edit-dialog').open;
    try {
      if (editing && rawDirty) rememberGoogleDraft();
      sessionStorage.setItem('quadro-google-refresh','reconnect');
      reconnecting = true;
      google.renew();
    } catch (error) {
      reconnecting = false;
      if (editing) message($('edit-error'), t('Ricollegamento non riuscito. Il valore resta da salvare.'),true);
      else if ($('open-dialog').open) message($('open-error'),error.message,true);
      else status(error.message,true);
    }
  }
  function restoreGoogleDraft() {
    if (source?.kind !== 'google' || !source.canEdit) return;
    const draft = readGoogleDraft();
    if (draft?.key !== homeKey(source)) return;
    const tab = book.sheet(draft.sheet), target = W.address(draft.cell);
    if (!tab || tab.hidden || !target) return;
    switchSheet(tab.name,true);
    focused = { ...target,sheet:tab.name };
    draw({target});
    const field = presentCell(tab.cells.get(target.name));
    if (!mutable(field)) {
      status(t('Bozza non inviata. La cella {cell} non è più modificabile.',{cell:target.name}),true);
      return;
    }
    edit(field);
    editExpected = draft.expected;
    if (typeof draft.raw === 'string' && 'value' in $('edit-value')) {
      $('edit-value').value = draft.raw;
      rawDirty = true;
      if (stageOpenEditor()) {
        $('edit-dialog').close(); edited = null;
        paint(null,true); scheduleBatch();
        return;
      }
    }
    const choice = draft.choice;
    message($('edit-error'), typeof draft.raw !== 'string' && choice !== undefined ?
      t('Valore da salvare: {value}.',{value:choice === '' ? t('svuota la cella') : String(choice)}) :
      t('Bozza recuperata. Verifica il valore e tocca Conferma.'));
  }
  function activateGoogleView() {
    if (!googleConnected) return;
    if ((!source.gids || !source.bounds) && !$('edit-dialog').open) return refreshGoogle();
    return refreshVisible();
  }
  async function exportCopy() {
    if (!book) return;
    if (source.kind === 'google' && pending.size) {
      await savePendingBatch();
      if (pending.size) {
        status(t('Completa il salvataggio della bozza prima di scaricare la copia aggiornata.'),true);
        return;
      }
    }
    $('download').disabled = true;
    try {
      await new Promise(resolve => setTimeout(resolve, 12));
      const output = source.kind === 'google' ? (await google.loadFile(source)).bytes : changeCount() ? book.exportBook(changes) : bookBytes;
      const macro = /\.xlsm$/i.test(source.name || '');
      const extension = macro ? '.xlsm' : '.xlsx';
      const blob = new Blob([output], { type: macro ? 'application/vnd.ms-excel.sheet.macroEnabled.12' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob), download = node('a', { href: url, download: $('file-name').textContent.replace(/\.(xlsx|xlsm)$/i, '') + t(' - copia') + extension });
      document.body.append(download); download.click(); download.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      changedCopy = false; persist();
      status(t('Copia pronta. Puoi aprirla dal menu dei download del browser.'));
    } catch (error) { status(t('Impossibile scaricare la copia.') + ' ' + error.message, true); }
    finally { $('download').disabled = false; }
  }

  $('menu').addEventListener('click', () => {
    const button = $('menu');
    if ($('menu-dialog').open) return;
    button.classList.add('opening');
    toggleDialog('menu-dialog');
  });
  $('order-tabs').addEventListener('click', () => { orderingTabs = !orderingTabs; renderSheetList(); });
  $('tabs').addEventListener('click', event => {
    const button = event.target.closest('[data-order-step]');
    if (!button) return;
    const row = button.parentElement, up = Number(button.dataset.orderStep) < 0;
    const other = up ? row.previousElementSibling : row.nextElementSibling;
    if (!other) return;
    $('tabs').insertBefore(row,up ? other : other.nextElementSibling);
    saveTabOrder(row);
    (button.disabled ? row.querySelector('button:not(:disabled)') : button)?.focus({ preventScroll:true });
    row.scrollIntoView({ block:'nearest' });
  });
  $('tabs').addEventListener('pointerdown', event => {
    const grip = event.target.closest('[data-order-grip]');
    if (!grip || tabDrag || event.button !== 0) return;
    const row = grip.parentElement;
    row.classList.add('dragging');
    tabDrag = { row,pointer:event.pointerId,y:event.clientY,frame:0 };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  $('tabs').addEventListener('pointermove', event => {
    if (tabDrag?.pointer !== event.pointerId) return;
    tabDrag.y = event.clientY;
    if (!tabDrag.frame) tabDrag.frame = requestAnimationFrame(dragTabs);
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) $('tabs').addEventListener(type,finishTabDrag);
  $('grid-coordinates').addEventListener('click', () => {
    const control = $('grid-coordinates');
    control.setAttribute('aria-checked', String(control.getAttribute('aria-checked') !== 'true'));
  });
  $('find-sheet').addEventListener('input', filterSheetList);
  $('find-sheet').addEventListener('search', filterSheetList);
  $('find-sheet').addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown' && event.key !== 'Enter') return;
    const matches = $('tabs').querySelectorAll('button:not([hidden])');
    if (!matches.length) return;
    if (event.key === 'ArrowDown') { event.preventDefault(); matches[0].focus(); }
    else if (matches.length === 1) { event.preventDefault(); matches[0].click(); }
  });
  $('empty-open').addEventListener('click', openDialog);
  $('restore-retry').addEventListener('click', () => location.reload());
  $('open').addEventListener('click', openDialog);
  $('google-connect').addEventListener('click', connectGoogle);
  $('google-picker').addEventListener('click', chooseFromDrive);
  $('copy-address').addEventListener('click', async () => {
    const address = new URL('./', location.href).href;
    try {
      await navigator.clipboard.writeText(address);
      $('quadro-address').hidden = true;
      $('copy-address-status').textContent = t('Indirizzo copiato. Incollalo in Safari o Chrome.');
    } catch {
      const input = $('quadro-address');
      input.hidden = false; input.value = address; input.select();
      $('copy-address-status').textContent = t('Copia l’indirizzo selezionato e aprilo in Safari o Chrome.');
    }
  });
  $('google-refresh').addEventListener('click', () => dismiss($('menu-dialog'),refreshGoogle));
  $('google-disconnect').addEventListener('click', () => dismiss($('menu-dialog'),() => {
    if (saving) { status(t('Attendi la conferma del salvataggio prima di scollegare Google.')); return; }
    google.disconnect();
    reading = null;
    if (!returnHome(homeName(source),localDay())) redrawAtScroll();
    status(t('Google scollegato. Puoi continuare a compilare la bozza.'));
  }));
  $('link-back').addEventListener('click', backToLink);
  $('go-home').addEventListener('click', () => returnHome(homeName(source),localDay()));
  let topJumpFrame = 0, finishTopJump = null;
  function cancelTopJump() {
    if(topJumpFrame) cancelAnimationFrame(topJumpFrame);
    topJumpFrame=0;
    finishTopJump?.();
    finishTopJump=null;
  }
  $('scroll-top').addEventListener('click', event => {
    if(!active || !mounted) return;
    cancelTopJump();
    if(frame) cancelAnimationFrame(frame);
    frame=0;
    clearTimeout(readTimer);
    const viewport=$('content'), sheet=active, left=viewport.scrollLeft;
    const previousOverflow=viewport.style.overflow;
    viewport.style.overflow='hidden';
    void viewport.offsetHeight;
    finishTopJump=()=>{viewport.style.overflow=previousOverflow;};
    viewport.scrollTo({left,top:0,behavior:'instant'});
    if(event.detail===0) viewport.focus({preventScroll:true});
    paint([left,0],true);
    viewport.scrollTo({left,top:0,behavior:'instant'});
    updateScrollTopButton();
    saveScrollPosition();
    topJumpFrame=requestAnimationFrame(()=>{
      topJumpFrame=0;
      finishTopJump?.(); finishTopJump=null;
      if(active!==sheet) return;
      viewport.scrollTo({left,top:0,behavior:'instant'});
      paint([left,0]);
      updateScrollTopButton();
      saveScrollPosition();
      refreshVisible(false);
    });
  });
  $('content').addEventListener('pointerdown',cancelTopJump,{passive:true});
  $('content').addEventListener('wheel',cancelTopJump,{passive:true});
  $('google-reconnect').addEventListener('click',reconnectGoogle);
  $('google-retry-read').addEventListener('click',activateGoogleView);
  $('edit-reconnect').addEventListener('click',reconnectGoogle);
  $('batch-reconnect').addEventListener('click',reconnectGoogle);
  $('batch-save').addEventListener('click',() => { if (leaveQuickEditor()) savePendingBatch(); });
  $('batch-confirm').addEventListener('click',() => savePendingBatch());
  $('batch-review').addEventListener('click',() => {
    const text = batchIssues.size ? t('Rivedi le celle segnalate e riprova.') :
      !googleConnected || googleReadFailed || batchRetry ? t('La bozza è conservata. L’invio riprenderà quando Google sarà collegato.') : '';
    message($('batch-status'),text,!!batchIssues.size);
    toggleDialog('batch-dialog'); renderBatchReview();
  });
  $('choose').addEventListener('click', () => $('file').click());
  $('file').addEventListener('change', () => {
    const file = $('file').files[0];
    $('file').value = '';
    if (file) startOpen(async () => {
      if (file.size > W.maxFile) throw new Error(t('Il file supera il limite di 20 MB.'));
      load(new Uint8Array(await file.arrayBuffer()), { kind: 'local', name: file.name });
    });
  });
  $('url-form').addEventListener('submit', event => {
    event.preventDefault();
    startOpen(async () => {
      const link = W.sheetUrl($('url').value);
      if (!navigator.onLine) throw new Error(t('Sei offline. Carica un file Excel dal dispositivo.'));
      let response;
      const abort = new AbortController();
      const timeout = setTimeout(() => abort.abort(), 15000);
      try {
        response = await fetch(link.export, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: abort.signal });
        if (response.status === 401 || response.status === 403 || response.status === 404 || response.headers.get('content-type')?.includes('text/html')) {
          throw new Error(t('Verifica che il link sia accessibile senza login. In alternativa carica il file Excel.'));
        }
        if (!response.ok) throw new Error(t('Google non ha restituito il file. Riprova o carica il file Excel.'));
        if (Number(response.headers.get('content-length')) > W.maxFile) throw new Error(t('Il file supera il limite di 20 MB.'));
        load(new Uint8Array(await response.arrayBuffer()), { kind: 'link', url: link.url, id: link.id });
      } catch (error) {
        if (abort.signal.aborted) throw new Error(t('Google non ha risposto in tempo.'));
        if (!response) throw new Error(navigator.onLine ? t('Google non ha concesso il download. Controlla il link e la condivisione, oppure carica il file Excel.') : t('Sei offline. Carica un file Excel dal dispositivo.'));
        throw error;
      } finally { clearTimeout(timeout); }
    });
  });
  $('download').addEventListener('click', () => dismiss($('open-dialog'),exportCopy));
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => {
    const dialog = button.closest('dialog');
    if (dialog.id === 'edit-dialog') cancelEditor();
    else dismiss(dialog);
  }));

  const overlayButtons = [...document.querySelectorAll('#top-bars button, #rest-timer button, .floating button')].reverse();
  const overlayButtonAt = (x,y) => overlayButtons.find(button => {
    if (button.disabled) return false;
    const { left, right, top, bottom } = button.getBoundingClientRect();
    return x >= left && x < right && y >= top && y < bottom;
  });
  let overlayPress;
  document.addEventListener('pointerdown',event => {
    if (!event.isPrimary || event.button !== 0) return;
    const { clientX:x, clientY:y, pointerId } = event;
    const button = !document.querySelector('dialog:modal') && overlayButtonAt(x,y);
    overlayPress = button ? { button,x,y,pointerId,moved:false } : null;
  },true);
  document.addEventListener('pointermove',event => {
    if(event.pointerId===overlayPress?.pointerId && Math.hypot(event.clientX-overlayPress.x,event.clientY-overlayPress.y)>12) overlayPress.moved=true;
  },{capture:true,passive:true});
  document.addEventListener('pointercancel',event => {
    if (event.pointerId === overlayPress?.pointerId) overlayPress = null;
  },true);
  document.addEventListener('click',event => {
    const press = overlayPress;
    overlayPress = null;
    const { clientX:x, clientY:y } = event;
    const distance = press ? Math.hypot(x-press.x,y-press.y) : Infinity;
    const deliberateTopTap = press?.button.id === 'scroll-top' && !press.moved && distance <= 12;
    if (event.detail && event.target.closest('#scroll-top') && press && !deliberateTopTap) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if ((press || event.detail) && $('content').contains(event.target)) {
      // The grid can receive a touch click from a control layered above it.
      const modal = document.querySelector('dialog:modal');
      const button = !modal && (press?.button || overlayButtonAt(x,y));
      if (modal || button) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (button && (button.id === 'scroll-top' ? deliberateTopTap : !press || distance <= 24) &&
            !button.disabled && button.getClientRects().length) button.click();
        return;
      }
    }
    if (!quickEditing() || event.target.closest('#edit-dialog,[data-edit-cell],#batch-save')) return;
    if (!leaveQuickEditor()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  },true);
  document.querySelectorAll('dialog').forEach(dialog => {
    const outside = event => {
      if (event.target !== dialog) return false;
      const { left, right, top, bottom } = dialog.getBoundingClientRect();
      return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', event => { pressedOutside = outside(event); });
    const cancel = () => { if (dialog.id === 'edit-dialog') cancelEditor(); else dismiss(dialog); };
    dialog.addEventListener('click', event => { if (pressedOutside && outside(event)) cancel(); pressedOutside = false; });
    dialog.addEventListener('cancel', event => { event.preventDefault(); cancel(); });
    dialog.addEventListener('close',checkDailyHome);
  });
  $('menu-dialog').addEventListener('close', () => {
    $('menu').setAttribute('aria-expanded', 'false');
    $('menu').classList.remove('opening');
  });
  $('edit-dialog').addEventListener('close',() => {
    if ($('edit-dialog').open) return;
    editorViewportChecks.forEach(clearTimeout);
    editorViewportChecks = [];
    resetPageScroll();
    $('edit-dialog').classList.remove('viewport-fit');
    $('edit-dialog').scrollTop = 0;
    if (edited && !reconnecting && source?.kind === 'google') clearGoogleDraft(active.name,edited.name);
    edited = null;
    editorSheet = null;
    markEditedCell();
    rawDirty = false;
    document.body.style.removeProperty('--editor-space');
    updateBatchBar();
    if (!batchTimer) scheduleBatch();
  });
  $('content').addEventListener('scroll', () => {
    if (!scrollSaveTimer) scrollSaveTimer = setTimeout(saveScrollPosition,250);
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; paint(); updateScrollTopButton(); });
    clearTimeout(readTimer);
    if (source?.kind === 'google') readTimer = setTimeout(() => refreshVisible(false), 250);
  }, { passive: true });
  let layoutWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    fitEditToViewport();
    const resized = layoutWidth !== window.innerWidth;
    layoutWidth = window.innerWidth;
    if (!active) return;
    if (resized) reflowGrid();
    else { redrawAtScroll(); refreshVisible(false); }
  });
  const checkGoogleSession = () => {
    syncGoogleSession(true);
    retryGoogleRead();
  };
  window.addEventListener('offline',checkGoogleSession);
  window.addEventListener('online',checkGoogleSession);
  document.addEventListener('visibilitychange',checkGoogleSession);
  window.addEventListener('focus',checkGoogleSession);
  google?.onAuthChange?.(() => queueMicrotask(checkGoogleSession));
  window.addEventListener('storage',event => {
    if (source?.kind !== 'google' || !event.key?.startsWith(pendingScope(source))) return;
    const key = event.key.slice(pendingScope(source).length);
    try {
      const entry = JSON.parse(event.newValue);
      if (entry?.stamp) pending.set(key,entry);
      else pending.delete(key);
    } catch { return; }
    batchIssues.delete(key);
    batchPaused = false;
    updateBatchBar(); renderBatchReview(); paint(null,true);
    scheduleBatch();
    if (!event.newValue) refreshVisible();
  });
  const flushBeforeLeaving = () => {
    if (!batchIssues.size && !batchPaused) savePendingBatch(true);
  };
  window.addEventListener('pagehide',() => {
    saveScrollPosition();
    if (stageOpenEditor()) {
      $('edit-dialog').close(); edited = null;
      paint(null,true);
    }
    flushBeforeLeaving();
  });
  document.addEventListener('visibilitychange',() => {
    if (document.hidden) {
      saveScrollPosition();
      flushBeforeLeaving();
    }
    else scheduleBatch();
  });
  document.addEventListener('visibilitychange',checkDailyHome);
  window.addEventListener('focus',checkDailyHome);
  window.addEventListener('pageshow',checkDailyHome);
  window.addEventListener('hashchange',() => { if (active) finishTimerReturn(takeTimerReturn()); });
  $('rules').addEventListener('click', () => dismiss($('menu-dialog'),() => showSettings()));
  $('empty-settings').addEventListener('click', () => showSettings());
  function showSettings(testMode = '') {
    const visible = book?.sheets.filter(sheet => !sheet.hidden) || [];
    const home = source && homeName(source);
    $('language').value = locale.preference;
    $('workbook-home').hidden = !book;
    $('workbook-input-settings').hidden = !book;
    message($('settings-status'),'');
    $('grid-coordinates').setAttribute('aria-checked',String(showCoordinates));
    $('presentation-mode').value = presentationMode;
    $('home-sheet').replaceChildren(node('option',{value:''},t('Nessuna')),
      ...visible.map(sheet => node('option',{value:sheet.name},sheet.name)));
    $('home-sheet').value = visible.some(sheet => sheet.name === home) ? home : '';
    $('iphone-timer-settings').hidden = !source || !timer?.isIPhone;
    if (source && timer?.isIPhone) {
      $('timer-mode').value = testMode || timer.mode();
      $('iphone-timer-test').href = timer.clockURL(5);
      message($('iphone-timer-status'),'');
      $('iphone-timer-setup').hidden = $('timer-mode').value === 'quadro';
    }
    $('mode').value = rule.mode;
    const available = [...(active?.fills || [])].sort((a,b)=>b[1]-a[1]).slice(0,100);
    $('color').replaceChildren(...available.map(([color,count]) => node('option', { value: color }, color.toUpperCase() + ' · ' + t('{count} celle',{count}))),
      node('option', { value: 'custom' }, t('Personalizzato')));
    $('custom-color').value = rule.color || '#fff2cc';
    $('color').value = rule.color && available.some(([color]) => color === rule.color) ? rule.color : 'custom';
    $('color-settings').hidden = rule.mode !== 'color';
    toggleDialog('settings-dialog');
  }
  $('iphone-timer-test').addEventListener('click',() => rememberTimerReturn($('timer-mode').value));
  $('mode').addEventListener('change', () => { $('color-settings').hidden = $('mode').value !== 'color'; });
  $('timer-mode').addEventListener('change', () => {
    $('iphone-timer-setup').hidden = $('timer-mode').value === 'quadro';
  });
  $('color').addEventListener('change', () => { if ($('color').value !== 'custom') $('custom-color').value = $('color').value; });
  $('custom-color').addEventListener('input', () => { $('color').value = 'custom'; });
  $('settings-form').addEventListener('submit', async event => {
    event.preventDefault();
    const preference = $('language').value;
    const reload = locale.resolve(preference) !== locale.language;
    const report = text => message($('settings-status'),text,true);
    if (reload && (saving || opening)) {
      report(t('Attendi la fine del salvataggio o dell’apertura prima di cambiare lingua.'));
      return;
    }
    const name = $('home-sheet').value;
    if (source && name !== (homeName(source) || '')) {
      try {
        if (name) localStorage.setItem(homeKey(source),JSON.stringify({name,day:localDay(),last:active.name}));
        else localStorage.removeItem(homeKey(source));
      } catch { status(t('Il browser non ha conservato la scheda iniziale.'), true); }
    }
    if (source && timer?.isIPhone && $('timer-mode').value !== timer.mode() && !timer.setMode($('timer-mode').value)) {
      status(t('Il browser non ha conservato la preferenza del timer.'),true);
    }
    presentationMode = $('presentation-mode').value === 'grid' ? 'grid' : 'auto';
    try { localStorage.setItem(presentationKey,presentationMode); } catch {}
    const coordinates = $('grid-coordinates').getAttribute('aria-checked') === 'true';
    if (coordinates !== showCoordinates) {
      showCoordinates = coordinates;
      try { localStorage.setItem(coordinatesKey,showCoordinates ? 'shown' : 'hidden'); } catch {}
    }
    if (source) {
      rule = { mode:$('mode').value, color:$('custom-color').value.toLowerCase() };
      if (reload && !await persist()) {
        report(t('Il browser non può conservare la copia. Scaricala prima di chiudere.'));
        return;
      }
    }
    if (reload && (saving || opening)) {
      report(t('Attendi la fine del salvataggio o dell’apertura prima di cambiare lingua.'));
      return;
    }
    if (preference !== locale.preference && !locale.save(preference)) {
      report(t('Il browser non ha salvato la lingua. Riprova.'));
      return;
    }
    if (reload) { location.reload(); return; }
    $('settings-dialog').close();
    if (source) { reflowGrid(); persist(); }
  });
  window.visualViewport?.addEventListener('resize',fitEditToViewport);
  window.visualViewport?.addEventListener('scroll',fitEditToViewport);
  window.addEventListener('scroll',fitEditToViewport,{passive:true});
  // The keyboard can grow while typing (suggestion bar), sometimes without a viewport event.
  $('edit-form').addEventListener('input',() => requestAnimationFrame(fitEditToViewport));
  $('edit-field').addEventListener('focusin',settleEditViewport);
  $('edit-field').addEventListener('focusout',() => requestAnimationFrame(settleEditViewport));
  $('edit-field').addEventListener('click',event => {
    if (event.target.tagName === 'INPUT') settleEditViewport();
  });
  document.addEventListener('visibilitychange',() => { if (!document.hidden && $('edit-dialog').open) settleEditViewport(); });
  function updateKeyboardSwitch(toNumeric) {
    const button = $('edit-keyboard');
    const label = toNumeric ? t('Tastierino numerico') : t('Tastiera completa');
    button.setAttribute('aria-label',label);
    button.title = label;
    button.querySelector('use').setAttribute('href',toNumeric ? '#i-keypad' : '#i-keyboard');
  }
  $('edit-keyboard').addEventListener('click', () => {
    const input = $('edit-value'), mode = input.dataset.numberMode;
    if (!mode) return;
    const full = input.inputMode !== 'text';
    const { selectionStart, selectionEnd, selectionDirection } = input;
    const next = input.cloneNode();
    next.value = input.value;
    next.inputMode = full ? 'text' : mode;
    input.replaceWith(next);
    updateKeyboardSwitch(full);
    next.focus({ preventScroll:true });
    next.setSelectionRange(selectionStart,selectionEnd,selectionDirection);
  });
  $('edit-form').addEventListener('input', event => {
    if (!edited || source.kind !== 'google' || event.target.id !== 'edit-value') return;
    rawDirty = event.target.value !== editorText;
    try {
      if (rawDirty) rememberGoogleDraft();
      else clearGoogleDraft(active.name,edited.name);
    } catch { message($('edit-error'),t('Il dispositivo non può conservare il valore mentre scrivi. Verificalo prima di chiudere.'),true); }
    if (quickEditing()) {
      if (event.target.hasAttribute('aria-invalid')) {
        event.target.removeAttribute('aria-invalid');
        message($('edit-error'),'');
        fitEditToViewport();
      }
      updateBatchBar();
      scheduleBatch(3500);
    }
  });
  $('edit-form').addEventListener('submit', event => {
    event.preventDefault();
    if (!edited) return;
    if (quickEditing()) { leaveQuickEditor(); return; }
    if (!typedEditorValue()) { cancelEditor(); return; }
    try { saveCell(parseValue(edited, $('edit-value').value)); }
    catch (error) { message($('edit-error'), error.message, true); }
  });
  $('clear').addEventListener('click', () => {
    if (!edited) return;
    try { saveCell(parseValue(edited, '')); }
    catch (error) { message($('edit-error'), error.message, true); }
  });

  async function start() {
    const googleReturn = ['#google','#google-interrotto'].includes(location.hash) ? location.hash : '';
    if (googleReturn) history.replaceState(null, '', location.pathname + location.search);
    const timerReturn = takeTimerReturn();
    try {
      const saved = await lastSession();
      if (source) return;
      if (saved) {
        if (!saved.bytes || !saved.source) throw new Error('Incomplete saved workbook');
        const view = timerReturn?.key === homeKey(saved.source) ? timerReturn : null;
        load(saved.bytes,saved.source,view ? { ...saved,name:view.name } : saved,view);
      }
    } catch {
      const notice = $('restore-error');
      if (notice) notice.hidden = false;
    } finally {
      restoring = false;
      updateLoadingView();
      syncGoogleSession();
    }
    if (googleReturn) {
      const intent = sessionStorage.getItem('quadro-google-refresh');
      sessionStorage.removeItem('quadro-google-refresh');
      if (google.valid() && (googleReturn === '#google' || intent === 'resume')) {
        if ((intent === 'resume' || intent === 'reconnect') && source?.kind === 'google') {
          restoreGoogleDraft(); activateGoogleView(); return;
        }
        if ((intent === 'reload' || intent === '1') && source?.kind === 'google') { refreshGoogle(); return; }
      } else if (intent === 'resume') {
        status(t('Google richiede un nuovo accesso. Puoi leggere l’ultima copia e ricollegarti dal menu.'));
        restoreGoogleDraft();
        return;
      }
      openDialog();
      if (googleReturn !== '#google' || !google?.valid()) {
        message($('open-error'), t('Google ha interrotto l’accesso. Riprova dal browser.'), true);
        showGoogleHelp();
      }
    } else if (source) {
      if (timerReturn) finishTimerReturn(timerReturn);
      else restoreGoogleDraft();
      activateGoogleView();
    }
  }
  start();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange',updateFileInfo);
    navigator.serviceWorker.register('../sw.js',{updateViaCache:'none'}).catch(() => {});
  }
})();
