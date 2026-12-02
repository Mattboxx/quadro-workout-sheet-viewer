/* Interfaccia della scheda. Il foglio conserva i dati, il motore risponde sul telefono. */
(function () {
  'use strict';
  const E = window.Engine;
  const G = window.SchedaGoogle.makeClient(window.SchedaConfig);
  if (G.callback?.route === 'fogli') {
    const target = new URL('./fogli/', location.href);
    target.hash = G.callback.error ? 'google-interrotto' : 'google';
    location.replace(target.href);
    return;
  }
  const $ = id => document.getElementById(id);
  const el = (tag, attrs, ...kids) => {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity)) { if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(String(c))); }
    return e;
  };
  const fmt = (x, d) => x == null || x === '' || isNaN(x) ? '—' : Number(x).toLocaleString('it-IT', { maximumFractionDigits: d == null ? 2 : d });
  const fmtPause = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const parseNum = s => { if (s == null) return null; const t = String(s).trim().replace(/\s/g, '').replace(',', '.'); return t === '' || isNaN(+t) ? null : +t; };
  const dateIt = iso => iso ? new Date(iso + 'T12:00:00').toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';

  /* ---------------- stato e salvataggio ---------------- */
  let S = { programSrc: null, data: null };
  let P = null, M = null;
  let demo = false, compare = [], observed = [], before = null, authTried = false, pendingRender = false;
  const ui = { open: new Set(), weekSel: {}, scroll: {} };

  function emptyData() { return { logs: {}, weekly: {}, deload: {}, choices: {}, settings: {}, cycles: [] }; }
  function recompute() {
    if (!S.programSrc) { P = null; M = null; return; }
    try {
      P = E.normalize(S.programSrc); M = E.compute(P, S.data);
      compare = window.SchedaSync.reconcile(M, observed, S.data);
    }
    catch (e) { P = null; M = null; console.error(e); toast('Scheda non valida: ' + e.message); }
  }
  function applyState(value) {
    if (value) {
      demo = false;
      S = { programSrc: value.program, data: value.data };
      observed = value.outputs;
    } else if (!demo) {
      S = { programSrc: null, data: emptyData() };
      observed = [];
    }
    before = structuredClone(S.data || emptyData());
    recompute();
    if (document.activeElement?.matches('input,textarea,select')) pendingRender = true;
    else render();
  }
  function commit(msg) {
    if (!demo) {
      const state = connection.stage(before, S.data);
      const incoming = connection.current();
      S.data = incoming?.data || structuredClone(before);
      observed = incoming?.outputs || [];
      if (state.rejected?.length) {
        msg = 'Campo non disponibile in questa struttura del foglio (' + state.rejected.join(', ') + ').';
      }
    }
    before = structuredClone(S.data);
    recompute(); render();
    if (msg) toast(msg);
  }
  function syncStatus(s) {
    const box = $('syncState'), message = $('syncMessage'), retry = $('syncRetry');
    let label = '', state = '';
    if (demo) label = 'Scheda di esempio';
    else if (!s.online && s.pending) { label = 'Offline: ' + s.pending + ' modifiche in attesa'; state = 'wait'; }
    else if (s.busy) { label = s.busy; state = 'wait'; }
    else if (s.error || s.storageError) { label = 'Errore: ' + (s.error || 'memoria locale non disponibile'); state = 'error'; }
    else if (!s.authenticated && s.connection) { label = s.pending ? s.pending + ' modifiche in attesa · accedi' : 'Accesso Google da rinnovare'; state = 'wait'; }
    else if (!s.online && s.ready) { label = 'Offline · copia dell’ultima lettura'; state = 'wait'; }
    else if (s.pending) { label = 'Salvataggio…'; state = 'wait'; }
    else if (s.ready && s.lastRead) label = 'Salvato nel foglio ✓';
    else label = 'Foglio non collegato';
    box.dataset.state = state;
    message.textContent = label;
    $('syncDiff').hidden = !compare.length || demo;
    retry.hidden = demo || !s.online || !!s.busy || (!s.error && !s.pending && (s.authenticated || !s.connection));
    retry.textContent = s.authenticated ? 'Riprova' : 'Accedi';
  }
  function resumeAuth() {
    if (authTried || G.callback?.error || !G.configured || !navigator.onLine || !connection.state().connection) return;
    authTried = true;
    try {
      if (sessionStorage.getItem('scheda:reauth-fallita')) return;
      sessionStorage.setItem('scheda:reauth-fallita', '1');
      G.signIn(route, true);
    } catch (error) { connection.reject(error); }
  }
  const connection = window.SchedaSync.create(G, { onChange: applyState, onStatus: syncStatus, onAuth: resumeAuth });
  $('syncRetry').addEventListener('click', () => G.valid() ? connection.retry() : signIn());
  $('syncDiff').addEventListener('click', () => go('dati'));
  document.addEventListener('focusout', () => {
    if (!pendingRender) return;
    setTimeout(() => {
      if (!pendingRender || document.activeElement?.matches('input,textarea,select')) return;
      pendingRender = false;
      render();
    }, 0);
  });

  /* ---------------- accesso ai dati ---------------- */
  const D = () => S.data;
  function slog(w, sid, create) {
    const k = E.key(w, sid);
    if (!D().logs[k] && create) D().logs[k] = { items: {} };
    const l = D().logs[k];
    if (l && !l.items) l.items = {};
    return l;
  }
  function ilog(w, sid, iid, create) {
    const l = slog(w, sid, create);
    if (!l) return null;
    if (!l.items[iid] && create) l.items[iid] = {};
    return l.items[iid] || null;
  }
  function setItem(w, sid, iid, field, value) {
    const it = ilog(w, sid, iid, true);
    if (value === null || value === '' || value === undefined) delete it[field]; else it[field] = value;
    const l = slog(w, sid, true);
    if (!l.date) l.date = new Date().toISOString().slice(0, 10);
    cleanup(w, sid);
  }
  function cleanup(w, sid) {
    const k = E.key(w, sid), l = D().logs[k];
    if (!l) return;
    Object.keys(l.items).forEach(i => {
      const x = l.items[i];
      if (x.reps && x.reps.every(v => v == null || v === '')) delete x.reps;
      if (!Object.keys(x).length) delete l.items[i];
    });
    if (!Object.keys(l.items).length && !l.skipped && l.duration == null) delete D().logs[k];
  }
  function setWeekly(w, id, value) {
    D().weekly[w] = D().weekly[w] || {};
    if (value === null || value === '' || value === undefined) delete D().weekly[w][id]; else D().weekly[w][id] = value;
    if (!Object.keys(D().weekly[w]).length) delete D().weekly[w];
  }
  function setSetting(group, k, value) {
    const st = D().settings;
    if (group) {
      st[group] = st[group] || {};
      if (value === null || value === '' || value === undefined) delete st[group][k]; else st[group][k] = value;
    } else if (value === null || value === '' || value === undefined) delete st[k]; else st[k] = value;
  }

  /* ---------------- componenti ---------------- */
  function chips(options, value, onPick, opts) {
    opts = opts || {};
    return el('div', { class: 'chips', role: 'group', 'aria-label': opts.label || '' },
      options.map(o => {
        const v = typeof o === 'object' ? o.value : o, t = typeof o === 'object' ? o.label : String(o);
        return el('button', { class: 'chip', type: 'button', 'aria-pressed': String(value === v),
          onclick: () => onPick(value === v && !opts.required ? null : v) }, t);
      }));
  }
  /** Campo numerico: salva su «change» (uscita dal campo o Invio). */
  function numField(id, label, value, onSave, o) {
    o = o || {};
    const msg = el('div', { class: 'msg' });
    const inp = el('input', { class: 'in', id, type: 'text', inputmode: o.int ? 'numeric' : 'decimal', autocomplete: 'off', enterkeyhint: 'done',
      value: value == null ? '' : String(value).replace('.', ','), placeholder: o.placeholder == null ? '—' : String(o.placeholder).replace('.', ',') });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
    inp.addEventListener('change', () => {
      const raw = inp.value.trim();
      if (raw === '') { msg.textContent = ''; inp.classList.remove('bad'); onSave(null); return; }
      const n = parseNum(raw);
      let err = '';
      if (n == null) err = 'Scrivi un numero';
      else if (o.int && n !== Math.round(n)) err = 'Numero intero';
      else if (o.min != null && n < o.min) err = 'Minimo ' + fmt(o.min);
      else if (o.max != null && n > o.max) err = 'Massimo ' + fmt(o.max);
      if (err) { msg.textContent = err; msg.className = 'msg bad'; inp.classList.add('bad'); return; }
      msg.textContent = ''; inp.classList.remove('bad');
      onSave(n);
    });
    const wrap = el('div', { class: 'field' + (o.step ? ' wide' : '') }, el('label', { for: id }, label));
    if (o.step) {
      const bump = d => { const cur = parseNum(inp.value); const base = cur != null ? cur : (o.placeholder != null ? +o.placeholder : 0); const nv = Math.max(o.min || 0, E.roundTo(base + d * o.step, o.step)); inp.value = String(nv).replace('.', ','); inp.dispatchEvent(new Event('change')); };
      wrap.append(el('div', { class: 'stepper' }, el('button', { type: 'button', 'aria-label': 'Meno ' + o.step, onclick: () => bump(-1) }, '−'), inp,
        el('button', { type: 'button', 'aria-label': 'Più ' + o.step, onclick: () => bump(1) }, '+')));
    } else wrap.append(inp);
    wrap.append(msg);
    return wrap;
  }
  function textField(id, label, value, onSave, o) {
    o = o || {};
    const inp = el(o.multiline ? 'textarea' : 'input', { class: 'in', id, type: o.type || 'text', value: o.multiline ? null : (value || ''), placeholder: o.placeholder || '' });
    if (o.multiline) inp.value = value || '';
    inp.addEventListener('change', () => onSave(inp.value.trim()));
    return el('div', { class: 'field' }, el('label', { for: id }, label), inp);
  }
  function statusPill(st) {
    const map = { 'fatta': ['p-done', 'Fatta'], 'saltata': ['p-opt', 'Saltata'], 'da fare': ['p-todo', 'Da fare'], 'in corso': ['p-todo', 'In corso'],
      'facoltativa': ['p-opt', 'Facoltativa'], 'non prevista': ['p-opt', 'Non prevista'] };
    const m = map[st] || ['p-opt', st];
    return el('span', { class: 'pill ' + m[0] }, m[1]);
  }
  function weekNav(w, onGo, sub) {
    return el('div', { class: 'weekhead' },
      el('button', { class: 'nav', 'aria-label': 'Settimana precedente', disabled: w <= 1, onclick: () => onGo(w - 1) }, '‹'),
      el('div', { class: 'wt' }, el('b', null, 'Sett. ' + E.weekLabel(D(), w)), el('span', null, sub)),
      el('button', { class: 'nav', 'aria-label': 'Settimana successiva', disabled: w >= P.weeks, onclick: () => onGo(w + 1) }, '›'));
  }
  function weekSub(w) {
    const wk = M.weeks[w], parts = [];
    if (wk.date) parts.push(dateIt(wk.date));
    parts.push(wk.blockName || 'blocco ' + (Math.floor((w - 1) / P.blockWeeks) + 1));
    if (wk.deload) parts.push('SCARICO');
    parts.push(w === M.currentWeek ? 'aperta' : w < M.currentWeek ? 'chiusa' : 'successiva');
    return parts.join(' · ');
  }

  /* ---------------- timer ---------------- */
  let tEnd = 0, tInt = null, wakeLock = null;
  function startTimer(sec) {
    tEnd = Date.now() + sec * 1000; $('timer').hidden = false; $('timer').classList.remove('done'); tick(); clearInterval(tInt); tInt = setInterval(tick, 250);
    try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { wakeLock = l; }).catch(() => {}); } catch (e) {}
  }
  function tick() {
    const left = Math.round((tEnd - Date.now()) / 1000);
    if (left <= 0) { $('tval').textContent = 'Vai!'; $('timer').classList.add('done'); clearInterval(tInt); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {} return; }
    $('tval').textContent = fmtPause(left);
  }
  $('tplus').addEventListener('click', () => { tEnd = Math.max(tEnd, Date.now()) + 30000; $('timer').classList.remove('done'); clearInterval(tInt); tInt = setInterval(tick, 250); tick(); });
  $('tstop').addEventListener('click', () => { clearInterval(tInt); $('timer').hidden = true; try { wakeLock && wakeLock.release(); } catch (e) {} });
  function toast(t) { const e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { e.hidden = true; }, 2600); }

  /* ---------------- menu e navigazione ---------------- */
  const MENU = [['oggi', 'Oggi'], ['agenda', 'Agenda'], ['settimana', 'Settimana'], ['progressi', 'Progressi'], ['massimali', 'Massimali'],
    ['impostazioni', 'Impostazioni'], ['controllo', 'Controllo'], ['tempi', 'Tempi'], ['volumi', 'Volumi'], ['rinnovo', 'Rinnovo'],
    ['archivio', 'Archivio'], ['guida', 'Guida'], ['dati', 'Collegamento']];
  $('menuBtn').addEventListener('click', () => {
    const m = $('menu');
    if (!m.hidden) { m.hidden = true; return; }
    m.replaceChildren(el('div', { class: 'grid' }, MENU.map(([h, t]) => el('a', { href: '#' + h }, t))));
    m.hidden = false;
  });
  let route = (location.hash || '#oggi').slice(1) || 'oggi';
  const stack = [];
  function go(h, noPush) {
    $('menu').hidden = true;
    if (h !== route && !noPush) stack.push(route);
    route = h;
    try { if (location.hash.slice(1) !== h) history.replaceState(null, '', '#' + h); } catch (e) {}
    render(true);
  }
  $('back').addEventListener('click', () => go(stack.length ? stack.pop() : 'oggi', true));
  window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && h !== route) go(h); });
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    go(a.getAttribute('href').slice(1));
  });

  /* ---------------- schermate ---------------- */
  function title(t, back) { $('ttl').textContent = t; $('back').hidden = !back; document.title = t + ' · Scheda palestra'; }

  function render(scrollTop) {
    const view = $('view');
    const [name, a, b] = route.split('/');
    if (!P) {
      if (name === 'dati') view.replaceChildren(...viewData());
      else { title('Scheda palestra', false); view.replaceChildren(...viewStart()); }
      return;
    }
    const y = window.scrollY;
    let content;
    switch (name) {
      case 'seduta': content = viewSession(a, +b || null); break;
      case 'settimana': content = viewWeek(+a || null); break;
      case 'agenda': content = viewAgenda(); break;
      case 'progressi': content = viewProgress(a ? decodeURIComponent(a) : null); break;
      case 'massimali': content = viewMax(); break;
      case 'impostazioni': content = viewSettings(); break;
      case 'controllo': content = viewChecks(); break;
      case 'tempi': content = viewTimes(+a || null); break;
      case 'volumi': content = viewVolumes(+a || null); break;
      case 'rinnovo': content = viewRenewal(); break;
      case 'archivio': content = viewArchive(); break;
      case 'guida': content = viewGuide(); break;
      case 'dati': content = viewData(); break;
      default: content = viewToday();
    }
    view.replaceChildren(...[].concat(content));
    if (scrollTop) window.scrollTo(0, 0); else window.scrollTo(0, y);
    if (!demo && name === 'seduta' && a) {
      const week = Math.max(1, Math.min(P.weeks, +b || M.currentWeek));
      queueMicrotask(() => connection.observe(week, a));
    }
  }

  /* ----- Oggi ----- */
  function viewToday() {
    title('Oggi', false);
    stack.length = 0;
    const w = Math.min(M.currentWeek, P.weeks);
    const done = M.currentWeek > P.weeks;
    const out = [];
    if (done) out.push(el('div', { class: 'banner ok' }, el('b', null, 'Ciclo completato.'), el('span', null, 'Apri Rinnovo per calcolare i kg del ciclo successivo.'), el('a', { href: '#rinnovo', class: 'btn small' }, 'Apri Rinnovo')));
    out.push(el('div', { class: 'row' }, el('span', { class: 'label grow' }, 'Settimana ' + E.weekLabel(D(), w) + (M.weeks[w].date ? ' · ' + dateIt(M.weeks[w].date) : '')),
      M.weeks[w].deload ? el('span', { class: 'pill p-info' }, 'Scarico') : null));
    const sessions = P.sessions.map(s => {
      const st = E.sessionStatus(M, w, s);
      const cls = st === 'da fare' || st === 'in corso' ? 'todo' : st === 'fatta' ? 'done' : '';
      return el('button', { class: 'srow ' + cls, onclick: () => go('seduta/' + s.id + '/' + w) },
        el('div', { class: 'grow' }, el('div', { class: 'nm' }, s.name + (s.optional ? ' (facoltativa)' : '')),
          el('div', { class: 'sub' }, sessionLine(w, s))), statusPill(st));
    });
    out.push(el('div', { class: 'col' }, sessions));
    const rem = E.reminders(M, w);
    const card = E.cardio(M, w);
    out.push(el('button', { class: 'srow', onclick: () => go('settimana/' + w) },
      el('div', { class: 'grow' }, el('div', { class: 'nm' }, 'Settimana ' + E.weekLabel(D(), w)),
        el('div', { class: 'sub' }, 'Cardio ' + card.done + '/' + card.count + ' · misure: ' + (measuresDone(w) ? 'compilate' : 'da compilare'))),
      el('span', { class: 'pill ' + (rem.length ? 'p-todo' : 'p-opt') }, rem.length ? 'Manca ' + rem.length : 'Apri')));
    if (rem.length) out.push(el('div', { class: 'banner' }, el('b', null, 'Manca: ' + rem.map(r => r.text).join(', ')),
      el('span', { class: 'small' }, 'Si basa sulle sedute già chiuse, non sulla data.')));
    const ck = E.checks(M);
    out.push(el('a', { class: 'srow', href: '#controllo', style: 'text-decoration:none;color:inherit' },
      el('div', { class: 'grow' }, el('div', { class: 'sub' }, 'Controllo impostazioni'),
        el('div', null, ck.toSet + ' da impostare · ' + ck.toFix + ' da correggere · ' + ck.toCalibrate + ' da calibrare')),
      el('span', { class: 'pill ' + (ck.toSet + ck.toFix ? 'p-bad' : 'p-opt') }, ck.toSet + ck.toFix ? 'Rivedi' : 'OK')));
    out.push(el('div', { class: 'row' }, ['agenda', 'progressi', 'guida'].map(h => el('a', { class: 'btn ghost small', href: '#' + h }, MENU.find(m => m[0] === h)[1]))));
    return out;
  }
  function sessionLine(w, s) {
    const rows = E.sessionRows(M, w, s).filter(r => r.item.type === 'lift' && r.plan.sets + (r.plan.flagSets || 0) > 0);
    const done = rows.filter(r => r.ev && ['OK', 'PARZIALE', 'SALTATA', 'STOP MENTALE', 'LIMITE FISICO', 'CAUSA INCERTA', 'DOLORE'].includes(r.ev.status)).length;
    return 'Settimana ' + E.weekLabel(D(), w) + ' · ' + done + '/' + rows.length + ' esercizi';
  }
  function measuresDone(w) {
    return P.metrics.filter(m => !m.optional && !m.cardio).every(m => E.metricAt(D(), m.id, w, false) != null);
  }

  /* ----- Seduta ----- */
  function viewSession(sid, wIn) {
    const s = P.sessions.find(x => x.id === sid);
    if (!s) return viewToday();
    const w = Math.max(1, Math.min(P.weeks, wIn || Math.min(M.currentWeek, P.weeks)));
    title(s.name, true);
    const wk = M.weeks[w];
    const sl = slog(w, sid, false) || {};
    const out = [weekNav(w, nw => go('seduta/' + sid + '/' + nw), weekSub(w))];
    const head = el('div', { class: 'col' });
    if (wk.deload) head.append(el('div', { class: 'banner' }, el('b', null, 'Settimana di scarico'), el('span', { class: 'small' }, 'Metà serie, RIR ' + P.deload.rir + ', carichi più bassi. ' + wk.modeReason)));
    // scelte della settimana ospitate in questa seduta (es. Military)
    P.choices.filter(c => c.host === sid).forEach(c => {
      const cur = (D().choices[w] && D().choices[w][c.id]) || c.default;
      head.append(el('div', { class: 'field' }, el('span', { class: 'flabel' }, c.label + ': dove la fai questa settimana'),
        chips(c.options, cur, v => { D().choices[w] = D().choices[w] || {}; if (v == null || v === c.default) delete D().choices[w][c.id]; else D().choices[w][c.id] = v; if (!Object.keys(D().choices[w]).length) delete D().choices[w]; commit(); }, { required: true })));
    });
    head.append(el('div', { class: 'row' },
      el('button', { class: 'btn ghost small', onclick: () => { const l = slog(w, sid, true); if (l.skipped) delete l.skipped; else l.skipped = true; cleanup(w, sid); commit(l.skipped ? 'Seduta segnata come saltata' : 'Seduta riaperta'); } },
        sl.skipped ? 'Seduta saltata · annulla' : 'Segna la seduta come saltata'),
      el('span', { class: 'grow' }), statusPill(E.sessionStatus(M, w, s))));
    out.push(head);
    if (sl.skipped) { out.push(el('p', { class: 'muted' }, 'Seduta saltata: i kg guida restano quelli dell\'ultima seduta valida.')); return out; }
    const rows = E.sessionRows(M, w, s);
    rows.filter(r => r.item.type === 'lift').forEach(r => out.push(exerciseCard(r, w)));
    // fine seduta: minuti (cyclette) e durata
    const mins = rows.filter(r => r.item.type === 'minutes' && r.plan.sets);
    const foot = el('div', { class: 'box col' }, el('span', { class: 'label' }, 'Fine seduta'));
    const fr = el('div', { class: 'fieldrow' });
    mins.forEach(r => fr.append(numField('m-' + w + sid + r.item.id, r.item.name + ' (min) · obiettivo ' + fmt(r.plan.minutes), r.log && r.log.minutes, v => { setItem(w, r.session, r.item.id, 'minutes', v); commit(); }, { int: true, min: 0, max: 300 })));
    const est = E.times(M, w).find(t => t.session.id === sid);
    fr.append(numField('d-' + w + sid, 'Durata seduta (min)' + (est && est.planned ? ' · stima ' + fmt(est.total, 0) : ''), sl.duration, v => { const l = slog(w, sid, true); if (v == null) delete l.duration; else l.duration = v; cleanup(w, sid); commit(); }, { min: 0, max: 300 }));
    foot.append(fr);
    out.push(foot);
    return out;
  }

  function exerciseCard(r, w) {
    const it = r.item, plan = r.plan, ev = r.ev || {}, g = r.guide || {};
    const key = w + ':' + r.session + ':' + it.id;
    const open = ui.open.has(key);
    const off = plan.sets + (plan.flagSets || 0) === 0;
    const card = el('article', { class: 'card' + (off ? ' off' : '') });
    const vname = it.variants.length ? ' · ' + r.variant.name : '';
    card.append(el('div', { class: 'chead' }, el('h3', null, it.name + (r.hostSession ? ' (da ' + P.sessions.find(x => x.id === r.session).name + ')' : '')), exPill(ev, off)));
    if (off) { card.append(el('div', { class: 'why' }, 'Fuori programma in questo blocco.')); return card; }
    const scheme = (plan.sets ? plan.sets + ' × ' + (plan.repMin === plan.repMax ? plan.repMin : plan.repMin + '–' + plan.repMax) + ' · RIR ' + plan.rir : '') +
      (plan.flagSets ? (plan.sets ? ' + ' : '') + it.flag.name + ' ' + it.flag.reps : '') + (plan.rest ? ' · pausa ' + fmtPause(r.rest || plan.rest) : '');
    const tgt = el('div', { class: 'target' });
    if (g.load != null) tgt.append(el('span', { class: 'kg' }, fmt(g.load), el('small', null, it.load === 'added' ? 'kg zavorra' : 'kg')));
    else if (g.level) tgt.append(el('span', { class: 'kg', style: 'font-size:26px' }, g.level));
    tgt.append(el('span', { class: 'scheme' }, scheme + vname));
    card.append(tgt);
    const why = [g.load == null && g.reason ? g.reason : (g.reason || ''), it.note].filter(Boolean).join(' · ');
    if (why) card.append(el('div', { class: 'why' }, why));
    const lg = loggedLine(r);
    if (lg && !open) card.append(lg);
    if (ev.action && ev.status !== 'DA COMPILARE') {
      const nb = ev.nextBase != null && ev.nextBase !== +((r.log || {}).load) ? ' → prossima volta ' + fmt(ev.nextBase) + ' kg' : '';
      card.append(el('div', { class: 'next' }, el('b', null, ev.action), nb));
    }
    const foot = el('div', { class: 'cfoot' });
    if (plan.rest || r.rest) foot.append(el('button', { class: 'timer-btn', onclick: () => startTimer(r.rest || plan.rest) }, '⏱ ' + fmtPause(r.rest || plan.rest)));
    foot.append(el('span', { class: 'grow' }));
    foot.append(el('button', { class: 'btn small' + (open ? ' ghost' : ''), onclick: () => { open ? ui.open.delete(key) : ui.open.add(key); render(); } }, open ? 'Fatto' : 'Registra'));
    card.append(foot);
    if (open) card.append(editPanel(r, w, key));
    return card;
  }
  function exPill(ev, off) {
    if (off) return el('span', { class: 'pill p-opt' }, 'Non in programma');
    const st = ev.status;
    if (st === 'OK') return el('span', { class: 'pill p-done' }, 'Registrato');
    if (['SALTATA', 'PARZIALE', 'STOP MENTALE', 'LIMITE FISICO', 'CAUSA INCERTA'].includes(st)) return el('span', { class: 'pill p-done' }, st.charAt(0) + st.slice(1).toLowerCase());
    if (st === 'DOLORE') return el('span', { class: 'pill p-bad' }, 'Dolore');
    if (st === 'DATI NON VALIDI') return el('span', { class: 'pill p-bad' }, 'Da correggere');
    if (st === 'MANCANO DATI') return el('span', { class: 'pill p-todo' }, 'Incompleto');
    return el('span', { class: 'pill p-opt' }, 'Da fare');
  }
  function loggedLine(r) {
    const l = r.log;
    if (!l) return null;
    const parts = [];
    if (l.variant) parts.push(['Variante', l.variant]);
    if (l.level) parts.push(['Leva', l.level]);
    if (l.load != null) parts.push(['Kg', fmt(l.load)]);
    const reps = (l.reps || []).slice(0, r.plan.sets).filter(x => x != null && x !== '');
    if (reps.length) parts.push(['Rip', reps.join(' / ')]);
    if (l.rir != null) parts.push(['RIR', l.rir]);
    if (l.flagReps != null) parts.push([r.item.flag ? r.item.flag.name : 'Flag', l.flagReps]);
    if (l.effort) parts.push(['Sforzo', l.effort]);
    if (l.tech) parts.push(['Tecnica', l.tech]);
    if (l.state) parts.push(['Stato', l.state]);
    if (!parts.length) return null;
    return el('div', { class: 'logged' }, parts.map(([k, v]) => el('span', null, el('em', null, k), v)));
  }
  function editPanel(r, w, key) {
    const it = r.item, plan = r.plan, l = r.log || {}, sid = r.session, g = r.guide || {};
    const save = (f, v) => { setItem(w, sid, it.id, f, v); commit(); };
    const box = el('div', { class: 'edit' });
    if (it.variants.length) box.append(el('div', { class: 'field' }, el('span', { class: 'flabel' }, 'Variante'),
      chips(it.variants.map(v => v.name), l.variant || r.variant.name, v => save('variant', v), { required: true })));
    if (it.levels && plan.sets) box.append(el('div', { class: 'field' }, el('span', { class: 'flabel' }, 'Leva (dalla più facile)'),
      chips(it.levels, l.level || null, v => save('level', v))));
    const row1 = el('div', { class: 'fieldrow' });
    if (it.load !== 'none' && plan.sets) {
      row1.append(numField('k-' + key, it.load === 'added' ? 'Zavorra kg' : 'Kg usati', l.load, v => save('load', v), { min: 0, max: 1000, step: r.increment || 2.5, placeholder: g.load }));
    }
    box.append(row1);
    if (plan.sets) {
      const reps = l.reps || [];
      const rr = el('div', { class: 'fieldrow' });
      for (let i = 0; i < plan.sets; i++) {
        rr.append(numField('r-' + key + '-' + i, 'Serie ' + (i + 1) + ' · rip', reps[i], v => {
          const arr = (ilog(w, sid, it.id, true).reps || []).slice();
          while (arr.length < plan.sets) arr.push(null);
          arr[i] = v; save('reps', arr);
        }, { int: true, min: 0, max: 50, placeholder: plan.repMax }));
      }
      box.append(rr);
      box.append(el('div', { class: 'field' }, el('span', { class: 'flabel' }, 'RIR finale (ripetizioni pulite rimaste nell\'ultima serie) · obiettivo ' + plan.rir),
        chips([0, 1, 2, 3, 4, 5, 6], l.rir == null ? null : +l.rir, v => save('rir', v))));
    }
    if (plan.flagSets) box.append(el('div', { class: 'fieldrow' }, numField('f-' + key, it.flag.name + ' · rip', l.flagReps, v => save('flagReps', v), { int: true, min: 0, max: 15 })));
    if (plan.sets) {
      box.append(el('div', { class: 'field' }, el('span', { class: 'flabel' }, 'Sforzo (vuoto = Giusta)'), chips(E.EFFORTS, l.effort || null, v => save('effort', v))));
      box.append(el('div', { class: 'field' }, el('span', { class: 'flabel' }, 'Tecnica (vuoto = Pulita)'), chips(E.TECHS, l.tech || null, v => save('tech', v))));
    }
    box.append(el('details', l.state ? { open: true } : null, el('summary', null, 'Stato dell\'esercizio' + (l.state ? ': ' + l.state : ' (vuoto = automatico)')),
      el('div', { style: 'margin-top:8px' }, chips(E.STATES, l.state || null, v => save('state', v)))));
    if (r.ev && r.ev.status === 'MANCANO DATI') box.append(el('div', { class: 'msg bad' }, howToFix(r)));
    return box;
  }
  function howToFix(r) {
    const l = r.log || {}, need = [];
    if (r.item.levels && !l.level) need.push('la leva');
    if (l.load == null && r.item.load !== 'none') need.push('i kg');
    const reps = (l.reps || []).slice(0, r.plan.sets).filter(x => x != null && x !== '');
    if (reps.length < r.plan.sets) need.push('le ripetizioni di ogni serie');
    if (l.rir == null) need.push('il RIR finale');
    return need.length ? 'Per chiudere l\'esercizio mancano ' + need.join(', ') + '.' : '';
  }

  /* ----- Settimana: cardio, misure, recupero ----- */
  function viewWeek(wIn) {
    const w = Math.max(1, Math.min(P.weeks, wIn || Math.min(M.currentWeek, P.weeks)));
    title('Settimana ' + E.weekLabel(D(), w), true);
    const wk = M.weeks[w];
    const out = [weekNav(w, nw => go('settimana/' + nw), weekSub(w))];
    // cardio
    const c = E.cardio(M, w);
    const cb = el('div', { class: 'box col' }, el('span', { class: 'label' }, 'Cardio · ' + c.done + '/' + c.count + ' · ' + fmt(c.minutes, 0) + ' min'));
    const cr = el('div', { class: 'fieldrow' });
    c.items.forEach(x => {
      if (x.source === 'metric') cr.append(numField('c-' + w + x.metric.id, x.label + ' · obiettivo ' + fmt(x.target, 0), x.done, v => { setWeekly(w, x.metric.id, v); commit(); }, { int: true, min: 0, max: 300 }));
      else cr.append(el('div', { class: 'field' }, el('span', { class: 'flabel' }, x.label + ' · obiettivo ' + fmt(x.target, 0)),
        el('div', { class: 'kg', style: 'font-size:26px' }, x.done == null ? '—' : fmt(x.done, 0) + ' min'),
        el('a', { class: 'small', href: '#seduta/' + x.session.id + '/' + w }, 'Si scrive in fondo a ' + x.session.name)));
    });
    cb.append(cr);
    out.push(cb);
    // misure
    const mb = el('div', { class: 'box col' }, el('span', { class: 'label' }, 'Misure e recupero'));
    const band = E.weightBand(M, w);
    if (band) mb.append(el('div', { class: 'small muted' }, 'Peso orientativo: ' + fmt(band.min, 1) + ' – ' + fmt(band.max, 1) + ' kg' + (band.delta != null ? ' · delta ' + (band.delta >= 0 ? '+' : '') + fmt(band.delta, 1) + ' kg' : '')));
    const mr = el('div', { class: 'fieldrow' });
    const notes = [];
    P.metrics.filter(m => !m.cardio).forEach(m => {
      const v = D().weekly[w] && D().weekly[w][m.id];
      if (m.text) { notes.push(textField('t-' + w + m.id, m.label, v, val => { setWeekly(w, m.id, val); commit(); }, { multiline: true })); return; }
      if (m.scale) { mr.append(el('div', { class: 'field', style: 'grid-column:1/-1' }, el('span', { class: 'flabel' }, m.label + ' (' + m.scale[0] + ' scarso … ' + m.scale[1] + ' ottimo)'),
        chips(range(m.scale[0], m.scale[1]), v == null ? null : +v, val => { setWeekly(w, m.id, val); commit(); }))); return; }
      mr.append(numField('w-' + w + m.id, m.label + (m.unit ? ' (' + m.unit + ')' : ''), v, val => { setWeekly(w, m.id, val); commit(); }, { min: m.min, max: m.max }));
    });
    mb.append(mr, ...notes);
    out.push(mb);
    // recupero e scarico
    const rb = el('div', { class: 'box col' }, el('span', { class: 'label' }, 'Recupero e scarico'));
    rb.append(el('div', null, el('b', null, wk.mode), ' · ' + (wk.modeReason || 'Automatico')));
    if (P.bonus) rb.append(el('div', { class: 'small muted' }, (P.options.find(o => o.id === P.bonus.option) || {}).label + ': ' + (wk.bonusActive ? 'attivo questa settimana' : (wk.bonusPending ? 'in attesa (servono due settimane affidabili con recupero ≥ 4 e sonno ≥ 3)' : 'spento'))));
    const st = wk.stats || {};
    rb.append(el('div', { class: 'small muted' }, 'Dati confrontabili ' + (st.comparable || 0) + ' · cali o sedute negative ' + (st.declines || 0) + ' · sedute coperte ' + (st.sessions || 0) + ' · monitoraggio ' + (st.monitored ? 'presente' : 'mancante')));
    const cur = D().deload[w] || '';
    rb.append(el('div', { class: 'field' }, el('span', { class: 'flabel' }, 'Scelta (vuoto = valutazione automatica)'),
      chips(['Scarica', 'Prosegui'], cur || null, v => { if (v) D().deload[w] = v; else delete D().deload[w]; commit(); })));
    if (P.deload.checkEvery && w % P.deload.checkEvery === 0) rb.append(el('div', { class: 'banner' }, 'Settimana di controllo: guarda cali, fatica e sonno prima di decidere.'));
    out.push(rb);
    return out;
  }
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  /* ----- Agenda ----- */
  function viewAgenda() {
    title('Agenda', true);
    const t = el('table', { class: 't' });
    t.append(el('tr', null, el('th', null, 'Sett.'), P.sessions.map(s => el('th', null, s.name.slice(0, 7))), el('th', null, 'Cardio'), el('th', null, 'Misure'), el('th', null, 'Recupero')));
    for (let w = 1; w <= P.weeks; w++) {
      const c = E.cardio(M, w);
      const wk = M.weeks[w];
      const rec = wk.deload ? 'Scarico' : (P.deload.checkEvery && w % P.deload.checkEvery === 0 ? 'Verifica' : 'Auto');
      t.append(el('tr', { style: w === M.currentWeek ? 'background:var(--soft)' : null },
        el('td', null, el('a', { href: '#settimana/' + w }, E.weekLabel(D(), w))),
        P.sessions.map(s => { const st = E.sessionStatus(M, w, s); const cls = st === 'fatta' ? 'd-done' : st === 'saltata' ? 'd-skip' : (st === 'da fare' || st === 'in corso') && w <= M.currentWeek ? 'd-todo' : 'd-opt';
          return el('td', null, el('a', { href: '#seduta/' + s.id + '/' + w, 'aria-label': s.name + ' ' + st }, el('span', { class: 'dot ' + cls }))); }),
        el('td', null, c.done + '/' + c.count), el('td', null, measuresDone(w) ? 'Compilato' : 'Da compilare'), el('td', null, rec)));
    }
    return [el('p', { class: 'small muted' }, 'Verde chiusa · arancio da fare · grigio facoltativa o futura. Tocca una voce per aprirla.'), el('div', { class: 'box scroll' }, t)];
  }

  /* ----- Progressi ----- */
  function viewProgress(track) {
    const tracks = E.tracks(M);
    if (track) {
      const t = tracks.find(x => x.track === track);
      title(t ? t.name : 'Progressi', true);
      const H = E.progress(M, track);
      const out = [];
      out.push(el('div', { class: 'box col' }, el('span', { class: 'label' }, 'e1RM stimato (kg totali)'), chart(H.filter(x => x.e1rm != null).map(x => [x.week, x.e1rm]))));
      const tb = el('table', { class: 't' }, el('tr', null, el('th', null, 'Sett.'), el('th', { class: 'r' }, 'Kg'), el('th', null, 'Rip'), el('th', { class: 'r' }, 'RIR'), el('th', { class: 'r' }, 'e1RM'), el('th', null, 'Azione')));
      H.forEach(x => tb.append(el('tr', null, el('td', null, E.weekLabel(D(), x.week) + (x.deload ? ' S' : '')), el('td', { class: 'r' }, fmt(x.load)), el('td', null, x.reps.join('/')),
        el('td', { class: 'r' }, x.rir), el('td', { class: 'r' }, fmt(x.e1rm, 1)), el('td', null, x.action))));
      out.push(el('div', { class: 'box scroll' }, H.length ? tb : el('p', { class: 'muted' }, 'Nessuna seduta valida registrata.')));
      return out;
    }
    title('Progressi', true);
    const out = [];
    const bwm = P.metrics.find(m => m.role === 'bodyweight');
    if (bwm) {
      const pts = []; for (let w = 1; w <= P.weeks; w++) { const v = E.metricAt(D(), bwm.id, w, false); if (v != null) pts.push([w, v]); }
      out.push(el('div', { class: 'box col' }, el('span', { class: 'label' }, bwm.label + ' (kg)'), pts.length ? chart(pts) : el('p', { class: 'muted small' }, 'Nessun peso registrato.')));
    }
    tracks.forEach(t => {
      const H = E.progress(M, t.track);
      const pts = H.filter(x => x.e1rm != null).map(x => [x.week, x.e1rm]);
      const last = H[H.length - 1];
      out.push(el('a', { class: 'srow', href: '#progressi/' + encodeURIComponent(t.track), style: 'text-decoration:none;color:inherit' },
        el('div', { class: 'grow' }, el('div', { style: 'font-weight:600' }, t.name), el('div', { class: 'sub' }, t.session.name + (last ? ' · ultima: ' + fmt(last.load) + ' kg × ' + last.reps.join('/') : ' · nessun dato'))),
        pts.length > 1 ? spark(pts) : el('span', { class: 'small muted num' }, pts.length ? fmt(pts[0][1], 1) : '')));
    });
    return out;
  }
  function chart(pts) {
    if (!pts.length) return el('p', { class: 'muted small' }, 'Servono sedute valide per il grafico.');
    const W = 320, H = 160, pad = 28;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 1), y0 = Math.min(...ys), y1 = Math.max(...ys, y0 + 1);
    const X = x => pad + (x - x0) / (x1 - x0) * (W - pad - 8), Y = y => H - 18 - (y - y0) / (y1 - y0) * (H - 30);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('class', 'chart'); svg.setAttribute('role', 'img');
    svg.innerHTML = '<line x1="' + pad + '" y1="' + (H - 18) + '" x2="' + W + '" y2="' + (H - 18) + '" stroke="currentColor" stroke-opacity=".2"/>' +
      '<path d="' + d + '" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>' +
      pts.map(p => '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="3.5" fill="var(--accent)"/>').join('') +
      '<text x="2" y="' + (Y(y1) + 4) + '" font-size="11" fill="currentColor" fill-opacity=".7">' + fmt(y1, 0) + '</text>' +
      '<text x="2" y="' + (Y(y0) + 4) + '" font-size="11" fill="currentColor" fill-opacity=".7">' + fmt(y0, 0) + '</text>' +
      '<text x="' + X(x0) + '" y="' + (H - 3) + '" font-size="11" fill="currentColor" fill-opacity=".7">s' + x0 + '</text>' +
      '<text x="' + (X(x1) - 18) + '" y="' + (H - 3) + '" font-size="11" fill="currentColor" fill-opacity=".7">s' + x1 + '</text>';
    svg.setAttribute('aria-label', 'Da ' + fmt(pts[0][1], 1) + ' a ' + fmt(pts[pts.length - 1][1], 1));
    return svg;
  }
  function spark(pts) {
    const s = chart(pts); s.setAttribute('class', 'spark'); s.style.width = '90px'; s.style.height = '36px'; return s;
  }

  /* ----- Massimali ----- */
  function viewMax() {
    title('Massimali', true);
    const ref = D().settings.refSets || {};
    const bw1 = E.bodyweightAt(P, D(), 1);
    const out = [el('p', { class: 'small muted' }, 'Usa una serie recente e pulita: ideale 3–6 ripetizioni con 1–3 di RIR. Ripetizioni + RIR fino a 10. Per gli esercizi zavorrati scrivi la zavorra e il peso corporeo di quel giorno.')];
    const tracks = E.tracks(M).filter(t => t.track === t.item.track && t.item.progression === 'rir' && !t.item.backoffOf && (t.item.start != null || (D().settings.starts || {})[t.track] != null || t.item.plan.some(x => x && x.sets > 0)));
    tracks.forEach(t => {
      const it = t.item, r = ref[t.track] || {};
      const setR = (f, v) => { const rs = D().settings.refSets = D().settings.refSets || {}; rs[t.track] = Object.assign({}, rs[t.track] || {}); if (v == null) delete rs[t.track][f]; else rs[t.track][f] = v; if (!Object.keys(rs[t.track]).length) delete rs[t.track]; commit(); };
      const bw = it.load === 'added' ? (r.bw != null ? r.bw : bw1) : 0;
      const e = it.load === 'added' && bw == null ? null : E.e1rmFromSet(r.load != null ? r.load + (bw || 0) : null, r.reps, r.rir);
      const fg = e != null ? E.firstGuideFromE1rm(M, it, e, bw1) : null;
      const H = E.progress(M, t.track).filter(x => x.e1rm != null);
      const last = H[H.length - 1];
      const box = el('div', { class: 'box col' }, el('div', { class: 'row' }, el('b', { class: 'grow' }, t.name), el('span', { class: 'small muted' }, t.session.name)));
      const fr = el('div', { class: 'fieldrow' },
        numField('mx-k-' + t.track, it.load === 'added' ? 'Zavorra kg' : 'Kg', r.load, v => setR('load', v), { min: 0, max: 1000 }),
        numField('mx-r-' + t.track, 'Rip', r.reps, v => setR('reps', v), { int: true, min: 1, max: 10 }),
        numField('mx-i-' + t.track, 'RIR', r.rir, v => setR('rir', v), { int: true, min: 0, max: 3 }));
      if (it.load === 'added') fr.append(numField('mx-b-' + t.track, 'Peso corporeo', r.bw, v => setR('bw', v), { min: 30, max: 350, placeholder: bw1 }));
      box.append(fr);
      box.append(el('div', { class: 'small' }, '1RM stimato: ', el('b', null, e == null ? '—' : fmt(e, 1) + ' kg'),
        fg ? (fg.load != null ? ' · kg guida settimana 1: ' + fmt(fg.load) : ' · ' + fg.note) : ''));
      if (fg && fg.load != null) box.append(el('button', { class: 'btn small ghost', onclick: () => { setSetting('starts', t.track, fg.load); commit('Kg di partenza impostati: ' + fmt(fg.load)); } }, 'Usa ' + fmt(fg.load) + ' kg come partenza'));
      if (last) box.append(el('div', { class: 'small muted' }, 'Ultima stima dal diario: ' + fmt(last.e1rm, 1) + ' kg' + (it.load === 'added' ? ' (solo zavorra ' + fmt(last.e1rm - (last.total - last.load), 1) + ')' : '') + ' · settimana ' + E.weekLabel(D(), last.week)));
      out.push(box);
    });
    return out;
  }

  /* ----- Impostazioni (Personalizza) ----- */
  function viewSettings() {
    title('Impostazioni', true);
    const st = D().settings;
    const out = [];
    const cal = el('div', { class: 'box col' }, el('span', { class: 'label' }, 'Calendario e obiettivo'));
    cal.append(el('div', { class: 'fieldrow' },
      textField('set-start', 'Data di inizio', st.startDate, v => { setSetting(null, 'startDate', v || null); commit(); }, { type: 'date' }),
      numField('set-first', 'Prima settimana', st.firstWeek, v => { setSetting(null, 'firstWeek', v); commit(); }, { int: true, min: 1, max: 977, placeholder: 1 }),
      numField('set-h', 'Altezza (cm)', st.height, v => { setSetting(null, 'height', v); commit(); }, { min: 100, max: 250 })));
    cal.append(textField('set-goal', 'Obiettivo', st.goal, v => { setSetting(null, 'goal', v); commit(); }));
    out.push(cal);
    if (P.options.length) {
      const ob = el('div', { class: 'box col' }, el('span', { class: 'label' }, 'Opzioni della scheda'));
      P.options.forEach(o => ob.append(el('div', { class: 'field' }, el('span', { class: 'flabel' }, o.label), chips(o.choices, E.optionValue(P, D(), o.id), v => { setSetting('options', o.id, v); commit(); }, { required: true }), o.help ? el('div', { class: 'small muted' }, o.help) : null)));
      out.push(ob);
    }
    const tb = el('div', { class: 'box col' }, el('span', { class: 'label' }, 'Tempo disponibile per seduta (minuti)'));
    const tr = el('div', { class: 'fieldrow' });
    P.sessions.filter(s => !s.optional).forEach(s => tr.append(numField('bud-' + s.id, s.name, (st.budgets || {})[s.id], v => { setSetting('budgets', s.id, v); commit(); }, { min: 30, max: 180, placeholder: s.budget })));
    tb.append(tr);
    out.push(tb);
    out.push(el('h2', { class: 'sec' }, 'Carichi per esercizio'));
    out.push(el('p', { class: 'small muted' }, 'Kg di riferimento: il carico di partenza (per i zavorrati solo la zavorra). Taglio: il salto di peso più piccolo che hai. e1RM iniziale: facoltativo, se lo conosci; ha la precedenza sui kg.'));
    E.tracks(M).forEach(t => {
      const it = t.item;
      const box = el('div', { class: 'box col' }, el('div', { class: 'row' }, el('b', { class: 'grow' }, t.name), el('span', { class: 'small muted' }, t.session.name + (it.backoffOf ? ' · back-off' : ''))));
      const v = it.variants.find(x => x.track === t.track);
      const defStart = v ? v.start : it.start;
      const defInc = v && v.increment != null ? v.increment : it.increment;
      box.append(el('div', { class: 'fieldrow' },
        numField('st-' + t.track, 'Kg rif.', (st.starts || {})[t.track], x => { setSetting('starts', t.track, x); commit(); }, { min: 0, max: 1000, placeholder: defStart }),
        numField('in-' + t.track, 'Taglio kg', (st.increments || {})[t.track], x => { setSetting('increments', t.track, x); commit(); }, { min: 0.25, max: 50, placeholder: defInc }),
        it.backoffOf ? null : numField('e1-' + t.track, 'e1RM iniziale', (st.e1rm || {})[t.track], x => { setSetting('e1rm', t.track, x); commit(); }, { min: 1, max: 1000 }),
        it.cap != null || (st.caps || {})[t.track] != null || /cav/i.test(it.name) ? numField('cap-' + t.track, 'Massimo attrezzo', (st.caps || {})[t.track], x => { setSetting('caps', t.track, x); commit(); }, { min: 0, max: 1000, placeholder: it.cap }) : null));
      if (it.note) box.append(el('div', { class: 'small muted' }, it.note));
      out.push(box);
    });
    return out;
  }

  /* ----- Controllo ----- */
  function viewChecks() {
    title('Controllo', true);
    const c = E.checks(M);
    const out = [el('div', { class: 'banner ' + (c.toSet + c.toFix ? 'bad' : 'ok') }, el('b', null, c.toSet + ' da impostare · ' + c.toFix + ' da correggere · ' + c.toCalibrate + ' da calibrare'),
      el('span', { class: 'small' }, 'Da calibrare: carichi da trovare in seduta con le rampe (serie di riscaldamento a carico crescente) fino al RIR indicato.'))];
    const groups = {};
    c.items.forEach(x => (groups[x.group] = groups[x.group] || []).push(x));
    Object.entries(groups).forEach(([g, items]) => {
      const t = el('table', { class: 't' });
      items.forEach(x => {
        const cls = x.status === 'OK' ? 'p-done' : x.status === 'Da impostare' || x.status === 'Da correggere' ? 'p-bad' : x.status === 'Da calibrare' ? 'p-todo' : 'p-opt';
        const href = x.target.startsWith('weekly') ? '#settimana/1' : '#impostazioni';
        t.append(el('tr', null, el('td', null, x.label), el('td', { class: 'r' }, el('a', { href }, el('span', { class: 'pill ' + cls }, x.status)))));
      });
      out.push(el('div', { class: 'box col' }, el('span', { class: 'label' }, g), t));
    });
    return out;
  }

  /* ----- Tempi ----- */
  function viewTimes(wIn) {
    const w = Math.max(1, Math.min(P.weeks, wIn || Math.min(M.currentWeek, P.weeks)));
    title('Tempi', true);
    const rows = E.times(M, w).filter(x => x.planned);
    const t = el('table', { class: 't' }, el('tr', null, ['Seduta', 'Totale', 'Serie', 'Pause', 'Rampe', 'Cardio', 'Max', 'Budget', 'Effettivi', 'Scarto'].map((h, i) => el('th', { class: i ? 'r' : null }, h))));
    rows.forEach(x => t.append(el('tr', null, el('td', null, x.session.name, x.warn ? el('div', { class: 'small', style: 'color:var(--warn)' }, x.warn) : null),
      [x.total, x.sets, x.pauses, x.ramps, x.cardio, x.max, x.budget, x.actual, x.diff].map(v => el('td', { class: 'r' }, fmt(v, 0))))));
    return [weekNav(w, nw => go('tempi/' + nw), weekSub(w)), el('p', { class: 'small muted' }, 'Minuti stimati: riscaldamento ' + P.time.warmup + ' min, serie, pause effettive, rampe e cambi di attrezzo, cardio. «Max» usa le pause massime.'), el('div', { class: 'box scroll' }, t)];
  }

  /* ----- Volumi ----- */
  function viewVolumes(wIn) {
    const w = Math.max(1, Math.min(P.weeks, wIn || Math.min(M.currentWeek, P.weeks)));
    title('Volumi', true);
    const plan = E.volumes(M, w, false), eff = E.volumes(M, w, true);
    const t = el('table', { class: 't' }, el('tr', null, ['Gruppo', 'Dirette', 'Indirette', 'Fraz.', 'Fatte'].map((h, i) => el('th', { class: i ? 'r' : null }, h))));
    plan.forEach(x => { const e = eff.find(y => y.muscle === x.muscle); t.append(el('tr', null, el('td', null, x.muscle), el('td', { class: 'r' }, x.direct), el('td', { class: 'r' }, x.indirect), el('td', { class: 'r' }, fmt(x.fractional, 1)), el('td', { class: 'r' }, e ? fmt(e.fractional, 1) : '0'))); });
    return [weekNav(w, nw => go('volumi/' + nw), weekSub(w)), el('p', { class: 'small muted' }, 'Serie settimanali pianificate per gruppo nelle sedute obbligatorie. Frazionali = dirette + metà delle indirette. «Fatte» conta le serie registrate (anche Spalle).'), el('div', { class: 'box scroll' }, t)];
  }

  /* ----- Rinnovo ----- */
  function viewRenewal() {
    title('Rinnovo', true);
    const st = D().settings;
    const nb = st.renewBw;
    const res = E.renewal(M, nb);
    const out = [el('p', { class: 'small muted' }, 'A fine ciclo scrivi il peso attuale. I kg del ciclo successivo derivano dall’ultima stima valida.'),
      el('div', { class: 'box' }, numField('ren-bw', 'Peso del nuovo ciclo (kg)', nb, v => { setSetting(null, 'renewBw', v); commit(); }, { min: 30, max: 350 }))];
    const t = el('table', { class: 't' }, el('tr', null, ['Esercizio', 'Kg guida', 'Esito', 'Sett.'].map((h, i) => el('th', { class: i === 1 || i === 3 ? 'r' : null }, h))));
    res.forEach(x => t.append(el('tr', null, el('td', null, x.item.name, el('div', { class: 'small muted' }, x.session.name)), el('td', { class: 'r' }, fmt(x.load)), el('td', null, x.outcome), el('td', { class: 'r' }, x.fromWeek ? E.weekLabel(D(), x.fromWeek) : '—'))));
    out.push(el('div', { class: 'box scroll' }, t));
    if (!demo) {
      out.push(el('p', { class: 'small muted' }, 'Per avviare un nuovo ciclo, duplica la scheda Google e apri la copia da Collegamento. Lo storico resta nella scheda del ciclo concluso.'));
      return out;
    }
    const confirmBox = el('div', { class: 'col', hidden: true },
      el('div', { class: 'banner' }, 'Il ciclo attuale va in Archivio e la scheda riparte dalla settimana 1 con i kg qui sopra. Confermi?'),
      el('div', { class: 'row' }, el('button', { class: 'btn', onclick: () => newCycle(res) }, 'Sì, avvia il nuovo ciclo'), el('button', { class: 'btn ghost', onclick: () => { confirmBox.hidden = true; } }, 'Annulla')));
    out.push(el('button', { class: 'btn', onclick: () => { confirmBox.hidden = false; } }, 'Avvia il nuovo ciclo'), confirmBox);
    return out;
  }
  function newCycle(res) {
    const d = D();
    d.cycles.push({ ended: new Date().toISOString().slice(0, 10), program: P.name, logs: d.logs, weekly: d.weekly, deload: d.deload, choices: d.choices });
    d.logs = {}; d.weekly = {}; d.deload = {}; d.choices = {};
    d.settings.starts = d.settings.starts || {};
    res.forEach(x => { if (x.load != null) d.settings.starts[x.item.track] = x.load; });
    if (d.settings.renewBw) { d.weekly[1] = { }; const bwm = P.metrics.find(m => m.role === 'bodyweight'); if (bwm) d.weekly[1][bwm.id] = d.settings.renewBw; delete d.settings.renewBw; }
    commit('Nuovo ciclo avviato');
    go('oggi');
  }

  /* ----- Archivio ----- */
  function viewArchive() {
    title('Archivio', true);
    const out = [];
    if (P.archive && P.archive.length) out.push(el('div', { class: 'box col' }, el('span', { class: 'label' }, 'Esercizi sostituiti'), P.archive.map(a => el('div', null, el('b', null, a.name), ' · ' + (a.session || '') + (a.note ? ' · ' + a.note : '')))));
    const cy = D().cycles || [];
    if (!cy.length) out.push(el('p', { class: 'muted' }, 'Nessun ciclo archiviato. Quando avvii un nuovo ciclo da Rinnovo, il precedente compare qui.'));
    cy.slice().reverse().forEach((c, i) => {
      const n = Object.keys(c.logs || {}).length;
      out.push(el('details', { class: 'box' }, el('summary', null, 'Ciclo chiuso il ' + dateIt(c.ended) + ' · ' + n + ' sedute registrate'),
        el('pre', { class: 'small', style: 'white-space:pre-wrap;overflow-x:auto' }, Object.entries(c.logs || {}).map(([k, l]) => k + ': ' + Object.entries(l.items || {}).map(([i, x]) => i + ' ' + (x.load != null ? x.load + 'kg ' : '') + (x.reps || []).filter(v => v != null).join('/') + (x.rir != null ? ' RIR' + x.rir : '') + (x.minutes != null ? x.minutes + 'min' : '')).join(', ')).join('\n'))));
    });
    return out;
  }

  /* ----- Guida ----- */
  function viewGuide() {
    title('Guida', true);
    const sec = (h, ...ps) => [el('h3', null, h), ...ps.map(p => el('p', null, p))];
    return [el('div', { class: 'box guide' },
      sec('Come si usa', 'Apri Oggi e tocca la seduta: si apre la settimana da compilare. Ogni esercizio si legge e basta; tocca Registra per scrivere kg, ripetizioni e RIR. Tutto si salva da solo e si ricalcola subito.'),
      sec('I colori', 'Arancio: seduta da fare. Verde: chiusa (fatta o saltata). Grigio: facoltativa. Una seduta si chiude da sola quando ogni esercizio previsto ha un esito. Quando chiudi le sedute obbligatorie, la settimana passa alla successiva: conta quello che registri, non la data.'),
      sec('Ogni allenamento', 'Sotto il nome leggi serie × ripetizioni, RIR, pausa e i kg guida. Confermali con le prime serie. Dopo l\'esercizio scrivi kg, ripetizioni di ogni serie e RIR finale. Sforzo e Tecnica: lasciali vuoti se è andata normale. Sotto i dati leggi cosa fare la prossima volta. A fine seduta scrivi i minuti di cyclette e la durata.'),
      sec('Hai saltato qualcosa?', 'Un esercizio: scegli il motivo in Stato dell\'esercizio. Una seduta intera: «Segna la seduta come saltata». Dolore articolare sospende l\'esercizio. Stop mentale e Causa incerta non contano come fallimento.'),
      sec('Le parole', 'RIR finale: ripetizioni pulite rimaste nell\'ultima serie. Kg guida: il peso suggerito per oggi. Taglio: il salto di peso più piccolo che hai. Rampe: serie di riscaldamento a carico crescente. Back-off: serie più leggere dopo il fondamentale. Scarico: settimana più leggera (metà serie, RIR 4, carichi −12%). e1RM: massimale stimato = kg × (1 + (ripetizioni + RIR)/30). Blocchi: gruppi di settimane con gli stessi obiettivi.'),
      sec('Ogni settimana, ogni mese, a fine ciclo', 'Ogni settimana in Settimana: peso medio, recupero e sonno da 1 a 5, camminata. Nelle settimane di controllo guarda Recupero e scarico. A fine ciclo apri Rinnovo.'),
      sec('Domande frequenti', 'Ho saltato una settimana: nessun problema, la scheda segue le sedute registrate. La guida in kg non mi torna: usa il peso che ti fa fare le ripetizioni col RIR indicato e scrivi quello. L\'attrezzo è occupato: cambia Variante. Ho scritto un numero sbagliato: correggilo, i calcoli si aggiornano subito.'),
      sec('I tuoi dati', 'Le registrazioni sono nel foglio Google. Quando manca la rete l’app conserva le modifiche in attesa. Aspetta «Salvato nel foglio» prima di cancellare i dati del browser o cambiare telefono.'))];
  }

  /* ----- Collegamento ----- */
  function signIn() {
    try { G.signIn(route); } catch (error) { connection.reject(error); render(); }
  }
  async function pickSheet() {
    try {
      const target = await G.chooseFile();
      if (target && await connection.link(target)) go('oggi');
    } catch (error) { connection.reject(error); render(); }
  }
  function viewData() {
    title('Collegamento', true);
    const s = connection.state();
    const latest = s.lastRead ? new Date(s.lastRead).toLocaleString('it-IT') : '—';
    const card = el('div', { class: 'box col' },
      el('span', { class: 'label' }, 'Foglio attivo'),
      el('b', null, s.connection?.name || 'Nessun foglio selezionato'),
      s.account ? el('p', { class: 'small muted' }, s.account.emailAddress || s.account.displayName) : null,
      el('p', { class: 'small muted' }, 'Ultima lettura · ' + latest),
      el('div', { class: 'row' },
        s.authenticated
          ? el('button', { class: 'btn', onclick: pickSheet, disabled: !!s.busy || !!s.pending }, s.connection ? 'Cambia foglio' : 'Scegli il foglio')
          : s.configured ? el('button', { class: 'btn', onclick: signIn }, 'Accedi con Google') : null,
        s.connection ? el('button', { class: 'btn ghost', onclick: () => connection.refresh(true), disabled: !!s.busy || !s.authenticated }, 'Rileggi struttura') : null,
        s.connection ? el('button', { class: 'btn ghost', onclick: () => {
          try { connection.disconnect(); go('oggi'); } catch (error) { toast(error.message); }
        }, disabled: !!s.pending || !!s.busy }, 'Scollega') : null));
    if (!s.configured) card.append(el('p', { class: 'small muted' }, 'Accesso Google da configurare. Per ora puoi usare la scheda di esempio dalla pagina iniziale.'));
    else if (!s.authenticated && window.google?.accounts?.oauth2) card.append(el('button', {
      class: 'btn ghost', onclick: () => G.popupSignIn().then(() => connection.start()).catch(error => connection.reject(error))
    }, 'Accedi con popup'));
    if (s.pending) card.append(el('p', { class: 'small muted' }, s.pending + ' modifiche da inviare.'));
    if (s.blocked) {
      const decision = el('div', { class: 'col', hidden: true },
        el('p', null, 'Rimuovi dalla coda le modifiche a celle che il foglio ha bloccato?'),
        el('div', { class: 'row' },
          el('button', { class: 'btn', onclick: () => connection.discardBlocked() }, 'Sì, rimuovi dalla coda'),
          el('button', { class: 'btn ghost', onclick: () => { decision.hidden = true; } }, 'Annulla')));
      card.append(el('button', { class: 'btn ghost small', onclick: () => { decision.hidden = false; } }, 'Scarta modifiche bloccate'), decision);
    }
    const out = [card];
    if (compare.length) {
      out.push(el('details', { class: 'box' }, el('summary', null, 'Differenze motore/foglio · ' + compare.length),
        el('p', { class: 'small muted' }, 'La scheda usa i valori confermati dal foglio.'),
        el('ul', { class: 'diffs' }, compare.map(row => el('li', null,
          'Settimana ' + row.week + ' · ' + row.name + ' · ' + row.key + ' · app ' + (row.app ?? '—') + ' → foglio ' + (row.sheet ?? '—'))))));
    }
    return out;
  }

  /* ----- primo avvio ----- */
  function viewStart() {
    const s = connection.state();
    const customLabel = s.connection ? 'Apri il collegamento' : s.authenticated ? 'Scegli il foglio' : 'Accedi con Google';
    const action = s.connection ? () => go('dati') : s.authenticated ? pickSheet : signIn;
    return [el('div', { class: 'box col' }, el('h2', { class: 'sec' }, 'La tua scheda'),
      el('p', null, s.configured
        ? 'Accedi con Google e scegli la scheda. Leggi la seduta e tocca «Registra» solo quando devi scrivere.'
        : 'Accesso Google da configurare. Puoi provare l’app con la scheda di esempio.'),
      el('div', { class: 'row' },
        s.configured || s.connection ? el('button', { class: 'btn', onclick: action, disabled: !!s.busy }, customLabel) : null,
        el('button', { class: s.configured ? 'btn ghost' : 'btn', onclick: () => fetch('programmi/esempio.json').then(r => {
          if (!r.ok) throw new Error('Dati di esempio non disponibili');
          return r.json();
        }).then(p => {
          demo = true; S = { programSrc: p, data: emptyData() }; observed = [];
          connection.notify(); commit('Scheda di esempio caricata'); go('oggi');
        }).catch(() => toast('Scheda di esempio non disponibile offline.')) }, 'Prova l’esempio')), el('a', { class: 'small', href: 'privacy.html', target: '_blank', rel: 'noopener' }, 'Informativa sulla privacy'))];
  }

  /* ---------------- avvio ---------------- */
  S.data = emptyData();
  before = emptyData();
  if (G.callback?.error) toast(G.callback.error);
  if (G.valid()) {
    try { sessionStorage.removeItem('scheda:reauth-fallita'); } catch {}
  }
  if (G.configured && !navigator.standalone) G.warmGis().then(() => { if (route === 'dati') render(); }).catch(() => {});
  connection.start().then(() => { if (!G.valid() && connection.state().connection) resumeAuth(); });
  if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
  window.addEventListener('offline', () => connection.notify());
  window.addEventListener('online', () => connection.retryOnline());
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && connection.state().connection && !demo) connection.retryOnline();
  });
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
})();
