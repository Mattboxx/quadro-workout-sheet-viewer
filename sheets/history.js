(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.QuadroHistory = api;
})(globalThis, function () {
  'use strict';
  const NAME = 'Storico automatico';
  const HEADER = ['Chiave','Hash','Data acquisizione','Origine','Prima sett. ciclo','Sett. locale','Riga motore','Esercizio','Stato','Fotografia JSON'];
  const RANGES = ["'Calcoli'!A7:Y918","'Calcoli'!Z7:AQ918","'Calcoli'!BB7:BD918","'Calcoli'!CV2:CV3","'Calcoli'!CV7:DS15","'Personalizza'!B48","'Controllo'!D66","'Storico automatico'!A1:J1","'Storico automatico'!A2:B"];
  const TERMINAL = new Set(['OK','PARZIALE','SALTATA','STOP MENTALE','LIMITE FISICO','CAUSA INCERTA']);
  const SETTINGS = new Set(['Personalizza','Opzioni','Monitoraggio','Recupero','Rientro','Massimali']);
  const DIARIES = new Set(['Tirata','Spinta','Gambe A','Gambe B','Spalle (fac.)']);
  const enabled = source => source?.kind === 'google' && source.canEdit === true &&
    ['Calcoli','Storico','Personalizza','Controllo',NAME].every(name => Object.values(source.gids || {}).includes(name)) &&
    source.bounds?.Calcoli?.rowCount === 918 && source.bounds?.Calcoli?.columnCount >= 124 &&
    source.bounds?.[NAME]?.columnCount >= 10;
  const relevant = entries => entries.some(e => SETTINGS.has(e.sheet) || DIARIES.has(e.sheet));
  const protectBefore = entries => entries.some(e => SETTINGS.has(e.sheet) || DIARIES.has(e.sheet) && e.value === '');
  const pad = (r,n) => Array.from({length:n}, (_,i) => r?.[i] ?? '');
  const keyFor = (cycle,start,row) => ['LIVE',cycle,String(start),row].join('|');

  function plan(blocks,origin,stamp) {
    if (!Array.isArray(blocks) || blocks.length !== RANGES.length || blocks.some(b => !Array.isArray(b))) throw Error('Risposta storico incompleta.');
    const [main,results,actual,meta,opts,date,control,header,previous] = blocks;
    if (JSON.stringify(pad(header[0],10)) !== JSON.stringify(HEADER)) throw Error('Struttura del registro storico non riconosciuta.');
    if (control[0]?.[0] !== 'OK') throw Error('Il controllo motore non è OK.');
    if (main.length !== 912 || results.length !== 912 || actual.length !== 912 || opts.length !== 9) throw Error('Dimensioni del motore non riconosciute.');
    const cycle = meta[1]?.[0], start = date[0]?.[0] ?? '';
    if (!Number.isInteger(cycle) || cycle < 1 || cycle > 977) throw Error('Ciclo non valido.');
    const latest = new Map(previous.filter(r => r[0] && r[1]).map(r => [String(r[0]),String(r[1])]));
    const out = [];
    for (let i=0; i<912; i++) {
      const m = pad(main[i],25), result = pad(results[i],18), a = pad(actual[i],3);
      const week = m[0], done = a[2], row = i+7, key = keyFor(cycle,start,row);
      // A:T includes the plan and logged inputs; U:Y includes state, sets, RIR and validation.
      if (!Number.isInteger(week) || week < 1 || week > 24) throw Error('Settimana non valida nel motore.');
      if (!m[2]) continue;
      const previousHash = latest.get(key);
      if (!(Number(done)>0 || (Number(m[22])>0 && TERMINAL.has(m[24])) || previousHash)) continue;
      const payload = JSON.stringify({schema:2,versione:meta[0]?.[0]??'',inizio:start,A_Y:m,Z_AQ:result,BB_BD:a,opzioni:Array.from({length:9},(_,j)=>opts[j]?.[week-1]??'')});
      if (payload.length > 49000) throw Error('Fotografia troppo lunga.');
      out.push({key,payload,cycle,week,row,exercise:m[2],state:m[24],origin,stamp,previous:previousHash});
    }
    return out;
  }

  async function digest(value) {
    const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
    return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
  }

  async function capture(client,source,{hash=digest,now=()=>new Date().toISOString()}={}) {
    if (!enabled(source)) return {enabled:false,added:0};
    const values = await client.values(source.id,RANGES,'UNFORMATTED_VALUE',45000);
    const candidates = plan(values.map(r=>r.values||[]),'Quadro',now());
    const rows = [];
    const hashes = await Promise.all(candidates.map(c=>hash(c.payload)));
    candidates.forEach((c,i)=>{
      const h=hashes[i];
      if (h!==c.previous) rows.push([c.key,h,c.stamp,c.origin,c.cycle,c.week,c.row,c.exercise,c.state,c.payload]);
    });
    for (let i=0;i<rows.length;i+=50) {
      const chunk=rows.slice(i,i+50);
      const result=await client.appendRows(source.id,"'Storico automatico'!A:J",chunk);
      if (result?.updates?.updatedRows!==chunk.length) throw Error('Conferma archivio incompleta.');
    }
    return {enabled:true,added:rows.length};
  }
  return {NAME,HEADER,RANGES,enabled,relevant,protectBefore,keyFor,plan,capture};
});
