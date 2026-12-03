// node --test test/sync.test.js
const assert = require('node:assert/strict');
const { test } = require('node:test');
const I = require('../imprint.js');
const S = require('../sync.js');
const G = require('../google.js');

const field = { path: ['logs', '1:tirata', 'items', 'row', 'load'], ref: "'Tirata'!B20", kind: 'n', week: 1, session: 'tirata', item: 'row', writable: true };
const rule = { condition: { type: 'NUMBER_BETWEEN' } };
const map = { schemaVersion: I.schemaVersion, signature: 'one', program: {}, fields: [field], outputs: [] };
const dataAt = value => {
  const data = I.dataBlank();
  if (value !== undefined) I.putValue(data, field.path, value);
  return data;
};
const fakeStorage = () => {
  const values = new Map();
  return { getItem: key => values.get(key) || null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
};
function scenario() {
  const storage = fakeStorage();
  storage.setItem('scheda:google:connection', JSON.stringify({ id: 'test-sheet', version: '1' }));
  storage.setItem('scheda:google:cache:test-sheet', JSON.stringify({ map, cells: [[field.ref, null]], lastRead: '2026-12-02T10:00:00Z' }));
  const writes = [], controls = { online: false, token: true, cell: { dataValidation: rule }, remote: null };
  const client = {
    configured: true, valid: () => controls.token, clearAuth() {}, account: async () => ({ displayName: 'Esempio' }),
    metadata: async () => ({ sheets: [] }), driveMeta: async () => ({ version: '1' }),
    grid: async () => ({ sheets: [{ properties: { title: 'Tirata' }, data: [{ startRow: 19, startColumn: 1, rowData: [{ values: [controls.cell] }] }] }] }),
    values: async () => [{ range: field.ref, values: [[controls.remote]] }],
    write: async (_, entries) => {
      if (controls.fail) throw new Error('test rete');
      writes.push(entries);
      controls.remote = entries[0].value;
    }
  };
  return { storage, controls, writes, client, build: () => S.create(client, { storage, online: () => controls.online, debounce: 10000 }) };
}

test('offline, riapertura, invio esatto, zero, coda svuotata e cancellazione esplicita', async () => {
  const t = scenario();
  let connection = t.build();
  assert.equal(connection.stage(dataAt(), dataAt(0)).queued, 1);
  assert.equal(connection.state().pending, 1);
  assert.equal(await connection.flush(), false);
  connection = t.build();
  assert.equal(I.getValue(connection.current().data, field.path), 0);
  t.controls.online = true;
  assert.equal(await connection.flush(), true);
  assert.equal(t.writes[0][0].value, 0);
  assert.equal(connection.state().pending, 0);
  connection.stage(dataAt(0), dataAt());
  assert.equal(await connection.flush(), true);
  assert.equal(t.writes[1][0].value, '');
});

test('protezione delle formule anche dopo imprinting e recupero della coda', async () => {
  const t = scenario(), connection = t.build();
  connection.stage(dataAt(), dataAt(11));
  t.controls.online = true;
  t.controls.cell = { dataValidation: rule, userEnteredValue: { formulaValue: '=1' } };
  assert.equal(await connection.flush(), false);
  assert.equal(t.writes.length, 0);
  assert.equal(connection.state().blocked, 1);
  assert.match(connection.state().error, /formula/);
  assert.equal(connection.discardBlocked(), true);
  assert.equal(connection.state().pending, 0);
});

test('scadenza token e guasto rete mantengono le modifiche', async () => {
  const t = scenario(), connection = t.build();
  connection.stage(dataAt(), dataAt(50));
  t.controls.online = true;
  t.controls.token = false;
  assert.equal(await connection.flush(), false);
  assert.equal(connection.state().pending, 1);
  t.controls.token = true;
  t.controls.fail = true;
  assert.equal(await connection.flush(), false);
  assert.equal(connection.state().pending, 1);
  t.controls.fail = false;
  assert.equal(await connection.retry(), true);
  assert.equal(connection.state().pending, 0);
});

test('convalida mancante e testo formula sono trattati in sicurezza', () => {
  assert.match(S.checkCell({}, { ...field, value: 30 }), /convalida/);
  assert.equal(S.checkCell({ dataValidation: rule }, { ...field, value: 0 }), '');
  assert.equal(S.protectText('=1+1'), "'=1+1");
  assert.equal(S.protectText('Stop mentale'), 'Stop mentale');
});

test('un valore del foglio sostituisce una stima locale diversa', () => {
  const m = { rows: { 1: { tirata: { row: { item: { name: 'Rematore' }, plan: { sets: 2 }, guide: { load: 60, reason: 'Esempio' }, ev: { action: 'MANTIENI', nextBase: 60 }, rest: 120 } } } } };
  const seen = [{ descriptor: { week: 1, session: 'tirata', item: 'row' },
    values: { guida: 55, motivo: 'Esempio', azione: 'RIDUCI', 'prossimi kg': 55, pausa: 150 } }];
  assert.equal(S.reconcile(m, seen, I.dataBlank()).length, 4);
  assert.equal(m.rows[1].tirata.row.guide.load, 55);
  assert.equal(m.rows[1].tirata.row.rest, 150);
});

test('OAuth redirect limitato a drive.file, state e pulizia del frammento', () => {
  const config = { clientId: 'test.apps.googleusercontent.com', pickerKey: 'test', projectNumber: '123' };
  const storage = fakeStorage();
  const location = { href: 'https://test.github.io/prova/#oggi', hash: '#oggi', pathname: '/prova/', search: '' };
  let redirected, cleaned;
  location.assign = url => { redirected = new URL(url); };
  const env = { sessionStorage: storage, location, crypto: globalThis.crypto, history: { replaceState: (a, b, url) => { cleaned = url; } } };
  G.makeClient(config, env).signIn('seduta/tirata/2');
  assert.equal(redirected.searchParams.get('scope'), G.SCOPE);
  assert.equal(redirected.searchParams.get('prompt'), 'select_account');
  assert.equal(redirected.searchParams.get('redirect_uri'), 'https://test.github.io/prova/');
  location.hash = '#access_token=sample&expires_in=3600&scope=' + encodeURIComponent(G.SCOPE) + '&state=' + redirected.searchParams.get('state');
  const connected = G.makeClient(config, env);
  assert.equal(connected.valid(), true);
  assert.equal(cleaned, '/prova/#seduta/tirata/2');
  connected.clearAuth();
  location.hash = '#access_token=forged&scope=' + encodeURIComponent(G.SCOPE) + '&state=invalid';
  assert.equal(G.makeClient(config, env).valid(), false);
});

test('OAuth riusa il permesso temporaneo tra schede e rinnova senza imporre la scelta account', () => {
  const config = { clientId:'test.apps.googleusercontent.com' };
  const durable = fakeStorage(), storage = fakeStorage();
  const location = { href:'https://test.github.io/prova/', hash:'', pathname:'/prova/', search:'' };
  let redirect;
  location.assign = url => { redirect = new URL(url); };
  const env = { localStorage:durable, sessionStorage:storage, location, crypto:globalThis.crypto, history:{ replaceState() {} } };
  G.makeClient(config,env).signIn('sheets','');
  assert.equal(redirect.searchParams.has('prompt'),false);
  location.hash = '#access_token=sample&expires_in=3600&scope=' + encodeURIComponent(G.SCOPE) + '&state=' + redirect.searchParams.get('state');
  assert.equal(G.makeClient(config,env).valid(),true);
  location.hash = '';
  const second = { ...env, sessionStorage:fakeStorage() };
  assert.equal(G.makeClient(config,second).valid(),true);
  const key = 'scheda:oauth:token:' + config.clientId;
  const stored = JSON.parse(durable.getItem(key));
  durable.setItem(key,JSON.stringify({ ...stored, until:Date.now()-1 }));
  assert.equal(G.makeClient(config,second).valid(),false);
  assert.equal(durable.getItem(key),null);
  assert.equal(stored.until<Date.now()+3600*1000,true);
});

test('una richiesta Google si sblocca su timeout o offline senza perdere la sessione', async context => {
  context.mock.timers.enable({apis:['setTimeout']});
  const sessionStorage = fakeStorage();
  const events = new EventTarget();
  sessionStorage.setItem('scheda:oauth:token',JSON.stringify({value:'sample',until:Date.now()+3600000}));
  const client = G.makeClient({clientId:'test.apps.googleusercontent.com'}, {
    sessionStorage, location:{href:'https://test.github.io/prova/',hash:''},
    addEventListener:events.addEventListener.bind(events), removeEventListener:events.removeEventListener.bind(events),
    fetch:(_url,{signal}) => new Promise((_resolve,reject) => {
      signal.addEventListener('abort',() => reject(signal.reason),{once:true});
    })
  });
  const rejected = assert.rejects(client.metadata('book'),error =>
    error.status === 0 && /Google non ha risposto in tempo/.test(error.message));
  context.mock.timers.tick(15000);
  await rejected;
  const interrupted = assert.rejects(client.metadata('book'),error =>
    error.status === 0 && /Connessione a Google non disponibile/.test(error.message));
  events.dispatchEvent(new Event('offline'));
  await interrupted;
  assert.equal(client.valid(),true);
});
