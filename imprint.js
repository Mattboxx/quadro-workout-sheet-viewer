(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SchedaImprint = api;
})(globalThis, function () {
  'use strict';
  const format = 'gymplan/1';
  const schemaVersion = 1;
  const dayNames = ['Tirata', 'Gambe A', 'Spinta', 'Gambe B', 'Spalle (fac.)'];
  const titles = ['Calcoli', 'Personalizza', 'Monitoraggio', 'Recupero', 'Cardio', 'Tempi', 'Volumi', 'Massimali', 'Rinnovo'];
  const order = {
    'Tirata': ['Trazioni zavorrate', 'Rematore bilanciere', 'Trazioni · back-off', 'Rematore supportato', 'Alzate posteriori', 'Alzate laterali', 'Curl bicipiti', 'Avambracci', 'Addome ai cavi'],
    'Gambe A': ['Bulgarian squat multipower', 'Hip thrust', 'Leg curl seduto', 'Leg extension', 'Iperestensioni 45°', 'Calf raise in piedi'],
    'Spinta': ['Panca piana', 'Panca · back-off', 'Dips zavorrate', 'Panca inclinata', 'Alzate laterali', 'Pushdown tricipiti', 'Curl ai cavi', 'Dragon flag', 'Addome ai cavi'],
    'Gambe B': ['RDL bilanciere', 'Leg extension', 'Leg curl seduto', 'Adductor machine', 'Abductor machine', 'Calf raise seduto'],
    'Spalle (fac.)': ['Military press multipower', 'Military · back-off', 'Alzate posteriori']
  };
  const alternates = {
    Croci: 'Croci ai cavi', Rotella: 'Rotella in ginocchio', 'Crunch peso': 'Crunch seduto con peso', Sbarra: 'Crunch alla sbarra'
  };
  const id = name => name === 'Spalle (fac.)' ? 'spalle' : slug(name);
  const groupKey = (day, name) => day + '\u0000' + name;
  const ref = (sheet, cell) => "'" + sheet.replace(/'/g, "''") + "'!" + cell.replace(/\$/g, '').toUpperCase();
  const at = (col, row) => col + row;
  function slug(value) { return String(value).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x'; }
  function number(value) {
    if (value === '' || value == null || typeof value === 'boolean' || !Number.isFinite(Number(value))) return null;
    return Number(Number(value).toFixed(6));
  }
  function columnNo(letters) { return [...letters].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0); }
  function columnName(n) {
    let result = '';
    while (n > 0) { n--; result = String.fromCharCode(65 + n % 26) + result; n = Math.floor(n / 26); }
    return result;
  }
  function parseRef(address) {
    const parts = /^(?:'((?:[^']|'')+)'|([^!]+))!\$?([A-Z]+)\$?(\d+)/i.exec(address);
    if (!parts) return null;
    return { sheet: (parts[1] ?? parts[2]).replace(/''/g, "'"), col: columnNo(parts[3].toUpperCase()), row: Number(parts[4]) };
  }
  function addr(sheet, row, col) { return ref(sheet, at(columnName(col), row)); }
  function references(formula) {
    if (!formula) return [];
    // Skip double-quoted string literals, which can contain formula-looking text.
    const tokens = String(formula).matchAll(/"(?:[^"]|"")*"|('(?:[^']|'')+'|[\p{L}\p{N}_]+)!\$?([A-Z]{1,3})\$?(\d+)\b/gu);
    const found = new Set();
    for (const token of tokens) {
      if (token[1]) found.add(ref(token[1].replace(/^'|'$/g, '').replace(/''/g, "'"), token[2] + token[3]));
    }
    return [...found];
  }
  function pickRef(formula, sheet, col) {
    const candidates = references(formula).filter(address => {
      const p = parseRef(address);
      return p.sheet === sheet && (!col || p.col === columnNo(col));
    });
    return candidates.length === 1 ? candidates[0] : null;
  }

  function fromGrid(result) {
    const cells = new Map(), areas = new Set(), rowIndex = new Map();
    for (const sheet of result.sheets || []) {
      const name = sheet.properties.title;
      areas.add(name);
      for (const block of sheet.data || []) (block.rowData || []).forEach((row, i) => {
        (row.values || []).forEach((cell, j) => {
          if (!Object.keys(cell).length) return;
          const y = (block.startRow || 0) + i + 1;
          const x = (block.startColumn || 0) + j + 1;
          cells.set(addr(name, y, x), cell);
          const key = name + '\u0000' + x;
          if (!rowIndex.has(key)) rowIndex.set(key, new Set());
          rowIndex.get(key).add(y);
        });
      });
    }
    return {
      cells, areas, properties: result.properties || {},
      value: (sheet, cell) => entered(cells.get(ref(sheet, cell))?.effectiveValue),
      formula: (sheet, cell) => cells.get(ref(sheet, cell))?.userEnteredValue?.formulaValue || '',
      rowNumbers(sheet, column) {
        return [...(rowIndex.get(sheet + '\u0000' + columnNo(column)) || [])].sort((a, b) => a - b);
      }
    };
  }
  function entered(value) { return value?.numberValue ?? value?.stringValue ?? value?.boolValue ?? null; }
  function gridRanges(metadata) {
    const sheets = new Map(metadata.sheets.map(s => [s.properties.title, s.properties.gridProperties]));
    const specs = {
      Personalizza: ['F', 260], Monitoraggio: ['D', 420], Recupero: ['J', 120],
      Cardio: ['D', 420], Tempi: ['M', 480], Volumi: ['K', 700], Massimali: ['D', 60], Rinnovo: ['B', 70]
    };
    for (const day of dayNames) specs[day] = ['D', 5200];
    const bounds = Object.entries(specs).filter(([sheet]) => sheets.has(sheet)).map(([sheet, [to, n]]) => {
      const grid = sheets.get(sheet);
      return ref(sheet, 'A1') + ':' + columnName(Math.min(grid.columnCount, columnNo(to))) + Math.min(n, grid.rowCount);
    });
    const calc = sheets.get('Calcoli');
    if (calc) for (const [from, to] of [['A', 'K'], ['M', 'U'], ['W', 'W'], ['AR', 'AT'], ['BB', 'BB'], ['BH', 'BL']]) {
      if (columnNo(from) <= calc.columnCount)
        bounds.push(ref('Calcoli', from + '1') + ':' + columnName(Math.min(calc.columnCount, columnNo(to))) + Math.min(calc.rowCount, 5000));
    }
    return bounds;
  }
  function compress(per, weeks) {
    const out = {};
    for (let from = 1; from <= weeks;) {
      const current = per[from], key = JSON.stringify(current);
      let end = from;
      while (end < weeks && JSON.stringify(per[end + 1]) === key) end++;
      if (current != null) out[from === end ? String(from) : from + '-' + end] = current;
      from = end + 1;
    }
    return out;
  }
  function asDate(value) {
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    if (typeof value !== 'number' || value < 1) return null;
    const date = new Date(Date.UTC(1899, 11, 30) + Math.floor(value) * 86400000);
    return Number.isNaN(date.valueOf()) ? null : date.toISOString().slice(0, 10);
  }
  function dateSerial(iso) { return (Date.parse(iso + 'T00:00:00Z') - Date.UTC(1899, 11, 30)) / 86400000; }

  function imprint(grid) {
    for (const sheet of [...dayNames.slice(0, 4), ...titles.slice(0, 7)]) {
      if (!grid.areas.has(sheet)) throw new Error('Struttura non riconosciuta. Manca il foglio «' + sheet + '».');
    }
    const calc = (row, col) => grid.value('Calcoli', at(col, row));
    const formula = (row, col) => grid.formula('Calcoli', at(col, row));
    const get = (sheet, col, row) => grid.value(sheet, at(col, row));
    const groups = new Map();
    let weeks = 0;
    for (const row of grid.rowNumbers('Calcoli', 'A')) {
      const w = number(calc(row, 'A')), day = calc(row, 'B'), name = calc(row, 'C');
      if (!Number.isInteger(w) || w < 1 || typeof name !== 'string' || typeof day !== 'string') continue;
      const key = groupKey(day, name);
      const members = groups.get(key) || new Map();
      if (members.has(w)) throw new Error('Due righe di calcolo per ' + name + ' nella settimana ' + w + '.');
      members.set(w, row);
      groups.set(key, members);
      weeks = Math.max(weeks, w);
    }
    if (!weeks || weeks > 96) throw new Error('Nessuna settimana valida in Calcoli.');
    const byWeek = (day, name) => groups.get(groupKey(day, name)) || new Map();
    const weekList = Array.from({ length: weeks }, (_, i) => i + 1);
    const from = (sheet, col, match) => grid.rowNumbers(sheet, col).find(row => match(get(sheet, col, row), row));
    const match = (sheet, col, label) => from(sheet, col, value => slug(value) === slug(label) && value != null);

    const cardioRows = {};
    const monitorRows = {};
    let current = 0;
    for (const row of grid.rowNumbers('Cardio', 'A')) {
      const label = String(get('Cardio', 'A', row) || '');
      if (/^sett\.?\s*\d+/i.test(label)) current = Number(label.match(/\d+/)?.[0]);
      if (!current) continue;
      if (label === 'Dopo Tirata' || label === 'Dopo Spinta' || label === 'Camminata') {
        (cardioRows[current] ||= {})[label] = row;
      }
    }
    for (const row of grid.rowNumbers('Monitoraggio', 'A')) {
      const label = String(get('Monitoraggio', 'A', row) || '');
      const heading = /^settimana\s+(\d+)/i.exec(label);
      if (heading) current = Number(heading[1]);
      if (/^(Peso 7 giorni|Vita \(cm\)|Braccio \(cm\)|Note)$/.test(label) && current)
        (monitorRows[current] ||= {})[label] = row;
    }
    const recoveryRows = new Map();
    for (const row of grid.rowNumbers('Recupero', 'A')) {
      const w = number(get('Recupero', 'A', row));
      if (w != null && w > 0) recoveryRows.set(w, row);
    }
    function cardioTarget(label, week) {
      const target = number(get('Cardio', 'B', cardioRows[week]?.[label]));
      return target != null && get('Recupero', 'J', recoveryRows.get(week)) === 'Scarico' ? Math.round(target / 0.8) : target;
    }
    function minutes(target, week) { return { minutes: cardioTarget(target, week) }; }
    const muscleNames = [], muscleRules = new Map(), notes = new Map();
    const split = value => String(value || '').split(',').map(x => x.trim()).filter(Boolean);
    for (const row of grid.rowNumbers('Volumi', 'B')) {
      const muscle = get('Volumi', 'B', row);
      if (number(get('Volumi', 'A', row)) === 1 && muscle && !muscleNames.includes(muscle)) muscleNames.push(muscle);
    }
    for (const row of grid.rowNumbers('Volumi', 'H')) {
      const day = get('Volumi', 'H', row), name = get('Volumi', 'I', row);
      if (dayNames.includes(day) && typeof name === 'string') muscleRules.set(groupKey(day, name), {
        direct: split(get('Volumi', 'J', row)), indirect: split(get('Volumi', 'K', row))
      });
    }
    for (const row of grid.rowNumbers('Personalizza', 'A').filter(row => row < 70)) {
      const day = get('Personalizza', 'A', row), name = get('Personalizza', 'B', row), note = get('Personalizza', 'E', row);
      if (day && name && note) notes.set(groupKey(day, name), String(note));
    }
    const sessionName = name => name === 'Spalle (fac.)' ? 'Spalle' : name;
    function planOf(day, name, setOverride) {
      return compress(Object.fromEntries([...byWeek(day, name)].map(([week, row]) => [week, {
        sets: /^=\s*0\s*$/.test(formula(row, 'W')) ? 0 : setOverride ?? number(calc(row, 'E')) ?? 0,
        reps: (number(calc(row, 'F')) ?? 'None') + '-' + (number(calc(row, 'G')) ?? 'None'),
        rir: number(calc(row, 'H')), rest: number(calc(row, 'I')),
        secPerSet: number(calc(row, 'AS')), transition: number(calc(row, 'AT'))
      }])), weeks);
    }
    const variantNames = {
      'Alzate posteriori': ['Manubri', 'Cavi'], 'Alzate laterali': ['Manubri', 'Cavi'], 'Panca inclinata': ['Manubri', 'Macchina']
    };
    function itemFor(day, name) {
      const row = byWeek(day, name).values().next().value;
      const group = calc(row, 'D');
      const item = {
        id: slug(name), name, type: 'lift', progression: 'rir',
        increment: number(calc(row, 'J')), rest: number(calc(row, 'I')),
        secPerSet: number(calc(row, 'AS')), transition: number(calc(row, 'AT')), restMax: number(calc(row, 'AR')),
        weeks: planOf(day, name, name === 'Panca inclinata' ? 2 : undefined),
        muscles: muscleRules.get(groupKey(day === 'Spalle (fac.)' ? 'Spinta' : day, name)) || muscleRules.get(groupKey(day, name)) || { direct: [], indirect: [] },
        note: notes.get(groupKey(sessionName(day), day === 'Spinta' && name === 'Alzate laterali' ? 'Laterali · manubri' : name)) || ''
      };
      if (group === 'power' && /Trazioni|Dips/.test(name) || name === 'Trazioni · back-off') item.load = 'added';
      if (group === 'calf' || /Calf/.test(name)) item.bonus = true;
      if (name.includes('back-off')) {
        item.backoffOf = { 'Trazioni · back-off': 'trazioni-zavorrate', 'Panca · back-off': 'panca-piana', 'Military · back-off': 'military-press-multipower' }[name];
        item.note = day === 'Spalle (fac.)' ? 'Stesso attrezzo delle serie principali.' : 'Stessa variante delle serie pesanti.';
      }
      if (variantNames[name] && (day !== 'Spinta' || name === 'Panca inclinata'))
        item.variants = variantNames[name].map((n, i) => i ? { name: n, track: true } : { name: n });
      if (name === 'Panca inclinata') item.activeWhen = { option: 'panca-inclinata', sets: 2,
        weeks: { No: '', 'Solo ipertrofia': '5-8,13-16', 'Tutti i blocchi': '1-' + weeks } };
      if (name === 'Dips zavorrate' && byWeek(day, alternates.Croci).size) item.variants = [
        { name: 'Dips' }, { name: 'Croci', track: true, weeks: planOf(day, alternates.Croci), load: 'external', increment: 2.5 }
      ];
      if (name === 'Dragon flag') Object.assign(item, { progression: 'levels', load: 'none', levels: ['1 gamba', '2 gambe'],
        note: 'Cambia leva: 1 gamba è la più facile. Solo ripetizioni pulite.' });
      if (name === 'Addome ai cavi') {
        item.track = 'addome-ai-cavi';
        item.variants = [{ name: 'Circuito' }, { name: 'Solo cavo' }];
        item.note = day === 'Tirata' ? 'Solo ripetizioni tecnicamente pulite.' : 'Regola il carico in base al controllo.';
        if (day === 'Tirata') item.flag = { name: 'Dragon flag', reps: '1-15', variant: 'Circuito', muscles: { direct: ['addome'] } };
        if (day === 'Spinta') for (const option of ['Rotella', 'Crunch peso', 'Sbarra']) {
          if (!byWeek(day, alternates[option]).size) continue;
          item.variants.push({ name: option, track: true, weeks: planOf(day, alternates[option]),
            ...(option === 'Crunch peso' ? { increment: 2.5 } : { load: 'none' }) });
        }
      }
      if (day === 'Spalle (fac.)') {
        if (/Military/.test(name)) item.placement = 'military';
        else if (name === 'Alzate posteriori') Object.assign(item, { progression: 'none', note: 'Circuito · stazione 2. Un set per giro.' });
      }
      return item;
    }
    const sessions = dayNames.filter(day => grid.areas.has(day)).map(day => {
      const names = new Set(order[day].filter(name => byWeek(day, name).size));
      for (const key of groups.keys()) {
        const [d, name] = key.split('\u0000');
        if (d === day && !(d === 'Spinta' && (Object.values(alternates).includes(name) || name === 'Military press multipower')))
          names.add(name);
      }
      const items = [...names].map(name => itemFor(day, name));
      const label = 'Dopo ' + day;
      if (weekList.some(w => cardioRows[w]?.[label])) items.push({ id: 'cyclette', name: 'Cyclette', type: 'minutes', cardio: true,
        weeks: compress(Object.fromEntries(weekList.map(w => [w, minutes(label, w)])), weeks) });
      return { id: id(day), name: sessionName(day), ...(day === 'Spalle (fac.)' ? { optional: true } : {}), items };
    });
    const blockPerWeek = {};
    for (const [w, row] of byWeek('Tirata', 'Trazioni zavorrate')) {
      const marker = parseRef(pickRef(formula(row, 'U'), 'Tirata') || '');
      const header = marker ? get('Tirata', 'A', marker.row - 1) : '';
      const name = String(header || '').split('·')[1]?.trim() || '';
      blockPerWeek[w] = { name: w <= 4 && (!name || name === 'SCARICO') ? 'Base e calibrazione' : name };
    }
    const program = {
      format, name: 'Forza e massa · ' + weeks + ' settimane',
      description: 'Quattro sedute (Tirata, Gambe A, Spinta, Gambe B) più Spalle facoltativa. Kg guida dall\'e1RM con RIR, blocchi di 4 settimane, scarico automatico, cyclette a fine Tirata e Spinta.',
      weeks, blockWeeks: 4, unit: 'kg',
      deload: { rir: 4, setsFactor: 0.5, loadDrop: 0.12, restCut: 30, restMin: 90, cardioFactor: 0.8,
        auto: { fromWeek: 3, minComparable: 4, minSessions: 2, minDeclines: 2 }, checkEvery: 4 },
      bonus: { option: 'polpacci', value: 'Sì', sets: 1 },
      time: { warmup: 12, secPerSet: 50, transition: 110, restMax: 300, warnMinutes: 90 },
      options: [
        { id: 'panca-inclinata', label: 'Panca inclinata', choices: ['No', 'Solo ipertrofia', 'Tutti i blocchi'], default: 'No',
          help: 'No = spenta. Solo ipertrofia = settimane 5–8 e 13–16. Tutti i blocchi = sempre.' },
        { id: 'polpacci', label: 'Polpacci +2 serie', choices: ['Sì', 'No'], default: 'Sì',
          help: 'Una serie in più per seduta ai polpacci dopo due settimane affidabili, con recupero e sonno buoni.' }],
      choices: [{ id: 'military', label: 'Military', options: ['5ª seduta', 'In Spinta', 'Saltata'], default: '5ª seduta',
        host: 'spinta', hostChoice: 'In Spinta', skip: 'Saltata' }],
      metrics: [
        { id: 'peso', label: 'Peso medio 7 giorni', unit: 'kg', min: 30, max: 350, role: 'bodyweight',
          growthMin: 0.001, growthMax: 0.0025, carryWeeks: 3, after: ['gambe-a', 'gambe-b'] },
        { id: 'recupero', label: 'Recupero', scale: [1, 5], role: 'recovery', after: ['gambe-a', 'gambe-b'] },
        { id: 'sonno', label: 'Sonno', scale: [1, 5], role: 'sleep', after: ['gambe-a', 'gambe-b'] },
        { id: 'camminata', label: 'Camminata', unit: 'min', min: 0, max: 300, target: cardioTarget('Camminata', 1), cardio: true, when: 'weekComplete',
          targets: Object.fromEntries(Object.entries(compress(Object.fromEntries(weekList.map(w => [w, minutes('Camminata', w)])), weeks)).map(([key, value]) => [key, value.minutes])) },
        { id: 'vita', label: 'Vita', unit: 'cm', optional: true },
        { id: 'braccio', label: 'Braccio', unit: 'cm', optional: true },
        { id: 'note', label: 'Note', text: true, optional: true }],
      muscles: muscleNames, blocks: Object.entries(compress(blockPerWeek, weeks)).sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
        .map(([range, value]) => ({ weeks: range, name: value.name })), sessions
    };
    return { program, ...inputs(grid, program, groups, cardioRows, monitorRows, recoveryRows) };
  }

  function inputs(grid, program, groups, cardioRows, monitorRows, recoveryRows) {
    const fields = [], outputs = [], settings = new Set();
    const calcRef = (row, col, sheet, targetCol) => pickRef(grid.formula('Calcoli', at(col, row)), sheet, targetCol);
    const v = (sheet, cell) => grid.value(sheet, cell);
    const f = (sheet, cell) => grid.formula(sheet, cell);
    const seek = (sheet, label, col = 'A') => grid.rowNumbers(sheet, col).find(row =>
      typeof v(sheet, at(col, row)) === 'string' && slug(v(sheet, at(col, row))) === slug(label));
    const insert = (path, address, kind = 'n', meta = {}) => {
      if (!address) return;
      const key = JSON.stringify([path, meta.variant || '', meta.host || '']);
      if (settings.has(key)) return;
      settings.add(key);
      fields.push({ path, ref: address, kind, writable: !!grid.cells.get(address)?.dataValidation?.condition
        && !grid.cells.get(address)?.userEnteredValue?.formulaValue, ...meta });
    };
    const addAt = (path, sheet, col, row, kind, meta) => {
      if (row && grid.areas.has(sheet)) insert(path, ref(sheet, at(col, row)), kind, meta);
    };
    const start = (w, session) => ['logs', w + ':' + session];
    const stat = (...keys) => ['settings', ...keys];
    const sessHost = w => ['choices', String(w), 'military'];
    const sessionEnd = new Map();
    const itemIndex = new Map(program.sessions.flatMap(s => s.items.map(item => [groupKey(s.id, item.name), item])));
    const savedConfig = new Set();
    for (const [key, rows] of groups) {
      const [day, name] = key.split('\u0000');
      const realSid = id(day);
      const vName = Object.entries(alternates).find(([, label]) => label === name)?.[0];
      const logicalName = vName === 'Croci' ? 'Dips zavorrate' : vName ? 'Addome ai cavi' : name;
      const host = day === 'Spinta' && /^Military/.test(name) ? 'In Spinta' : /^Military/.test(name) && realSid === 'spalle' ? '5ª seduta' : '';
      const sid = host === 'In Spinta' ? 'spalle' : realSid;
      const item = itemIndex.get(groupKey(sid, logicalName));
      if (!item) continue;
      for (const [week, row] of rows) {
        const path = [...start(week, sid), 'items', item.id];
        const meta = { week, session: sid, item: item.id, ...(vName ? { variant: vName } : {}), ...(host ? { host } : {}) };
        const skip = calcRef(row, 'U', day);
        if (skip) {
          insert([...start(week, realSid), 'skipped'], skip, 'skip', { week, session: realSid });
          sessionEnd.set(week + ':' + realSid, skip);
        }
        const add = (name, col, kind = 'n') => insert([...path, name], calcRef(row, col, day), kind, meta);
        if (item.load !== 'none') add('load', 'M');
        add('rir', 'N'); add('effort', 'O', 's'); add('tech', 'P', 's'); add('state', 'BB', 's');
        [...'QRST'].forEach((col, i) => insert([...path, 'reps', i], calcRef(row, col, day), 'n', meta));
        if (item.levels) add('level', 'BJ', 's');
        if (item.flag) add('flagReps', 'BK');
        if (item.variants && !vName) {
          add('variant', 'BH', 's');
          if (name === 'Dips zavorrate' || (day === 'Spinta' && name === 'Addome ai cavi')) {
            const names = item.variants.map(x => x.name);
            const isChoice = address => {
              const p = parseRef(address);
              if (p.sheet !== day || p.col !== 4) return false;
              const validation = grid.cells.get(address)?.dataValidation?.condition;
              const values = validation?.values?.map(val => val.userEnteredValue) || [];
              return values.filter(val => names.includes(val)).length > 1;
            };
            const candidates = new Set();
            for (const column of ['W', 'E', 'BJ', 'BL']) {
              references(f('Calcoli', at(column, row))).filter(isChoice).forEach(address => candidates.add(address));
            }
            if (!candidates.size) {
              const first = parseRef(calcRef(row, 'M', day) || '');
              const last = parseRef(calcRef(row, 'BB', day) || '');
              if (first && last && last.row - first.row <= 12) {
                for (let r = first.row; r <= last.row; r++) {
                  const address = ref(day, 'D' + r);
                  if (isChoice(address)) candidates.add(address);
                }
              }
            }
            if (candidates.size === 1) insert([...path, 'variant'], [...candidates][0], 's', meta);
          }
        }
        outputs.push({ ...meta, sheet: 'Calcoli', row });
        if (!savedConfig.has(key)) {
          savedConfig.add(key);
          const track = vName ? (item.track || sid + '/' + item.id) + '#' + slug(vName) : item.track || sid + '/' + item.id;
          const resolveTrack = (kind, c, target) => insert(stat(kind, track), calcRef(row, c, 'Personalizza', target));
          resolveTrack('starts', 'K', 'C'); resolveTrack('increments', 'J', 'D'); resolveTrack('e1rm', 'K', 'F');
          // Valore di partenza quando la cella dei kg è vuota (es. «=SE(Personalizza!C98="";0;…)» per gli esercizi a corpo libero).
          const fallback = /IF\(\s*Personalizza!\$?C\$?\d+\s*=\s*""\s*[;,]\s*(-?\d+(?:[.,]\d+)?)\s*[;,]/i.exec(f('Calcoli', at('K', row)) || '');
          if (fallback && !vName && item.start == null) item.start = Number(fallback[1].replace(',', '.'));
        }
      }
    }
    // Discover the settings that are identified by labels rather than by a calculation reference.
    const p = 'Personalizza', mon = 'Monitoraggio';
    const configs = [
      ['startDate', 'Data inizio', 'B', 'date', ['Data di inizio', 'Data inizio ciclo']],
      ['firstWeek', 'Prima settimana', 'B', 'n', ['Numero prima settimana', 'Prima sett.']],
      ['goal', 'Obiettivo', 'B', 's', []]
    ];
    for (const [key, label, col, kind, aliases] of configs) {
      const row = [label, ...aliases].map(name => seek(p, name)).find(Boolean);
      addAt(stat(key), p, col, row, kind);
    }
    addAt(stat('height'), mon, 'D', seek(mon, 'Altezza cm', 'C'));
    addAt(stat('options', 'panca-inclinata'), p, 'B', seek(p, 'Panca inclinata'), 's');
    addAt(stat('options', 'polpacci'), p, 'B', seek(p, 'Polpacci +2 serie'), 's');
    const budgetHeader = seek(p, 'Budget minuti', 'B');
    if (budgetHeader) for (const day of dayNames.slice(0, 4)) {
      const row = grid.rowNumbers(p, 'A').find(r => r > budgetHeader && r <= budgetHeader + 8 && v(p, at('A', r)) === day);
      addAt(stat('budgets', id(day)), p, 'B', row);
    }
    const settingsLabels = [
      ['Back-off trazioni', 'tirata/trazioni-back-off'], ['Back-off panca', 'spinta/panca-back-off'],
      ['Posteriori · cavi', 'tirata/alzate-posteriori#cavi', 'Tirata'], ['Laterali · cavi', 'tirata/alzate-laterali#cavi', 'Tirata'],
      ['Inclinata · macchina', 'spinta/panca-inclinata#macchina'], ['Posteriori · cavi', 'spalle/alzate-posteriori#cavi', 'Spalle'],
      ['Croci ai cavi', 'spinta/dips-zavorrate#croci'], ['Alzate posteriori', 'spalle/alzate-posteriori', 'Spalle']
    ];
    for (const [label, track, group] of settingsLabels) {
      const row = grid.rowNumbers(p, 'B').find(r => slug(v(p, at('B', r))) === slug(label) && (!group || v(p, at('A', r)) === group));
      addAt(stat('starts', track), p, 'C', row);
      if (!label.startsWith('Back-off')) addAt(stat('increments', track), p, 'D', row);
    }
    for (const row of grid.rowNumbers(p, 'A')) {
      const label = [v(p, at('A', row)), v(p, at('B', row))].filter(Boolean).join(' ');
      if (/massimo|tetto|limite/i.test(label) && /addome|cavo/i.test(label)) {
        addAt(stat('caps', 'addome-ai-cavi'), p, 'C', row);
      }
    }
    addAt(stat('renewBw'), 'Rinnovo', 'B', seek('Rinnovo', 'Nuovo peso (kg)') || seek('Rinnovo', 'Peso ciclo nuovo'));
    for (const row of grid.rowNumbers('Massimali', 'A')) {
      const name = v('Massimali', at('A', row));
      const found = program.sessions.flatMap(s => s.items.map(it => ({ s, it })))
        .find(({ it }) => slug(it.name) === slug(name) || it.name === 'Military press multipower' && name === 'Military multipower');
      if (!found || row > 14) continue;
      const track = found.it.track || found.s.id + '/' + found.it.id;
      for (const [key, col] of [['load', 'B'], ['reps', 'C'], ['rir', 'D']])
        addAt(stat('refSets', track, key), 'Massimali', col, row);
      if (found.it.load === 'added') {
        const isPull = found.s.id === 'tirata', weightRow = seek('Massimali', isPull ? 'Peso · trazioni' : 'Peso · dips', isPull ? 'A' : 'C');
        addAt(stat('refSets', track, 'bw'), 'Massimali', isPull ? 'B' : 'D', weightRow);
      }
    }
    for (let w = 1; w <= program.weeks; w++) {
      const monitor = monitorRows[w] || {}, targets = cardioRows[w] || {};
      function record(key, sheet, col, row, kind) { addAt(['weekly', String(w), key], sheet, col, row, kind, { week: w }); }
      record('peso', mon, 'B', w === 1 ? seek(mon, 'Peso medio sett. 1') : monitor['Peso 7 giorni']);
      record('vita', mon, 'B', monitor['Vita (cm)']);
      record('braccio', mon, 'B', monitor['Braccio (cm)']);
      record('recupero', mon, 'D', monitor['Peso 7 giorni']);
      record('sonno', mon, 'D', monitor['Vita (cm)']);
      record('note', mon, 'B', monitor.Note, 's');
      record('camminata', 'Cardio', 'D', targets.Camminata);
      addAt(['deload', String(w)], 'Recupero', 'B', recoveryRows.get(w), 's', { week: w });
      for (const day of ['Tirata', 'Spinta']) {
        const target = targets['Dopo ' + day];
        if (target) insert([...start(w, id(day)), 'items', 'cyclette', 'minutes'], pickRef(f('Cardio', at('D', target)), day), 'n', { week: w, session: id(day) });
      }
      const nextSkip = parseRef(sessionEnd.get(w + ':spinta') || '');
      if (nextSkip) {
        const rows = grid.rowNumbers('Spinta', 'A').filter(row => row > nextSkip.row && row < nextSkip.row + 27);
        const military = rows.find(row => /military/i.test(String(v('Spinta', at('A', row)) || ''))
          && grid.cells.get(ref('Spinta', at('D', row)))?.dataValidation?.condition?.values?.some(x => x.userEnteredValue === 'In Spinta'));
        if (military) addAt(sessHost(w), 'Spinta', 'D', military, 's', { week: w, session: 'spinta' });
      }
    }
    for (const row of grid.rowNumbers('Tempi', 'A')) {
      const day = v('Tempi', at('B', row));
      if (!dayNames.includes(day)) continue;
      const address = pickRef(f('Tempi', at('M', row)), day);
      const end = parseRef(address || '');
      if (!end) continue;
      const candidates = [...sessionEnd].filter(([key, refValue]) =>
        key.endsWith(':' + id(day)) && parseRef(refValue).row <= end.row);
      candidates.sort((a, b) => parseRef(b[1]).row - parseRef(a[1]).row);
      const key = candidates[0]?.[0];
      if (!key) continue;
      const week = Number(key.split(':')[0]);
      insert(['logs', key, 'duration'], address, 'n', { week, session: id(day) });
    }
    return { schemaVersion, fields, outputs, signature: fingerprint(fields, outputs, program) };
  }

  function fingerprint(fields, outputs, program) {
    let hash = 2166136261;
    const structural = {
      fields, outputs, sessions: program.sessions.map(s => ({ id: s.id, items: s.items.map(it => [it.id, it.variants?.map(x => x.name)]) })),
      blocks: program.blocks
    };
    for (const char of JSON.stringify(structural)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
    return (hash >>> 0).toString(16);
  }
  function fieldId(field) { return JSON.stringify([field.path, field.variant || '', field.host || '']); }
  function dataBlank() { return { logs: {}, weekly: {}, deload: {}, choices: {}, settings: {}, cycles: [] }; }
  function getValue(data, path) { return path.reduce((cur, key) => cur?.[key], data); }
  function putValue(data, path, value) {
    let target = data;
    for (let i = 0; i < path.length - 1; i++) target = target[path[i]] ??= typeof path[i + 1] === 'number' ? [] : {};
    target[path.at(-1)] = value;
  }
  function allowed(field, context) {
    if (field.host && (context.choices[field.week]?.military || '5ª seduta') !== field.host) return false;
    if (field.path[0] !== 'logs' || !field.item || field.path.at(-1) === 'variant') return true;
    const selected = context.logs[field.path[1]]?.items?.[field.item]?.variant;
    const alternate = Object.hasOwn(alternates, selected || '');
    return field.variant ? field.variant === selected : !alternate;
  }
  function readValue(field, raw) {
    if (raw == null || raw === '') return null;
    if (field.kind === 'date') return asDate(raw);
    if (field.kind === 'skip') return raw === 'Saltata' ? true : null;
    if (field.kind === 'n') return number(raw);
    return String(raw);
  }
  function writeValue(field, value) {
    if (value == null || value === '' || value === false) return '';
    if (field.kind === 'skip') return 'Saltata';
    if (field.kind === 'date') return dateSerial(value);
    if (field.kind === 'n') return Number(value);
    return String(value);
  }
  function readData(map, cells) {
    const data = dataBlank();
    function read(field) {
      if (!allowed(field, data)) return;
      const value = readValue(field, cells.get(field.ref));
      if (value != null) putValue(data, field.path, value);
    }
    map.fields.filter(field => field.path[0] === 'choices' || field.path.at(-1) === 'variant').forEach(read);
    map.fields.filter(field => field.path[0] !== 'choices' && field.path.at(-1) !== 'variant').forEach(read);
    for (const log of Object.values(data.logs)) log.items ||= {};
    return data;
  }
  function valueCells(results) {
    const cells = new Map();
    for (const result of results) {
      const first = parseRef(result.range);
      if (!first) continue;
      (result.values || []).forEach((row, y) => row.forEach((value, x) => cells.set(addr(first.sheet, first.row + y, first.col + x), value)));
    }
    return cells;
  }
  function inputRanges(fields) {
    const bySheet = new Map();
    for (const field of fields) {
      const p = parseRef(field.ref);
      const box = bySheet.get(p.sheet) || { minY: p.row, maxY: p.row, minX: p.col, maxX: p.col };
      box.minY = Math.min(box.minY, p.row); box.maxY = Math.max(box.maxY, p.row);
      box.minX = Math.min(box.minX, p.col); box.maxX = Math.max(box.maxX, p.col);
      bySheet.set(p.sheet, box);
    }
    return [...bySheet].map(([sheet, b]) => addr(sheet, b.minY, b.minX) + ':' + columnName(b.maxX) + b.maxY);
  }

  return { schemaVersion, gridRanges, fromGrid, imprint, refs: references, ref, parseRef, addr, entered, fieldId,
    dataBlank, getValue, putValue, allowed, readData, readValue, writeValue, valueCells, inputRanges, dateSerial, columnNo };
});
