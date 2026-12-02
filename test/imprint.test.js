// node --test test/imprint.test.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const I = require('../imprint.js');
const E = require('../engine.js');
const dir = path.join(__dirname, '../privato');
const fixture = path.join(dir, 'griglia_test.json');

test('riferimenti unici, apostrofi, dollari e stringhe citate', () => {
  const formula = '=IF(ISBLANK(\'Gambe A\'!$D$19),"Non leggere Fake!D2",\'Gambe A\'!D19)+\'L\'\'esempio\'!B23';
  assert.deepEqual(I.refs(formula), ["'Gambe A'!D19", "'L''esempio'!B23"]);
  assert.deepEqual(I.parseRef("'L''esempio'!B23"), { sheet: "L'esempio", col: 2, row: 23 });
});

test('il batchGet preserva zero e le coordinate di intervalli quotati', () => {
  const cells = I.valueCells([{ range: "'Spalle (fac.)'!B12:D13", values: [[0, '', 'test'], [false]] }]);
  assert.equal(cells.get("'Spalle (fac.)'!B12"), 0);
  assert.equal(cells.get("'Spalle (fac.)'!D12"), 'test');
  assert.equal(cells.get("'Spalle (fac.)'!B13"), false);
  assert.equal(I.dateSerial('2026-12-01'), 46357);
});

test('parità JSON e mappa della scheda dai valori e dalle formule dello snapshot', { skip: !fs.existsSync(fixture) }, () => {
  const raw = JSON.parse(fs.readFileSync(fixture, 'utf8'));
  const expected = JSON.parse(fs.readFileSync(path.join(dir, 'programma.json'), 'utf8'));
  const grid = I.fromGrid(raw);
  const map = I.imprint(grid);
  assert.deepEqual(map.program, expected);
  const cells = new Map(map.fields.map(field => [field.ref, I.entered(grid.cells.get(field.ref)?.effectiveValue)]));
  const get = (...p) => map.fields.find(f => JSON.stringify(f.path) === JSON.stringify(p));
  assert.equal(get('logs', '2:tirata', 'items', 'trazioni-zavorrate', 'load').ref, "'Tirata'!B95");
  assert.equal(get('logs', '2:tirata', 'items', 'trazioni-zavorrate', 'rir').ref, "'Tirata'!D95");
  assert.equal(get('settings', 'firstWeek').ref, "'Personalizza'!B49");
  assert.equal(get('choices', '2', 'military').ref, "'Spinta'!D109");
  assert.equal(get('logs', '2:spinta', 'items', 'dips-zavorrate', 'variant').ref, "'Spinta'!D121");
  assert.equal(get('logs', '2:spinta', 'items', 'addome-ai-cavi', 'variant').ref, "'Spinta'!D161");
  assert.equal(get('weekly', '1', 'note').writable, false);
  assert.equal(get('logs', '2:tirata', 'items', 'cyclette', 'minutes').ref, "'Tirata'!B165");
  assert.equal(get('logs', '2:tirata', 'duration').ref, "'Tirata'!D165");
  const data = I.readData(map, cells);
  assert.equal(data.settings.firstWeek, 1);
  assert.equal(Object.keys(E.compute(E.normalize(map.program), data).rows).length, 24);

  cells.set("'Spinta'!D121", 'Croci');
  const alternative = map.fields.find(field => field.variant === 'Croci' && field.week === 2 && field.path.at(-1) === 'load');
  cells.set(alternative.ref, 11);
  assert.equal(I.readData(map, cells).logs['2:spinta'].items['dips-zavorrate'].load, 11);
  const source = grid.cells.get("'Calcoli'!M37");
  source.userEnteredValue.formulaValue = source.userEnteredValue.formulaValue.replaceAll('B95', 'B94');
  const remapped = I.imprint(grid);
  assert.notEqual(map.signature, remapped.signature);
  assert.equal(remapped.fields.find(f => f.week === 2 && f.item === 'trazioni-zavorrate' && f.path.at(-1) === 'load').ref, "'Tirata'!B94");
  assert.equal(remapped.fields.find(f => f.week === 2 && f.item === 'trazioni-zavorrate' && f.path.at(-1) === 'load').writable, false);
});
