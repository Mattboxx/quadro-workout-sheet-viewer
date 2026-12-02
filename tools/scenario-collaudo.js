// Genera input sintetici e attesi dal motore. Non scrive sul foglio.
// node tools/scenario-collaudo.js privato/griglia_test.json privato/scenario.json
const fs = require('node:fs');
const path = require('node:path');
const I = require('../imprint.js');
const E = require('../engine.js');
const S = require('../sync.js');
const [, , source, destination] = process.argv;
if (!source || !destination || path.basename(path.dirname(destination)) !== 'privato') {
  throw new Error('Indica la griglia e una destinazione in privato/.');
}
const grid = I.fromGrid(JSON.parse(fs.readFileSync(source, 'utf8')));
const map = I.imprint(grid);
const cells = new Map(map.fields.map(f => [f.ref, I.entered(grid.cells.get(f.ref)?.effectiveValue)]));
const patch = new Map();
function enter(path, value, variant = '', host = '') {
  const field = map.fields.find(f => JSON.stringify(f.path) === JSON.stringify(path) && (f.variant || '') === variant && (f.host || '') === host);
  if (!field?.writable) return;
  const entry = { ref: field.ref, value: I.writeValue(field, value) };
  cells.set(entry.ref, entry.value);
  patch.set(entry.ref, entry);
}
function exposure(week, sid, item, input, variant = '', host = '') {
  for (const [field, value] of Object.entries(input)) {
    const root = ['logs', week + ':' + sid, 'items', item, field];
    if (field === 'reps') value.forEach((v, index) => enter([...root, index], v, variant, host));
    else enter(root, value, variant, host);
  }
}
const selection = [
  ['tirata', 'trazioni-zavorrate', 25, [7, 7, 6]],
  ['tirata', 'rematore-bilanciere', 70, [8, 8, 8]],
  ['tirata', 'trazioni-back-off', 8, [9]],
  ['gambe-a', 'bulgarian-squat-multipower', 30, [8, 8, 8]],
  ['gambe-a', 'hip-thrust', 65, [8, 8, 8]],
  ['gambe-a', 'calf-raise-in-piedi', 25, [9, 9, 9]],
  ['spinta', 'panca-piana', 65, [6, 6, 6]],
  ['spinta', 'panca-back-off', 55, [9, 8]],
  ['gambe-b', 'rdl-bilanciere', 60, [7, 7, 6]],
  ['gambe-b', 'calf-raise-seduto', 20, [9, 8, 8]]
];
for (let w = 1; w <= 8; w++) {
  enter(['deload', String(w)], null);
  enter(['weekly', String(w), 'peso'], w === 1 ? 83 : w === 2 ? 84 : null);
  enter(['weekly', String(w), 'recupero'], w <= 2 ? 2 : 5);
  enter(['weekly', String(w), 'sonno'], w <= 2 ? 2 : 4);
  for (const [sid, item, baseline, planned] of selection) {
    const program = map.program.sessions.find(s => s.id === sid).items.find(x => x.id === item);
    const plan = Object.entries(program.weeks).find(([key]) => {
      const [from, to = from] = key.split('-').map(Number);
      return from <= w && w <= to;
    })?.[1];
    const painful = w === 7 && item === 'rematore-bilanciere';
    const count = plan?.sets || 0;
    const reps = Array.from({ length: 4 }, (_, i) => i >= count || painful ? null : Math.max(1, (planned[i] || planned.at(-1)) - (w <= 2 ? 3 : 0)));
    exposure(w, sid, item, { load: painful ? null : baseline + (w === 2 ? -5 : 0),
      rir: painful ? null : w <= 2 ? 0 : 2, reps, effort: w <= 2 ? 'Molto dura' : 'Giusta', tech: painful ? null : 'Pulita',
      state: painful ? 'Dolore articolare' : w === 8 && item === 'rdl-bilanciere' ? 'Stop mentale' : 'Completato' });
  }
  if (w >= 2) {
    exposure(w, 'spinta', 'dragon-flag', { reps: [5, 5], rir: 3, level: w <= 4 ? '1 gamba' : '2 gambe' });
    const variant = w === 5 || w === 6 ? 'Croci' : 'Dips';
    exposure(w, 'spinta', 'dips-zavorrate', { variant });
    exposure(w, 'spinta', 'dips-zavorrate', { load: variant === 'Croci' ? 12.5 : 15, reps: [8, 8], rir: 2 },
      variant === 'Croci' ? variant : '');
  }
  const military = [2, 4].includes(w) ? 'In Spinta' : '5ª seduta';
  enter(['choices', String(w), 'military'], military);
  if (w === 2 || w === 4 || w === 6) exposure(w, 'spalle', 'military-press-multipower', { load: 27.5, reps: [7, 6], rir: 2 }, '', military);
}
const dataset = I.readData(map, cells);
const model = E.compute(E.normalize(map.program), dataset);
const output = map.outputs.filter(row => row.week <= 8 && model.rows[row.week]?.[row.session]?.[row.item]).map(row => {
  const m = model.rows[row.week][row.session][row.item];
  if (!I.allowed({ ...row, path: ['logs', row.week + ':' + row.session, 'items', row.item, 'load'] }, dataset)) return null;
  return { ...row, expected: { ...S.modelOutput(m), serie: m.plan.sets, mode: model.weeks[row.week].mode } };
}).filter(Boolean);
const weekly = Array.from({ length: 8 }, (_, i) => i + 1).map(w => ({
  week: w, mode: model.weeks[w].mode,
  times: E.times(model, w).map(x => [x.session.name, x.total]),
  volume: E.volumes(model, w, false).map(x => [x.muscle, x.direct, x.indirect, x.fractional])
}));
fs.writeFileSync(destination, JSON.stringify({ writes: [...patch.values()], output, weekly }));
console.log('8 settimane, ' + patch.size + ' celle previste, ' + output.length + ' righe di confronto.');
