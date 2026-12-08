/* Quadro — storico automatico v2, installazione opzionale su una copia privata.
 * Nessun ID incorporato. Registro append-only in un nuovo foglio Drive privato separato
 * per non gonfiare l'export XLSX di Quadro. Timer: acquisisce anche scritture via API,
 * ma non garantisce di osservare ogni stato intermedio. Il foglio Storico resta il confronto locale.
 */
const QH = {NAME:'Versioni', WIDTH:123, ROWS:918, FIRST:7, BD:55, Y:24, W:22, CYCLE:99, LOGCOLS:10};
const QH_HEADER=['Chiave','Hash','Data acquisizione','Origine','Prima sett. ciclo','Sett. locale','Riga motore','Esercizio','Stato','Fotografia JSON'];
const QH_TERMINAL=new Set(['OK','PARZIALE','SALTATA','STOP MENTALE','LIMITE FISICO','CAUSA INCERTA']);
function qhDate(x){return x instanceof Date?x.toISOString():x;}
function qhLiteral(x){return typeof x==='string'&&x.startsWith('=')?"'"+x:x;}
function qhLiteralRows(rows){return rows.map(r=>r.map(qhLiteral));}
function qhRow(a){return Array.from(a||[],qhDate);}
function qhHash(s){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,s,Utilities.Charset.UTF_8).map(x=>(x<0?x+256:x).toString(16).padStart(2,'0')).join('');}
function qhValidate(c,h){if(c.getMaxRows()<QH.ROWS||c.getMaxColumns()<QH.WIDTH||h.getMaxRows()<QH.ROWS||h.getMaxColumns()<132||c.getRange('A6').getValue()!=='Sett. locale'||c.getRange('C6').getValue()!=='Esercizio'||c.getRange('BD6').getValue()!=='Serie effettive')throw Error('Struttura Quadro non riconosciuta. Nessuna modifica.');}
function qhRecord(cycle,row,week,exercise,state,origin,payload,hashFn){const json=JSON.stringify(payload);if(json.length>49000)throw Error('Fotografia troppo lunga: riga '+row);return {key:[origin,cycle,row].join('|'),hash:hashFn(json),cycle,week,row,exercise,state,origin,json};}
function qhPlan(live,old,startDate,latest,hashFn){
  const cycle=Number(live[2][99]);if(!Number.isInteger(cycle)||cycle<1||cycle>977)throw Error('Ciclo non valido');
  const oldCycle=Number(old[2][99]);const oldVersion=old[1][99];
  const oldHas=old.slice(6).some(r=>Number(r[0])>=1&&Number(r[0])<=24);
  if(oldHas&&(!Number.isInteger(oldCycle)||oldCycle<1))throw Error('Fotografia esistente senza ciclo valido: conservata.');
  const same=oldHas&&oldCycle===cycle;
  const records=[],updates=[];let last=0;
  // Importazione iniziale della fotografia esistente, incluse prescrizioni future e metadati.
  // La chiave BASE non dipende dall'orario: una seconda esecuzione non duplica.
  if(oldHas){for(let i=0;i<old.length;i++){const r=old[i];if(r.every(v=>v===''||v===null))continue;const key=['BASE',oldCycle,i+1].join('|');if(latest[key])continue;records.push(qhRecord(oldCycle,i+1,Number(r[0])||0,String(r[2]||''),String(r[24]||''),'BASE',{valori:qhRow(r),versione:oldVersion},hashFn));}}
  for(let i=6;i<live.length;i++){
    const r=live[i],week=Number(r[0]);if(!Number.isInteger(week)||week<1||week>24)continue;
    const recorded=Number(r[55])>0||(Number(r[22])>0&&QH_TERMINAL.has(r[24]));if(!recorded)continue;
    last=Math.max(last,week);const options=live.slice(6,15).map(x=>qhDate(x[99+week-1]));
    const p={valori:qhRow(r.slice(0,99)),opzioni:options,versione:live[1][99],inizio:qhDate(startDate)};
    const rec=qhRecord(cycle,i+1,week,String(r[2]||''),String(r[24]||''),'LIVE',p,hashFn);
    if(latest[rec.key]!==rec.hash)records.push(rec);
    // Conserva una riga terminale già fotografata. Una riga ancora incompleta può essere
    // aggiornata solo dopo aver salvato l'osservazione precedente nell'archivio append-only.
    const prev=same?old[i]:[];const prevWeek=Number(prev[0]);const prevLast=same?Number(old[3][99])||0:0;
    const terminal=same&&prevWeek===week&&QH_TERMINAL.has(prev[24]);
    const inactive=same&&prevWeek===week&&prev[24]==='ARCHIVIO'&&week<=prevLast;
    if(!terminal&&!inactive){const current=qhRow(r.slice(0,99));const prior=qhRow(prev.slice(0,99));if(JSON.stringify(current)!==JSON.stringify(prior))updates.push({row:i+1,values:r.slice(0,99)});}
  }
  // Non cancellare mai Storico quando appartiene a un altro ciclo. Il registro LIVE
  // continua ad archiviare il nuovo ciclo; un rinnovo ordinario usa una nuova copia.
  const otherCycle=oldHas&&!same;
  const previousLast=same?Number(old[3][99])||0:0;
  const newLast=Math.max(previousLast,last);
  const optionCols=[];if(!otherCycle)for(let w=previousLast+1;w<=newLast;w++)optionCols.push({col:99+w,values:live.slice(6,15).map(r=>[r[98+w]])});
  return {cycle,oldHas,same,otherCycle,last,newLast,records,updates:otherCycle?[]:updates,optionCols,init:!oldHas&&last>0};
}
function qhLatest(log){const out={};const n=log.getLastRow();if(n>1)for(const r of log.getRange(2,1,n-1,2).getValues())if(r[0])out[String(r[0])]=String(r[1]);return out;}
function qhEnsureLog(props){
  const id=props.getProperty('QH_ARCHIVE_ID');
  if(!id)throw Error('Archivio non associato: eseguire quadroInstallaStorico.');
  const archive=SpreadsheetApp.openById(id),log=archive.getSheetByName(QH.NAME);
  if(!log||JSON.stringify(log.getRange(1,1,1,QH.LOGCOLS).getValues()[0])!==JSON.stringify(QH_HEADER))throw Error('Archivio non riconosciuto: nessuna scrittura.');
  return log;
}
function qhAppend(log,records){if(!records.length)return;const start=log.getLastRow()+1,end=start+records.length-1;if(end>log.getMaxRows())log.insertRowsAfter(log.getMaxRows(),end-log.getMaxRows());const ts=new Date();const rows=records.map(r=>[r.key,r.hash,ts,r.origin,r.cycle,r.week,r.row,r.exercise,r.state,r.json]);const rg=log.getRange(start,1,rows.length,QH.LOGCOLS);rg.setValues(qhLiteralRows(rows));SpreadsheetApp.flush();const check=rg.getValues();for(let i=0;i<rows.length;i++){if(String(check[i][0])!==records[i].key||String(check[i][1])!==records[i].hash||String(check[i][9])!==records[i].json)throw Error('Verifica archivio non riuscita. Storico originale non aggiornato.');}}
function qhApplySnapshot(h,live,p){
  if(p.otherCycle||p.last===0)return;
  if(p.init)h.getRange(1,1,6,QH.WIDTH).setValues(qhLiteralRows(live.slice(0,6)));
  // Raggruppa solo righe contigue: non sovrascrive una riga congelata fra due nuove.
  let group=[];const flush=()=>{if(group.length){h.getRange(group[0].row,1,group.length,99).setValues(qhLiteralRows(group.map(x=>x.values)));group=[];}};
  for(const u of p.updates){if(group.length&&u.row!==group[group.length-1].row+1)flush();group.push(u);}flush();
  for(const o of p.optionCols)h.getRange(7,o.col,9,1).setValues(qhLiteralRows(o.values));
  h.getRange('CV4').setValue(p.newLast);
}
function quadroCatturaStorico(){const lock=LockService.getScriptLock();if(!lock.tryLock(15000))return;try{
  const id=PropertiesService.getScriptProperties().getProperty('QH_FILE_ID');if(!id)throw Error('Eseguire quadroInstallaStorico prima.');const ss=SpreadsheetApp.openById(id);const c=ss.getSheetByName('Calcoli'),h=ss.getSheetByName('Storico');if(!c||!h)throw Error('Calcoli o Storico assente.');qhValidate(c,h);
  SpreadsheetApp.flush();const live=c.getRange(1,1,QH.ROWS,QH.WIDTH).getValues(),old=h.getRange(1,1,QH.ROWS,QH.WIDTH).getValues();const date=ss.getSheetByName('Personalizza').getRange('B48').getValue();
  // Non scrive niente se Calcoli segnala un errore effettivo.
  if(ss.getSheetByName('Controllo').getRange('D66').getDisplayValue()!=='OK')throw Error('Controllo motore non OK: acquisizione sospesa.');
  const log=qhEnsureLog(PropertiesService.getScriptProperties()),p=qhPlan(live,old,date,qhLatest(log),qhHash);qhAppend(log,p.records);
  if(Number(c.getRange('CV3').getValue())!==p.cycle)throw Error('Ciclo cambiato durante acquisizione: fotografia archiviata, confronto non aggiornato.');
  qhApplySnapshot(h,live,p);SpreadsheetApp.flush();
  PropertiesService.getScriptProperties().setProperty('QH_LAST_OK',new Date().toISOString());
  console.log(JSON.stringify({registrate:p.records.length,righeNuove:p.updates.length,altroCiclo:p.otherCycle}));
}finally{lock.releaseLock();}}
function quadroStoricoDopoModifica(e){if(!e||!e.source)return;const expected=PropertiesService.getScriptProperties().getProperty('QH_FILE_ID');if(e.source.getId()!==expected)return;const name=e.range.getSheet().getName();if(!['Tirata','Gambe A','Spinta','Gambe B','Spalle (fac.)','Personalizza','Opzioni','Monitoraggio','Recupero','Rientro'].includes(name))return;quadroCatturaStorico();}
function quadroInstallaStorico(){const ss=SpreadsheetApp.getActiveSpreadsheet();if(!ss)throw Error('Aprire il progetto Apps Script dal Google Foglio.');const c=ss.getSheetByName('Calcoli'),h=ss.getSheetByName('Storico');if(!c||!h)throw Error('File non compatibile.');qhValidate(c,h);const props=PropertiesService.getScriptProperties(),prior=props.getProperty('QH_FILE_ID');if(prior&&prior!==ss.getId())throw Error('Script già associato a un altro file.');props.setProperty('QH_FILE_ID',ss.getId());
  if(!props.getProperty('QH_ARCHIVE_ID')){
    const archive=SpreadsheetApp.create('Quadro · storico privato · '+ss.getName());
    const log=archive.getSheets()[0];log.setName(QH.NAME);log.getRange(1,1,1,QH.LOGCOLS).setValues([QH_HEADER]);log.setFrozenRows(1);
    props.setProperty('QH_ARCHIVE_ID',archive.getId());
  }
  quadroCatturaStorico();const handlers=new Set(ScriptApp.getProjectTriggers().map(t=>t.getHandlerFunction()));if(!handlers.has('quadroCatturaStorico'))ScriptApp.newTrigger('quadroCatturaStorico').timeBased().everyMinutes(15).create();if(!handlers.has('quadroStoricoDopoModifica'))ScriptApp.newTrigger('quadroStoricoDopoModifica').forSpreadsheet(ss).onEdit().create();}
function quadroDisattivaStorico(){for(const t of ScriptApp.getProjectTriggers())if(['quadroCatturaStorico','quadroStoricoDopoModifica'].includes(t.getHandlerFunction()))ScriptApp.deleteTrigger(t);}

function quadroLinkArchivio(){const id=PropertiesService.getScriptProperties().getProperty('QH_ARCHIVE_ID');if(!id)throw Error('Archivio non installato.');console.log('https://docs.google.com/spreadsheets/d/'+id+'/edit');}
