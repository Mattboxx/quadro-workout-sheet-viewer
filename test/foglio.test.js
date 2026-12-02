// node test/foglio.test.js
// Confronta il motore con TUTTI i valori calcolati dal foglio Google esportato
// (kg guida, serie previste, pause) per ogni settimana, seduta ed esercizio.
// Richiede privato/backup.json e privato/atteso_dal_foglio.json (tools/da_foglio_google.py).
const fs = require('fs');
const path = require('path');
const E = require('../engine.js');
const dir = path.join(__dirname, '..', 'privato');
if (!fs.existsSync(path.join(dir, 'atteso_dal_foglio.json'))) { console.log('Manca privato/atteso_dal_foglio.json: esegui prima tools/da_foglio_google.py'); process.exit(0); }
const b = JSON.parse(fs.readFileSync(path.join(dir, 'backup.json'), 'utf8'));
const exp = JSON.parse(fs.readFileSync(path.join(dir, 'atteso_dal_foglio.json'), 'utf8'));
const p = E.normalize(b.program);
const m = E.compute(p, b.data);
const diffs = {};
let n = 0, bad = 0;
const near = (a, b) => (a == null && b == null) || (a != null && b != null && Math.abs(a - b) < 1e-6);
for (const k of Object.keys(exp)) {
  if (k.startsWith('tempi:')) {
    const [, w, sid] = k.split(':');
    const t = E.times(m, +w).find(x => x.session.id === sid);
    n++;
    if (!t || !near(t.total, exp[k])) { bad++; (diffs['Tempi ' + sid] = diffs['Tempi ' + sid] || []).push('s' + w + ': app ' + (t && t.total) + ' / foglio ' + exp[k]); }
    continue;
  }
  if (k.startsWith('volumi:')) {
    const [, w, g] = k.split(':');
    const v = E.volumes(m, +w, false).find(x => x.muscle === g) || { direct: 0, indirect: 0, fractional: 0 };
    n++;
    const e = exp[k];
    if (!near(v.direct, e[0]) || !near(v.indirect, e[1]) || !near(v.fractional, e[2])) { bad++; (diffs['Volumi ' + g] = diffs['Volumi ' + g] || []).push('s' + w + ': app ' + [v.direct, v.indirect, v.fractional].join('/') + ' / foglio ' + e.join('/')); }
    continue;
  }
  const [w, sid, iid] = k.split(':');
  const row = m.rows[+w] && m.rows[+w][sid] && m.rows[+w][sid][iid];
  if (!row) continue;
  const e = exp[k];
  const sets = row.plan.sets;
  const checks = [['serie', sets, e.sets], ['kg guida', row.guide ? row.guide.load : null, e.guide]];
  if (e.sets > 0 && e.rest != null) checks.push(['pausa', row.rest, e.rest]);
  for (const [what, got, want] of checks) {
    n++;
    if (!near(got, want)) {
      bad++;
      const name = row.item.name + ' (' + sid + ') · ' + what;
      (diffs[name] = diffs[name] || []).push('s' + w + ': app ' + got + ' / foglio ' + want);
    }
  }
}
for (const [k, v] of Object.entries(diffs)) console.log('DIFF ' + k + ' → ' + v.slice(0, 6).join(', ') + (v.length > 6 ? ' … (' + v.length + ')' : ''));
console.log('\n' + (n - bad) + ' su ' + n + ' valori coincidono con il foglio.');
process.exit(bad ? 1 : 0);
