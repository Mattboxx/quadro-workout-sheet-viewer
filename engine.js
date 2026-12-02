/*
 * Motore della scheda: funzioni pure, nessun accesso alla rete o al DOM.
 * Gira nel browser (window.Engine) e in Node (require('./engine.js')).
 * La logica riproduce il foglio Google «Scheda palestra» (foglio Calcoli e linguette collegate),
 * ma ogni regola è guidata dal file della scheda (vedi FORMATO.md), quindi vale per qualsiasi programma.
 *
 * Dati dell'utente (data):
 *  logs:     { "<sett>:<seduta>": { skipped, date, duration, items: { "<esercizio>": ItemLog } } }
 *  weekly:   { "<sett>": { "<misura>": valore, note } }
 *  deload:   { "<sett>": "Scarica" | "Prosegui" }          scelta manuale (vuoto = automatico)
 *  choices:  { "<sett>": { "<id scelta>": "<voce>" } }     es. dove fare la Military
 *  settings: { startDate, firstWeek, goal, budgets:{seduta:min}, options:{id:voce},
 *              starts:{track:kg}, e1rm:{track:kg}, increments:{track:kg}, caps:{track:kg}, notes:{track:testo} }
 *  ItemLog:  { load, rir, reps:[...], effort, tech, state, variant, flagReps, minutes }
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Engine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const EFFORTS = ['Facile', 'Giusta', 'Molto dura'];
  const TECHS = ['Pulita', 'Da migliorare'];
  const STATES = ['Completato', 'Parziale', 'No tempo', 'No recupero', 'Attrezzo', 'Altro',
    'Dolore articolare', 'Stop mentale', 'Limite fisico', 'Causa incerta'];
  const SKIP_STATES = ['No tempo', 'No recupero', 'Attrezzo', 'Altro'];
  const CLOSED_STATUSES = ['OK', 'PARZIALE', 'SALTATA', 'STOP MENTALE', 'LIMITE FISICO', 'CAUSA INCERTA', 'DOLORE'];
  const EPS = 1e-8;
  const r6 = x => Math.round(x * 1e6) / 1e6;
  const num = v => (v === '' || v === null || v === undefined || isNaN(+v)) ? null : +v;

  /* ======================= programma ======================= */

  function parseRange(key, max) {
    const out = [];
    if (key === '' || key == null) return out;
    String(key).split(',').forEach(part => {
      part = part.trim();
      if (!part) return;
      if (part === 'tutte' || part === 'all') { for (let w = 1; w <= max; w++) out.push(w); return; }
      const m = part.match(/^(\d+)\s*(?:-\s*(\d+))?$/);
      if (!m) throw new Error('Intervallo di settimane non valido: "' + key + '"');
      const a = +m[1], b = m[2] ? +m[2] : a;
      for (let w = Math.max(1, a); w <= Math.min(max, b); w++) out.push(w);
    });
    return out;
  }
  function parseReps(r) {
    if (r == null) return [null, null];
    if (typeof r === 'number') return [r, r];
    const m = String(r).match(/^\s*(\d+)\s*(?:[-–]\s*(\d+))?\s*$/);
    if (!m) throw new Error('Ripetizioni non valide: "' + r + '"');
    return [+m[1], m[2] ? +m[2] : +m[1]];
  }
  function slug(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
  }

  /** Controlla e completa la scheda. Lancia un Error con un messaggio leggibile se qualcosa non va. */
  function normalize(src) {
    if (!src || typeof src !== 'object') throw new Error('La scheda deve essere un oggetto JSON.');
    const weeks = Math.max(1, Math.min(520, +src.weeks || 1));
    const p = {
      format: src.format || 'gymplan/1',
      name: String(src.name || 'Scheda'),
      description: src.description || '',
      weeks,
      blockWeeks: Math.max(1, +src.blockWeeks || 4),
      unit: src.unit || 'kg',
      deload: Object.assign({ weeks: [], rir: 4, setsFactor: 0.5, loadDrop: 0.12, restCut: 30, restMin: 90, cardioFactor: 0.8,
        auto: null, checkEvery: 0 }, src.deload || {}),
      bonus: src.bonus || null,
      time: Object.assign({ warmup: 12, secPerSet: 45, transition: 120, restMax: 300, warnMinutes: 90 }, src.time || {}),
      options: (src.options || []).map(o => Object.assign({ choices: [], default: (o.choices || [])[0] }, o)),
      metrics: (src.metrics || []).map(m => Object.assign({ id: slug(m.label || m.id) }, m, { label: m.label || m.id })),
      choices: (src.choices || []).map(c => Object.assign({}, c)),
      muscles: src.muscles || [],
      blocks: (src.blocks || []).map(b => ({ weeks: parseRange(b.weeks, weeks), name: b.name || '' })),
      archive: src.archive || [],
      sessions: []
    };
    p.deload.weeks = (p.deload.weeks || []).flatMap(k => parseRange(k, weeks));
    const ids = new Set();
    (src.sessions || []).forEach((s, si) => {
      const sid = s.id || slug(s.name || 'seduta-' + (si + 1));
      if (ids.has(sid)) throw new Error('Due sedute con lo stesso id: ' + sid);
      ids.add(sid);
      const sess = { id: sid, name: s.name || sid, optional: !!s.optional, budget: num(s.budget), items: [] };
      const iids = new Set();
      (s.items || []).forEach((it, ii) => {
        const iid = it.id || slug(it.name || 'esercizio-' + (ii + 1));
        if (iids.has(iid)) throw new Error('Nella seduta "' + sess.name + '" ci sono due esercizi con id ' + iid);
        iids.add(iid);
        const type = it.type || 'lift';
        if (!['lift', 'minutes'].includes(type)) throw new Error('Tipo sconosciuto per ' + (it.name || iid) + ': ' + type);
        const item = {
          id: iid, session: sid, name: it.name || iid, type,
          load: it.load || 'external',                      // external | added (zavorra + peso corporeo)
          increment: num(it.increment) != null ? +it.increment : (type === 'lift' ? 2.5 : 0),
          rest: num(it.rest) || 0,
          progression: it.progression || (type === 'lift' ? 'rir' : 'none'),
          start: num(it.start), e1rmStart: num(it.e1rmStart), cap: num(it.cap),
          note: it.note || '', label: it.label || '',
          track: it.track || (sid + '/' + iid),
          backoffOf: it.backoffOf || null,                  // id dell'esercizio principale nella stessa seduta
          backoffFactor: num(it.backoffFactor) || 0.9,
          variants: (it.variants || []).map(v => typeof v === 'string' ? { name: v } : Object.assign({}, v)),
          flag: it.flag ? Object.assign({ name: 'Flag', reps: '1-15', variant: null }, it.flag) : null,
          activeWhen: it.activeWhen || null,                // { option, weeks: { voce: "intervallo" } }
          placement: it.placement || null,                  // id di una scelta settimanale (choices)
          bonus: !!it.bonus,                                // riceve le serie extra della regola bonus
          muscles: it.muscles || { direct: [], indirect: [] },
          secPerSet: num(it.secPerSet), transition: num(it.transition),
          cardio: !!it.cardio,
          plan: []
        };
        item.levels = it.levels || null;                       // progressione a livelli (es. leve), dal più facile
        item.levelRule = Object.assign({ simplifyBelow: 4, addRepsBelow: 8, consolidateAt: 10 }, it.levelRule || {});
        item.restMax = num(it.restMax);
        if (!['rir', 'double', 'linear', 'none', 'levels'].includes(item.progression)) throw new Error('Progressione sconosciuta per ' + item.name + ': ' + item.progression);
        item.variants.forEach(v => { if (v.track === true || v.own || v.weeks) v.track = v.track && v.track !== true ? v.track : item.track + '#' + slug(v.name); });
        item.plan = buildPlan(it, type, item.rest, weeks);
        item.variants.forEach(v => { if (v.weeks) v.plan = buildPlan(Object.assign({ rest: v.rest != null ? v.rest : item.rest }, v), type, v.rest != null ? +v.rest : item.rest, weeks); });
        sess.items.push(item);
      });
      p.sessions.push(sess);
    });
    if (!p.sessions.length) throw new Error('La scheda non ha sedute.');
    p.sessions.forEach(s => s.items.forEach(it => {
      if (it.backoffOf && !s.items.some(x => x.id === it.backoffOf)) throw new Error('Back-off di "' + it.name + '": esercizio principale "' + it.backoffOf + '" non trovato in ' + s.name);
    }));
    p.choices.forEach(c => { if (c.host && !p.sessions.some(x => x.id === c.host)) throw new Error('Scelta "' + c.id + '": seduta ospite "' + c.host + '" non trovata'); });
    return p;
  }

  function buildPlan(it, type, rest, weeks) {
        const table = Array.from({ length: weeks + 1 }, () => null);
        const spec = it.weeks || { ['1-' + weeks]: {} };
        const entries = Object.keys(spec).map(k => ({ ws: parseRange(k, weeks), v: spec[k] || {} }));
        const base = { sets: type === 'minutes' ? 1 : 0, repMin: null, repMax: null, rir: null, minutes: null, rest: rest };
        if (it.sets != null) base.sets = +it.sets;
        if (it.reps != null) { const r = parseReps(it.reps); base.repMin = r[0]; base.repMax = r[1]; }
        if (it.rir != null) base.rir = +it.rir;
        if (it.minutes != null) base.minutes = +it.minutes;
        let prev = base;
        for (let w = 1; w <= weeks; w++) {
          const row = Object.assign({}, prev);
          let hit = false;
          entries.forEach(e => {
            if (!e.ws.includes(w)) return;
            hit = true;
            const v = e.v;
            if (v.sets != null) row.sets = +v.sets;
            if (v.reps != null) { const r = parseReps(v.reps); row.repMin = r[0]; row.repMax = r[1]; }
            if (v.rir != null) row.rir = +v.rir;
            if (v.minutes != null) row.minutes = +v.minutes;
            if (v.rest != null) row.rest = +v.rest;
            if (v.secPerSet != null) row.secPerSet = +v.secPerSet;
            if (v.transition != null) row.transition = +v.transition;
          });
          if (!hit && w === 1) Object.assign(row, base);
          table[w] = row;
          prev = row;
        }
        return table;
  }

  /* ======================= utilità ======================= */

  const key = (w, sid) => w + ':' + sid;
  function setting(data, group, k) { const s = data.settings && data.settings[group]; return s && s[k] !== undefined && s[k] !== '' ? s[k] : undefined; }
  function optionValue(p, data, id) {
    const o = p.options.find(x => x.id === id);
    const v = data.settings && data.settings.options && data.settings.options[id];
    return v != null && v !== '' ? v : (o ? o.default : undefined);
  }
  /** Valore di una misura nella settimana w; con carry cerca anche nelle settimane precedenti (true = senza limite, n = al massimo n settimane prima). */
  function metricAt(data, id, w, carry) {
    const limit = carry === true ? Infinity : (+carry || 0);
    for (let k = w; k >= 1 && w - k <= limit; k--) {
      const v = data.weekly && data.weekly[k] && data.weekly[k][id];
      if (v !== undefined && v !== null && v !== '' && !isNaN(+v)) return +v;
    }
    return null;
  }
  function metricByRole(p, role) { return p.metrics.find(x => x.role === role); }
  function bodyweightAt(p, data, w) { const m = metricByRole(p, 'bodyweight'); return m ? metricAt(data, m.id, w, m.carryWeeks != null ? +m.carryWeeks : true) : null; }
  function roleAt(p, data, role, w) { const m = metricByRole(p, role); return m ? metricAt(data, m.id, w, false) : null; }
  function weekDate(data, w) {
    const sd = data.settings && data.settings.startDate;
    if (!sd) return null;
    const d = new Date(sd + 'T12:00:00');
    if (isNaN(d)) return null;
    d.setDate(d.getDate() + 7 * (w - 1));
    return d.toISOString().slice(0, 10);
  }
  function weekLabel(data, w) {
    const f = +(data.settings && data.settings.firstWeek) || 1;
    return f + w - 1;
  }
  function roundTo(x, step) {
    if (!step) return r6(x);
    return r6(Math.round(x / step) * step);
  }

  /* ======================= valutazione di un esercizio registrato ======================= */

  /**
   * Classifica un esercizio registrato e decide cosa fare la volta dopo.
   * Riproduce le colonne Y, Z, AA, AB, AC, AD, AM, AN, AO, AP, AZ di Calcoli.
   */
  function evaluate(item, plan, log, ctx) {
    const r = { status: 'DA COMPILARE', valid: false, minReps: null, avgReps: null, total: null, sets: 0,
      e1rm: null, estimate: null, negative: false, decline: false, stall: false, action: '', nextBase: null, filledSets: 0 };
    if (plan.sets === 0) { r.status = 'FUORI PROGRAMMA'; r.action = 'NON PIANIFICATO'; return r; }
    if (ctx.skipped) { r.status = 'SALTATA'; r.action = 'SALTATA · seduta'; return r; }
    if (!log) { r.action = 'DA COMPILARE'; return r; }
    const sets = plan.sets;
    const reps = (log.reps || []).slice(0, Math.max(1, sets)).map(num);
    const filled = reps.filter(x => x != null);
    r.filledSets = filled.filter(x => x > 0).length;
    const load = num(log.load), rirIn = num(log.rir);
    const any = load != null || rirIn != null || filled.length || log.effort || log.tech;
    const st = log.state || '';
    if (st === 'Dolore articolare') { r.status = 'DOLORE'; r.action = 'STOP DOLORE · sospendi'; return r; }
    if (SKIP_STATES.includes(st)) { r.status = 'SALTATA'; r.action = 'SALTATA · ' + st; return r; }
    const effort = log.effort || (any ? 'Giusta' : '');
    const tech = log.tech || (any ? 'Pulita' : '');
    if (st === 'Parziale') { r.status = filled.some(x => x > 0) ? 'PARZIALE' : 'MANCANO DATI'; r.action = r.status; return r; }
    const target = plan.rir;
    if (['Stop mentale', 'Limite fisico', 'Causa incerta'].includes(st)) {
      if (!filled.length) r.status = 'MANCANO DATI';
      else if (st === 'Stop mentale') r.status = 'STOP MENTALE';
      else if (st === 'Causa incerta') r.status = 'CAUSA INCERTA';
      else if (load == null || rirIn == null) r.status = 'MANCANO DATI';
      else r.status = (Math.min.apply(null, filled) < plan.repMin || rirIn < target || tech === 'Da migliorare') ? 'LIMITE FISICO' : 'CAUSA INCERTA';
    } else if (st === '' || st === 'Completato') {
      if (!any) { r.status = 'DA COMPILARE'; r.action = 'DA COMPILARE'; return r; }
      r.status = (filled.length !== sets || (load == null && item.load !== 'none') || rirIn == null) ? 'MANCANO DATI' : 'OK';
    } else { r.status = 'DATI NON VALIDI'; r.action = r.status; return r; }
    if (r.status !== 'OK' && r.status !== 'LIMITE FISICO') { r.action = r.status; return r; }

    r.valid = true;
    const minR = Math.min.apply(null, filled);
    r.minReps = minR;
    r.avgReps = filled.reduce((a, b) => a + b, 0) / filled.length;
    if (item.load === 'none') {
      r.total = null; r.estimate = 'CORPO LIBERO';
      r.negative = (tech !== 'Pulita' || minR < plan.repMin || effort === 'Molto dura');
      r.action = r.negative ? 'MANTIENI · SEDUTA DURA' : (minR >= plan.repMax ? 'VARIANTE PIÙ DIFFICILE' : 'AGGIUNGI RIPETIZIONI');
      return r;
    }
    const bw = item.load === 'added' ? ctx.bodyweight : 0;
    r.total = (bw == null) ? null : load + bw;
    const rir = rirIn;

    let est;
    if ((effort === 'Facile' && rir <= 1) || (effort === 'Molto dura' && rir >= 4) ||
        (effort === 'Facile' && rir >= 3 && minR < plan.repMin && minR + rir >= plan.repMin + target)) est = 'VERIFICA DATI';
    else if (r.status === 'LIMITE FISICO') est = 'LIMITE FISICO';
    else if (tech !== 'Pulita') est = 'TECNICA';
    else if (r.total == null) est = 'MISURA PESO CORPOREO';
    else if (minR < 1 || rir > 4 || minR + rir > 20 || (filled[0] - minR) > Math.max(4, filled[0] * 0.4)) est = 'STIMA INCERTA';
    else est = 'OK';
    r.estimate = est;
    if (est === 'OK') r.e1rm = r.total * (1 + (minR + rir) / 30);

    const lowRirButFine = !plan.deload && r.status === 'OK' && tech === 'Pulita' && rir < target && minR >= plan.repMin;
    if (est !== 'VERIFICA DATI') {
      r.negative = !lowRirButFine && (tech !== 'Pulita' || rir < target - 1 || minR < plan.repMin || effort === 'Molto dura');
    }
    // segnale di calo (AV): seduta negativa o e1RM sotto il 96% della precedente con lo stesso intervallo
    const comparable = !plan.deload && est !== 'VERIFICA DATI' && r.total != null;
    if (!lowRirButFine && comparable) {
      const pv = ctx.prev;
      r.decline = r.negative || !!(pv && r.e1rm != null && pv.ev.e1rm != null && pv.plan.repMin === plan.repMin &&
        pv.plan.repMax === plan.repMax && r.e1rm < 0.96 * pv.ev.e1rm);
    }
    // stallo (AN)
    const p1 = ctx.prev, p2 = ctx.prev2;
    if (p1 && p2 && r.status === 'OK' && !r.negative && est !== 'VERIFICA DATI' && ctx.recovery != null && ctx.recovery >= 3 && ctx.recovery <= 5 &&
        ctx.week - p2.week <= 6) {
      const same = q => q.ev.status === 'OK' && !q.ev.negative && +q.log.load === load && q.plan.repMin === plan.repMin &&
        q.plan.repMax === plan.repMax && q.plan.sets === plan.sets && q.ev.total > 0 &&
        Math.abs(q.ev.total - r.total) <= r.total * 0.01 && r.avgReps <= q.ev.avgReps && minR <= q.ev.minReps && rir <= +q.log.rir;
      r.stall = same(p1) && same(p2);
    }

    const inc = ctx.increment;
    let a;
    if (est === 'VERIFICA DATI') a = 'VERIFICA DATI';
    else if (r.total == null) a = 'MISURA PESO CORPOREO';
    else if (plan.deload) a = r.negative ? 'SCARICO FATICOSO' : 'SCARICO';
    else if (r.negative) {
      if (ctx.prevNegative && ctx.prevPrevNegative) a = load > inc ? 'RIDUCI · RIVEDI VOLUME' : (load > 0 ? 'RIDUCI · RIVEDI VOLUME' : 'RIVEDI VOLUME');
      else if (tech !== 'Pulita' || minR < plan.repMin || rir < target - 1) a = load > 0 ? (r.status === 'LIMITE FISICO' ? 'RIDUCI · LIMITE FISICO' : 'RIDUCI') : 'ASSISTI';
      else a = 'MANTIENI · SEDUTA DURA';
    }
    else if (ctx.recovery != null && ctx.recovery >= 1 && ctx.recovery <= 2) a = 'MANTIENI · RECUPERO';
    else if (rir < target) a = 'MANTIENI · RIR BASSO';
    else if (minR >= plan.repMax || (rir >= target + 2 && minR >= plan.repMin && effort !== 'Molto dura')) {
      if (est === 'STIMA INCERTA') a = 'STESSI KG · punta a ' + (minR + 1) + ' rip';
      else if (inc > r.total * 0.1) a = minR >= plan.repMax + 2 ? 'MICROCARICO O ALTRO ATTREZZO' : 'AGGIUNGI RIP · FINO A ' + (plan.repMax + 2);
      else a = load + inc > 1000 ? 'LIMITE KG' : 'MICROINCREMENTA';
    }
    else a = r.stall ? 'STALLO · RIVEDI VOLUME' : 'AGGIUNGI RIPETIZIONI';
    r.action = a;

    if (a === 'VERIFICA DATI' || a === 'MISURA PESO CORPOREO' || plan.deload) r.nextBase = null;
    else if (a === 'MICROINCREMENTA') r.nextBase = load + inc;
    else if (a.indexOf('RIDUCI') === 0) r.nextBase = Math.max(0, load - inc);
    else if (a === 'ASSISTI') r.nextBase = null;
    else r.nextBase = load;
    return r;
  }

  /* Progressione a livelli (colonna AO della riga Dragon flag): il livello scelto sostituisce i kg. */
  function evaluateLevels(item, plan, log, ctx) {
    const lv = log && log.level != null ? item.levels.indexOf(log.level) : -1;
    const lg = log ? Object.assign({}, log, { load: lv >= 0 ? lv + 1 : (log.level ? -1 : null) }) : log;
    const r = evaluate(Object.assign({}, item, { load: 'external', progression: 'rir' }), plan, lg, Object.assign({}, ctx, { increment: 1 }));
    r.total = null; r.e1rm = null; r.nextBase = null;
    if (lg && lg.load === -1) { r.status = 'DATI NON VALIDI'; r.valid = false; r.action = 'Scegli il livello dal menu'; return r; }
    if (!r.valid || r.status !== 'OK') return r;
    const tech = log.tech || 'Pulita', minR = r.minReps, rir = +log.rir, R = item.levelRule;
    let a;
    if (r.estimate === 'VERIFICA DATI') a = 'VERIFICA DATI';
    else if (plan.deload) a = 'SCARICO';
    else if (tech !== 'Pulita' || minR < R.simplifyBelow) a = 'SEMPLIFICA LEVA';
    else if (rir < plan.rir) a = 'MANTIENI · RIR BASSO';
    else if (minR < R.addRepsBelow) a = 'AGGIUNGI RIP';
    else if (lv === 0 && item.levels.length > 1) a = 'VALUTA ' + item.levels[1].toUpperCase();
    else if (minR < R.consolidateAt) a = 'STESSA LEVA · punta a ' + (minR + 1) + ' rip';
    else a = 'CONSOLIDA';
    r.action = a; r.level = log.level;
    return r;
  }

  /* Regole più semplici per schede che non usano il RIR (doppia progressione, lineare, libera). */
  function evaluateSimple(item, plan, log, ctx) {
    const pl = Object.assign({}, plan, { rir: plan.rir == null ? 0 : plan.rir });
    const lg = log ? Object.assign({}, log, { rir: num(log.rir) == null ? pl.rir : log.rir }) : log;
    const r = evaluate(item, pl, lg, ctx);
    if (!r.valid || plan.deload) return r;
    const load = +log.load, inc = ctx.increment;
    const reps = (log.reps || []).slice(0, plan.sets).map(Number);
    if (item.progression === 'double') {
      const top = reps.every(x => x >= plan.repMax), fail = reps.some(x => x < plan.repMin);
      r.action = top ? 'AUMENTA' : fail ? 'RIPETI' : 'AGGIUNGI RIPETIZIONI';
      r.nextBase = top ? load + inc : load;
    } else if (item.progression === 'linear') {
      const ok = reps.every(x => x >= plan.repMin);
      r.failed = !ok;
      if (ok) { r.action = 'AUMENTA'; r.nextBase = load + inc; }
      else if (ctx.prevFailed) { r.action = 'RIDUCI 10%'; r.nextBase = roundTo(load * 0.9, inc); }
      else { r.action = 'RIPETI'; r.nextBase = load; }
    } else { r.action = 'LIBERO'; r.nextBase = load; }
    return r;
  }

  /* ======================= calcolo completo della scheda ======================= */

  function startFor(p, data, item, track, plan, bw, mainStart) {
    const inc = increment(data, item, track);
    const s = setting(data, 'starts', track);
    if (s !== undefined && num(s) != null) return +s;
    const e = num(setting(data, 'e1rm', track)) != null ? +setting(data, 'e1rm', track) : item.e1rmStart;
    if (e != null && inc) {
      const b = item.load === 'added' ? (bw == null ? null : bw) : 0;
      if (b == null) return null;
      const n = Math.round((plan.repMin + plan.repMax) / 2) + plan.rir;
      const v = Math.max(0, Math.floor((e / (1 + n / 30) - b) / inc + EPS) * inc);
      return v > 0 ? r6(v) : null;
    }
    const v = track === item.track ? item.start : ((item.variants.find(x => x.track === track) || {}).start);
    if (v != null) return v;
    if (item.backoffOf && mainStart != null && inc) {
      const b = item.load === 'added' ? (bw == null ? null : bw) : 0;
      if (b == null) return null;
      const x = Math.max(0, Math.floor((item.backoffFactor * (mainStart + b) - b) / inc + EPS) * inc);
      return x > 0 ? r6(x) : null;
    }
    return null;
  }
  function increment(data, item, track) {
    const s = num(setting(data, 'increments', track));
    if (s != null) return s;
    const v = item.variants.find(x => x.track === track);
    if (v && num(v.increment) != null) return +v.increment;
    return item.increment;
  }
  function capFor(data, item, track) {
    const s = num(setting(data, 'caps', track));
    return s != null ? s : item.cap;
  }

  /** Variante scelta (o -1 se la scelta non è valida) e track da usare per lo storico. */
  function variantOf(item, log, lastVariant) {
    if (!item.variants.length) return { index: 0, name: '', track: item.track };
    const name = log && log.variant ? log.variant : (lastVariant || item.variants[0].name);
    const i = item.variants.findIndex(v => v.name === name);
    if (i < 0) return { index: -1, name, track: item.track };
    return { index: i, name, track: item.variants[i].track || item.track };
  }

  function activeSets(p, data, item, w, baseSets) {
    if (!item.activeWhen) return baseSets;
    const ch = optionValue(p, data, item.activeWhen.option);
    const range = item.activeWhen.weeks && item.activeWhen.weeks[ch];
    if (range == null) return 0;
    const ws = parseRange(range, p.weeks);
    return ws.includes(w) ? (baseSets || +item.activeWhen.sets || 0) : 0;
  }

  /**
   * Calcola tutta la scheda: modalità di ogni settimana (normale/scarico), serie extra, kg guida,
   * valutazioni, sedute aperte. Nessuna data: tutto deriva da ciò che è registrato.
   */
  function compute(p, dataIn) {
    const data = Object.assign({ logs: {}, weekly: {}, deload: {}, choices: {}, settings: {} }, dataIn || {});
    const W = p.weeks;
    const weeks = [null];
    const rows = {};                 // rows[w][sid][iid]
    const hist = {};                 // track -> [record validi e normali]
    const lastAny = {};              // track -> ultimo record con dati
    const lastVariant = {};          // item.track -> ultima variante valida
    const statsByWeek = {};
    for (let w = 1; w <= W; w++) {
      // ---- modalità della settimana (Recupero!J) ----
      const manual = data.deload[w];
      let mode = 'Normale', modeReason = '';
      if (manual === 'Scarica') { mode = 'Scarico'; modeReason = 'Scarico manuale'; }
      else if (manual === 'Prosegui') { modeReason = 'Prosegui · manuale'; }
      else if (p.deload.weeks.includes(w)) { mode = 'Scarico'; modeReason = 'Scarico programmato'; }
      else if (p.deload.auto && w >= (p.deload.auto.fromWeek || 3)) {
        const a = p.deload.auto, s1 = statsByWeek[w - 2], s2 = statsByWeek[w - 1];
        const reliable = s => s && s.comparable >= (a.minComparable || 4) && s.sessions >= (a.minSessions || 2) && s.monitored;
        const tired = s => s && s.fatigue === 1 && s.declines >= (a.minDeclines || 2);
        if (reliable(s1) && reliable(s2)) {
          if (tired(s1) && tired(s2)) { mode = 'Scarico'; modeReason = 'Scarico · cali e fatica'; }
          else if (s1.fatigue === 0 && s2.fatigue === 0 && s1.declines <= 1 && s2.declines <= 1) modeReason = 'Prosegui';
          else modeReason = 'Valuta scarico · segnali misti';
        } else modeReason = 'Dati insufficienti';
        if (p.deload.checkEvery && w % p.deload.checkEvery === 0) modeReason = modeReason.replace(/^Dati insufficienti$/, 'Check · dati incompleti').replace(/^Prosegui$/, 'Check · prosegui');
      }
      const deload = mode === 'Scarico';
      // ---- serie extra (polpacci +2) ----
      let bonusActive = false, bonusPending = false;
      if (p.bonus) {
        const on = optionValue(p, data, p.bonus.option) === p.bonus.value;
        const ok = k => statsByWeek[k] && statsByWeek[k].bonusOk;
        if (on) { bonusActive = !deload && ok(w - 1) && ok(w - 2); bonusPending = !bonusActive; }
      }
      const bw = bodyweightAt(p, data, w);
      const recovery = roleAt(p, data, 'recovery', w);
      const sleep = roleAt(p, data, 'sleep', w);
      const blk = p.blocks.find(b => b.weeks.includes(w));
      const wk = { week: w, blockName: blk ? blk.name : '', mode, deload, modeReason, bonusActive, bonusPending, bodyweight: bw, recovery, sleep,
        date: weekDate(data, w), label: weekLabel(data, w) };
      weeks[w] = wk;
      rows[w] = {};
      const stats = { comparable: 0, declines: 0, sessions: 0, monitored: false, fatigue: -1, bonusOk: false };
      let bonusAllOk = null;

      p.sessions.forEach(s => {
        const slog = data.logs[key(w, s.id)] || null;
        rows[w][s.id] = {};
        let sessionComparable = 0;
        s.items.forEach(item => {
          const ilog = slog && slog.items ? slog.items[item.id] : null;
          const v0 = variantOf(item, ilog, lastVariant[item.track]);
          const vdef = v0.index >= 0 ? item.variants[v0.index] : null;
          const base = (vdef && vdef.plan ? vdef.plan[w] : item.plan[w]) || { sets: 0 };
          let sets = activeSets(p, data, item, w, base.sets);
          // posizione scelta per la settimana (es. Military: 5ª seduta / in un'altra seduta / saltata)
          let placement = null;
          if (item.placement) {
            const ch = p.choices.find(c => c.id === item.placement);
            placement = (data.choices[w] && data.choices[w][item.placement]) || (ch ? ch.default : null);
            if (ch && placement === ch.skip) sets = 0;
          }
          const hostSession = (() => { const ch = item.placement && p.choices.find(c => c.id === item.placement); return ch && ch.host && placement === ch.hostChoice ? ch.host : null; })();
          const plan = Object.assign({}, base, { sets, deload, baseSets: sets, restMax: item.restMax });
          if (item.type === 'lift' && sets > 0) {
            if (deload) {
              plan.sets = Math.ceil(sets * p.deload.setsFactor - EPS);
              plan.rir = p.deload.rir;
              plan.rest = Math.max(p.deload.restMin, (base.rest || 0) - p.deload.restCut);
            } else if (item.bonus && bonusActive) plan.sets = sets + (p.bonus.sets || 1);
          }
          if (item.type === 'minutes' && deload && plan.minutes != null) plan.minutes = Math.round(plan.minutes * p.deload.cardioFactor);
          // variante e circuito
          const v = v0;
          plan.flagSets = 0;
          if (item.flag && !deload && sets >= 2 && v.index >= 0 && (!item.flag.variant || v.name === item.flag.variant)) plan.flagSets = 1;
          if (item.flag && item.flag.replaces !== false) plan.sets = Math.max(0, plan.sets - plan.flagSets);
          const track = v.track;
          const inc = increment(data, item, track);
          const row = { item, plan, log: ilog, variant: v, track, increment: inc, week: w, session: s.id, ctxBw: item.load === 'added' ? bw : 0, hostSession, placement };
          rows[w][s.id][item.id] = row;
          if (item.type !== 'lift') {
            row.ev = { status: ilog && num(ilog.minutes) != null ? 'OK' : 'DA COMPILARE', valid: false };
            return;
          }
          const H = hist[track] || [];
          const prev = H[H.length - 1], prev2 = H[H.length - 2];
          const itemBw = item.load === 'added' ? bw : 0;
          const ctx = { bodyweight: bw, recovery, week: w, skipped: !!(slog && slog.skipped), increment: inc, prev, prev2,
            prevNegative: !!(prev && prev.ev.negative && w - prev.week <= 6),
            prevPrevNegative: !!(prev2 && prev2.ev.negative && w - prev2.week <= 6),
            prevFailed: !!(prev && prev.ev.failed) };
          // ---- kg guida ----
          const mainRow = item.backoffOf ? rows[w][s.id][item.backoffOf] : null;
          const g = guideFor(p, data, item, row, H, prev, itemBw, bw, mainRow, lastAny[track]);
          row.guide = g;
          // ---- valutazione ----
          const ev = item.progression === 'rir' ? evaluate(item, plan, ilog, ctx)
            : item.progression === 'levels' ? evaluateLevels(item, plan, ilog, ctx) : evaluateSimple(item, plan, ilog, ctx);
          row.ev = ev;
          if (item.progression === 'levels') {
            g.load = null;
            g.level = (ilog && ilog.level) || (lastAny[track] && lastAny[track].log && lastAny[track].log.level) || item.levels[0];
            if (!g.reason || g.reason === 'CALIBRA' || g.reason === 'CONFIGURA TAGLIO' || g.reason === 'RIF. DA CALIBRARE') g.reason = 'Leva suggerita';
          }
          row.flagReps = ilog ? num(ilog.flagReps) : null;
          row.rest = restFor(p, plan, ev, ilog, g, itemBw, prev, recovery);
          if (ev.status !== 'DA COMPILARE' && ev.status !== 'FUORI PROGRAMMA') lastAny[track] = row;
          if (ev.valid && v.index >= 0) lastVariant[item.track] = v.name;
          const usable = ev.valid && !deload && (ev.total != null || item.progression === 'levels') && ev.estimate !== 'VERIFICA DATI';
          if (usable) { (hist[track] = H).push(row); stats.comparable++; sessionComparable++; if (ev.decline) stats.declines++; }
          if (item.bonus && plan.baseSets > 0) {
            const ok = usable && !ev.negative && !ev.decline && ev.e1rm != null;
            bonusAllOk = bonusAllOk === null ? ok : bonusAllOk && ok;
          }
        });
        if (sessionComparable > 0) stats.sessions++;
      });
      stats.monitored = recovery != null && sleep != null && recovery >= 1 && recovery <= 5 && sleep >= 1 && sleep <= 5;
      stats.fatigue = stats.monitored ? ((recovery <= 2 || sleep <= 2) ? 1 : 0) : -1;
      stats.bonusOk = !!bonusAllOk && stats.monitored && recovery >= 4 && sleep >= 3;
      wk.stats = stats;
      statsByWeek[w] = stats;
    }
    const model = { program: p, data, weeks, rows };
    model.currentWeek = currentWeek(model);
    return model;
  }

  function normalGuide(p, data, item, row, H, prev, bw) {
    const plan = row.plan, w = row.week, inc = row.increment;
    const out = { load: null, reason: '' };
    if (!prev) {
      out.load = startFor(p, data, item, row.track, plan, bw, null);
      out.reason = out.load == null ? 'CALIBRA' : 'RIF. DA CALIBRARE';
      return out;
    }
    const pp = prev.plan;
    const bwChange = item.load === 'added' && bw != null && prev.ctxBw != null ? bw - prev.ctxBw : 0;
    if (item.progression !== 'rir') { out.load = prev.ev.nextBase; if (out.load == null) out.reason = 'CALIBRA'; return out; }
    if (w - prev.week > 5) { out.reason = 'CALIBRA · pausa lunga'; return out; }
    if (item.load === 'added' && Math.abs(bwChange) > Math.max(0.5, (prev.ctxBw || 0) * 0.05)) { out.reason = 'CALIBRA · PESO CAMBIATO'; return out; }
    const block = x => Math.floor((x - 1) / p.blockWeeks);
    const targetChanged = plan.repMin !== pp.repMin || plan.repMax !== pp.repMax || (block(w) !== block(prev.week) && plan.rir !== pp.rir);
    if (targetChanged || Math.abs(bwChange) > 0.05) {
      const prevTotal = prev.ev.total, prevLoad = +prev.log.load, b = item.load === 'added' ? bw : 0;
      let ai = null;
      if (targetChanged) { if (prev.ev.e1rm != null) ai = prev.ev.e1rm / (1 + (Math.round((plan.repMin + plan.repMax) / 2) + plan.rir) / 30); }
      else if (prev.ev.nextBase != null) ai = prev.ev.nextBase + (prev.ctxBw || 0);
      const lo = 0.8 * prevTotal, hi = 1.075 * prevTotal;
      const aj = ai == null ? null : Math.min(Math.max(ai, lo), hi);
      const sumNow = plan.repMin + plan.repMax, sumPrev = pp.repMin + pp.repMax;
      if (aj == null || (targetChanged && ((sumNow > sumPrev && ai > prevTotal) || (sumNow < sumPrev && ai < prevTotal)))) { out.reason = 'CALIBRA'; return out; }
      const lower = Math.max(0, -Math.floor(-((Math.max(0, lo - b) - prevLoad) / inc + EPS)) * inc + prevLoad);
      const upper = Math.floor((hi - b - prevLoad) / inc + EPS) * inc + prevLoad;
      if (lower > upper) { out.reason = 'CALIBRA'; return out; }
      const mid = Math.round((aj - b - prevLoad) / inc) * inc + prevLoad;
      out.load = r6(Math.min(Math.max(mid, lower), upper));
      out.reason = targetChanged ? (Math.abs((ai || 0) - aj) > 0.001 || Math.abs(out.load + b - aj) > inc / 2 + 0.001 ? 'RICALIBRA · LIMITE'
        : (plan.repMin !== pp.repMin || plan.repMax !== pp.repMax ? 'RICALIBRA · CAMBIO RANGE' : 'RICALIBRA · CAMBIO RIR')) : 'RICALIBRA · PESO';
      return out;
    }
    out.load = prev.ev.nextBase;
    if (out.load == null) out.reason = 'CALIBRA';
    return out;
  }

  /** Kg guida (colonne AK, AL, AY, BE di Calcoli). */
  function guideFor(p, data, item, row, H, prev, itemBw, bw, mainRow, lastAnyRow) {
    const plan = row.plan, inc = row.increment;
    const out = { load: null, reason: '', from: '' };
    if (plan.sets + (plan.flagSets || 0) === 0) { out.reason = 'FUORI PROGRAMMA'; return out; }
    if (row.variant.index < 0) { out.reason = 'Scegli una variante'; return out; }
    if (item.progression === 'levels') { out.reason = 'Leva suggerita'; return out; }
    if (item.load === 'none') { out.reason = 'Corpo libero'; return out; }
    if (!inc) { out.reason = 'CONFIGURA TAGLIO'; return out; }
    if (item.load === 'added' && bw == null && prev) { out.reason = 'MISURA PESO CORPOREO'; return out; }
    if (row.log && row.log.state === 'Dolore articolare') { out.reason = 'STOP DOLORE · sospendi'; return out; }
    if (mainRow && mainRow.log && mainRow.log.state === 'Dolore articolare') { out.reason = 'STOP DOLORE · sospendi'; return out; }
    if (lastAnyRow && lastAnyRow.ev && lastAnyRow.ev.status === 'DOLORE' && lastAnyRow.week < row.week && !(row.log && row.ev && row.ev.valid)) {
      out.reason = 'RIENTRO DOPO DOLORE · scegli un carico da RIR ' + plan.rir;
    }
    let g = normalGuide(p, data, item, row, H, prev, bw);
    // back-off: guida dalle serie pesanti della stessa seduta (BE) e tetto (AK)
    if (mainRow && !plan.deload) {
      const m = mainRow, mev = m.ev;
      if (!g.load && g.load !== 0 && !prev) {
        const ms = normalGuide(p, data, m.item, m, null, null, bw).load;
        const st = startFor(p, data, item, row.track, plan, bw, ms);
        if (st != null) g = { load: st, reason: 'RIF. DA CALIBRARE' };
      }
      if (mev && mev.estimate === 'OK' && !mev.negative && m.plan.deload === false) {
        const b = item.load === 'added' ? bw : 0, mLoad = +m.log.load;
        const target = Math.min(mev.total * 0.95, mev.e1rm / (1 + (Math.round((plan.repMin + plan.repMax) / 2) + plan.rir) / 30));
        const be = Math.max(0, mLoad + Math.floor((target - b - mLoad) / inc + EPS) * inc);
        if (be >= 0.01 && be + b >= mev.total * 0.8 && be + b <= mev.total * 0.95 + 1e-6) {
          g = { load: (g.load != null && prev) ? Math.min(g.load, r6(be)) : r6(be), reason: 'Dalle serie pesanti' };
        }
      }
      if (g.load != null && m.log && num(m.log.load) != null && (m.log.reps || []).some(x => num(x) != null) &&
          mev && mev.status !== 'SALTATA' && mev.status !== 'DATI NON VALIDI' && m.ev.total != null) {
        const mt = mev.total, mLoad = +m.log.load;
        const capV = r6(mLoad + Math.floor((mt * ((mev.negative || mev.status === 'LIMITE FISICO') ? 0.85 : 0.95) - mt) / inc + EPS) * inc);
        if (capV >= 0 && capV < g.load) { g = { load: capV, reason: 'Tetto dalle serie pesanti di oggi' }; }
      }
    }
    if (g.load == null) { out.reason = out.reason || g.reason || 'CALIBRA'; return out; }
    let load = g.load;
    out.reason = out.reason || g.reason;
    if (plan.deload) {
      const b = prev ? Math.min(load, +prev.log.load) : load;
      if (b <= inc || (b > 0 && inc > 0.2 * (b + itemBw))) { out.reason = 'SCARICO · scegli un carico da RIR ' + plan.rir; return out; }
      const drop = Math.max(1, Math.ceil((b - Math.max(0, b - p.deload.loadDrop * (b + itemBw))) / inc - EPS));
      load = r6(Math.max(0, b - drop * inc));
      out.reason = (load === 0 && itemBw > 0.9 * (b + itemBw)) ? 'SCARICO · VALUTA ASSISTENZA' : 'SCARICO · RIR ' + plan.rir;
    }
    const cap = capFor(data, item, row.track);
    if (cap != null && cap > 0 && load > cap) { load = cap; out.reason = 'Massimo dell\'attrezzo'; }
    out.load = load;
    return out;
  }

  /** Pausa effettiva in secondi (colonna AQ). */
  function restFor(p, plan, ev, log, g, itemBw, prev, recovery) {
    if (!plan.sets) return 0;
    let r = Math.max(p.deload.restMin, (plan.rest || 0) - (plan.deload ? p.deload.restCut : 0));
    const valid = ev.valid;
    const overshoot = valid && ev.total != null && g && g.load != null && (g.load + itemBw) > 0 && ev.total >= (g.load + itemBw) * 1.05;
    if ((prev && prev.ev.negative) || (valid && (overshoot || ev.negative)) || (recovery != null && recovery >= 1 && recovery <= 2)) r += 30;
    const reps = log && log.reps ? log.reps.map(num) : [];
    if (valid && reps[0] != null && reps[1] != null && reps[1] < reps[0] * 0.8) r += 30;
    return Math.min(plan.restMax || p.time.restMax, r);
  }

  /* ======================= sedute e settimane ======================= */

  /** Righe mostrate in una seduta: le sue (meno quelle spostate altrove) più quelle ospitate. */
  function sessionRows(model, w, s) {
    const out = [];
    model.program.sessions.forEach(o => {
      const rs = model.rows[w] && model.rows[w][o.id];
      if (!rs) return;
      o.items.forEach(it => {
        const r = rs[it.id];
        if (!r) return;
        if (o.id === s.id ? !r.hostSession : r.hostSession === s.id) out.push(r);
      });
    });
    return out;
  }
  function sessionOpen(model, w, s) {
    const slog = model.data.logs[key(w, s.id)];
    if (slog && slog.skipped) return false;
    return sessionRows(model, w, s).some(r => {
      if (r.item.type !== 'lift' || r.plan.sets + (r.plan.flagSets || 0) === 0) return false;
      return !CLOSED_STATUSES.includes(r.ev.status);
    });
  }
  function sessionPlanned(model, w, s) {
    return sessionRows(model, w, s).some(r => r.item.type === 'lift' && r.plan.sets + (r.plan.flagSets || 0) > 0);
  }
  function currentWeek(model) {
    const p = model.program;
    for (let w = 1; w <= p.weeks; w++) {
      if (p.sessions.some(s => !s.optional && sessionPlanned(model, w, s) && sessionOpen(model, w, s))) return w;
    }
    return p.weeks + 1;
  }
  /** fatta · saltata · da fare · in corso · facoltativa · non prevista */
  function sessionStatus(model, w, s) {
    const slog = model.data.logs[key(w, s.id)];
    if (slog && slog.skipped) return 'saltata';
    if (!sessionPlanned(model, w, s)) return 'non prevista';
    if (!sessionOpen(model, w, s)) return 'fatta';
    if (s.optional) return w < model.currentWeek ? 'saltata' : 'facoltativa';
    const started = sessionRows(model, w, s).some(r => r.ev && r.ev.status !== 'DA COMPILARE' && r.ev.status !== 'FUORI PROGRAMMA');
    return started ? 'in corso' : 'da fare';
  }

  /** Cosa manca nella settimana w, solo in base alle sedute chiuse (mai alla data). */
  function reminders(model, w) {
    const p = model.program, data = model.data, out = [];
    const closed = s => sessionPlanned(model, w, s) && !sessionOpen(model, w, s) && !(data.logs[key(w, s.id)] || {}).skipped;
    p.sessions.forEach(s => {
      if (!closed(s)) return;
      s.items.forEach(it => {
        if (it.type !== 'minutes') return;
        const r = model.rows[w][s.id][it.id];
        if (!r || !r.plan.sets) return;
        const v = r.log && num(r.log.minutes);
        if (v == null) out.push({ kind: 'minutes', session: s, item: it, text: it.name.toLowerCase() + ' (in fondo a ' + s.name + ')' });
      });
    });
    const weekDone = !p.sessions.some(s => !s.optional && sessionPlanned(model, w, s) && sessionOpen(model, w, s));
    p.metrics.forEach(m => {
      if (m.optional) return;
      const v = data.weekly[w] && data.weekly[w][m.id];
      if (v !== undefined && v !== null && v !== '') return;
      let due;
      if (m.when === 'weekComplete') due = weekDone;
      else if (m.after && m.after.length) due = m.after.some(sid => { const s = p.sessions.find(x => x.id === sid); return s && closed(s); });
      else due = p.sessions.some(s => closed(s));
      if (due) out.push({ kind: 'metric', metric: m, text: m.label.toLowerCase() });
    });
    return out;
  }

  /** Riepilogo cardio della settimana: minuti fatti e obiettivi (foglio Cardio). */
  function cardio(model, w) {
    const p = model.program, data = model.data, out = [];
    p.sessions.forEach(s => s.items.forEach(it => {
      if (it.type !== 'minutes' || !it.cardio) return;
      const r = model.rows[w][s.id][it.id];
      if (!r || !r.plan.sets) return;
      out.push({ label: it.name + ' · ' + s.name, target: r.plan.minutes, done: r.log ? num(r.log.minutes) : null, source: 'session', session: s, item: it });
    }));
    p.metrics.filter(m => m.cardio).forEach(m => {
      let t = num(m.target);
      if (m.targets) Object.keys(m.targets).forEach(k => { if (parseRange(k, p.weeks).includes(w)) t = num(m.targets[k]); });
      if (t != null && model.weeks[w].deload) t = Math.round(t * p.deload.cardioFactor);
      out.push({ label: m.label, target: t, done: metricAt(data, m.id, w, false), source: 'metric', metric: m });
    });
    const done = out.filter(x => x.done != null).length;
    const total = out.reduce((a, x) => a + (x.done || 0), 0);
    return { items: out, done, count: out.length, minutes: total };
  }

  /** Peso orientativo della settimana dalla fascia di crescita (Monitoraggio). */
  function weightBand(model, w) {
    const m = metricByRole(model.program, 'bodyweight');
    if (!m || m.growthMin == null || m.growthMax == null) return null;
    const start = metricAt(model.data, m.id, 1, false);
    if (start == null) return null;
    const k = w - 1;
    return { min: Math.round(start * Math.pow(1 + m.growthMin, k) * 10) / 10, max: Math.round(start * Math.pow(1 + m.growthMax, k) * 10) / 10,
      delta: (() => { const v = metricAt(model.data, m.id, w, false); return v == null ? null : r6(v - start); })() };
  }

  /** Durata stimata delle sedute (foglio Tempi). */
  function times(model, w) {
    const p = model.program;
    return p.sessions.map(s => {
      let sets = 0, pauses = 0, ramps = 0, cardioMin = 0, pausesMax = 0;
      sessionRows(model, w, s).forEach(r => {
        const it = r.item;
        if (it.type === 'minutes') { if (r.plan.sets) cardioMin += r.plan.minutes || 0; return; }
        const n = r.plan.sets, f = r.plan.flagSets || 0;
        if (n + f === 0) return;
        const sps = r.plan.secPerSet != null ? r.plan.secPerSet : (it.secPerSet != null ? it.secPerSet : p.time.secPerSet);
        const tr = r.plan.transition != null ? r.plan.transition : (it.transition != null ? it.transition : p.time.transition);
        sets += n * sps / 60 + f * sps / 60;
        const rest = r.rest || r.plan.rest || 0;
        pauses += Math.max(0, n - 1) * rest / 60;
        pausesMax += Math.max(0, n - 1) * (it.restMax || p.time.restMax) / 60;
        ramps += tr / 60 + f * 45 / 60;
      });
      if (!sessionPlanned(model, w, s)) return { session: s, planned: false };
      const warm = p.time.warmup;
      const total = Math.round((warm + sets + pauses + ramps + cardioMin) * 10) / 10;
      const maxT = Math.round((total - pauses + pausesMax) * 10) / 10;
      const budget = num(setting(model.data, 'budgets', s.id)) != null ? +setting(model.data, 'budgets', s.id) : s.budget;
      const slog = model.data.logs[key(w, s.id)];
      const actual = slog ? num(slog.duration) : null;
      let warn = '';
      if (budget == null) warn = 'CONFIGURA BUDGET';
      else if (total > p.time.warnMinutes) warn = '>' + p.time.warnMinutes + ' · RIVEDI ACCESSORI';
      else if (total > budget) warn = 'SOPRA BUDGET';
      else if (maxT > p.time.warnMinutes) warn = 'PAUSE MAX >' + p.time.warnMinutes;
      return { session: s, planned: true, mode: model.weeks[w].mode, total, warmup: warm, sets, pauses, ramps, cardio: cardioMin,
        max: maxT, warn, budget, actual, diff: actual == null ? null : Math.round((actual - total) * 10) / 10 };
    });
  }

  /** Serie settimanali per gruppo muscolare (foglio Volumi). effective=true usa le serie registrate. */
  function volumes(model, w, effective) {
    const p = model.program, acc = {};
    p.sessions.forEach(s => s.items.forEach(it => {
      if (it.type !== 'lift' || s.optional && !effective) return;
      const r = model.rows[w][s.id][it.id];
      if (!r) return;
      const n = effective ? (r.ev.valid || ['PARZIALE', 'STOP MENTALE', 'LIMITE FISICO', 'CAUSA INCERTA'].includes(r.ev.status) ? r.ev.filledSets : 0) : r.plan.sets;
      if (!n) return;
      (it.muscles.direct || []).forEach(m => { acc[m] = acc[m] || { direct: 0, indirect: 0 }; acc[m].direct += n; });
      (it.muscles.indirect || []).forEach(m => { acc[m] = acc[m] || { direct: 0, indirect: 0 }; acc[m].indirect += n; });
      if (it.flag && r.plan.flagSets && it.flag.muscles) (it.flag.muscles.direct || []).forEach(m => { acc[m] = acc[m] || { direct: 0, indirect: 0 }; acc[m].direct += r.plan.flagSets; });
    }));
    const order = p.muscles.length ? p.muscles : Object.keys(acc);
    return order.filter(m => acc[m]).map(m => ({ muscle: m, direct: acc[m].direct, indirect: acc[m].indirect, fractional: acc[m].direct + 0.5 * acc[m].indirect }));
  }

  /** Storico e massimale stimato di un esercizio (Progressi, Massimali). */
  function progress(model, track) {
    const out = [];
    for (let w = 1; w <= model.program.weeks; w++) {
      Object.values(model.rows[w]).forEach(rs => Object.values(rs).forEach(r => {
        if (r.track !== track || !r.ev || !r.ev.valid) return;
        out.push({ week: w, load: +r.log.load, reps: (r.log.reps || []).slice(0, r.plan.sets).map(num), rir: num(r.log.rir), total: r.ev.total,
          e1rm: r.ev.e1rm, action: r.ev.action, deload: r.plan.deload, variant: r.variant.name });
      }));
    }
    return out;
  }
  function tracks(model) {
    const out = [], seen = new Set();
    model.program.sessions.forEach(s => s.items.forEach(it => {
      if (it.type !== 'lift') return;
      [it.track].concat(it.variants.filter(v => v.track && v.track !== it.track).map(v => v.track)).forEach(t => {
        if (seen.has(t)) return; seen.add(t);
        const v = it.variants.find(x => x.track === t);
        out.push({ track: t, item: it, session: s, name: v ? it.name + ' · ' + v.name : it.name });
      });
    }));
    return out;
  }

  /** e1RM da una serie di riferimento (Massimali): kg, ripetizioni, RIR. */
  function e1rmFromSet(load, reps, rir) {
    load = num(load); reps = num(reps); rir = num(rir);
    if (load == null || reps == null || rir == null) return null;
    if (reps === 1 && rir === 0) return load;
    if (reps >= 2 && reps + rir >= 3 && reps + rir <= 10) return load * (1 + (reps + rir) / 30);
    return null;
  }
  /** Kg guida della prima settimana da un e1RM (Massimali, colonna Kg guida). */
  function firstGuideFromE1rm(model, item, e1rm, bw) {
    const plan = item.plan[1];
    const inc = item.increment;
    if (e1rm == null || !inc || !plan || plan.repMin == null) return null;
    const b = item.load === 'added' ? (bw || 0) : 0;
    const raw = e1rm / (1 + (Math.round((plan.repMin + plan.repMax) / 2) + plan.rir) / 30) - b;
    if (raw < 0) return { load: null, note: 'Serve assistenza' };
    const v = Math.round(Math.floor(raw / inc + EPS) * inc * 1e4) / 1e4;
    return v === 0 && b ? { load: null, note: 'Taglio alto' } : { load: v };
  }

  /** Kg di partenza del ciclo successivo (Rinnovo). */
  function renewal(model, newBw) {
    const p = model.program, out = [];
    p.sessions.forEach(s => s.items.forEach(it => {
      if (it.type !== 'lift') return;
      const H = progress(model, it.track).filter(x => !x.deload);
      const last = H[H.length - 1];
      const inc = it.increment;
      const res = { item: it, session: s, load: null, outcome: 'Dati insufficienti', fromWeek: last ? last.week : null, e1rm: last ? last.e1rm : null };
      if (last && last.e1rm != null) {
        const bwPrev = it.load === 'added' ? (last.total - last.load) : 0;
        const bwNew = it.load === 'added' ? num(newBw) : 0;
        if (bwNew == null) { res.outcome = 'Peso nuovo?'; out.push(res); return; }
        const plan = it.plan[1];
        const tgt = last.e1rm / (1 + (Math.round((plan.repMin + plan.repMax) / 2) + plan.rir) / 30);
        const okBw = Math.abs(bwNew - bwPrev) <= Math.max(0.5, 0.05 * bwPrev);
        const recent = p.weeks - last.week <= 5;
        if (okBw && recent) {
          const tot = Math.max(0, last.load + Math.floor((Math.min(tgt, last.load + bwPrev) - bwNew - last.load) / inc + EPS) * inc) + bwNew;
          if (tot >= 0.8 * (last.load + bwPrev) && tot <= last.load + bwPrev + 1e-6 && tot - bwNew >= 0) { res.load = r6(tot - bwNew); res.outcome = 'Calibra'; }
        } else if (!okBw) res.outcome = 'Peso nuovo?';
      } else if (it.start == null && !H.length) res.outcome = 'Da calibrare';
      out.push(res);
    }));
    return out;
  }

  /** Controllo della configurazione (foglio Controllo). */
  function checks(model) {
    const p = model.program, data = model.data, out = [];
    const add = (group, label, status, target) => out.push({ group, label, status, target });
    add('Prima di allenarti', 'Data di inizio', data.settings.startDate ? 'OK' : 'Da impostare', 'settings.startDate');
    const bwm = metricByRole(p, 'bodyweight');
    if (bwm) add('Prima di allenarti', bwm.label + ' settimana 1', metricAt(data, bwm.id, 1, false) != null ? 'OK' : 'Da impostare', 'weekly.1.' + bwm.id);
    p.sessions.forEach(s => {
      if (s.optional) return;
      const b = num(setting(data, 'budgets', s.id)) != null ? setting(data, 'budgets', s.id) : s.budget;
      add('Prima di allenarti', 'Tempo ' + s.name, b != null && b >= 30 && b <= 180 ? 'OK' : 'Da impostare', 'settings.budgets.' + s.id);
    });
    p.sessions.forEach(s => s.items.forEach(it => {
      if (it.type !== 'lift') return;
      const r1 = model.rows[1][s.id][it.id];
      const anyWeek = it.plan.some((x, w) => w > 0 && x && x.sets > 0) || it.activeWhen;
      const group = s.optional ? 'Sedute facoltative e varianti' : 'Carichi del programma';
      const inc = increment(data, it, it.track);
      if (!anyWeek) { add(group, it.name + ' · ' + s.name, 'Non prevista', 'starts.' + it.track); return; }
      if (!inc || inc < 0.25 || inc > 50) { add(group, it.name + ' · ' + s.name, 'Da correggere', 'increments.' + it.track); return; }
      const st = startFor(p, data, it, it.track, it.plan[1].repMin != null ? it.plan[1] : (it.plan.find(x => x && x.repMin != null) || it.plan[1]), bodyweightAt(p, data, 1), null);
      const status = st != null || it.backoffOf ? 'OK' : (s.optional ? 'Facoltativo' : 'Da calibrare');
      add(group, it.name + ' · ' + s.name, r1 && r1.plan.sets === 0 && !s.optional && status !== 'OK' ? 'Non prevista' : status, 'starts.' + it.track);
      it.variants.filter(v => v.track && v.track !== it.track).forEach(v => {
        const vs = num(setting(data, 'starts', v.track)) != null || v.start != null;
        add('Sedute facoltative e varianti', it.name + ' · ' + v.name, vs ? 'OK' : 'Facoltativo', 'starts.' + v.track);
      });
    }));
    const count = st => out.filter(x => x.status === st).length;
    return { items: out, toSet: count('Da impostare'), toFix: count('Da correggere'), toCalibrate: count('Da calibrare') };
  }

  return { normalize, compute, sessionRows, evaluate, evaluateSimple, currentWeek, sessionStatus, sessionPlanned, sessionOpen, reminders, cardio,
    weightBand, times, volumes, progress, tracks, e1rmFromSet, firstGuideFromE1rm, renewal, checks, startFor, increment,
    bodyweightAt, metricAt, optionValue, weekDate, weekLabel, key, roundTo, parseRange, parseReps, slug, num,
    EFFORTS, TECHS, STATES, SKIP_STATES };
});
