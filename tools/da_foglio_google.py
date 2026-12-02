"""Converte la scheda Google «Scheda palestra» (esportata in .xlsx) nel formato dell'app.

Uso:
    python tools/da_foglio_google.py <scheda.xlsx> <cartella di uscita>

Produce:
    programma.json  la scheda (serie, ripetizioni, RIR, pause, varianti, regole): nessun dato personale
    backup.json     programma + i tuoi dati (kg di partenza, impostazioni, sedute e misure registrate),
                    da importare nell'app con «Ripristina backup»

L'esportazione va fatta dal foglio Google: File → Scarica → Microsoft Excel (.xlsx).
I valori calcolati (kg di partenza, tagli) vengono letti dall'ultimo calcolo salvato nel file.
"""
import json
import re
import sys
import unicodedata
from datetime import datetime, date

import openpyxl

SESSIONS = [('Tirata', 'tirata', 'Tirata', False), ('Gambe A', 'gambe-a', 'Gambe A', False),
            ('Spinta', 'spinta', 'Spinta', False), ('Gambe B', 'gambe-b', 'Gambe B', False),
            ('Spalle (fac.)', 'spalle', 'Spalle', True)]
WEEKS = 24


def slug(s):
    s = unicodedata.normalize('NFD', str(s).lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-') or 'x'


def num(v):
    if v is None or v == '':
        return None
    try:
        f = float(v)
    except (TypeError, ValueError):
        return None
    return int(f) if f == int(f) else round(f, 6)


def compress(per_week):
    """{settimana: dict} -> {"1-4": dict, ...} unendo le settimane consecutive uguali."""
    out, start, prev = {}, None, None
    for w in range(1, WEEKS + 2):
        cur = per_week.get(w)
        if w <= WEEKS and cur == prev and start is not None:
            continue
        if start is not None and prev is not None:
            out[f'{start}' if start == w - 1 else f'{start}-{w - 1}'] = prev
        start, prev = w, cur
    return out


def blocks_from_sheet(wb):
    """Nome del blocco di ogni settimana, dall'intestazione delle settimane in Tirata («SETT. n · nome»)."""
    T = wb['Tirata']
    per = {}
    for w in range(1, WEEKS + 1):
        h = str(T.cell(16 + 75 * (w - 1), 1).value or '')
        name = h.split('·', 1)[1].strip() if '·' in h else ''
        per[w] = {'name': 'Base e calibrazione' if name in ('SCARICO', '') and w <= 4 else name}
    return [{'weeks': k, 'name': v['name']} for k, v in compress(per).items()]


def main(src, outdir):
    wb = openpyxl.load_workbook(src, data_only=True)
    CF = openpyxl.load_workbook(src)['Calcoli']  # formule: serve a riconoscere le serie fissate a zero
    C = wb['Calcoli']
    P = wb['Personalizza']
    col = openpyxl.utils.column_index_from_string

    def cv(r, c):
        return C.cell(r, col(c)).value

    # ---- righe di Calcoli: 30 per settimana (4 sedute base), poi Spalle, Croci, varianti addome ----
    blocks = []  # (settimana, riga)
    for w in range(1, WEEKS + 1):
        for r in range(7 + 30 * (w - 1), 37 + 30 * (w - 1)):
            blocks.append((w, r))
        for r in range(727 + 3 * (w - 1), 730 + 3 * (w - 1)):
            blocks.append((w, r))
        blocks.append((w, 799 + (w - 1)))
        for r in range(823 + 3 * (w - 1), 826 + 3 * (w - 1)):
            blocks.append((w, r))

    rows = {}  # (giorno, esercizio) -> {settimana: riga}
    for w, r in blocks:
        day, name = cv(r, 'B'), cv(r, 'C')
        if not day or not name:
            continue
        rows.setdefault((day, name), {})[w] = r

    # gruppi muscolari dal foglio Volumi
    V = wb['Volumi']
    muscles = {}
    for r in range(7, 60):
        d, n = V.cell(r, 8).value, V.cell(r, 9).value
        if d and n:
            split = lambda x: [m.strip() for m in str(x or '').split(',') if m.strip()]
            muscles[(d, n)] = {'direct': split(V.cell(r, 10).value), 'indirect': split(V.cell(r, 11).value)}
    muscle_order = []
    for r in range(7, 24):
        g = V.cell(r, 2).value
        if g and g not in muscle_order:
            muscle_order.append(g)

    def plan_of(day, name, sets_override=None):
        per = {}
        for w, r in rows[(day, name)].items():
            sets = num(cv(r, 'E'))
            if sets_override is not None:
                sets = sets_override
            wf = CF.cell(r, col('W')).value
            if getattr(wf, 'text', wf) == '=0':
                sets = 0
            per[w] = {'sets': sets or 0, 'reps': f"{num(cv(r, 'F'))}-{num(cv(r, 'G'))}", 'rir': num(cv(r, 'H')), 'rest': num(cv(r, 'I')),
                      'secPerSet': num(cv(r, 'AS')), 'transition': num(cv(r, 'AT'))}
        return compress(per)

    def first_row(day, name):
        return rows[(day, name)][min(rows[(day, name)])]

    starts, increments = {}, {}

    def lift(day, sid, name, **extra):
        r = first_row(day, name)
        iid = extra.pop('id', slug(name))
        item = {'id': iid, 'name': name, 'type': 'lift', 'progression': 'rir',
                'increment': num(cv(r, 'J')), 'rest': num(cv(r, 'I')),
                'secPerSet': num(cv(r, 'AS')), 'transition': num(cv(r, 'AT')), 'restMax': num(cv(r, 'AR')),
                'weeks': plan_of(day, name, extra.pop('sets_override', None)),
                'muscles': muscles.get((day if day != 'Spalle (fac.)' else 'Spinta', name), muscles.get((day, name), {'direct': [], 'indirect': []}))}
        if cv(r, 'D') in ('power',) and ('Trazioni' in name or 'Dips' in name):
            item['load'] = 'added'
        if 'back-off' in name and 'Trazioni' in name:
            item['load'] = 'added'
        item.update(extra)
        # partenza predefinita quando la cella dei kg in Personalizza è vuota (es. =SE(C98="";0;…))
        kf = CF.cell(r, col('K')).value
        m = re.search(r'IF\(\s*Personalizza!\$?C\$?\d+\s*=\s*""\s*[;,]\s*(-?\d+(?:[.,]\d+)?)\s*[;,]', str(getattr(kf, 'text', kf) or ''), re.I)
        if m and 'start' not in item:
            item['start'] = num(m.group(1).replace(',', '.'))
        k = num(cv(r, 'K'))
        tr = extra.get('track') or f'{sid}/{iid}'
        if k is not None and tr not in starts:
            starts[tr] = k
        return item

    CA0 = wb['Cardio']

    def cardio_target(row0, w):
        # obiettivo «normale» della settimana: il foglio lo riduce già del 20% in scarico, qui si toglie la riduzione
        v = num(CA0[f'B{row0 + 7 * (w - 1)}'].value)
        mode = wb['Recupero'].cell(6 + w, 10).value
        return round(v / 0.8) if (v is not None and mode == 'Scarico') else v

    def minutes(sid, name, iid, row0):
        per = {w: {'minutes': cardio_target(row0, w)} for w in range(1, WEEKS + 1)}
        return {'id': iid, 'name': name, 'type': 'minutes', 'cardio': True, 'weeks': compress(per)}

    # ---- note degli esercizi (Personalizza colonna E) ----
    notes = {}
    for r in range(7, 70):
        d, n, e = P.cell(r, 1).value, P.cell(r, 2).value, P.cell(r, 5).value
        if d and n and e:
            notes[(d, n)] = str(e)

    def note(day, name):
        d = {'Spalle (fac.)': 'Spalle'}.get(day, day)
        return notes.get((d, name), '')

    sessions = []
    # --- Tirata ---
    t = 'Tirata'
    sessions.append({'id': 'tirata', 'name': 'Tirata', 'items': [
        lift(t, 'tirata', 'Trazioni zavorrate', note=note(t, 'Trazioni zavorrate')),
        lift(t, 'tirata', 'Rematore bilanciere', note=note(t, 'Rematore bilanciere')),
        lift(t, 'tirata', 'Trazioni · back-off', id='trazioni-back-off', backoffOf='trazioni-zavorrate', load='added', note='Stessa variante delle serie pesanti.'),
        lift(t, 'tirata', 'Rematore supportato', note=note(t, 'Rematore supportato')),
        lift(t, 'tirata', 'Alzate posteriori', note=note(t, 'Alzate posteriori'), variants=[{'name': 'Manubri'}, {'name': 'Cavi', 'track': True}]),
        lift(t, 'tirata', 'Alzate laterali', note=note(t, 'Alzate laterali'), variants=[{'name': 'Manubri'}, {'name': 'Cavi', 'track': True}]),
        lift(t, 'tirata', 'Curl bicipiti', note=note(t, 'Curl bicipiti')),
        lift(t, 'tirata', 'Avambracci', note=note(t, 'Avambracci')),
        lift(t, 'tirata', 'Addome ai cavi', track='addome-ai-cavi', note='Solo ripetizioni tecnicamente pulite.', variants=[{'name': 'Circuito'}, {'name': 'Solo cavo'}],
             flag={'name': 'Dragon flag', 'reps': '1-15', 'variant': 'Circuito', 'muscles': {'direct': ['addome']}}),
        minutes('tirata', 'Cyclette', 'cyclette', 9),
    ]})
    # --- Gambe A ---
    g = 'Gambe A'
    sessions.append({'id': 'gambe-a', 'name': 'Gambe A', 'items': [
        lift(g, 'gambe-a', n, note=note(g, n), **({'bonus': True} if 'Calf' in n else {}))
        for n in ['Bulgarian squat multipower', 'Hip thrust', 'Leg curl seduto', 'Leg extension', 'Iperestensioni 45°', 'Calf raise in piedi']
    ]})
    # --- Spinta ---
    s = 'Spinta'
    croci_plan = plan_of(s, 'Croci ai cavi')
    core = {n: plan_of(s, n) for n in ['Rotella in ginocchio', 'Crunch seduto con peso', 'Crunch alla sbarra']}
    sessions.append({'id': 'spinta', 'name': 'Spinta', 'items': [
        lift(s, 'spinta', 'Panca piana', note=note(s, 'Panca piana')),
        lift(s, 'spinta', 'Panca · back-off', id='panca-back-off', backoffOf='panca-piana', note='Stessa variante delle serie pesanti.'),
        lift(s, 'spinta', 'Dips zavorrate', load='added', note=note(s, 'Dips zavorrate'),
             variants=[{'name': 'Dips'}, {'name': 'Croci', 'track': True, 'weeks': croci_plan, 'load': 'external', 'increment': 2.5}]),
        lift(s, 'spinta', 'Panca inclinata', note=note(s, 'Panca inclinata'), sets_override=2,
             activeWhen={'option': 'panca-inclinata', 'sets': 2, 'weeks': {'No': '', 'Solo ipertrofia': '5-8,13-16', 'Tutti i blocchi': '1-24'}},
             variants=[{'name': 'Manubri'}, {'name': 'Macchina', 'track': True}]),
        lift(s, 'spinta', 'Alzate laterali', note=note(s, 'Laterali · manubri')),
        lift(s, 'spinta', 'Pushdown tricipiti', note=note(s, 'Pushdown tricipiti')),
        lift(s, 'spinta', 'Curl ai cavi', note=note(s, 'Curl ai cavi')),
        lift(s, 'spinta', 'Dragon flag', progression='levels', load='none', levels=['1 gamba', '2 gambe'],
             note='Cambia leva: 1 gamba è la più facile. Solo ripetizioni pulite.'),
        lift(s, 'spinta', 'Addome ai cavi', track='addome-ai-cavi', note='Regola il carico in base al controllo.',
             variants=[{'name': 'Circuito'}, {'name': 'Solo cavo'},
                       {'name': 'Rotella', 'track': True, 'weeks': core['Rotella in ginocchio'], 'load': 'none'},
                       {'name': 'Crunch peso', 'track': True, 'weeks': core['Crunch seduto con peso'], 'increment': 2.5},
                       {'name': 'Sbarra', 'track': True, 'weeks': core['Crunch alla sbarra'], 'load': 'none'}],
             ),
        minutes('spinta', 'Cyclette', 'cyclette', 11),
    ]})
    # --- Gambe B ---
    b = 'Gambe B'
    sessions.append({'id': 'gambe-b', 'name': 'Gambe B', 'items': [
        lift(b, 'gambe-b', n, note=note(b, n), **({'bonus': True} if 'Calf' in n else {}))
        for n in ['RDL bilanciere', 'Leg extension', 'Leg curl seduto', 'Adductor machine', 'Abductor machine', 'Calf raise seduto']
    ]})
    # --- Spalle facoltativa ---
    sp = 'Spalle (fac.)'
    sessions.append({'id': 'spalle', 'name': 'Spalle', 'optional': True, 'items': [
        lift(sp, 'spalle', 'Military press multipower', note=note(sp, 'Military press multipower'), placement='military'),
        lift(sp, 'spalle', 'Military · back-off', id='military-back-off', backoffOf='military-press-multipower', placement='military',
             note='Stesso attrezzo delle serie principali.'),
        lift(sp, 'spalle', 'Alzate posteriori', progression='none', note='Circuito · stazione 2. Un set per giro.',
             variants=[{'name': 'Manubri'}, {'name': 'Cavi', 'track': True}]),
    ]})

    # increments delle varianti (Personalizza righe 58-67) e tetto del cavo addome (C97)
    program = {
        'format': 'gymplan/1',
        'name': 'Forza e massa · 24 settimane',
        'description': 'Quattro sedute (Tirata, Gambe A, Spinta, Gambe B) più Spalle facoltativa. Kg guida dall\'e1RM con RIR, '
                       'blocchi di 4 settimane, scarico automatico, cyclette a fine Tirata e Spinta.',
        'weeks': WEEKS, 'blockWeeks': 4, 'unit': 'kg',
        'deload': {'rir': 4, 'setsFactor': 0.5, 'loadDrop': 0.12, 'restCut': 30, 'restMin': 90, 'cardioFactor': 0.8,
                   'auto': {'fromWeek': 3, 'minComparable': 4, 'minSessions': 2, 'minDeclines': 2}, 'checkEvery': 4},
        'bonus': {'option': 'polpacci', 'value': 'Sì', 'sets': 1},
        'time': {'warmup': 12, 'secPerSet': 50, 'transition': 110, 'restMax': 300, 'warnMinutes': 90},
        'options': [
            {'id': 'panca-inclinata', 'label': 'Panca inclinata', 'choices': ['No', 'Solo ipertrofia', 'Tutti i blocchi'], 'default': 'No',
             'help': 'No = spenta. Solo ipertrofia = settimane 5–8 e 13–16. Tutti i blocchi = sempre.'},
            {'id': 'polpacci', 'label': 'Polpacci +2 serie', 'choices': ['Sì', 'No'], 'default': 'Sì',
             'help': 'Una serie in più per seduta ai polpacci dopo due settimane affidabili, con recupero e sonno buoni.'}],
        'choices': [{'id': 'military', 'label': 'Military', 'options': ['5ª seduta', 'In Spinta', 'Saltata'], 'default': '5ª seduta',
                     'host': 'spinta', 'hostChoice': 'In Spinta', 'skip': 'Saltata'}],
        'metrics': [
            {'id': 'peso', 'label': 'Peso medio 7 giorni', 'unit': 'kg', 'min': 30, 'max': 350, 'role': 'bodyweight',
             'growthMin': 0.001, 'growthMax': 0.0025, 'carryWeeks': 3, 'after': ['gambe-a', 'gambe-b']},
            {'id': 'recupero', 'label': 'Recupero', 'scale': [1, 5], 'role': 'recovery', 'after': ['gambe-a', 'gambe-b']},
            {'id': 'sonno', 'label': 'Sonno', 'scale': [1, 5], 'role': 'sleep', 'after': ['gambe-a', 'gambe-b']},
            {'id': 'camminata', 'label': 'Camminata', 'unit': 'min', 'min': 0, 'max': 300, 'target': cardio_target(10, 1), 'cardio': True, 'when': 'weekComplete',
             'targets': {k: v['minutes'] for k, v in compress({w: {'minutes': cardio_target(10, w)} for w in range(1, WEEKS + 1)}).items()}},
            {'id': 'vita', 'label': 'Vita', 'unit': 'cm', 'optional': True},
            {'id': 'braccio', 'label': 'Braccio', 'unit': 'cm', 'optional': True},
            {'id': 'note', 'label': 'Note', 'text': True, 'optional': True}],
        'muscles': muscle_order,
        'blocks': blocks_from_sheet(wb),
        'sessions': sessions,
    }

    # ---- impostazioni personali (Personalizza, Monitoraggio) ----
    def pv(a):
        return P[a].value
    sd = pv('B48')
    settings = {
        'startDate': sd.date().isoformat() if isinstance(sd, datetime) else (sd.isoformat() if isinstance(sd, date) else None),
        'firstWeek': num(pv('B49')) or 1,
        'goal': pv('B50') or '',
        'height': num(wb['Monitoraggio']['D5'].value),
        'options': {'panca-inclinata': pv('B38') or 'No', 'polpacci': pv('B39') or 'Sì'},
        'budgets': {sid: num(pv(f'B{r}')) for sid, r in [('tirata', 43), ('gambe-a', 44), ('spinta', 45), ('gambe-b', 46)]},
        'starts': starts, 'increments': {}, 'caps': {}, 'e1rm': {},
    }
    for sid, iid, cell in [('tirata', 'trazioni-back-off', 'C54'), ('spinta', 'panca-back-off', 'C55')]:
        v = num(pv(cell))
        if v is not None:
            settings['starts'][f'{sid}/{iid}'] = v
    for r in range(7, 70):  # e1RM iniziali facoltativi (colonna F)
        d, n, f = P.cell(r, 1).value, P.cell(r, 2).value, num(P.cell(r, 6).value)
        if d and n and f:
            sid = {'Spalle': 'spalle'}.get(d, slug(d))
            settings['e1rm'][f'{sid}/{slug(n)}'] = f
    cap = num(pv('C97'))
    if cap:
        settings['caps']['addome-ai-cavi'] = cap
    for r, track in [(58, 'spalle/alzate-posteriori'), (61, 'tirata/alzate-posteriori#cavi'), (62, 'tirata/alzate-laterali#cavi'),
                     (63, 'spinta/panca-inclinata#macchina'), (65, 'spalle/alzate-posteriori#cavi'), (67, 'spinta/dips-zavorrate#croci')]:
        k, j = num(P.cell(r, 3).value), num(P.cell(r, 4).value)
        if k is not None:
            settings['starts'][track] = k
        if j is not None:
            settings['increments'][track] = j

    # ---- dati registrati: sedute (da Calcoli), misure, cardio, scarico manuale, scelte ----
    logs, weekly, deload, choices = {}, {}, {}, {}
    item_ids = {}
    for sess in sessions:
        for it in sess['items']:
            item_ids[(sess['id'], it['name'])] = it['id']
    day_sid = {d: sid for d, sid, _, _ in SESSIONS}
    for (day, name), per in rows.items():
        sid = day_sid.get(day)
        iid = item_ids.get((sid, name))
        if not iid:
            continue
        for w, r in per.items():
            load, rir = num(cv(r, 'M')), num(cv(r, 'N'))
            reps = [num(cv(r, c)) for c in 'QRST']
            state = cv(r, 'BB') or ''
            diary = cv(r, 'U') or ''
            if load is None and rir is None and not any(x is not None for x in reps) and not state:
                continue
            entry = {'load': load, 'rir': rir, 'reps': [x for x in reps], 'state': state if state not in ('INPUT INVALIDO',) else ''}
            o, p_ = cv(r, 'O'), cv(r, 'P')
            if o and o != 'Giusta':
                entry['effort'] = o
            if p_ and p_ != 'Pulita':
                entry['tech'] = p_
            vj = cv(r, 'BJ')
            if vj and vj not in ('Scegli dal menu',):
                entry['variant'] = vj
            logs.setdefault(f'{w}:{sid}', {'items': {}})['items'][iid] = entry
            if diary == 'Saltata':
                logs[f'{w}:{sid}']['skipped'] = True
    M = wb['Monitoraggio']
    CA = wb['Cardio']
    for w in range(1, WEEKS + 1):
        b0 = 10 + 7 * (w - 1)
        rec = {}
        peso = num(M['B9'].value) if w == 1 else num(M[f'B{b0 + 1}'].value)
        for k, v in [('peso', peso), ('vita', num(M[f'B{b0 + 2}'].value)), ('braccio', num(M[f'B{b0 + 3}'].value)),
                     ('recupero', num(M[f'D{b0 + 1}'].value)), ('sonno', num(M[f'D{b0 + 2}'].value)),
                     ('camminata', num(CA[f'D{10 + 7 * (w - 1)}'].value))]:
            if v is not None:
                rec[k] = v
        nt = M[f'B{b0 + 5}'].value
        if nt:
            rec['note'] = str(nt)
        if rec:
            weekly[str(w)] = rec
        for sid, row in [('tirata', 9), ('spinta', 11)]:
            v = num(CA[f'D{row + 7 * (w - 1)}'].value)
            if v is not None:
                logs.setdefault(f'{w}:{sid}', {'items': {}})['items']['cyclette'] = {'minutes': v}
        rv = wb['Recupero'].cell(6 + w, 2).value
        if rv in ('Scarica', 'Prosegui'):
            deload[str(w)] = rv
    T = wb['Tempi']
    for r in range(7, 7 + 4 * WEEKS):
        w, day, m = num(T.cell(r, 1).value), T.cell(r, 2).value, num(T.cell(r, 13).value)
        if w and day and m is not None:
            wl = int(w) - (settings['firstWeek'] - 1)
            logs.setdefault(f'{wl}:{day_sid[day]}', {'items': {}})['duration'] = m
    mil = wb['Spinta']['D34'].value
    if mil:
        choices['1'] = {'military': mil}

    data = {'logs': logs, 'weekly': weekly, 'deload': deload, 'choices': choices, 'settings': settings}

    # valori calcolati dal foglio, per il confronto automatico con il motore (test/foglio.test.js)
    expected = {}
    for (day, name), per in rows.items():
        sid = day_sid.get(day)
        iid = item_ids.get((sid, name))
        if not iid:
            continue
        for w, r in per.items():
            expected[f'{w}:{sid}:{iid}'] = {'sets': num(cv(r, 'W')), 'guide': num(cv(r, 'AK')), 'reason': cv(r, 'AL') or '',
                                            'rest': num(cv(r, 'AQ')), 'mode': cv(r, 'V'), 'variant': cv(r, 'BJ') or ''}
    import os
    os.makedirs(outdir, exist_ok=True)
    with open(os.path.join(outdir, 'programma.json'), 'w', encoding='utf-8') as fh:
        json.dump(program, fh, ensure_ascii=False, indent=1)
    with open(os.path.join(outdir, 'backup.json'), 'w', encoding='utf-8') as fh:
        json.dump({'app': 'scheda-palestra', 'version': 1, 'exported': datetime.now().isoformat(timespec='seconds'),
                   'program': program, 'data': data}, fh, ensure_ascii=False, indent=1)
    TT, VV = wb['Tempi'], wb['Volumi']
    for r in range(7, 7 + 4 * WEEKS):
        w, day = num(TT.cell(r, 1).value), TT.cell(r, 2).value
        if w and day:
            expected[f'tempi:{int(w)}:{day_sid[day]}'] = num(TT.cell(r, 4).value)
    for r in range(7, 7 + 17 * WEEKS):
        w, g = num(VV.cell(r, 1).value), VV.cell(r, 2).value
        if w and g:
            expected[f'volumi:{int(w)}:{g}'] = [num(VV.cell(r, 3).value), num(VV.cell(r, 4).value), num(VV.cell(r, 5).value)]
    with open(os.path.join(outdir, 'atteso_dal_foglio.json'), 'w', encoding='utf-8') as fh:
        json.dump(expected, fh, ensure_ascii=False, indent=0)
    n_items = sum(len(x['items']) for x in sessions)
    print(f'Sedute {len(sessions)}, esercizi {n_items}, sedute registrate {len(logs)}, settimane con misure {len(weekly)}')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(1)
    main(sys.argv[1], sys.argv[2])
