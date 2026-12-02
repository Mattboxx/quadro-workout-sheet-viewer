(function () {
  'use strict';
  const maxFile = 20 * 1024 * 1024;
  const maxExpanded = 120 * 1024 * 1024;
  const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const relNs = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const parser = new DOMParser();
  const italian = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 8 });
  const dateFormat = new Intl.DateTimeFormat('it-IT', { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' });
  const indexed = ['000000','ffffff','ff0000','00ff00','0000ff','ffff00','ff00ff','00ffff','000000','ffffff','ff0000','00ff00','0000ff','ffff00','ff00ff','00ffff',
    '800000','008000','000080','808000','800080','008080','c0c0c0','808080','9999ff','993366','ffffcc','ccffff','660066','ff8080','0066cc','ccccff',
    '000080','ff00ff','ffff00','00ffff','800080','800000','008080','0000ff','00ccff','ccffff','ccffcc','ffff99','99ccff','ff99cc','cc99ff','ffcc99',
    '3366ff','33cccc','99cc00','ffcc00','ff9900','ff6600','666699','969696','003366','339966','003300','333300','993300','993366','333399','333333'];
  const themeOrder = ['lt1','dk1','lt2','dk2','accent1','accent2','accent3','accent4','accent5','accent6','hlink','folHlink'];
  const all = (node, name) => node ? Array.from(node.getElementsByTagNameNS('*', name)) : [];
  const first = (node, name) => node?.getElementsByTagNameNS('*', name)[0] || null;
  const child = (node, name) => node ? Array.from(node.children).find(el => el.localName === name) || null : null;
  const plain = node => node?.textContent || '';
  const truth = value => value === '1' || value === 'true';
  const rich = node => all(node, 't').filter(part => part.parentElement?.localName !== 'rPh').map(plain).join('');
  const bytesOf = value => value instanceof Uint8Array ? value : new Uint8Array(value);
  const q = value => String(value ?? '').replace(/^\s+|\s+$/g, '');

  function xml(bytes, file) {
    if (!bytes) return null;
    const text = decoder.decode(bytes);
    if (/<!DOCTYPE/i.test(text)) throw new Error('Il file contiene definizioni XML non supportate.');
    const doc = parser.parseFromString(text, 'application/xml');
    if (first(doc, 'parsererror')) throw new Error('Struttura Excel illeggibile (' + file + ').');
    return doc;
  }
  function colName(number) {
    let name = '';
    while (number > 0) { number--; name = String.fromCharCode(65 + number % 26) + name; number = Math.floor(number / 26); }
    return name;
  }
  function address(value) {
    const match = /^\$?([A-Z]{1,3})\$?([1-9]\d{0,6})$/i.exec(q(value));
    if (!match) return null;
    const col = [...match[1].toUpperCase()].reduce((acc, letter) => acc * 26 + letter.charCodeAt(0) - 64, 0);
    const row = Number(match[2]);
    return col <= 16384 && row <= 1048576 ? { col, row, name: colName(col) + row } : null;
  }
  function box(value) {
    const [start, end = start] = q(value).split(':');
    const a = address(start), b = address(end);
    if (!a || !b || a.col > b.col || a.row > b.row) return null;
    return { top: a.row, bottom: b.row, left: a.col, right: b.col };
  }
  const contains = (rect, pos) => pos.row >= rect.top && pos.row <= rect.bottom && pos.col >= rect.left && pos.col <= rect.right;
  const rects = value => q(value).split(/\s+/).map(box).filter(Boolean);

  function normalPath(base, target) {
    if (!target || target.includes('\\')) return '';
    const members = target.startsWith('/') ? [] : base.split('/').slice(0, -1);
    for (const part of target.split('/')) {
      if (part === '..') { if (!members.length) return ''; members.pop(); }
      else if (part && part !== '.') members.push(part);
    }
    return members.join('/');
  }
  function relFile(file) {
    const i = file.lastIndexOf('/') + 1;
    return file.slice(0, i) + '_rels/' + file.slice(i) + '.rels';
  }
  function relations(doc) {
    return new Map(all(doc, 'Relationship').map(r => [r.getAttribute('Id'), {
      target: r.getAttribute('Target'), kind: (r.getAttribute('Type') || '').split('/').at(-1),
      external: r.getAttribute('TargetMode') === 'External'
    }]));
  }
  const relationId = el => el.getAttributeNS(relNs, 'id') ||
    Array.from(el.attributes).find(attribute => attribute.localName === 'id')?.value;

  function baseColor(value) {
    return /^[a-f0-9]{6,8}$/i.test(value || '') ? '#' + value.slice(-6).toLowerCase() : '';
  }
  function colorAt(el, theme, palette) {
    if (!el) return '';
    const raw = baseColor(el.getAttribute('rgb')) ||
      (el.hasAttribute('theme') ? theme[Number(el.getAttribute('theme'))] : '') ||
      (el.hasAttribute('indexed') ? palette[Number(el.getAttribute('indexed'))] : '') || '';
    const tint = Number(el.getAttribute('tint'));
    if (!raw || !tint) return raw;
    return '#' + raw.slice(1).match(/../g).map(pair => {
      const current = parseInt(pair, 16);
      return Math.round(tint < 0 ? current * (1 + tint) : current + (255 - current) * tint).toString(16).padStart(2, '0');
    }).join('');
  }
  function readStyles(doc, themeDoc) {
    const scheme = first(themeDoc, 'clrScheme');
    const theme = themeOrder.map(name => {
      const el = child(scheme, name)?.firstElementChild;
      return baseColor(el?.getAttribute('lastClr') || el?.getAttribute('val'));
    });
    const palette = indexed.map(v => '#' + v);
    all(first(doc, 'indexedColors'), 'rgbColor').forEach((el, i) => { palette[i] = baseColor(el.getAttribute('rgb')); });
    const fills = all(first(doc, 'fills'), 'fill').map(el => {
      const pattern = child(el, 'patternFill');
      return pattern?.getAttribute('patternType') === 'solid' ? colorAt(child(pattern, 'fgColor'), theme, palette) : '';
    });
    const fonts = all(first(doc, 'fonts'), 'font').map(el => ({
      color: colorAt(child(el, 'color'), theme, palette), bold: !!child(el, 'b') && child(el, 'b').getAttribute('val') !== '0'
    }));
    const custom = new Map(all(doc, 'numFmt').map(el => [Number(el.getAttribute('numFmtId')), el.getAttribute('formatCode')]));
    const bases = all(first(doc, 'cellStyleXfs'), 'xf');
    return all(first(doc, 'cellXfs'), 'xf').map(el => {
      const fmtId = Number(el.getAttribute('numFmtId')), fmt = custom.get(fmtId) || '';
      const strip = fmt.replace(/"[^"]*"|\\.|\[[^\]]*\]/g, '').toLowerCase();
      const font = fonts[Number(el.getAttribute('fontId'))] || {};
      const locked = child(el, 'protection')?.getAttribute('locked') ??
        child(bases[Number(el.getAttribute('xfId'))], 'protection')?.getAttribute('locked');
      return { fill: fills[Number(el.getAttribute('fillId'))] || '', ...font, locked: locked !== '0' && locked !== 'false',
        date: [14,15,16,17,22,27,30,36,50,57].includes(fmtId) || /[yd]/.test(strip),
        time: [18,19,20,21,45,46,47].includes(fmtId) || /h|s/.test(strip),
        percent: fmtId === 9 || fmtId === 10 || strip.includes('%') };
    });
  }

  function sheetUrl(value) {
    let url;
    try { url = new URL(q(value)); } catch {}
    const match = url && /^\/spreadsheets\/(?:u\/\d+\/)?d\/([A-Za-z0-9_-]+)(?:\/|$)/.exec(url.pathname);
    if (!url || url.protocol !== 'https:' || url.host !== 'docs.google.com' || url.username || url.password || !match || match[1] === 'e') {
      throw new Error('Incolla un link di condivisione Google Fogli da docs.google.com.');
    }
    const base = 'https://docs.google.com/spreadsheets/d/' + match[1];
    const key = url.searchParams.get('resourcekey');
    const fragment = /^#(?:gid=\d+)(?:&range=[A-Za-z0-9%:$]+)?$/.test(url.hash) ? url.hash : '';
    return { url: base + '/edit' + (key ? '?resourcekey=' + encodeURIComponent(key) : '') + fragment,
      export: base + '/export?format=xlsx' + (key ? '&resourcekey=' + encodeURIComponent(key) : '') };
  }
  function asTarget(value, fallback) {
    const text = q(value).replace(/^#/, '');
    const match = /^(?:(?:'((?:[^']|'')+)'|([^!]+))!)?(\$?[A-Za-z]{1,3}\$?\d+)(?::.*)?$/.exec(text);
    if (!match) return null;
    const pos = address(match[3]);
    return pos && { ...pos, sheet: (match[1] || match[2] || fallback || '').replace(/''/g, "'") };
  }
  function safeLink(text, fallback) {
    const target = q(text);
    if (target.startsWith('#')) {
      const internal = asTarget(target, fallback);
      return internal && { internal };
    }
    try {
      const url = new URL(target);
      if (['https:', 'http:', 'mailto:', 'tel:'].includes(url.protocol)) return { url: url.href };
    } catch {}
    return null;
  }
  function formulaLink(formula, sheet) {
    const match = /^\s*=?\s*(?:_xlfn\.)?HYPERLINK\(\s*"((?:[^"]|"")*)"\s*[,;)]/i.exec(formula || '');
    return match && safeLink(match[1].replace(/""/g, '"'), sheet);
  }
  function parseList(list) {
    return list.slice(1, -1).split(',').map(s => s.replace(/""/g, '"'));
  }
  function ruleValue(el, name) {
    const field = child(el, name);
    return plain(child(field, 'f') || field).replace(/^=/, '');
  }
  function readRules(doc) {
    return all(doc, 'dataValidation').map(el => ({
      ranges: rects(el.getAttribute('sqref') || plain(child(el, 'sqref'))), type: el.getAttribute('type') || 'any',
      ignoreBlank: !el.hasAttribute('allowBlank') || truth(el.getAttribute('allowBlank')),
      strict: !el.hasAttribute('showErrorMessage') || truth(el.getAttribute('showErrorMessage')),
      operator: el.getAttribute('operator') || 'between', first: ruleValue(el, 'formula1'), second: ruleValue(el, 'formula2')
    })).filter(rule => rule.ranges.length);
  }
  function dark(fill) {
    if (!fill) return false;
    const [r, g, b] = fill.slice(1).match(/../g).map(n => parseInt(n, 16) / 255).map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4);
    return .2126 * r + .7152 * g + .0722 * b < .30;
  }
  function yellow(fill) {
    if (!fill) return false;
    const [r, g, b] = fill.slice(1).match(/../g).map(n => parseInt(n, 16));
    const max = Math.max(r,g,b), min = Math.min(r,g,b);
    if (max !== r || max - min < 23 || r < 169) return false;
    const hue = 60 * (g - b) / (max - min);
    return hue >= 36 && hue <= 68;
  }

  function open(input) {
    const bytes = bytesOf(input);
    if (bytes.length > maxFile) throw new Error('Il file supera il limite di 20 MB.');
    if (bytes[0] !== 80 || bytes[1] !== 75) throw new Error('Il file non è in formato .xlsx o .xlsm.');
    let expanded = 0;
    const entries = fflate.unzipSync(bytes, { filter(entry) {
      expanded += entry.originalSize;
      if (entry.originalSize > 40 * 1024 * 1024 || expanded > maxExpanded) throw new Error('Il foglio è troppo grande per la memoria del browser.');
      return true;
    } });
    const getXml = file => xml(entries[file], file);
    const rootParts = relations(getXml('_rels/.rels'));
    const bookPath = normalPath('', [...rootParts.values()].find(x => x.kind === 'officeDocument')?.target || 'xl/workbook.xml');
    const bookDoc = getXml(bookPath);
    if (!bookDoc) throw new Error('Cartella Excel non riconosciuta.');
    const parts = relations(getXml(relFile(bookPath)));
    const byKind = kind => normalPath(bookPath, [...parts.values()].find(x => x.kind === kind && !x.external)?.target);
    const styles = readStyles(getXml(byKind('styles')), getXml(byKind('theme')));
    const strings = all(getXml(byKind('sharedStrings')), 'si').map(rich);
    const bookPr = first(bookDoc, 'workbookPr');
    const epoch = truth(bookPr?.getAttribute('date1904')) ? Date.UTC(1904,0,1) : Date.UTC(1899,11,30);
    const named = new Map(all(bookDoc, 'definedName').map(el => [el.getAttribute('name').toLowerCase(), plain(el)]));
    const entriesBySheet = new Map();
    const sheets = all(first(bookDoc, 'sheets'), 'sheet').map(el => {
      const part = parts.get(relationId(el));
      const path = part?.kind === 'worksheet' && !part.external ? normalPath(bookPath, part.target) : '';
      return { name: el.getAttribute('name'), hidden: /hidden/i.test(el.getAttribute('state') || ''), path };
    }).filter(el => el.path && entries[el.path]);
    if (!sheets.some(s => !s.hidden)) throw new Error('Il file non contiene fogli visibili.');
    const title = plain(first(getXml('docProps/core.xml'), 'title'));

    function inspect(item) {
      const doc = getXml(item.path);
      if (!doc) throw new Error('Foglio illeggibile.');
      const links = relations(getXml(relFile(item.path)));
      const cells = new Map(), rows = new Map(), rowNodes = new Map();
      const rules = readRules(doc);
      const merges = all(doc, 'mergeCell').map(el => box(el.getAttribute('ref'))).filter(Boolean);
      const protectedRanges = all(doc, 'protectedRange').flatMap(el => rects(el.getAttribute('sqref')));
      const formulaRanges = all(doc, 'f').filter(el => ['array', 'dataTable'].includes(el.getAttribute('t'))).map(el => box(el.getAttribute('ref'))).filter(Boolean);
      const protection = first(doc, 'sheetProtection');
      const locked = !!protection && (!protection.hasAttribute('sheet') || truth(protection.getAttribute('sheet')));
      const fills = new Map();
      let maxRow = 0, maxCol = 0;
      for (const rowEl of all(first(doc, 'sheetData'), 'row')) {
        const rowNo = Number(rowEl.getAttribute('r'));
        if (rowNo) rowNodes.set(rowNo, rowEl);
        for (const el of Array.from(rowEl.children).filter(el => el.localName === 'c')) {
          const pos = address(el.getAttribute('r'));
          if (!pos) continue;
          const style = styles[Number(el.getAttribute('s'))] || {};
          const type = el.getAttribute('t') || 'n', raw = child(el, 'v')?.textContent;
          let value = raw ?? '';
          if (type === 's') value = strings[Number(raw)] ?? '';
          if (type === 'inlineStr') value = rich(child(el, 'is'));
          if (type === 'n' && raw && Number.isFinite(Number(raw))) value = Number(raw);
          if (type === 'b') value = raw === '1';
          const expression = child(el, 'f');
          const formula = !!expression;
          const link = formulaLink(plain(expression), item.name) || (typeof value === 'string' && /^(https?:\/\/|mailto:|tel:)/i.test(value) ? safeLink(value, item.name) : null);
          if (value === '' && !style.fill && !formula && !link) continue;
          const cell = { ...pos, value, style, formula, link, type, el };
          cells.set(pos.name, cell);
          if (style.fill) fills.set(style.fill, (fills.get(style.fill) || 0) + 1);
        }
      }
      for (const el of all(doc, 'hyperlink')) {
        const pos = address(el.getAttribute('ref')?.split(':')[0]);
        if (!pos) continue;
        const location = el.getAttribute('location'), relationship = links.get(relationId(el));
        const internal = !relationship?.external && location && asTarget(location, item.name);
        const link = internal ? { internal } : safeLink(relationship?.target || location, item.name);
        if (!link) continue;
        const cell = cells.get(pos.name) || { ...pos, value: el.getAttribute('display') || location || relationship?.target, style: {}, type: 's' };
        cells.set(pos.name, { ...cell, link });
      }
      for (const rule of rules) for (const range of rule.ranges) {
        if ((range.bottom - range.top + 1) * (range.right - range.left + 1) > 4000) continue;
        for (let r = range.top; r <= range.bottom; r++) for (let c = range.left; c <= range.right; c++) {
          const name = colName(c) + r;
          if (!cells.has(name)) cells.set(name, { row: r, col: c, name, value: '', style: {}, type: 'n' });
        }
      }
      for (const cell of cells.values()) {
        const rule = rules.find(r => r.ranges.some(range => contains(range, cell)));
        cell.rule = rule || null;
        cell.formula ||= formulaRanges.some(range => contains(range, cell));
        cell.protected = protectedRanges.some(range => contains(range, cell)) || (locked && cell.style.locked !== false);
        if (cell.value === '' && !cell.formula && !cell.link && !cell.style.fill && !rule) continue;
        if (!rows.has(cell.row)) rows.set(cell.row, []);
        rows.get(cell.row).push(cell);
        maxRow = Math.max(maxRow, cell.row); maxCol = Math.max(maxCol, cell.col);
      }
      for (const merge of merges) {
        if (!cells.has(colName(merge.left) + merge.top)) continue;
        maxRow = Math.max(maxRow, merge.bottom); maxCol = Math.max(maxCol, merge.right);
      }
      const columns = all(first(doc, 'cols'), 'col').map(el => ({
        min: Number(el.getAttribute('min')), max: Number(el.getAttribute('max')), hidden: truth(el.getAttribute('hidden')),
        width: Math.max(65, Math.min(290, Number(el.getAttribute('width')) * 7 || 120))
      }));
      return { ...item, doc, rows, rowNodes, cells, merges, locked, columns, fills, maxCol, maxRow };
    }
    function sheet(name) {
      const item = sheets.find(item => item.name === name);
      if (!item) return null;
      if (!entriesBySheet.has(name)) entriesBySheet.set(name, inspect(item));
      return entriesBySheet.get(name);
    }
    function options(active, cell, edits) {
      const rule = cell.rule;
      if (!rule || rule.type !== 'list' || !rule.first) return [];
      if (rule.first.startsWith('"') && rule.first.endsWith('"')) return parseList(rule.first);
      const formula = (named.get(rule.first.toLowerCase()) || rule.first).replace(/^=/, '');
      const pos = asTarget(formula, active.name);
      const end = address(formula.split(':').at(-1).split('!').at(-1));
      if (!pos || !end || (end.row - pos.row + 1) * (end.col - pos.col + 1) > 1000) return [];
      const target = sheet(pos.sheet);
      if (!target) return [];
      const opts = new Set();
      for (let r = pos.row; r <= end.row; r++) for (let c = pos.col; c <= end.col; c++) {
        const key = colName(c) + r;
        const changes = edits?.get(target.name);
        const value = changes?.has(key) ? changes.get(key) : target.cells.get(key)?.value;
        if (value !== '' && value != null) opts.add(String(value));
      }
      return [...opts];
    }
    function serialDate(value) {
      return new Date(epoch + Math.round(value * 86400000));
    }
    function dateValue(value) { return (Date.parse(value + 'T00:00:00Z') - epoch) / 86400000; }
    function display(cell, value = cell?.value) {
      if (value === '' || value == null) return '';
      if (typeof value === 'boolean') return value ? 'VERO' : 'FALSO';
      if (typeof value !== 'number') return String(value);
      if (cell?.style.date) {
        const day = serialDate(value);
        if (Number.isFinite(day.valueOf())) return dateFormat.format(day);
      }
      if (cell?.style.time) {
        const day = serialDate(value);
        if (Number.isFinite(day.valueOf())) return day.toISOString().slice(11, 16);
      }
      if (cell?.style.percent) return italian.format(value * 100) + '%';
      return italian.format(value);
    }
    function exportBook(changed) {
      const replacements = { ...entries };
      for (const [sheetName, edits] of changed) {
        if (!edits.size) continue;
        const item = sheet(sheetName);
        const doc = getXml(item.path);
        const sheetData = first(doc, 'sheetData');
        const rowNodes = new Map(all(sheetData, 'row').map(el => [Number(el.getAttribute('r')), el]));
        for (const [name, value] of edits) {
          const original = item.cells.get(name);
          if (!original || original.formula || original.link || original.protected) throw new Error('La cella ' + name + ' è protetta.');
          let row = rowNodes.get(original.row);
          if (!row) {
            row = doc.createElementNS(ns, 'row');
            row.setAttribute('r', String(original.row));
            const after = Array.from(sheetData.children).find(el => Number(el.getAttribute('r')) > original.row);
            sheetData.insertBefore(row, after || null); rowNodes.set(original.row, row);
          }
          let el = Array.from(row.children).find(child => child.getAttribute('r') === name);
          if (!el) {
            el = doc.createElementNS(ns, 'c'); el.setAttribute('r', name);
            const after = Array.from(row.children).find(child => (address(child.getAttribute('r'))?.col || 0) > original.col);
            row.insertBefore(el, after || null);
          }
          if (child(el, 'f')) throw new Error('Una formula è stata bloccata.');
          for (const old of Array.from(el.children)) if (old.localName === 'v' || old.localName === 'is') old.remove();
          el.removeAttribute('t');
          if (value === '') continue;
          if (typeof value === 'number' || typeof value === 'boolean') {
            if (typeof value === 'boolean') el.setAttribute('t', 'b');
            const v = doc.createElementNS(ns, 'v'); v.textContent = typeof value === 'boolean' ? (value ? '1' : '0') : String(value);
            el.append(v);
          } else {
            el.setAttribute('t', 'inlineStr');
            const inline = doc.createElementNS(ns, 'is'), text = doc.createElementNS(ns, 't');
            text.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
            text.textContent = value; inline.append(text); el.append(inline);
          }
        }
        replacements[item.path] = encoder.encode(new XMLSerializer().serializeToString(doc));
      }
      const calcBook = getXml(bookPath);
      let calc = first(calcBook, 'calcPr');
      if (!calc) {
        calc = calcBook.createElementNS(calcBook.documentElement.namespaceURI, 'calcPr');
        const after = Array.from(calcBook.documentElement.children).find(el =>
          ['oleSize','customWorkbookViews','pivotCaches','smartTagPr','smartTagTypes','webPublishing','fileRecoveryPr','webPublishObjects','extLst'].includes(el.localName));
        calcBook.documentElement.insertBefore(calc, after || null);
      }
      calc.setAttribute('fullCalcOnLoad', '1');
      replacements[bookPath] = encoder.encode(new XMLSerializer().serializeToString(calcBook));
      return fflate.zipSync(replacements, { level: 4 });
    }
    return { title, sheets, sheet, options, display, serialDate, dateValue, exportBook };
  }

  function editable(cell, rule) {
    if (!cell || cell.formula || cell.link || cell.protected) return false;
    if (rule.mode === 'yellow') return yellow(cell.style.fill);
    if (rule.mode === 'color') return !!rule.color && cell.style.fill === rule.color;
    if (rule.mode === 'validation') return !!cell.rule;
    return false;
  }
  function includesRange(rule, value) {
    const a = Number(rule.first), b = Number(rule.second);
    if (rule.first === '' || !Number.isFinite(a) || (['between','notBetween'].includes(rule.operator) && (rule.second === '' || !Number.isFinite(b)))) return true;
    switch (rule.operator) {
      case 'equal': return value === a;
      case 'notEqual': return value !== a;
      case 'lessThan': return value < a;
      case 'lessThanOrEqual': return value <= a;
      case 'greaterThan': return value > a;
      case 'greaterThanOrEqual': return value >= a;
      case 'notBetween': return value < a || value > b;
      default: return value >= a && value <= b;
    }
  }
  window.QuadroBook = { open, address, colName, sheetUrl, asTarget, editable, yellow, dark, includesRange, maxFile };
})();
