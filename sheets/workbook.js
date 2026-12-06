(function () {
  'use strict';
  const maxFile = 20 * 1024 * 1024;
  const maxExpanded = 120 * 1024 * 1024;
  const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const relNs = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const parser = new DOMParser();
  const Expressions = window.QuadroExpressions;
  const { t, formatLocale } = window.QuadroLocale;
  const numberFormat = new Intl.NumberFormat(formatLocale, { maximumFractionDigits: 8 });
  const numberStyles = new Map();
  const commonNumber = { 1:'0', 2:'0.00', 3:'#,##0', 4:'#,##0.00', 9:'0%', 10:'0.00%' };
  const dateFormat = new Intl.DateTimeFormat(formatLocale, { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' });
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
    if (/<!DOCTYPE/i.test(text)) throw new Error(t('Il file contiene definizioni XML non supportate.'));
    const doc = parser.parseFromString(text, 'application/xml');
    if (first(doc, 'parsererror')) throw new Error(t('Struttura Excel illeggibile ({file}).',{file}));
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
    const fontStyle = el => ({
      color: colorAt(child(el, 'color'), theme, palette),
      bold: !!child(el, 'b') && child(el, 'b').getAttribute('val') !== '0',
      italic: !!child(el, 'i') && child(el, 'i').getAttribute('val') !== '0',
      points: Number(child(el, 'sz')?.getAttribute('val')) || null
    });
    const fonts = all(first(doc, 'fonts'), 'font').map(fontStyle);
    const custom = new Map(all(doc, 'numFmt').map(el => [Number(el.getAttribute('numFmtId')), el.getAttribute('formatCode')]));
    const bases = all(first(doc, 'cellStyleXfs'), 'xf');
    const styles = all(first(doc, 'cellXfs'), 'xf').map(el => {
      const fmtId = Number(el.getAttribute('numFmtId')), fmt = custom.get(fmtId) || '';
      const strip = fmt.replace(/"[^"]*"|\\.|\[[^\]]*\]/g, '').toLowerCase();
      const standard = (strip || commonNumber[fmtId] || '').split(';')[0];
      const decimal = standard.match(/\.([0#?]+)/)?.[1];
      const numeric = /^[#,0]+(?:\.[0#?]+)?%?$/.test(standard);
      const font = fonts[Number(el.getAttribute('fontId'))] || {};
      const locked = child(el, 'protection')?.getAttribute('locked') ??
        child(bases[Number(el.getAttribute('xfId'))], 'protection')?.getAttribute('locked');
      const alignment = child(el, 'alignment') || child(bases[Number(el.getAttribute('xfId'))], 'alignment');
      const horizontal = alignment?.getAttribute('horizontal'), vertical = alignment?.getAttribute('vertical');
      return { fill: fills[Number(el.getAttribute('fillId'))] || '', ...font, locked: locked !== '0' && locked !== 'false',
        horizontal: ['left','center','right','justify'].includes(horizontal) ? horizontal : '',
        vertical: vertical === 'center' ? 'middle' : ['top','bottom'].includes(vertical) ? vertical : '',
        date: [14,15,16,17,22,27,30,36,50,57].includes(fmtId) || /[yd]/.test(strip),
        time: [18,19,20,21,45,46,47].includes(fmtId) || /h|s/.test(strip),
        percent: fmtId === 9 || fmtId === 10 || strip.includes('%'),
        text: fmtId === 49 || strip === '@',
        numeric: numeric ? { minimumFractionDigits:Math.min(10, (decimal?.match(/0/g) || []).length),
          maximumFractionDigits:Math.min(10, decimal?.length || 0), useGrouping:standard.includes(',') } : null };
    });
    const conditional = all(first(doc, 'dxfs'), 'dxf').map(el => {
      const pattern = first(child(el, 'fill'), 'patternFill');
      const fill = colorAt(child(pattern, 'fgColor') || child(pattern, 'bgColor'), theme, palette);
      const font = child(el, 'font');
      const appearance = {};
      if (fill) appearance.fill = fill;
      if (font) {
        const props = fontStyle(font);
        if (props.color) appearance.color = props.color;
        if (child(font, 'b')) appearance.bold = props.bold;
        if (child(font, 'i')) appearance.italic = props.italic;
        if (props.points) appearance.points = props.points;
      }
      return appearance;
    });
    return { styles, conditional };
  }

  function sheetUrl(value) {
    let url;
    try { url = new URL(q(value)); } catch {}
    const id = googleSheetId(url);
    if (!id) {
      throw new Error(t('Incolla un link di condivisione Google Fogli da docs.google.com.'));
    }
    const base = 'https://docs.google.com/spreadsheets/d/' + id;
    const key = url.searchParams.get('resourcekey');
    const fragment = /^#(?:gid=\d+)(?:&range=[A-Za-z0-9%:$]+)?$/.test(url.hash) ? url.hash : '';
    return { id, url: base + '/edit' + (key ? '?resourcekey=' + encodeURIComponent(key) : '') + fragment,
      export: base + '/export?format=xlsx' + (key ? '&resourcekey=' + encodeURIComponent(key) : '') };
  }
  function googleSheetId(url) {
    if (url?.protocol !== 'https:' || url.host !== 'docs.google.com' || url.username || url.password) return null;
    const id = /^\/spreadsheets\/(?:u\/\d+\/)?d\/([A-Za-z0-9_-]+)(?:\/|$)/.exec(url.pathname)?.[1];
    return id && id !== 'e' ? id : null;
  }
  function googleLinkParams(target, sourceId) {
    if (target.startsWith('#')) return new URLSearchParams(target.slice(1));
    try {
      const url = new URL(target);
      if (sourceId && googleSheetId(url) === sourceId) {
        return new URLSearchParams([...url.searchParams, ...new URLSearchParams(url.hash.slice(1))].reverse());
      }
    } catch {}
    return null;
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
  function formulaLink(formula, sheet, resolve) {
    const match = /^\s*=?\s*(?:_xlfn\.)?HYPERLINK\(\s*"((?:[^"]|"")*)"\s*[,;)]/i.exec(formula || '');
    return match && resolve(match[1].replace(/""/g, '"'), sheet);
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
  function conditionalRules(doc, styles) {
    const byRow = new Map(), large = [];
    for (const group of all(doc, 'conditionalFormatting')) {
      const ranges = rects(group.getAttribute('sqref') || plain(child(group, 'sqref')));
      if (!ranges.length) continue;
      const anchor = { row: ranges[0].top, col: ranges[0].left };
      for (const element of Array.from(group.children).filter(el => el.localName === 'cfRule')) {
        const index = element.getAttribute('dxfId'), style = index == null ? null : styles[Number(index)];
        if (!style || !Object.keys(style).length) continue;
        const rule = { ranges, anchor, style, formulas: all(element, 'formula').map(plain),
          priority: Number(element.getAttribute('priority')) || Infinity, type: element.getAttribute('type'),
          operator: element.getAttribute('operator'), stop: truth(element.getAttribute('stopIfTrue')) };
        if (!rule.formulas.length) continue;
        if (ranges.reduce((a, r) => a + r.bottom - r.top + 1, 0) > 1600) { large.push(rule); continue; }
        const rows = new Set(ranges.flatMap(r => Array.from({ length:r.bottom-r.top+1 }, (_,i) => r.top+i)));
        for (const row of rows) {
          if (!byRow.has(row)) byRow.set(row, []);
          byRow.get(row).push(rule);
        }
      }
    }
    return { byRow, large };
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
  function inactiveFill(base, effective) {
    if (base === effective || !/^#[a-f0-9]{6}$/i.test(effective || '')) return false;
    const rgb = effective.slice(1).match(/../g).map(value => parseInt(value,16));
    const lightest = Math.max(...rgb), darkest = Math.min(...rgb);
    return darkest >= 215 && lightest <= 249 && lightest - darkest <= 15;
  }
  function inputLabel(value) {
    const text = typeof value === 'string' ? value.trim().toLowerCase() : '';
    return /^(obiettivo|note|nota)$/.test(text) ? text : '';
  }

  function open(input, config = {}) {
    const bytes = bytesOf(input);
    if (bytes.length > maxFile) throw new Error(t('Il file supera il limite di 20 MB.'));
    if (bytes[0] !== 80 || bytes[1] !== 75) throw new Error(t('Il file non è in formato .xlsx o .xlsm.'));
    let expanded = 0;
    const entries = fflate.unzipSync(bytes, { filter(entry) {
      expanded += entry.originalSize;
      if (entry.originalSize > 40 * 1024 * 1024 || expanded > maxExpanded) throw new Error(t('Il foglio è troppo grande per la memoria del browser.'));
      return true;
    } });
    const getXml = file => xml(entries[file], file);
    const rootParts = relations(getXml('_rels/.rels'));
    const bookPath = normalPath('', [...rootParts.values()].find(x => x.kind === 'officeDocument')?.target || 'xl/workbook.xml');
    const bookDoc = getXml(bookPath);
    if (!bookDoc) throw new Error(t('Cartella Excel non riconosciuta.'));
    const parts = relations(getXml(relFile(bookPath)));
    const byKind = kind => normalPath(bookPath, [...parts.values()].find(x => x.kind === kind && !x.external)?.target);
    const { styles, conditional } = readStyles(getXml(byKind('styles')), getXml(byKind('theme')));
    const strings = all(getXml(byKind('sharedStrings')), 'si').map(rich);
    const bookPr = first(bookDoc, 'workbookPr');
    const epoch = truth(bookPr?.getAttribute('date1904')) ? Date.UTC(1904,0,1) : Date.UTC(1899,11,30);
    const named = new Map(all(bookDoc, 'definedName').map(el => [el.getAttribute('name').toLowerCase(), plain(el)]));
    const entriesBySheet = new Map();
    const knownGids = new Map(Object.entries(config.gids || {}));
    const inferredGids = new Map();
    let inspectedLinkSheets = false;
    const sheets = all(first(bookDoc, 'sheets'), 'sheet').map(el => {
      const part = parts.get(relationId(el));
      const path = part?.kind === 'worksheet' && !part.external ? normalPath(bookPath, part.target) : '';
      return { name: el.getAttribute('name'), hidden: /hidden/i.test(el.getAttribute('state') || ''), path };
    }).filter(el => el.path && entries[el.path]);
    if (!sheets.some(s => !s.hidden)) throw new Error(t('Il file non contiene fogli visibili.'));
    const trainingLayout = ['Personalizza','Tirata','Spinta','Calcoli'].every(name => sheets.some(item => item.name === name));
    const title = plain(first(getXml('docProps/core.xml'), 'title'));

    function jumpLink(target, fallback) {
      const addressText = q(target);
      const params = googleLinkParams(addressText, config.sourceId);
      if (params?.has('gid') || params?.has('range')) {
        const gid = params.get('gid');
        const possible = inferredGids.get(gid);
        const name = gid == null ? fallback : knownGids.get(gid) || (possible?.size === 1 ? [...possible][0] : null);
        const range = params.get('range') || 'A1';
        const pos = asTarget(range, name);
        if (pos?.sheet && sheets.some(item => item.name === pos.sheet)) return { internal: pos };
        return { missing: true };
      }
      return safeLink(addressText, fallback);
    }

    function resolveLink(target, fallback, saved) {
      let next = jumpLink(target, fallback);
      if (next?.missing && saved?.internal) return saved;
      if (next?.missing && !knownGids.size && !inspectedLinkSheets) {
        inspectedLinkSheets = true;
        for (const item of sheets) sheet(item.name);
        next = jumpLink(target, fallback);
      }
      return next || saved;
    }

    function parseCharts(doc, path, links) {
      const defaultHeight = Number(first(doc, 'sheetFormatPr')?.getAttribute('defaultRowHeight')) || 15;
      const readCache = (part, kind) => {
        const ref = first(part, kind + 'Ref');
        const cached = first(part, kind + 'Cache') || first(part, kind + 'Lit');
        const values = [];
        for (const point of all(cached, 'pt')) {
          const i = Number(point.getAttribute('idx'));
          const value = plain(child(point,'v'));
          if (i >= 0 && i < 1000 && value !== '') {
            values[i] = kind === 'num' ? Number(value) : value;
          }
        }
        return { range: plain(child(ref,'f')), values };
      };
      const charts = [];
      for (const drawing of all(doc, 'drawing')) {
        const link = links.get(relationId(drawing));
        if (!link || link.external) continue;
        const drawPath = normalPath(path, link.target), graphic = getXml(drawPath);
        const drawRels = relations(getXml(relFile(drawPath)));
        for (const element of all(graphic,'chart')) {
          const relation = drawRels.get(relationId(element));
          if (!relation || relation.external) continue;
          let anchor = element;
          while (anchor?.parentElement && !/CellAnchor$/.test(anchor.localName)) anchor = anchor.parentElement;
          const from = child(anchor, 'from'), to = child(anchor, 'to');
          const row = Number(plain(child(from, 'row'))) + 1;
          const height = Number(child(anchor, 'ext')?.getAttribute('cy')) / 9525;
          const end = to ? Number(plain(child(to, 'row'))) + 1 :
            row + (height > 0 ? Math.ceil(height / (defaultHeight * 4/3)) : 0);
          const chart = first(getXml(normalPath(drawPath, relation.target)), 'chart');
          if (!chart) continue;
          const heading = all(child(chart, 'title'), 't').map(plain).join('') || t('Grafico');
          const plot = child(chart, 'plotArea');
          const series = Array.from(plot?.children || []).filter(part => ['lineChart','barChart'].includes(part.localName))
            .flatMap(part => all(part,'ser').map(line => {
              const label = child(line, 'tx'), categories = child(line, 'cat');
              const color = baseColor(first(child(line,'spPr'), 'srgbClr')?.getAttribute('val'));
              return { type: part.localName === 'barChart' ? 'bar' : 'line', color,
                label: plain(child(label,'v')) || plain(first(first(label,'strCache'),'v')),
                labelRange: plain(first(child(label,'strRef'),'f')),
                categories: readCache(categories, first(categories, 'strRef') || first(categories, 'strLit') ? 'str' : 'num'),
                data: readCache(child(line,'val'), 'num') };
            }));
          charts.push({ row, end: Math.max(row, end), heading, series });
        }
      }
      return charts;
    }

    function inspect(item) {
      const doc = getXml(item.path);
      if (!doc) throw new Error(t('Foglio illeggibile.'));
      const links = relations(getXml(relFile(item.path)));
      const charts = parseCharts(doc, item.path, links);
      const cells = new Map(), rows = new Map(), rowNodes = new Map();
      const rules = readRules(doc);
      const coloring = conditionalRules(doc, conditional);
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
          const text = plain(expression);
          const link = formulaLink(text, item.name, jumpLink) || (typeof value === 'string' && /^(https?:\/\/|mailto:|tel:)/i.test(value) ? jumpLink(value, item.name) : null);
          if (value === '' && !style.fill && !formula && !link) continue;
          const cell = { ...pos, value, style, formula, link, type, linkFormula: /\bHYPERLINK\s*\(/i.test(text) ? text : null };
          cells.set(pos.name, cell);
          if (style.fill) fills.set(style.fill, (fills.get(style.fill) || 0) + 1);
        }
      }
      for (const el of all(doc, 'hyperlink')) {
        const pos = address(el.getAttribute('ref')?.split(':')[0]);
        if (!pos) continue;
        const location = el.getAttribute('location'), relationship = links.get(relationId(el));
        const internal = !relationship?.external && location && asTarget(location, item.name);
        const link = internal ? { internal } : jumpLink(relationship?.target || location, item.name);
        if (!link) continue;
        const cell = cells.get(pos.name) || { ...pos, value: el.getAttribute('display') || location || relationship?.target, style: {}, type: 's' };
        cells.set(pos.name, { ...cell, link });
        if (internal && cell.linkFormula) {
          const guesses = [...cell.linkFormula.matchAll(/#gid=(\d+)&range=(\$?[A-Z]{1,3}\$?\d+)/gi)]
            .filter(m => address(m[2])?.name === internal.name);
          const unique = new Set(guesses.map(m => m[1]));
          if (unique.size === 1) {
            const gid = guesses[0][1], names = inferredGids.get(gid) || new Set();
            names.add(internal.sheet); inferredGids.set(gid, names);
          }
        }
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
        const label = cell.col > 1 ? cells.get(colName(cell.col-1)+cell.row) : null;
        if (yellow(cell.style.fill) && label && !label.formula && !label.link) cell.inputLabel = inputLabel(label.value);
        cell.placeholder = trainingLayout && inactiveFill('',cell.style.fill);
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
      return { ...item, doc, rows, rowNodes, cells, merges, locked, columns, fills, maxCol, maxRow, coloring, charts };
    }
    function sheet(name) {
      const item = sheets.find(item => item.name.toLowerCase() === name?.toLowerCase());
      if (!item) return null;
      if (!entriesBySheet.has(item.name)) entriesBySheet.set(item.name, inspect(item));
      return entriesBySheet.get(item.name);
    }
    function reference(input, active, pos, anchor, current, relative = false, skipErrors = false) {
      const m = /^(?:(?:'((?:[^']|'')+)'|([^!]+))!)?(\$?[A-Z]{1,3}\$?\d+)(?::(\$?[A-Z]{1,3}\$?\d+))?$/i.exec(q(input));
      if (!m) throw new Error(t('Riferimento Excel non supportato'));
      const target = m[1] || m[2] ? sheet((m[1] || m[2]).replace(/''/g, "'")) : active;
      if (!target) throw new Error(t('Foglio di destinazione non disponibile'));
      function resolve(value) {
        const [_, col, row] = /^(\$?[A-Z]{1,3})(\$?\d+)$/i.exec(value);
        const parsed = address(value);
        if (!parsed) throw new Error(t('Cella inesistente'));
        return {
          col: parsed.col + (relative && !col.startsWith('$') ? pos.col - anchor.col : 0),
          row: parsed.row + (relative && !row.startsWith('$') ? pos.row - anchor.row : 0)
        };
      }
      const a = resolve(m[3]), b = m[4] && resolve(m[4]);
      const value = (row, col) => {
        const key = colName(col) + row, cell = target.cells.get(key);
        const latest = current?.(target.name, key);
        if (latest !== undefined) return latest;
        if (cell?.type === 'e') {
          if (skipErrors) return '';
          throw new Error(t('Valore di errore nel foglio'));
        }
        return cell?.value ?? '';
      };
      if (a.row < 1 || a.col < 1 || a.row > 1048576 || a.col > 16384) throw new Error(t('Riferimento fuori dal foglio'));
      if (!b) return value(a.row, a.col);
      if (b.row < a.row || b.col < a.col || (b.row - a.row + 1) * (b.col - a.col + 1) > 4000) {
        throw new Error(t('Intervallo Excel troppo esteso'));
      }
      return Array.from({ length:b.row-a.row+1 }, (_,i) =>
        Array.from({ length:b.col-a.col+1 }, (_,j) => value(a.row+i, a.col+j)));
    }
    function formulaResult(formula, active, pos, anchor, current) {
      return Expressions?.run(formula, {
        row: pos.row, col: pos.col, reference: (input, relative) => reference(input, active, pos, anchor, current, relative)
      });
    }
    function conditionalMatch(rule, active, pos, current) {
      const test = formulaResult(rule.formulas[0], active, pos, rule.anchor, current);
      if (rule.type === 'expression') return Expressions.condition(test);
      if (rule.type !== 'cellIs' || test === undefined) return false;
      const value = current?.(active.name, pos.name) ?? pos.value;
      const compare = Expressions.compare(value, test);
      switch (rule.operator) {
        case 'greaterThan': return compare > 0;
        case 'lessThan': return compare < 0;
        case 'greaterThanOrEqual': return compare >= 0;
        case 'lessThanOrEqual': return compare <= 0;
        case 'notEqual': return compare !== 0;
        case 'equal': return compare === 0;
        default: {
          const end = formulaResult(rule.formulas[1], active, pos, rule.anchor, current);
          if (end === undefined) return false;
          const between = compare >= 0 && Expressions.compare(value, end) <= 0;
          return rule.operator === 'notBetween' ? !between : between;
        }
      }
    }
    function present(active, cell, current) {
      if (!cell) return null;
      let style = cell.style, link = cell.link;
      if (Expressions && active.coloring) {
        const { byRow, large } = active.coloring;
        if (byRow.has(cell.row) || large.length) {
          const overlay = {};
          const rules = (byRow.get(cell.row) || []).concat(large).filter(rule => rule.ranges.some(range => contains(range, cell)))
            .sort((a,b) => a.priority - b.priority);
          for (const rule of rules) {
            if (!conditionalMatch(rule, active, cell, current)) continue;
            for (const [key,value] of Object.entries(rule.style)) if (!(key in overlay)) overlay[key] = value;
            if (rule.stop) break;
          }
          if (Object.keys(overlay).length) style = { ...style, ...overlay };
        }
        if ((!link || link.missing) && cell.linkFormula) {
          const result = formulaResult(cell.linkFormula, active, cell, cell, current);
          if (result?.link) link = resolveLink(result.link, active.name, link);
        }
      }
      const inactive = disabledFill(cell,style.fill);
      return style === cell.style && link === cell.link && !inactive ? cell : { ...cell,style,link,inactive };
    }
    function rangeValues(active, range, current) {
      try { return [reference(range, active, { col:1, row:1 }, { col:1, row:1 }, current, false, true)].flat(2); }
      catch { return []; }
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
      if (typeof value === 'boolean') return value ? t('VERO') : t('FALSO');
      if (typeof value !== 'number') return String(value);
      if (cell?.style.date) {
        const day = serialDate(value);
        if (Number.isFinite(day.valueOf())) return dateFormat.format(day);
      }
      if (cell?.style.time) {
        const day = serialDate(value);
        if (Number.isFinite(day.valueOf())) return day.toISOString().slice(11, 16);
      }
      let formatter = numberFormat;
      if (cell?.style.numeric) {
        const key = JSON.stringify(cell.style.numeric);
        if (!numberStyles.has(key)) numberStyles.set(key,new Intl.NumberFormat(formatLocale,cell.style.numeric));
        formatter = numberStyles.get(key);
      }
      if (cell?.style.percent) return formatter.format(value * 100) + '%';
      return formatter.format(value);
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
          if (!original || original.formula || original.link || original.protected) throw new Error(t('La cella {cell} è protetta.',{cell:name}));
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
          if (child(el, 'f')) throw new Error(t('Una formula è stata bloccata.'));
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
    return { title, sheets, sheet, options, display, serialDate, dateValue, exportBook, present, rangeValues, resolveLink };
  }

  function disabledFill(cell, effective) {
    return inactiveFill(cell.style.fill,effective) || cell.placeholder && inactiveFill('',effective);
  }
  function editable(cell, rule) {
    if (!cell || cell.formula || cell.link || cell.protected || cell.inactive) return false;
    const type = cell.rule?.condition?.type || cell.rule?.type;
    const validated = !!type && type.toLowerCase() !== 'any';
    if (rule.mode === 'auto' || rule.mode === 'yellow') return validated || cell.style.locked === false || !!cell.inputLabel;
    if (rule.mode === 'color') return !!rule.color && cell.style.fill === rule.color;
    if (rule.mode === 'validation') return validated;
    return false;
  }
  function includesRange(rule, value) {
    if (!rule.operator) return true;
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
  window.QuadroBook = { open, address, colName, sheetUrl, asTarget, editable, yellow, dark, inactiveFill, disabledFill, inputLabel, includesRange, maxFile };
})();
