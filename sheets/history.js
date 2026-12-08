(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.QuadroHistory=api;})(globalThis,function () {
  'use strict';
  const NAME='Storico automatico';
  const HEADER=['Chiave','Hash','Data acquisizione','Origine','Prima sett. ciclo','Sett. locale','Riga motore','Esercizio','Stato','Fotografia JSON'];
  const RANGES=["'Calcoli'!A7:T918","'Calcoli'!U7:Y918","'Calcoli'!AK7:AQ918","'Calcoli'!BD7:BD918","'Calcoli'!CV2:CV3","'Calcoli'!CV7:DS15","'Personalizza'!B48","'Controllo'!D66","'Storico automatico'!A1:J1","'Storico automatico'!A2:B"];
  const TERMINAL=new Set(['OK','PARZIALE','SALTATA','STOP MENTALE','LIMITE FISICO','CAUSA INCERTA']);
  const enabled=source=>source?.kind==='google'&&source.canEdit===true&&['Calcoli','Storico','Personalizza','Controllo',NAME].every(name=>Object.values(source.gids||{}).includes(name));
  const pad=(r,n)=>Array.from({length:n},(_,i)=>r?.[i]??'');
  function plan(blocks,origin,stamp) {
    if(blocks.length!==RANGES.length)throw Error('Risposta storico incompleta.');
    const [main,status,guide,actual,meta,opts,date,control,header,previous]=blocks;
    if(JSON.stringify(pad(header[0],10))!==JSON.stringify(HEADER))throw Error('Struttura del registro storico non riconosciuta.');
    if(control[0]?.[0]!=='OK')throw Error('Il controllo motore non è OK.');
    const cycle=Number(meta[1]?.[0]), start=date[0]?.[0]??'';
    if(!Number.isInteger(cycle)||cycle<1||cycle>977)throw Error('Ciclo non valido.');
    const latest=new Map(previous.filter(r=>r[0]&&r[1]).map(r=>[String(r[0]),String(r[1])]));
    const out=[];
    for(let i=0;i<912;i++){
      const m=pad(main[i],20), s=pad(status[i],5), g=pad(guide[i],7), week=Number(m[0]), done=Number(actual[i]?.[0]||0);
      if(!Number.isInteger(week)||week<1||week>24||!m[2])continue;
      if(!(done>0||(Number(s[2])>0&&TERMINAL.has(s[4]))))continue;
      const row=i+7,key=['LIVE',cycle,String(start),row].join('|');
      const payload=JSON.stringify({schema:1,versione:meta[0]?.[0]??'',inizio:start,A_T:m, U_Y:s, AK_AQ:g,BD:done,opzioni:Array.from({length:9},(_,j)=>opts[j]?.[week-1]??'')});
      // Header explicitly documents actual range A:T; no personal data leaves this spreadsheet.
      if(payload.length>49000)throw Error('Fotografia troppo lunga.');
      out.push({key,payload,cycle,week,row,exercise:m[2],state:s[4],origin,stamp,previous:latest.get(key)});
    }
    return out;
  }
  async function digest(value){
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
    return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
  }
  async function capture(client,source,{hash=digest,now=()=>new Date().toISOString()}={}){
    if(!enabled(source))return {enabled:false,added:0};
    const values=await client.values(source.id,RANGES,'UNFORMATTED_VALUE',45000);
    const candidates=plan(values.map(r=>r.values||[]),'Quadro',now());
    const rows=[];
    for(const c of candidates){const h=await hash(c.payload);if(h!==c.previous)rows.push([c.key,h,c.stamp,c.origin,c.cycle,c.week,c.row,c.exercise,c.state,c.payload]);}
    for(let i=0;i<rows.length;i+=50){
      const chunk=rows.slice(i,i+50), result=await client.appendRows(source.id,"'Storico automatico'!A:J",chunk);
      if(result?.updates?.updatedRows!==chunk.length)throw Error('Conferma archivio incompleta.');
    }
    return {enabled:true,added:rows.length};
  }
  return {NAME,HEADER,RANGES,enabled,plan,capture};
});
