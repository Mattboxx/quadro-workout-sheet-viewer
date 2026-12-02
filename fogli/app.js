(function () {
  'use strict';
  const W = window.QuadroBook;
  const google = window.QuadroGoogle;
  const $ = id => document.getElementById(id);
  const indexWidth = 35;
  const headerHeight = 29;
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const modeNames = { yellow: 'Celle gialle', color: 'Colore scelto', validation: 'Con convalida', read: 'Sola lettura' };
  let book, source, bookBytes, active, focused, edited, editExpected;
  let view = 'grid', rule = { mode: 'yellow', color: '' };
  let changes = new Map(), remote = new Map(), linkHistory = [], reading, saving = false;
  let changedCopy = false, opening = false, dbPromise;
  let rows = [], columns = [], rowTape = [0], colTape = [0], mounted, measured = new Map();
  let context = new Map(), frame = 0, readTimer = 0, toastTimer = 0, readSignature = '';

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
  const valueOf = cell => {
    const values = source.kind === 'google' ? remote.get(active.name) : changes.get(active.name);
    return values?.has(cell.name) ? values.get(cell.name) : cell.value;
  };
  const mutable = cell => !active.hidden && (source.kind !== 'google' || source.canEdit) && W.editable(cell, rule);
  const meaningful = cell => cell.value !== '' || cell.formula || cell.link || mutable(cell) || changes.get(active.name)?.has(cell.name);
  const changeCount = () => [...changes.values()].reduce((sum, group) => sum + group.size, 0);
  function toggleDialog(id) {
    const dialog = $(id);
    if (!dialog.open) dialog.showModal();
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
      const request = db.transaction('session').objectStore('session').get('current');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  async function persist() {
    if (!source || source.kind === 'demo') return;
    const item = { source, bytes: bookBytes, name: active.name, rule, view, changes, remote, changedCopy };
    try {
      const db = await database();
      await new Promise((resolve,reject) => {
        const tx = db.transaction('session', 'readwrite');
        tx.objectStore('session').put(item, 'current');
        tx.oncomplete = resolve;
        tx.onerror = tx.onabort = () => reject(tx.error);
      });
    } catch { status('Il browser non può conservare la copia. Scaricala prima di chiudere.', true); }
  }
  async function forgetSession() {
    try {
      const db = await database();
      await new Promise((resolve,reject) => {
        const tx = db.transaction('session', 'readwrite');
        tx.objectStore('session').delete('current');
        tx.oncomplete = resolve;
        tx.onerror = tx.onabort = () => reject(tx.error);
      });
    } catch {}
  }

  function load(bytes, meta, saved) {
    const next = W.open(bytes);
    const known = next.sheets.find(s => !s.hidden && s.name === saved?.name) || next.sheets.find(s => !s.hidden);
    const nextSheet = next.sheet(known.name);
    book = next; active = nextSheet; bookBytes = bytes; source = meta;
    changes = saved?.changes instanceof Map ? saved.changes : new Map();
    remote = saved?.remote instanceof Map ? saved.remote : new Map();
    changedCopy = !!saved?.changedCopy;
    rule = saved?.rule || { mode: 'yellow', color: '' };
    view = saved?.view === 'fields' ? 'fields' : 'grid'; focused = null; linkHistory = []; reading = null; readSignature = '';
    measured = new Map();
    $('search').value = '';
    const name = meta.kind === 'link' ? (book.title || 'Google Fogli') : meta.name;
    $('file-name').textContent = name;
    const count = book.sheets.filter(s => !s.hidden).length;
    const type = meta.kind === 'google' ? (meta.canEdit ? 'Google Fogli · collegato' : 'Google Fogli · sola lettura') :
      meta.kind === 'demo' ? 'Esempio' : meta.kind === 'link' ? 'Copia dal link' : 'File sul dispositivo';
    $('file-info').textContent = type + ' · ' + count + (count === 1 ? ' foglio' : ' fogli');
    status(meta.kind === 'link' ? 'Copia da Google Fogli. Puoi aprire l’originale dal menu Apri foglio.' :
      meta.kind === 'google' && !google?.valid() ? 'Ultima lettura disponibile. Ricollega Google per aggiornare i dati.' : '');
    draw(); persist();
  }
  function switchSheet(name, fromLink = false) {
    const target = book.sheet(name);
    if (!target || target.hidden && !fromLink) {
      status('Il collegamento punta a un foglio non disponibile.', true); return false;
    }
    active = target; focused = null; measured = new Map();
    $('search').value = '';
    if (!fromLink) { draw(); persist(); refreshVisible(); }
    return true;
  }
  function go(target, fromLink = false) {
    if (!target) return false;
    if (fromLink) {
      const scroller = $('content');
      linkHistory.push({ name: active.name, view, focused, measured, search: $('search').value,
        scroll: [scroller.scrollLeft, scroller.scrollTop] });
    }
    if (target.sheet && target.sheet !== active.name && !switchSheet(target.sheet, fromLink)) {
      if (fromLink) linkHistory.pop();
      return false;
    }
    if (view !== 'grid') measured = new Map();
    view = 'grid'; $('search').value = ''; focused = target;
    draw({ target }); refreshVisible();
    return true;
  }
  function backToLink() {
    const from = linkHistory.pop();
    if (!from || !switchSheet(from.name, true)) return;
    view = from.view; focused = from.focused; measured = from.measured;
    $('search').value = from.search;
    draw({ scroll: from.scroll });
    refreshVisible();
  }
  function availableRows() {
    const query = $('search').value.trim().toLocaleLowerCase('it-IT');
    const keys = [...active.rows.entries()].filter(([r, cells]) => {
      if (active.rowNodes.get(r)?.getAttribute('hidden') === '1') return false;
      if (view === 'fields' && !cells.some(c => c.link || mutable(c))) return false;
      if (query) return cells.some(c => book.display(c, valueOf(c)).toLocaleLowerCase('it-IT').includes(query));
      return cells.some(meaningful);
    }).map(([r]) => r);
    if (focused && !keys.includes(focused.row) && !query) keys.push(focused.row);
    return keys.sort((a,b) => a - b);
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
  function locationHint(cell) {
    const row = active.rows.get(cell.row) || [];
    const label = row.find(x => x.col < cell.col && typeof x.value === 'string' && x.value && !mutable(x) && !x.link);
    const candidates = [cell.row - 1, cell.row - 2, cell.row - 3, cell.row - 4, cell.row - 5, cell.row - 6, cell.row - 7, cell.row - 8];
    const above = candidates.map(y => active.cells.get(W.colName(cell.col) + y))
      .find(x => x && typeof x.value === 'string' && x.value && !mutable(x) && !x.link);
    return [label?.value, above?.value].filter(Boolean).join(' · ') || 'Cella ' + cell.name;
  }
  function innerCell(cell) {
    if (!cell) return node('span', { class: 'cell-content' }, '\u00a0');
    const value = valueOf(cell);
    const text = book.display(cell, value);
    if (cell.link) {
      if (cell.link.internal) return node('button', { type: 'button', class: 'cell-content hit is-link', click: () => go(cell.link.internal, true) }, text || 'Apri collegamento');
      return node('a', { class: 'cell-content hit is-link', href: cell.link.url, rel: 'noopener noreferrer', target: '_blank' }, text || 'Apri collegamento');
    }
    if (mutable(cell)) return node('button', {
      type: 'button', class: 'cell-content hit' + (cell.rule?.type === 'list' ? ' select' : ''),
      'aria-label': 'Modifica ' + cell.name + (text ? ', ' + text : ''), click: () => edit(cell)
    }, text || node('span', { class: 'empty-value' }, cell.rule?.type === 'list' ? 'Scegli' : '—'));
    return node('span', { class: 'cell-content', title: cell.formula ? 'Formula protetta' : null }, text || '\u00a0');
  }
  function styleCell(el, cell) {
    if (!cell) return;
    if (cell.style.fill) el.style.setProperty('--fill', cell.style.fill);
    if (cell.style.color) el.style.setProperty('--cell-color', cell.style.color);
    else if (W.dark(cell.style.fill)) el.style.setProperty('--cell-color', '#fff');
    if (cell.style.bold) el.style.fontWeight = '700';
    const canEdit = mutable(cell);
    el.classList.toggle('is-editable', canEdit);
    if (canEdit && cell.style.fill) el.style.setProperty('--fillable', cell.style.fill);
    el.classList.toggle('is-formula', cell.formula && !cell.link);
    el.classList.toggle('formula-yellow', cell.formula && !cell.link && W.yellow(cell.style.fill));
    el.classList.toggle('is-number', typeof valueOf(cell) === 'number');
    el.classList.toggle('edited', changes.get(active.name)?.has(cell.name) === true);
  }
  function drawGrid(y, x) {
    const compact = view === 'fields';
    const pageRows = rows.slice(y.start, y.end);
    const cols = columns.slice(x.start, x.end);
    const before = colTape[x.start], after = colTape.at(-1) - colTape[x.end];
    const sizes = cols.map((_, i) => colTape[x.start + i + 1] - colTape[x.start + i]);
    const columnStyle = width => node('col', { style: 'width:' + width + 'px' });
    const ghostColumn = className => node(className, { class: 'column-spacer', 'aria-hidden': 'true' });
    const slots = 1 + sizes.length + Number(!!before) + Number(!!after);
    const table = node('table', { 'aria-label': active.name });
    table.style.width = indexWidth + colTape.at(-1) + 'px';
    const widths = node('colgroup', null, columnStyle(indexWidth), before ? columnStyle(before) : null,
      sizes.map(columnStyle), after ? columnStyle(after) : null);
    table.append(widths, node('thead', null, node('tr', { class: 'coordinates' }, node('th', { class: 'row-number', scope: 'col' }, '#'),
      before ? ghostColumn('th') : null, cols.map((c, i) =>
        node('th', { scope: 'col', class: i === 0 && !before ? 'first-column' : null }, W.colName(c))), after ? ghostColumn('th') : null)));
    const spacer = (id, height) => node('tr', { class: 'spacer', 'aria-hidden': 'true' },
      node('td', { id, colspan: slots, style: 'height:' + height + 'px' }));
    const body = node('tbody', null, spacer('spacer-before', rowTape[y.start]));
    const merges = active.merges.filter(area => area.bottom >= pageRows[0] && area.top <= pageRows.at(-1) &&
      area.right >= cols[0] && area.left <= cols.at(-1)).map(area => ({
      ...area, ys: pageRows.filter(r => r >= area.top && r <= area.bottom), xs: cols.filter(c => c >= area.left && c <= area.right)
    })).filter(merge => merge.ys.length && merge.xs.length);
    const fragment = document.createDocumentFragment();
    for (const r of pageRows) {
      const row = node('tr', { 'data-row': r }, node('th', { scope: 'row', class: 'row-number' }, String(r)),
        before ? ghostColumn('td') : null);
      const spans = merges.filter(m => r >= m.top && r <= m.bottom);
      for (const c of cols) {
        const merging = spans.find(m => c >= m.left && c <= m.right);
        if (merging && (r !== merging.ys[0] || c !== merging.xs[0])) continue;
        const key = W.colName(merging?.left || c) + (merging?.top || r);
        const cell = active.cells.get(key);
        const action = cell && (cell.link || mutable(cell));
        const label = compact && context.get(r) === key;
        const show = !compact || action || label;
        const td = node('td', { class: 'cell', 'data-cell': key, colspan: merging?.xs.length, rowspan: merging?.ys.length },
          show ? innerCell(cell) : node('span', { class: 'cell-content' }, '\u00a0'));
        if (compact && !action) td.classList.add(label ? 'context' : 'quiet');
        if (!before && c === cols[0] && (!merging || merging.xs.length === 1)) td.classList.add('first-column');
        if (focused && (key === focused.name || merging && focused.col >= merging.left && focused.col <= merging.right && focused.row >= merging.top && focused.row <= merging.bottom)) td.classList.add('target');
        if (!compact || action) styleCell(td, cell);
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
  function rowHeight(row) {
    const points = Number(active.rowNodes.get(row)?.getAttribute('ht'));
    return measured.get(row) || Math.max(35, Math.min(280, Math.round(points * 4 / 3)));
  }
  function paint(scroll, force) {
    const viewport = $('content');
    if (!rows.length || !columns.length) {
      viewport.replaceChildren(node('p', { class: 'empty' }, 'Nessuna cella da mostrare.'));
      mounted = null; return;
    }
    const [left, top] = scroll || [viewport.scrollLeft, viewport.scrollTop];
    const viewHeight = Math.max(1, viewport.clientHeight - headerHeight);
    const viewWidth = Math.max(1, viewport.clientWidth - indexWidth);
    const nearY = band(rowTape, top, viewHeight, 180), nearX = band(colTape, left, viewWidth, 120);
    if (!force && mounted && mounted.y.start <= nearY.start && mounted.y.end >= nearY.end
      && mounted.x.start <= nearX.start && mounted.x.end >= nearX.end) return;
    const y = band(rowTape, top, viewHeight, 510), x = band(colTape, left, viewWidth, 340);
    mounted = { y, x };
    const currentRow = indexAt(rowTape, top), anchor = rowTape[currentRow];
    viewport.replaceChildren(drawGrid(y, x));
    let changed = false;
    viewport.querySelectorAll('tr[data-row]').forEach(tr => {
      const row = Number(tr.dataset.row), height = tr.getBoundingClientRect().height;
      if (height > 0 && Math.abs(rowHeight(row) - height) > .5) { measured.set(row, height); changed = true; }
    });
    if (changed) {
      rowTape = makeTape(rows, rowHeight);
      $('spacer-before').style.height = rowTape[y.start] + 'px';
      $('spacer-after').style.height = rowTape.at(-1) - rowTape[y.end] + 58 + 'px';
    }
    viewport.scrollTo(left, Math.max(0, top + rowTape[currentRow] - anchor));
  }
  function draw(options = {}) {
    if (!active) return;
    $('sheet-name').textContent = active.name;
    $('rule-name').textContent = modeNames[rule.mode];
    $('link-back').hidden = !linkHistory.length;
    $('google-refresh').hidden = source.kind !== 'google';
    $('google-refresh').textContent = google?.valid() ? 'Aggiorna da Google' : 'Ricollega Google';
    $('rules').style.setProperty('--swatch', rule.mode === 'color' && rule.color ? rule.color : '');
    $('grid-view').setAttribute('aria-pressed', view === 'grid');
    $('fields-view').setAttribute('aria-pressed', view === 'fields');
    $('tabs').replaceChildren(...book.sheets.filter(s => !s.hidden).map(s =>
      node('button', { type: 'button', 'aria-current': s.name === active.name ? 'page' : null,
        click: () => { $('menu-dialog').close(); switchSheet(s.name); } }, s.name)));
    rows = availableRows();
    context = new Map();
    const needed = new Set();
    if (view === 'fields') for (const row of rows) {
      const cells = active.rows.get(row) || [];
      const items = cells.filter(cell => cell.link || mutable(cell));
      for (const cell of items) needed.add(cell.col);
      const firstAction = Math.min(...items.map(cell => cell.col));
      const label = cells.find(cell => cell.col < firstAction && typeof valueOf(cell) === 'string' && valueOf(cell).trim() && !cell.link);
      if (label) { context.set(row, label.name); needed.add(label.col); }
    }
    columns = visibleCols(lastRelevantCol()).filter(c => view === 'grid' || needed.has(c));
    const width = $('content').clientWidth, small = width <= 610;
    const leading = Math.min(4, columns.length);
    const firstLimit = Math.min(136, Math.floor(width * .34));
    const leadLimit = Math.min(108, Math.max(50, Math.floor((width - indexWidth - firstLimit) / Math.max(1, leading - 1))));
    rowTape = makeTape(rows, rowHeight);
    colTape = makeTape(columns, (col, position) => {
      const native = active.columns.find(x => col >= x.min && col <= x.max)?.width || (col === 1 ? 170 : 121);
      if (!small) return native;
      const max = position === 0 ? firstLimit : position < leading ? leadLimit : 108;
      return Math.max(Math.min(53, max), Math.min(max, Math.round(native * .88)));
    });
    const target = options.target;
    const scroll = target ? [
      colTape[Math.max(0, columns.indexOf(target.col))], rowTape[Math.max(0, rows.indexOf(target.row))]
    ] : options.row ? [0, rowTape[Math.max(0, rows.findIndex(row => row >= options.row))]] : options.scroll || [0, 0];
    paint(scroll, true);
    $('download').disabled = !book;
    $('download').title = changeCount() ? changeCount() + ' modifiche nella copia' : 'Scarica la cartella di lavoro';
  }

  function redrawAtScroll() {
    const viewport = $('content');
    draw({ scroll: [viewport.scrollLeft, viewport.scrollTop] });
  }
  function acceptRemote(sheet, values) {
    const next = new Map(remote.get(sheet));
    for (const [name, value] of values) next.set(name, value);
    remote.set(sheet, next);
  }
  async function refreshVisible(force = true) {
    if (source?.kind !== 'google' || !google.valid() || saving) return;
    const columns = [...document.querySelectorAll('.coordinates th[scope="col"]:not(.row-number)')]
      .map(el => W.address(el.textContent + '1')?.col).filter(Boolean);
    if (!columns.length) return;
    const viewport = $('content');
    const y = band(rowTape, viewport.scrollTop, viewport.clientHeight, 50);
    const visible = rows.slice(y.start, y.end).filter(row => row <= active.maxRow);
    if (!visible.length) return;
    const signature = [source.id, active.name, columns[0], columns.at(-1), ...visible].join('\u0000');
    if (!force && signature === readSignature) return;
    readSignature = signature;
    const start = Symbol(), target = source, sheet = active;
    reading = start;
    try {
      const values = await google.read(target, sheet.name, visible, columns[0], columns.at(-1));
      if (reading !== start || source !== target || active !== sheet) return;
      acceptRemote(sheet.name, [...values].filter(([name]) => sheet.cells.has(name)));
      redrawAtScroll(); persist();
    } catch (error) {
      if (reading === start && source === target) { readSignature = ''; status(error.message, true); }
    }
  }
  async function saveCell(value) {
    if (!edited || !mutable(edited) || saving) return;
    const target = edited.name;
    if (source.kind === 'google') {
      const field = edited;
      saving = true; reading = null;
      $('edit-dialog').setAttribute('aria-busy', 'true');
      $('edit-dialog').querySelectorAll('button, input, select').forEach(el => { el.disabled = true; });
      message($('edit-error'), 'Salvataggio in Google Fogli…');
      try {
        const ack = await google.write(source, active.name, field, value, editExpected, rule);
        acceptRemote(active.name, [[field.name, ack]]);
        $('edit-dialog').close(); edited = null;
        status('Salvato in Google Fogli.');
        redrawAtScroll(); persist();
      } catch (error) {
        if (error.current !== undefined) {
          acceptRemote(active.name, [[field.name, error.current]]);
          redrawAtScroll(); persist();
        }
        message($('edit-error'), error.message, true);
      } finally {
        saving = false;
        $('edit-dialog').removeAttribute('aria-busy');
        $('edit-dialog').querySelectorAll('button, input, select').forEach(el => { el.disabled = false; });
        $('clear').disabled = field.rule?.strict && !field.rule.ignoreBlank;
      }
      if (!edited) refreshVisible();
      return;
    }
    let bucket = changes.get(active.name);
    if (!bucket) { bucket = new Map(); changes.set(active.name, bucket); }
    if (Object.is(edited.value, value)) bucket.delete(edited.name);
    else bucket.set(edited.name, value);
    changedCopy = changeCount() > 0;
    $('edit-dialog').close(); edited = null;
    redrawAtScroll();
    $('content').querySelector('[data-cell="' + target + '"] button')?.focus({ preventScroll: true });
    status(changedCopy ? changeCount() + (changeCount() === 1 ? ' modifica nella copia.' : ' modifiche nella copia.') + ' I risultati delle formule si aggiornano ricalcolando il file in Excel.' : '');
    persist();
  }
  function edit(cell) {
    if (!mutable(cell)) return;
    edited = cell;
    $('edit-address').textContent = active.name + ' · ' + cell.name;
    $('edit-title').textContent = cell.rule?.type === 'list' ? 'Scegli un valore' : 'Modifica valore';
    const current = valueOf(cell), picks = book.options(active, cell, changes);
    editExpected = current;
    $('edit-label').textContent = locationHint(cell);
    const hint = $('edit-hint');
    let input;
    message($('edit-error'), '');
    $('clear').disabled = current === '' || (cell.rule?.strict && !cell.rule.ignoreBlank);
    $('clear').hidden = false;
    $('edit-label').hidden = false;
    $('edit-form').querySelector('[type=submit]').hidden = false;
    if (picks.length && picks.length <= 8) {
      input = node('div', { id: 'edit-value', class: 'pick-list', 'aria-label': 'Valori disponibili' }, picks.map(pick =>
        node('button', { class: 'button secondary', type: 'button', 'aria-pressed': String(current) === pick, click: () => saveCell(optionValue(cell, pick)) }, pick)));
      message(hint, 'Tocca una voce per salvarla.');
      $('edit-label').hidden = true;
      $('edit-form').querySelector('[type=submit]').hidden = true;
    } else if (picks.length) {
      input = node('select', { id: 'edit-value', required: true }, node('option', { value: '' }, 'Scegli'),
        picks.map(pick => node('option', { value: pick }, pick)));
      input.value = String(current);
      message(hint, '');
    } else {
      const isDate = cell.rule?.type === 'date' || cell.style.date;
      const number = typeof cell.value === 'number' || ['whole', 'decimal'].includes(cell.rule?.type);
      input = node('input', { id: 'edit-value', type: isDate ? 'date' : 'text', inputmode: !isDate && number ? 'decimal' : null,
        autocomplete: 'off', enterkeyhint: 'done' });
      if (isDate && typeof current === 'number') input.value = book.serialDate(current).toISOString().slice(0,10);
      else if (isDate && datePattern.test(current)) input.value = current;
      else if (!isDate) input.value = typeof current === 'number' ? String(current).replace('.', ',') : String(current ?? '');
      const notice = cell.rule?.type === 'list' ? 'Elenco dinamico. Apri il file originale per usare le sue opzioni.' :
        cell.rule?.type === 'custom' ? 'Questa cella ha una verifica Excel. Riapri la copia per convalidare il valore.' : '';
      if (cell.rule?.type === 'list' && cell.rule.strict) {
        input.readOnly = true;
        $('edit-form').querySelector('[type=submit]').hidden = true;
      }
      message(hint, notice);
    }
    $('edit-field').replaceChildren(input);
    toggleDialog('edit-dialog');
  }
  function optionValue(cell, raw) {
    return typeof cell.value === 'number' && raw !== '' && Number.isFinite(Number(raw)) ? Number(raw) : raw;
  }
  function parseValue(cell, raw) {
    const text = raw.trim();
    if (text === '') {
      if (cell.rule?.strict && !cell.rule.ignoreBlank) throw new Error('Questa cella richiede un valore.');
      return '';
    }
    if (cell.rule?.type === 'list') {
      const choices = book.options(active, cell, changes);
      if (cell.rule.strict && !choices.includes(text)) throw new Error('Scegli un valore dall’elenco.');
      return optionValue(cell, text);
    }
    if (cell.style.date || cell.rule?.type === 'date') {
      if (!datePattern.test(text)) throw new Error('Inserisci una data valida.');
      const value = book.dateValue(text);
      if (!Number.isFinite(value)) throw new Error('Inserisci una data valida.');
      if (cell.rule?.strict && !W.includesRange(cell.rule, value)) throw new Error('La data è fuori dai limiti del foglio.');
      return value;
    }
    if (typeof cell.value === 'boolean' || /^(VERO|FALSO)$/i.test(text) && cell.type === 'b') {
      if (!/^(vero|falso|true|false)$/i.test(text)) throw new Error('Scrivi VERO o FALSO.');
      return /^(vero|true)$/i.test(text);
    }
    const numeric = /^[-+]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:[eE][-+]?\d+)?$/.test(text);
    const requiresNumber = ['whole','decimal'].includes(cell.rule?.type) || typeof cell.value === 'number';
    const autocast = cell.value === '' && numeric && !/^0\d/.test(text);
    if (requiresNumber || autocast) {
      const value = Number(text.replace(',', '.'));
      if (!numeric || !Number.isFinite(value)) throw new Error('Inserisci un numero valido.');
      if (cell.rule?.type === 'whole' && !Number.isInteger(value)) throw new Error('Inserisci un numero intero.');
      if (cell.rule?.strict && !W.includesRange(cell.rule, value)) throw new Error('Il valore è fuori dai limiti del foglio.');
      return value;
    }
    if (cell.rule?.type === 'textLength' && cell.rule.strict && !W.includesRange(cell.rule, text.length)) throw new Error('La lunghezza del testo è fuori dai limiti del foglio.');
    return text;
  }

  function mayReplace() {
    return !changedCopy || confirm('Hai modifiche da scaricare. Vuoi aprire un altro foglio e lasciare questa copia?');
  }
  async function startOpen(task) {
    if (opening || !mayReplace()) return;
    opening = true; $('open-dialog').setAttribute('aria-busy', 'true');
    document.querySelectorAll('#url-form button, #choose, #example, #google-connect, #google-refresh').forEach(el => { el.disabled = true; });
    message($('open-error'), 'Apertura in corso…');
    try {
      await new Promise(resolve => setTimeout(resolve, 12));
      await task();
      $('open-dialog').close();
    } catch (error) {
      const text = error.message || 'Impossibile aprire il foglio.';
      if ($('open-dialog').open) message($('open-error'), text, true);
      else status(text, true);
    }
    finally {
      opening = false; $('open-dialog').removeAttribute('aria-busy');
      document.querySelectorAll('#url-form button, #choose, #example, #google-connect, #google-refresh').forEach(el => { el.disabled = false; });
    }
  }
  function openDialog() {
    $('menu-dialog').close();
    message($('open-error'), '');
    $('google-connect').hidden = !google?.supported;
    $('google-connect').querySelector('strong').textContent = google?.valid() ? 'Scegli un foglio Google' : 'Collega Google Fogli';
    document.getElementById('open-original')?.remove();
    if (source?.url) $('example').after(node('a', {
      id: 'open-original', class: 'button secondary', href: source.url, target: '_blank', rel: 'noopener noreferrer'
    }, 'Apri originale'));
    toggleDialog('open-dialog');
  }
  function connectGoogle() {
    if (!google?.supported) return;
    if (!google.valid()) {
      try { google.authorize(); }
      catch (error) { message($('open-error'), error.message, true); }
      return;
    }
    startOpen(async () => {
      $('open-dialog').close();
      status('Scegli un foglio nella finestra di Google.');
      const target = await google.choose();
      if (!target) { status(''); return; }
      status('Leggo il foglio da Google…');
      const result = await google.loadFile(target);
      load(result.bytes, result.source, source?.kind === 'google' && source.id === target.id ? { name: active.name, rule, view } : null);
    });
  }
  function refreshGoogle() {
    if (!google.valid()) {
      openDialog();
      try { sessionStorage.setItem('quadro-google-refresh', '1'); google.authorize(); }
      catch (error) { message($('open-error'), error.message, true); }
      return;
    }
    startOpen(async () => {
      const result = await google.loadFile(source);
      load(result.bytes, result.source, { name: active.name, rule, view });
    });
  }
  async function exportCopy() {
    if (!book) return;
    $('download').disabled = true;
    try {
      await new Promise(resolve => setTimeout(resolve, 12));
      const output = source.kind === 'google' ? (await google.loadFile(source)).bytes : changeCount() ? book.exportBook(changes) : bookBytes;
      const macro = /\.xlsm$/i.test(source.name || '');
      const extension = macro ? '.xlsm' : '.xlsx';
      const blob = new Blob([output], { type: macro ? 'application/vnd.ms-excel.sheet.macroEnabled.12' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob), download = node('a', { href: url, download: $('file-name').textContent.replace(/\.(xlsx|xlsm)$/i, '') + ' - copia' + extension });
      document.body.append(download); download.click(); download.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      changedCopy = false; persist();
      status('Copia pronta. Puoi aprirla dal menu dei download del browser.');
    } catch (error) { status('Impossibile scaricare la copia. ' + error.message, true); }
    finally { $('download').disabled = false; }
  }

  $('menu').addEventListener('click', () => toggleDialog('menu-dialog'));
  $('open').addEventListener('click', openDialog);
  $('google-connect').addEventListener('click', connectGoogle);
  $('google-refresh').addEventListener('click', () => { $('menu-dialog').close(); refreshGoogle(); });
  $('link-back').addEventListener('click', backToLink);
  $('choose').addEventListener('click', () => $('file').click());
  $('file').addEventListener('change', () => {
    const file = $('file').files[0];
    $('file').value = '';
    if (file) startOpen(async () => {
      if (file.size > W.maxFile) throw new Error('Il file supera il limite di 20 MB.');
      load(new Uint8Array(await file.arrayBuffer()), { kind: 'local', name: file.name });
    });
  });
  $('url-form').addEventListener('submit', event => {
    event.preventDefault();
    startOpen(async () => {
      const link = W.sheetUrl($('url').value);
      let response;
      const abort = new AbortController();
      const timeout = setTimeout(() => abort.abort(), 15000);
      try {
        response = await fetch(link.export, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: abort.signal });
        if (response.status === 401 || response.status === 403 || response.status === 404 || response.headers.get('content-type')?.includes('text/html')) {
          throw new Error('Verifica che il link sia accessibile senza login. In alternativa carica il file Excel.');
        }
        if (!response.ok) throw new Error('Google non ha restituito il file. Riprova o carica il file Excel.');
        if (Number(response.headers.get('content-length')) > W.maxFile) throw new Error('Il file supera il limite di 20 MB.');
        load(new Uint8Array(await response.arrayBuffer()), { kind: 'link', url: link.url });
      } catch (error) {
        if (!response) throw new Error(navigator.onLine ? 'Google non ha concesso il download. Controlla il link e la condivisione, oppure carica il file Excel.' : 'Sei offline. Carica un file Excel dal dispositivo.');
        throw error;
      } finally { clearTimeout(timeout); }
    });
  });
  $('example').addEventListener('click', () => startOpen(async () => { load(window.QuadroDemo(), { kind: 'demo', name: 'Scheda di esempio' }); await forgetSession(); }));
  $('download').addEventListener('click', () => { $('menu-dialog').close(); exportCopy(); });
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  $('edit-dialog').addEventListener('cancel', event => { if (saving) event.preventDefault(); });
  function chooseView(next) {
    $('menu-dialog').close();
    if (view === next) return;
    const row = rows[indexAt(rowTape, $('content').scrollTop)];
    view = next; focused = null; measured = new Map();
    draw({ row }); persist(); refreshVisible();
  }
  $('grid-view').addEventListener('click', () => chooseView('grid'));
  $('fields-view').addEventListener('click', () => chooseView('fields'));
  $('search-form').addEventListener('submit', event => {
    event.preventDefault(); $('menu-dialog').close(); focused = null;
    draw(); refreshVisible();
  });
  $('content').addEventListener('scroll', () => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; paint(); });
    clearTimeout(readTimer);
    if (source?.kind === 'google') readTimer = setTimeout(() => refreshVisible(false), 250);
  }, { passive: true });
  let layoutWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    if (layoutWidth !== window.innerWidth) { layoutWidth = window.innerWidth; measured = new Map(); }
    if (active) redrawAtScroll();
  });
  $('jump').addEventListener('click', () => {
    $('menu-dialog').close(); message($('jump-error'), ''); toggleDialog('jump-dialog');
  });
  $('jump-form').addEventListener('submit', event => {
    event.preventDefault();
    const target = W.asTarget($('address').value, active.name);
    if (!target || !go(target)) { message($('jump-error'), 'Inserisci un riferimento valido, ad esempio B120.', true); return; }
    $('jump-dialog').close();
  });
  $('rules').addEventListener('click', () => {
    $('menu-dialog').close();
    $('mode').value = rule.mode;
    const available = [...active.fills].sort((a,b)=>b[1]-a[1]).slice(0,100);
    $('color').replaceChildren(...available.map(([color,count]) => node('option', { value: color }, color.toUpperCase() + ' · ' + count + ' celle')),
      node('option', { value: 'custom' }, 'Personalizzato'));
    $('custom-color').value = rule.color || '#fff2cc';
    $('color').value = rule.color && available.some(([color]) => color === rule.color) ? rule.color : 'custom';
    $('color-settings').hidden = rule.mode !== 'color';
    toggleDialog('settings-dialog');
  });
  $('mode').addEventListener('change', () => { $('color-settings').hidden = $('mode').value !== 'color'; });
  $('color').addEventListener('change', () => { if ($('color').value !== 'custom') $('custom-color').value = $('color').value; });
  $('custom-color').addEventListener('input', () => { $('color').value = 'custom'; });
  $('settings-form').addEventListener('submit', event => {
    event.preventDefault(); rule = { mode: $('mode').value, color: $('custom-color').value.toLowerCase() };
    $('settings-dialog').close(); measured = new Map(); redrawAtScroll(); persist();
  });
  $('edit-form').addEventListener('submit', event => {
    event.preventDefault();
    if (!edited) return;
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
    try {
      const saved = await lastSession();
      if (source) return;
      if (saved?.bytes && saved.source) load(saved.bytes, saved.source, saved);
    } catch {}
    if (!source) load(window.QuadroDemo(), { kind: 'demo', name: 'Scheda di esempio' });
    if (googleReturn) {
      const reload = sessionStorage.getItem('quadro-google-refresh') === '1';
      sessionStorage.removeItem('quadro-google-refresh');
      if (googleReturn === '#google' && reload && source.kind === 'google') { refreshGoogle(); return; }
      openDialog();
      if (googleReturn !== '#google' || !google?.valid()) message($('open-error'), 'Accesso Google interrotto. Riprova quando vuoi.', true);
    } else refreshVisible();
  }
  start();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => {});
})();
