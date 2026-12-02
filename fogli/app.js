(function () {
  'use strict';
  const W = window.QuadroBook;
  const google = window.QuadroGoogle;
  const $ = id => document.getElementById(id);
  const indexWidth = 35;
  const headerHeight = 29;
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const resumeKey = 'quadro:google:resume-blocked';
  const modeNames = { auto: 'Campi modificabili', color: 'Colore scelto', validation: 'Con convalida', read: 'Sola lettura' };
  let book, source, bookBytes, active, focused, edited, editExpected;
  let rule = { mode: 'auto', color: '' };
  let changes = new Map(), remote = new Map(), appearance = new Map(), linkHistory = [], reading, saving = false;
  let changedCopy = false, opening = false, dbPromise, googleListRequest = 0;
  let rows = [], columns = [], rowTape = [0], colTape = [0], mounted, measured = new Map();
  let frame = 0, readTimer = 0, toastTimer = 0, readSignature = '';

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
  const valueOf = cell => currentValue(active.name, cell.name) ?? cell.value;
  const mutable = cell => !cell?.inactive && !cell?.link && !active.hidden && (source.kind !== 'google' || source.canEdit) &&
    W.editable(active.cells.get(cell?.name) || cell, rule);
  const meaningful = cell => cell.value !== '' || cell.formula || cell.link || mutable(cell) || changes.get(active.name)?.has(cell.name);
  const changeCount = () => [...changes.values()].reduce((sum, group) => sum + group.size, 0);
  function toggleDialog(id) {
    const dialog = $(id);
    if (dialog.open) return;
    dialog.showModal();
    if (id === 'menu-dialog') $('menu').setAttribute('aria-expanded', 'true');
  }
  function dismiss(dialog) {
    if (dialog.getAttribute('aria-busy') !== 'true') dialog.close();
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
    if (!source) return false;
    const item = { source, bytes: bookBytes, name: active.name, rule, changes, remote, appearance, changedCopy };
    try {
      const db = await database();
      await new Promise((resolve,reject) => {
        const tx = db.transaction('session', 'readwrite');
        tx.objectStore('session').put(item, 'current');
        tx.oncomplete = resolve;
        tx.onerror = tx.onabort = () => reject(tx.error);
      });
      return true;
    } catch {
      status('Il browser non può conservare la copia. Scaricala prima di chiudere.', true);
      return false;
    }
  }
  function load(bytes, meta, saved) {
    const next = W.open(bytes, { sourceId:meta.id, gids:meta.gids });
    const known = next.sheets.find(s => !s.hidden && s.name === saved?.name) || next.sheets.find(s => !s.hidden);
    const nextSheet = next.sheet(known.name);
    book = next; active = nextSheet; bookBytes = bytes; source = meta;
    changes = saved?.changes instanceof Map ? saved.changes : new Map();
    remote = saved?.remote instanceof Map ? saved.remote : new Map();
    appearance = saved?.appearance instanceof Map ? saved.appearance : new Map();
    changedCopy = !!saved?.changedCopy;
    rule = saved?.rule && saved.rule.mode !== 'yellow' ? saved.rule : { mode: 'auto', color: '' };
    focused = null; linkHistory = []; reading = null; readSignature = '';
    measured = new Map();
    const name = meta.kind === 'link' ? (book.title || 'Google Fogli') : meta.name;
    $('file-name').textContent = name;
    const count = book.sheets.filter(s => !s.hidden).length;
    const type = meta.kind === 'google' ? (meta.canEdit ? 'Google Fogli · collegato' : 'Google Fogli · sola lettura') :
      meta.kind === 'link' ? 'Copia dal link' : 'File sul dispositivo';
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
    if (!fromLink) { draw(); persist(); refreshVisible(); }
    return true;
  }
  function go(target) {
    if (!target) return false;
    const scroller = $('content');
    const previous = { name: active.name, focused, measured, scroll: [scroller.scrollLeft, scroller.scrollTop] };
    if (target.sheet && target.sheet !== active.name && !switchSheet(target.sheet, true)) return false;
    linkHistory.push(previous);
    focused = target;
    draw({ target }); refreshVisible();
    return true;
  }
  function backToLink() {
    const from = linkHistory.pop();
    if (!from || !switchSheet(from.name, true)) return;
    focused = from.focused; measured = from.measured;
    draw({ scroll: from.scroll });
    refreshVisible();
  }
  function availableRows() {
    let bottom = Math.max(focused?.row || 0, ...active.charts.map(chart => chart.row));
    for (const [row, cells] of active.rows) {
      if (row > bottom && cells.some(meaningful)) bottom = row;
    }
    const keys = [];
    for (let row = 1; row <= bottom; row++) {
      if (row !== focused?.row && active.charts.some(chart => row > chart.row && row < chart.end) &&
        !(active.rows.get(row) || []).some(meaningful)) continue;
      if (row === focused?.row || active.rowNodes.get(row)?.getAttribute('hidden') !== '1') keys.push(row);
    }
    return keys;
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
    const text = cell.formatted ?? book.display(cell, value);
    if (cell.link) {
      if (cell.link.internal) return node('button', { type: 'button', class: 'cell-content hit is-link', click: () => go(cell.link.internal) }, text || 'Apri collegamento');
      if (cell.link.missing) return node('button', { type:'button', class:'cell-content hit is-link',
        click:() => status(source.kind === 'link' ?
          'Questa copia non contiene la destinazione. Apri lo stesso foglio con Collega Google Fogli.' :
          'Destinazione non disponibile. Aggiorna il foglio e riprova.', true) }, text || 'Apri collegamento');
      return node('a', { class: 'cell-content hit is-link', href: cell.link.url, rel: 'noopener noreferrer', target: '_blank' }, text || 'Apri collegamento');
    }
    if (mutable(cell)) return node('button', {
      type: 'button', class: 'cell-content hit' + (cell.rule?.type === 'list' ? ' select' : ''),
      'aria-label': 'Modifica ' + cell.name + (text ? ', ' + text : ''), click: () => edit(cell)
    }, text || node('span', { class: 'empty-value' }, cell.rule?.type === 'list' ? 'Scegli' : '—'));
    return node('span', { class: 'cell-content', title: cell.formula ? 'Formula protetta' : cell.inactive ? 'Campo disattivato nel foglio' : null }, text || '\u00a0');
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
    el.classList.toggle('is-formula', cell.formula && !cell.link);
    el.classList.toggle('is-number', typeof valueOf(cell) === 'number');
    el.classList.toggle('edited', changes.get(active.name)?.has(cell.name) === true);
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
  function drawGrid(y, x) {
    const pageRows = rows.slice(y.start, y.end);
    const cols = columns.slice(x.start, x.end);
    const before = colTape[x.start], after = colTape.at(-1) - colTape[x.end];
    const sizes = cols.map((_, i) => colTape[x.start + i + 1] - colTape[x.start + i]);
    const columnStyle = width => node('col', { style: 'width:' + width + 'px' });
    const ghostColumn = className => node(className, { class: 'column-spacer', 'aria-hidden': 'true' });
    const slots = 1 + sizes.length + Number(!!before) + Number(!!after);
    const table = node('table', { 'aria-label': active.name });
    const pane = $('content').clientWidth;
    table.style.width = Math.max(indexWidth + colTape.at(-1), pane) + 'px';
    const widths = node('colgroup', null, columnStyle(indexWidth), before ? columnStyle(before) : null,
      sizes.map(columnStyle), after ? columnStyle(after) : null);
    table.append(widths, node('thead', null, node('tr', { class: 'coordinates' }, node('th', { class: 'row-number', scope: 'col' }, '#'),
      before ? ghostColumn('th') : null, cols.map((c, i) =>
        node('th', { scope: 'col', class: i === 0 && !before ? 'first-column' : null }, W.colName(c))), after ? ghostColumn('th') : null)));
    const spacer = (id, height) => node('tr', { class: 'spacer', 'aria-hidden': 'true' },
      node('td', { id, colspan: slots, style: 'height:' + height + 'px' }));
    const body = node('tbody', null, spacer('spacer-before', rowTape[y.start]));
    const merges = active.merges.concat(titleSpans(pageRows)).filter(area => area.bottom >= pageRows[0] && area.top <= pageRows.at(-1) &&
      area.right >= cols[0] && area.left <= cols.at(-1)).map(area => ({
      ...area, ys: pageRows.filter(r => r >= area.top && r <= area.bottom), xs: cols.filter(c => c >= area.left && c <= area.right)
    })).filter(merge => merge.ys.length && merge.xs.length);
    const fragment = document.createDocumentFragment();
    for (const r of pageRows) {
      for (const chart of active.charts.filter(chart => chart.row === r)) {
        const width = pane - indexWidth - 14;
        const element = window.QuadroCharts.show(book, active, chart, currentValue, width);
        element.style.width = width + 'px';
        fragment.append(node('tr', { 'data-chart-for':r }, node('td', { class:'chart-cell', colspan:slots }, element)));
      }
      const row = node('tr', { 'data-row': r }, node('th', { scope: 'row', class: 'row-number' }, String(r)),
        before ? ghostColumn('td') : null);
      const spans = merges.filter(m => r >= m.top && r <= m.bottom);
      for (const c of cols) {
        const merging = spans.find(m => c >= m.left && c <= m.right);
        if (merging && (r !== merging.ys[0] || c !== merging.xs[0])) continue;
        const key = W.colName(merging?.left || c) + (merging?.top || r);
        const original = active.cells.get(key);
        let cell = book.present(active, original, currentValue);
        const live = appearance.get(active.name)?.get(key);
        if (cell && live) {
          cell = { ...cell, style: { ...cell.style, ...live.style }, formatted:live.text, rule:google.editorRule(live.validation, cell.rule),
            inactive: live.style.fill ? W.inactiveFill(original.style.fill,live.style.fill) : cell.inactive,
            link: live.hyperlink ? book.resolveLink(live.hyperlink, active.name, cell.link) : cell.link };
        }
        const td = node('td', { class: 'cell', 'data-cell': key, colspan: merging?.xs.length, rowspan: merging?.ys.length },
          innerCell(cell));
        if (!before && c === cols[0] && (!merging || merging.xs.length === 1)) td.classList.add('first-column');
        if (merging && merging.xs.length > 1) {
          td.classList.add('merged');
          td.style.setProperty('--merged-width', Math.max(1,pane-indexWidth-2) + 'px');
        }
        if (focused && (key === focused.name || merging && focused.col >= merging.left && focused.col <= merging.right && focused.row >= merging.top && focused.row <= merging.bottom)) td.classList.add('target');
        styleCell(td, cell);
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
    const points = Number(active.rowNodes.get(row)?.getAttribute('ht')) || 0;
    return measured.get(row) || Math.max(35, Math.min(280, Math.round(points * 4 / 3))) +
      active.charts.filter(chart => chart.row === row).length * 220;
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
    viewport.scrollTo(left, Math.max(0, top + rowTape[currentRow] - anchor));
  }
  function draw(options = {}) {
    if (!active) return;
    $('menu').hidden = false;
    $('sheet-name').textContent = active.name;
    $('rule-name').textContent = modeNames[rule.mode];
    $('link-back').hidden = !linkHistory.length;
    $('google-refresh').hidden = source.kind !== 'google';
    $('google-refresh-label').textContent = google?.valid() ? 'Aggiorna da Google' : 'Ricollega Google';
    $('google-disconnect').hidden = source.kind !== 'google' || !google?.valid();
    $('tabs').replaceChildren(...book.sheets.filter(s => !s.hidden).map(s =>
      node('button', { type: 'button', 'aria-current': s.name === active.name ? 'page' : null,
        click: () => { $('menu-dialog').close(); if (s.name !== active.name) switchSheet(s.name); } },
      node('span', null, s.name), s.name === active.name ? icon('check', 'selection-icon') : null)));
    rows = availableRows();
    columns = visibleCols(lastRelevantCol());
    const width = $('content').clientWidth, small = width <= 610;
    const leading = Math.min(4, columns.length);
    const firstLimit = Math.min(136, Math.floor(width * .34));
    const leadLimit = Math.min(108, Math.max(50, Math.floor((width - indexWidth - firstLimit) / Math.max(1, leading - 1))));
    rowTape = makeTape(rows, rowHeight);
    const natural = columns.map((col, position) => {
      const native = active.columns.find(x => col >= x.min && col <= x.max)?.width || (col === 1 ? 170 : 121);
      if (!small) return native;
      const max = position === 0 ? firstLimit : position < leading ? leadLimit : 108;
      return position < leading ? max : Math.max(53, Math.min(max, Math.round(native * .88)));
    });
    const used = natural.reduce((total, size) => total + size, 0);
    const stretch = used > 0 ? Math.max(1, (width - indexWidth) / used) : 1;
    colTape = makeTape(natural, size => size * stretch);
    const target = options.target;
    const scroll = target ? [
      colTape[Math.max(0, columns.indexOf(target.col))], rowTape[Math.max(0, rows.indexOf(target.row))]
    ] : options.scroll || [0, 0];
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
      const { values, appearance: updated } = await google.read(target, sheet.name, visible, columns[0], columns.at(-1));
      if (reading !== start || source !== target || active !== sheet) return;
      acceptRemote(sheet.name, [...values].filter(([name]) => sheet.cells.has(name)));
      const styles = new Map(appearance.get(sheet.name));
      for (const [name] of values) {
        if (sheet.cells.has(name) && updated.has(name)) styles.set(name, updated.get(name));
        else styles.delete(name);
      }
      appearance.set(sheet.name, styles);
      redrawAtScroll(); persist();
    } catch (error) {
      if (reading === start && source === target && active === sheet) {
        status('Aggiornamento di «' + sheet.name + '» non riuscito. Stai vedendo l’ultima copia. ' + error.message, true);
      }
    }
  }
  function setEditBusy(busy) {
    saving = busy;
    const dialog = $('edit-dialog');
    if (busy) dialog.setAttribute('aria-busy','true');
    else dialog.removeAttribute('aria-busy');
    dialog.querySelectorAll('button, input, select').forEach(el => { el.disabled = busy; });
  }
  async function saveCell(value) {
    if (!edited || !mutable(edited) || saving) return;
    const target = edited.name;
    if (source.kind === 'google') {
      const field = edited;
      setEditBusy(true); reading = null;
      message($('edit-error'), 'Salvataggio in Google Fogli…');
      try {
        const ack = await google.write(source, active.name, field, value, editExpected, rule);
        acceptRemote(active.name, [[field.name, ack]]);
        appearance.get(active.name)?.delete(field.name);
        $('edit-dialog').close(); edited = null;
        status('Salvato in Google Fogli.');
        redrawAtScroll(); persist();
      } catch (error) {
        if (error.current !== undefined) {
          acceptRemote(active.name, [[field.name, error.current]]);
          appearance.get(active.name)?.delete(field.name);
          redrawAtScroll(); persist();
        }
        if (error.validation) {
          const previous = $('edit-value').value;
          const tab = appearance.get(active.name) || new Map();
          tab.set(field.name, { ...tab.get(field.name), style:tab.get(field.name)?.style || {}, validation:error.validation });
          appearance.set(active.name, tab);
          edit({ ...field, rule:google.editorRule(error.validation, field.rule) });
          if ($('edit-value') instanceof HTMLInputElement && !$('edit-value').readOnly && previous !== undefined) {
            $('edit-value').value = previous;
          }
        }
        message($('edit-error'), error.message, true);
      } finally {
        setEditBusy(false);
        const selected = edited || field;
        $('clear').hidden = valueOf(selected) === '' || (selected.rule?.strict && !selected.rule.ignoreBlank);
      }
      if (!edited) refreshVisible();
      return;
    }
    let bucket = changes.get(active.name);
    if (!bucket) { bucket = new Map(); changes.set(active.name, bucket); }
    if (Object.is(edited.value, value)) bucket.delete(edited.name);
    else bucket.set(edited.name, value);
    changedCopy = changeCount() > 0;
    setEditBusy(true);
    message($('edit-error'), 'Salvataggio della copia…');
    const stored = await persist();
    setEditBusy(false);
    $('edit-dialog').close(); edited = null;
    redrawAtScroll();
    $('content').querySelector('[data-cell="' + target + '"] button')?.focus({ preventScroll: true });
    if (stored) status(changedCopy ? changeCount() + (changeCount() === 1 ? ' modifica nella copia.' : ' modifiche nella copia.') + ' I risultati delle formule si aggiornano ricalcolando il file in Excel.' : '');
  }
  function edit(cell) {
    if (!mutable(cell)) return;
    edited = cell;
    $('edit-address').textContent = active.name + ' · ' + cell.name;
    $('edit-title').textContent = cell.rule?.type === 'list' ? 'Scegli un valore' : 'Modifica valore';
    const current = valueOf(cell), picks = options(cell);
    editExpected = current;
    const context = locationHint(cell);
    $('edit-label').textContent = context;
    $('edit-context').textContent = context;
    $('edit-context').hidden = true;
    const hint = $('edit-hint');
    let input;
    message($('edit-error'), '');
    $('clear').hidden = current === '' || (cell.rule?.strict && !cell.rule.ignoreBlank);
    $('edit-label').hidden = false;
    $('edit-form').querySelector('[type=submit]').hidden = false;
    if (picks.length && picks.length <= 8) {
      input = node('div', { id: 'edit-value', class: 'pick-list', role:'group', 'aria-label':'Valori disponibili', 'aria-describedby':'edit-context edit-hint' }, picks.map(pick =>
        node('button', { class: 'button secondary', type: 'button', 'aria-pressed': String(current) === pick, click: () => saveCell(optionValue(cell, pick)) },
          node('span', null, pick), String(current) === pick ? icon('check', 'selection-icon') : null)));
      message(hint, ['Tocca una voce per salvarla.', cell.rule.message].filter(Boolean).join(' '));
      $('edit-label').hidden = true;
      $('edit-context').hidden = context === 'Cella ' + cell.name;
      $('edit-form').querySelector('[type=submit]').hidden = true;
    } else if (picks.length) {
      input = node('select', { id: 'edit-value', required:true, 'aria-describedby':'edit-hint edit-error' }, node('option', { value: '' }, 'Scegli'),
        picks.map(pick => node('option', { value: pick }, pick)));
      input.value = String(current);
      message(hint, cell.rule.message || '');
    } else {
      const isDate = cell.rule?.type === 'date' || cell.style.date;
      const number = typeof current === 'number' || ['whole', 'decimal'].includes(cell.rule?.type);
      input = node('input', { id: 'edit-value', type: isDate ? 'date' : 'text', inputmode: !isDate && number ? 'decimal' : null,
        autocomplete: 'off', enterkeyhint: 'done', 'aria-describedby':'edit-hint edit-error' });
      if (isDate && typeof current === 'number') input.value = book.serialDate(current).toISOString().slice(0,10);
      else if (isDate && datePattern.test(current)) input.value = current;
      else if (!isDate) input.value = typeof current === 'number' ? String(current).replace('.', ',') : String(current ?? '');
      const notice = cell.rule?.type === 'list' ? 'Elenco dinamico. Apri il file originale per usare le sue opzioni.' :
        cell.rule?.type === 'custom' ? 'Questa cella ha una verifica Excel. Riapri la copia per convalidare il valore.' : '';
      if (cell.rule?.type === 'list' && cell.rule.strict) {
        input.readOnly = true;
        $('edit-form').querySelector('[type=submit]').hidden = true;
      }
      message(hint, cell.rule?.message || notice);
    }
    $('edit-field').replaceChildren(input);
    toggleDialog('edit-dialog');
  }
  function options(cell) {
    return cell.rule?.picks ?? book.options(active, cell, source.kind === 'google' ? remote : changes);
  }
  function optionValue(cell, raw) {
    return typeof valueOf(cell) === 'number' && raw !== '' && Number.isFinite(Number(raw)) ? Number(raw) : raw;
  }
  function parseValue(cell, raw) {
    const text = raw.trim();
    if (text === '') {
      if (cell.rule?.strict && !cell.rule.ignoreBlank) throw new Error('Questa cella richiede un valore.');
      return '';
    }
    if (cell.rule?.type === 'list') {
      const choices = options(cell);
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
    const requiresNumber = ['whole','decimal'].includes(cell.rule?.type) || typeof valueOf(cell) === 'number';
    const autocast = valueOf(cell) === '' && cell.rule?.type !== 'textLength' && numeric && !/^0\d/.test(text);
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
    const buttons = document.querySelectorAll('#url-form button, #choose, #google-connect, #google-refresh, #google-picker, #google-list button');
    buttons.forEach(el => { el.disabled = true; });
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
      buttons.forEach(el => { el.disabled = false; });
    }
  }
  function openDialog() {
    $('menu-dialog').close();
    message($('open-error'), '');
    googleListRequest++;
    $('google-connect').hidden = !google?.supported;
    $('google-connect').querySelector('strong').textContent = google?.valid() ? 'Scegli un foglio Google' : 'Collega Google Fogli';
    $('google-help').hidden = !google?.supported;
    $('google-sheets').hidden = true;
    const original = $('source-original');
    original.replaceChildren();
    if (source?.url) original.append(node('a', {
      class: 'button secondary', href: source.url, target: '_blank', rel: 'noopener noreferrer'
    }, icon('link'), 'Apri originale'));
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
    $('google-list-note').textContent = 'Cerco i fogli già autorizzati…';
    try {
      const files = await google.list();
      if (!current()) return;
      $('google-list-note').textContent = files.length ? 'Fogli già autorizzati' : 'Nessun foglio già autorizzato.';
      $('google-list').replaceChildren(...files.map(file => node('button', {
        type: 'button', click: () => startOpen(() => openGoogleFile(file))
      }, file.name)));
    } catch (error) {
      if (!current()) return;
      $('google-list-note').textContent = error.message;
      if (!google.valid()) {
        $('google-connect').querySelector('strong').textContent = 'Ricollega Google Fogli';
        $('google-picker').hidden = true;
      }
      showGoogleHelp();
    }
  }
  async function openGoogleFile(target) {
    const result = await google.loadFile(target);
    load(result.bytes, result.source, source?.kind === 'google' && source.id === target.id ? { name: active.name, rule } : null);
    refreshVisible();
  }
  function chooseFromDrive() {
    startOpen(async () => {
      googleListRequest++;
      $('open-dialog').close();
      status('Scegli un foglio nella finestra di Google.');
      let target;
      try { target = await google.choose(); }
      catch (error) {
        openDialog(); showGoogleHelp();
        throw error;
      }
      if (!target) { status(''); return; }
      status('Leggo il foglio da Google…');
      await openGoogleFile(target);
    });
  }
  function refreshGoogle() {
    if (!google.valid()) {
      openDialog();
      try { sessionStorage.setItem('quadro-google-refresh', 'reload'); google.authorize(); }
      catch (error) { message($('open-error'), error.message, true); }
      return;
    }
    startOpen(async () => {
      const result = await google.loadFile(source);
      load(result.bytes, result.source, { name: active.name, rule });
      refreshVisible();
    });
  }
  function resumeGoogle() {
    if (source.kind !== 'google' || !google?.supported || google.valid() || !navigator.onLine || window.top !== window) return false;
    try {
      if (localStorage.getItem(resumeKey)) return false;
      localStorage.setItem(resumeKey, '1');
      sessionStorage.setItem('quadro-google-refresh', 'resume');
      google.authorize(true);
      return true;
    } catch { return false; }
  }
  function activateGoogleView() {
    if (source.kind === 'google' && google.valid() && (!source.gids || !source.bounds)) return refreshGoogle();
    return refreshVisible();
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
  $('empty-open').addEventListener('click', openDialog);
  $('open').addEventListener('click', openDialog);
  $('google-connect').addEventListener('click', connectGoogle);
  $('google-picker').addEventListener('click', chooseFromDrive);
  $('copy-address').addEventListener('click', async () => {
    const address = new URL('./', location.href).href;
    try {
      await navigator.clipboard.writeText(address);
      $('quadro-address').hidden = true;
      $('copy-address-status').textContent = 'Indirizzo copiato. Incollalo in Safari o Chrome.';
    } catch {
      const input = $('quadro-address');
      input.hidden = false; input.value = address; input.select();
      $('copy-address-status').textContent = 'Copia l’indirizzo selezionato e aprilo in Safari o Chrome.';
    }
  });
  $('google-refresh').addEventListener('click', () => { $('menu-dialog').close(); refreshGoogle(); });
  $('google-disconnect').addEventListener('click', () => {
    google.disconnect();
    try { localStorage.setItem(resumeKey, '1'); } catch {}
    $('menu-dialog').close();
    redrawAtScroll();
    status('Google scollegato. Puoi continuare a leggere l’ultima copia.');
  });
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
        load(new Uint8Array(await response.arrayBuffer()), { kind: 'link', url: link.url, id: link.id });
      } catch (error) {
        if (!response) throw new Error(navigator.onLine ? 'Google non ha concesso il download. Controlla il link e la condivisione, oppure carica il file Excel.' : 'Sei offline. Carica un file Excel dal dispositivo.');
        throw error;
      } finally { clearTimeout(timeout); }
    });
  });
  $('download').addEventListener('click', () => { $('menu-dialog').close(); exportCopy(); });
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => dismiss(button.closest('dialog'))));
  document.querySelectorAll('dialog').forEach(dialog => {
    const outside = event => {
      if (event.target !== dialog) return false;
      const { left, right, top, bottom } = dialog.getBoundingClientRect();
      return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', event => { pressedOutside = outside(event); });
    dialog.addEventListener('click', event => { if (pressedOutside && outside(event)) dismiss(dialog); pressedOutside = false; });
    dialog.addEventListener('cancel', event => { if (dialog.getAttribute('aria-busy') === 'true') event.preventDefault(); });
  });
  $('menu-dialog').addEventListener('close', () => $('menu').setAttribute('aria-expanded', 'false'));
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
    if (googleReturn) {
      const intent = sessionStorage.getItem('quadro-google-refresh');
      sessionStorage.removeItem('quadro-google-refresh');
      if (googleReturn === '#google' && google.valid()) {
        try { localStorage.removeItem(resumeKey); } catch {}
        if (intent === 'resume' && source) { activateGoogleView(); return; }
        if ((intent === 'reload' || intent === '1') && source?.kind === 'google') { refreshGoogle(); return; }
      } else if (intent === 'resume') {
        status('Google richiede un nuovo accesso. Puoi leggere l’ultima copia e ricollegarti dal menu.');
        return;
      }
      openDialog();
      if (googleReturn !== '#google' || !google?.valid()) {
        message($('open-error'), 'Google ha interrotto l’accesso. Riprova dal browser.', true);
        showGoogleHelp();
      }
    } else if (source && !resumeGoogle()) activateGoogleView();
  }
  start();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => {});
})();
