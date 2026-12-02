(function (root, factory) {
  const api = factory(typeof module === 'object' && module.exports ? require('./imprint.js') : root.SchedaImprint);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SchedaSync = api;
})(globalThis, function (I) {
  'use strict';
  const CONNECTION = 'scheda:google:connection';
  const CACHE_PREFIX = 'scheda:google:cache:';
  const QUEUE_PREFIX = 'scheda:google:queue:';
  const BATCH_SIZE = 50;
  const GRID_FIELDS = 'userEnteredValue,effectiveValue,dataValidation';
  const comparable = ['guida', 'motivo', 'azione', 'prossimi kg', 'pausa'];
  const rowKey = (week, session, item) => [week, session, item].join(':');

  function read(storage, key, fallback) {
    try { return JSON.parse(storage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
  }
  function objectLeaves(object, path = [], entries = new Map()) {
    if (object == null) return entries;
    if (typeof object !== 'object') { entries.set(JSON.stringify(path), object); return entries; }
    for (const [k, child] of Object.entries(object)) {
      objectLeaves(child, [...path, Array.isArray(object) ? Number(k) : k], entries);
    }
    return entries;
  }
  function changes(map, before, after) {
    const from = objectLeaves(before), to = objectLeaves(after);
    const allowed = new Map();
    for (const field of map.fields) if (field.writable !== false && I.allowed(field, after)) allowed.set(JSON.stringify(field.path), field);
    const accepted = [], rejected = [];
    for (const key of new Set([...from.keys(), ...to.keys()])) {
      if (Object.is(from.get(key), to.get(key))) continue;
      const path = JSON.parse(key);
      if (path[0] === 'logs' && path[2] === 'date' && !allowed.has(key)) continue;
      const field = allowed.get(key);
      if (!field) { rejected.push(path.at(-1)); continue; }
      const value = I.writeValue(field, to.get(key));
      if (typeof value === 'number' && !Number.isFinite(value)) { rejected.push(path.at(-1)); continue; }
      accepted.push({ ...field, id: I.fieldId(field), value });
    }
    return { accepted, rejected: [...new Set(rejected)] };
  }

  function protectedCell(meta, address) {
    const p = I.parseRef(address);
    const sheet = meta?.sheets?.find(s => s.properties.title === p.sheet);
    return (sheet?.protectedRanges || []).some(protection => {
      if (protection.warningOnly || protection.requestingUserCanEdit) return false;
      const range = protection.range || {};
      return p.row > (range.startRowIndex ?? 0) && p.row <= (range.endRowIndex ?? Infinity) &&
        p.col > (range.startColumnIndex ?? 0) && p.col <= (range.endColumnIndex ?? Infinity);
    });
  }
  function checkCell(cell, entry, meta) {
    if (protectedCell(meta, entry.ref)) return 'cella protetta';
    if (cell?.userEnteredValue?.formulaValue) return 'la cella contiene una formula';
    const validation = cell?.dataValidation;
    if (!validation?.condition?.type) return 'manca la convalida di input';
    if (entry.value === '') return '';
    const { type, values = [] } = validation.condition;
    if (type === 'ONE_OF_LIST' && !values.some(v => String(v.userEnteredValue) === String(entry.value))) {
      return 'valore estraneo al menu del foglio';
    }
    return '';
  }
  const protectText = value => typeof value === 'string' && /^[=+\-@\s]*=/.test(value) ? "'" + value : value;

  function readOutput(cells, descriptor) {
    const cols = ['AK', 'AL', 'AO', 'AP', 'AQ'];
    const values = cols.map(col => cells.get(I.ref(descriptor.sheet, col + descriptor.row)) ?? null);
    return Object.fromEntries(comparable.map((key, i) => [key, values[i] === '' ? null : values[i]]));
  }
  function modelOutput(row) {
    return { guida: row.guide?.level ?? row.guide?.load ?? null, motivo: row.guide?.reason || null,
      azione: row.ev?.action || null, 'prossimi kg': row.ev?.nextBase ?? null, pausa: row.rest ?? null };
  }
  function differs(a, b) { return typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) > 1e-6 : a !== b; }
  function reconcile(model, list, data) {
    const differences = [];
    for (const { descriptor, values } of list) {
      const { week, session, item } = descriptor;
      if (!I.allowed({ ...descriptor, path: ['logs', week + ':' + session, 'items', item, 'load'] }, data)) continue;
      const row = model.rows[week]?.[session]?.[item];
      if (!row || row.plan.sets <= 0) continue;
      const calculated = modelOutput(row);
      for (const key of comparable) if (differs(calculated[key], values[key])) {
        differences.push({ week, session, item, name: row.item.name, key, app: calculated[key], sheet: values[key] });
      }
      if (row.guide) {
        if (typeof values.guida === 'string' && row.item.levels) row.guide.level = values.guida;
        else row.guide.load = typeof values.guida === 'number' ? values.guida : null;
        row.guide.reason = values.motivo || '';
      }
      if (row.ev) {
        row.ev.action = values.azione || '';
        row.ev.nextBase = typeof values['prossimi kg'] === 'number' ? values['prossimi kg'] : null;
      }
      if (typeof values.pausa === 'number') row.rest = values.pausa;
    }
    return differences;
  }

  function create(client, options = {}) {
    const storage = options.storage || globalThis.localStorage;
    const online = options.online || (() => globalThis.navigator.onLine);
    const onChange = options.onChange || (() => {});
    const onStatus = options.onStatus || (() => {});
    const onAuth = options.onAuth || (() => {});
    const debounce = options.debounce ?? 800;
    const now = options.now || (() => Date.now());
    let connection = read(storage, CONNECTION, null);
    let map = null, meta = null, source = new Map(), pending = new Map(), outputs = new Map();
    let outputView = null;
    const viewed = new Set();
    let timer = null, tokenTimer = null, flight = null, refreshFlight = null;
    let lastRead = null, error = '', busy = '', storageError = false, activeGeneration = 0;
    let outputFailures = [], account = null, blocked = new Set();
    let sequence = 0;

    function store(key, value, essential = false) {
      try { storage.setItem(key, JSON.stringify(value)); return true; }
      catch {
        if (essential) storageError = true;
        return false;
      }
    }
    const cacheKey = () => CACHE_PREFIX + connection.id;
    const queueKey = () => QUEUE_PREFIX + connection.id;
    function persistPending(next = pending) {
      return store(queueKey(), Array.from(next.values()), true);
    }
    function persistCache() {
      if (!connection || !map) return;
      store(cacheKey(), { map, cells: [...source], lastRead, outputs: [...outputs] });
    }
    function loadCache() {
      if (!connection) return;
      const cache = read(storage, cacheKey(), null);
      map = cache?.map?.schemaVersion === I.schemaVersion ? cache.map : null;
      source = new Map(cache?.cells || []);
      lastRead = cache?.lastRead || null;
      outputs = new Map(cache?.outputs || []);
      pending = new Map(read(storage, queueKey(), []).map(entry => [entry.id, entry]));
      sequence = Math.max(0, ...[...pending.values()].map(item => item.seq || 0));
    }
    loadCache();

    function state() {
      return { connection, account, configured: client.configured, authenticated: client.valid(), busy,
        online: online(), pending: pending.size, lastRead, error, storageError, ready: Boolean(map),
        outputFailures: outputFailures.length, blocked: blocked.size };
    }
    function notify() { const s = state(); onStatus(s); return s; }
    function current() {
      if (!map) return null;
      const cells = new Map(source);
      const lookup = new Map(map.fields.map(field => [I.fieldId(field), field.ref]));
      [...pending.values()].sort((a, b) => a.seq - b.seq).forEach(entry => {
        if (lookup.get(entry.id) === entry.ref)
          cells.set(entry.ref, entry.value);
      });
      return { program: map.program, data: I.readData(map, cells), outputs: [...outputs.values()] };
    }
    function changed() { onChange(current()); notify(); }
    function reject(errorOrText) {
      error = errorOrText?.message || String(errorOrText);
      if (errorOrText?.status === 401) onAuth();
      notify();
    }
    function schedule(ms = debounce) {
      clearTimeout(timer);
      if (pending.size && online() && client.valid()) timer = setTimeout(() => flush(), ms);
    }
    function scheduleTokenCheck() {
      clearTimeout(tokenTimer);
      if (!connection || !client.valid()) return;
      tokenTimer = setTimeout(() => {
        if (!client.valid()) { notify(); if (pending.size && online()) onAuth(); }
        else scheduleTokenCheck();
      }, 45000);
    }
    async function readStructure(id, freshMeta) {
      const ranges = I.gridRanges(freshMeta);
      const grid = I.fromGrid(await client.grid(id, ranges, GRID_FIELDS));
      return I.imprint(grid);
    }
    function mergeInputValues(result) {
      const incoming = I.valueCells(result);
      return new Map(map.fields.map(field => [field.ref, incoming.get(field.ref) ?? null]));
    }
    function changeAffects(field, descriptor) {
      if (!field.week) {
        if (field.path[0] !== 'settings' || descriptor.week > 2) return false;
        const [group, track] = field.path.slice(1);
        const item = track?.split('/').at(-1).split('#')[0];
        return ['starts', 'increments', 'e1rm', 'caps'].includes(group) && item === descriptor.item
          || group === 'options';
      }
      if ((field.path[0] === 'weekly' || field.path[0] === 'deload') && descriptor.week === field.week) return true;
      const moved = field.path[0] === 'choices' && descriptor.item?.includes('military');
      return (moved || field.session === descriptor.session) && (!field.item || field.item === descriptor.item)
        && (descriptor.week === field.week || descriptor.week === field.week + 1);
    }
    async function readRows(rows) {
      if (!connection) return;
      const id = connection.id, generation = activeGeneration;
      const unique = [...new Map(rows.map(row => [row.sheet + ':' + row.row, row])).values()];
      for (let index = 0; index < unique.length; index += 30) {
        const group = unique.slice(index, index + 30);
        const values = I.valueCells(await client.values(id, group.map(row => I.ref(row.sheet, 'AK' + row.row) + ':AQ' + row.row)));
        if (generation !== activeGeneration) return;
        for (const descriptor of group) {
          if ([...pending.values()].some(entry => changeAffects(entry, descriptor))) continue;
          const k = [rowKey(descriptor.week, descriptor.session, descriptor.item), descriptor.variant || '', descriptor.host || ''].join('|');
          outputs.set(k, { descriptor, values: readOutput(values, descriptor) });
        }
      }
    }
    function readOutputs(sent) {
      return readRows(map?.outputs.filter(row => sent.some(entry => changeAffects(entry, row))) || []);
    }

    function observe(week, session = '') {
      const key = week + ':' + session;
      if (!map || !connection || !online() || !client.valid() || pending.size || viewed.has(key)) return;
      if (outputView || flight || refreshFlight) return;
      viewed.add(key);
      outputView = readRows(map.outputs.filter(row => row.week === week && (!session || row.session === session ||
        (session === 'spinta' && row.host === 'In Spinta'))))
        .then(() => persistCache(), problem => reject(problem))
        .finally(() => { outputView = null; changed(); });
    }

    function refresh(force = false) {
      if (!connection || !online() || !client.valid()) { notify(); return Promise.resolve(false); }
      if (refreshFlight) return refreshFlight;
      if (flight || outputView) return (flight || outputView).then(() => refresh(force));
      const generation = activeGeneration;
      refreshFlight = (async () => {
        const id = connection.id;
        busy = !map || force ? 'Riconosco la struttura…' : 'Leggo il foglio…';
        error = ''; notify();
        try {
          const [drive, props] = await Promise.all([client.driveMeta(id), client.metadata(id)]);
          if (generation !== activeGeneration) return false;
          meta = props;
          const modified = map && drive.version && String(connection.version) !== String(drive.version);
          if (!map || force || modified) {
            const freshMap = await readStructure(id, meta);
            if (generation !== activeGeneration) return false;
            if (map?.signature !== freshMap.signature || force) outputs.clear();
            map = freshMap;
          }
          const values = await client.values(id, I.inputRanges(map.fields));
          if (generation !== activeGeneration) return false;
          source = mergeInputValues(values);
          if (modified || force) { outputs.clear(); viewed.clear(); }
          lastRead = new Date(now()).toISOString();
          connection = { ...connection, name: drive.name || props.properties?.title || connection.name,
            version: drive.version, canEdit: drive.capabilities?.canEdit !== false };
          if (!connection.canEdit) error = 'Il foglio è in sola lettura per questo account.';
          store(CONNECTION, connection); persistCache();
          if (pending.size) schedule(0);
          return true;
        } catch (problem) { reject(problem); return false; }
        finally {
          busy = ''; refreshFlight = null;
          changed();
        }
      })();
      return refreshFlight;
    }
    async function link(file) {
      if (!file?.id) return false;
      if (flight || refreshFlight) throw new Error('Attendi la fine della sincronizzazione.');
      if (connection?.id === file.id) return refresh(true);
      if (pending.size) throw new Error('Salva le modifiche in attesa prima di cambiare foglio.');
      activeGeneration++;
      viewed.clear();
      connection = { id: file.id, name: file.name || 'Scheda Google' };
      map = null; meta = null; source.clear(); outputs.clear(); lastRead = null;
      store(CONNECTION, connection);
      loadCache(); changed();
      return refresh();
    }
    function disconnect() {
      if (pending.size || flight || refreshFlight) throw new Error('Salva le modifiche in attesa prima di scollegare il foglio.');
      activeGeneration++; clearTimeout(timer); clearTimeout(tokenTimer);
      viewed.clear();
      if (connection) {
        storage.removeItem(cacheKey());
        storage.removeItem(queueKey());
      }
      storage.removeItem(CONNECTION);
      client.clearAuth();
      connection = null; account = null; map = null; meta = null; source.clear(); outputs.clear();
      pending.clear(); blocked.clear(); error = ''; lastRead = null;
      changed();
    }

    function stage(before, after) {
      if (!map || !connection || connection.canEdit === false) return { rejected: ['foglio in sola lettura'] };
      const { accepted, rejected } = changes(map, before, after);
      if (!accepted.length) return { rejected };
      const next = new Map(pending);
      for (const entry of accepted) next.set(entry.id, { ...entry, seq: ++sequence });
      if (!persistPending(next)) {
        reject('Memoria del browser piena. Il dato non è stato modificato. Libera spazio e riprova.');
        return { rejected: ['spazio nel browser'] };
      }
      pending = next;
      for (const entry of accepted) blocked.delete(entry.id);
      for (const [key, output] of outputs) {
        if (accepted.some(field => changeAffects(field, output.descriptor))) outputs.delete(key);
      }
      if (client.valid()) schedule();
      else if (online()) onAuth();
      notify();
      return { rejected, queued: accepted.length };
    }

    function flush() {
      clearTimeout(timer);
      if (flight) return flight;
      if (refreshFlight) return refreshFlight.then(() => flush());
      if (!connection || !map || !pending.size || !online()) { notify(); return Promise.resolve(false); }
      if (connection.canEdit === false) { reject('Il foglio è in sola lettura per questo account.'); return Promise.resolve(false); }
      if (!client.valid()) { reject('Accesso Google scaduto. Accedi per salvare.'); onAuth(); return Promise.resolve(false); }
      flight = (async () => {
        let more = false;
        busy = 'Salvataggio…'; error = ''; notify();
        try {
          const id = connection.id;
          const lookup = new Map(map.fields.map(field => [I.fieldId(field), field]));
          const ordered = [...pending.values()].sort((a, b) => a.seq - b.seq);
          const batch = ordered.slice(0, BATCH_SIZE);
          // Check each destination again just before USER_ENTERED. Only the exact cells
          // touched by the user are sent. Several logical buttons may address one cell.
          const refs = [...new Set(batch.filter(entry => lookup.get(entry.id)?.ref === entry.ref).map(entry => entry.ref))];
          const liveMeta = await client.metadata(id);
          const cells = refs.length ? I.fromGrid(await client.grid(id, refs, 'userEnteredValue,dataValidation')).cells : new Map();
          const invalid = [];
          const writable = batch.filter(entry => {
            const reason = lookup.get(entry.id)?.ref !== entry.ref ? 'mappa cambiata, riapri la scheda' : checkCell(cells.get(entry.ref), entry, liveMeta);
            if (reason) { invalid.push(entry.ref + ' · ' + reason); blocked.add(entry.id); }
            else blocked.delete(entry.id);
            return !reason;
          });
          if (writable.length) {
            const unique = [...new Map(writable.map(entry => [entry.ref, entry])).values()];
            await client.write(id, unique.map(entry => ({ ...entry, value: protectText(entry.value) })));
            for (const entry of unique) source.set(entry.ref, entry.value);
            const next = new Map(pending);
            for (const entry of writable) if (next.get(entry.id)?.seq === entry.seq) next.delete(entry.id);
            pending = next;
            if (!persistPending()) reject('Il foglio ha ricevuto i dati, ma non riesco ad aggiornare la coda locale.');
            lastRead = new Date(now()).toISOString();
            persistCache();
            try {
              await readOutputs(writable);
              outputFailures = [];
            } catch (problem) { outputFailures = writable; reject('Salvato nel foglio. Verifica calcoli in attesa: ' + problem.message); }
            // A simultaneous edit elsewhere must force a full reread on the next visit.
            connection = { ...connection, version: null };
            const cachedVersion = await client.driveMeta(id).catch(() => null);
            if (cachedVersion?.version) connection.version = cachedVersion.version;
            store(CONNECTION, connection); persistCache();
          }
          if (invalid.length) reject(invalid[0] + (invalid.length > 1 ? ' · altre ' + (invalid.length - 1) + ' modifiche in attesa' : ''));
          more = !invalid.length && pending.size > 0;
          return writable.length > 0;
        } catch (problem) { reject(problem); return false; }
        finally {
          busy = ''; flight = null; changed();
          if (more) schedule(0);
        }
      })();
      return flight;
    }
    async function retry() {
      if (!client.valid()) { onAuth(); return false; }
      if (pending.size) return flush();
      if (outputFailures.length) {
        try {
          await readOutputs(outputFailures);
          outputFailures = []; error = ''; persistCache(); changed(); return true;
        } catch (problem) { reject(problem); return false; }
      }
      return refresh();
    }
    async function start() {
      changed();
      if (!client.valid()) return false;
      scheduleTokenCheck();
      client.account().then(value => { account = value; notify(); }).catch(() => {});
      return refresh();
    }
    function discardBlocked() {
      if (flight || !blocked.size) return false;
      const next = new Map(pending);
      for (const key of blocked) next.delete(key);
      if (!persistPending(next)) return false;
      pending = next;
      blocked.clear();
      error = '';
      changed(); schedule(0);
      return true;
    }
    return { state, current, stage, refresh, link, disconnect, start, flush, retry, notify, reject, discardBlocked, observe,
      getMap: () => map, retryOnline: () => { notify(); if (client.valid()) return pending.size ? flush() : refresh(); if (connection) onAuth(); } };
  }

  return { create, changes, reconcile, checkCell, readOutput, modelOutput, protectText };
});
