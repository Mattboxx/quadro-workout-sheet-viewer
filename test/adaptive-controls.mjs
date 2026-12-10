// Run with: node test/adaptive-controls.mjs
// Isolated checks of presentation helpers; no network or spreadsheet writes.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const code = readFileSync(new URL('../sheets/app.js',import.meta.url),'utf8');
new Function(code);
const extract=(start,end)=>{
  const a=code.indexOf('  function '+start+'('), b=code.indexOf('  function '+end+'(',a);
  assert.ok(a>=0&&b>a); return code.slice(a,b);
};
const node=(tag,attrs,...children)=>({tag,attrs,children:children.flat(Infinity).filter(x=>x!=null)});
const icon=name=>({icon:name}), t=x=>x;
const helpers=new Function('dashboardRows','node','icon','t',
  extract('dashboardActionState','presentationContent')+'\nreturn {dashboardActionState,linkClass,linkContent};')(
  new Map([[1,{role:'link'}]]),node,icon,t);
const cases=[
  ['TIRATA\n✓ COMPLETATA','complete'],['GAMBE A\n▶ PROSSIMA SEDUTA','primary'],
  ['SPINTA\nDA FARE  →','secondary'],['Workout\nNext session','primary'],
  ['Workout\nNot completed','neutral'],['Workout\nNon completata','neutral'],
  ['PROSSIMA SEDUTA','neutral'],['Workout\nCustom notes','neutral'],
  ['Workout\nDone','complete'],['Workout\nTo do','secondary']
];
for(const [text,expected] of cases) assert.equal(helpers.dashboardActionState(text),expected);
const cell={row:1,link:{internal:{sheet:'Any',name:'B15'}}};
for (const [label] of cases) {
  const rendered=helpers.linkContent(cell,label);
  assert.equal(rendered.length,1);
  assert.equal(rendered[0].attrs.class,'dashboard-link-copy');
  assert.equal(rendered[0].children.length,label.split('\n').filter(Boolean).length);
  assert.equal(rendered[0].children[0].children[0],label.split('\n')[0]);
}
assert.equal(helpers.linkContent(cell,cases[1][0])[0].children[1].children[0],'▶ PROSSIMA SEDUTA');
assert.ok(helpers.linkClass(cell,cases[1][0]).endsWith('action-primary'));
assert.equal(helpers.linkClass({...cell,row:9},cases[1][0]),'cell-content hit is-link');
assert.ok(!helpers.linkClass({...cell,link:{missing:true}},cases[1][0]).includes('action-primary'));
const inner=new Function('node','icon','valueOf','pendingEntry','active','book','mutable',
  'presentationGrid','sectionRows','locationHint','t','selectCaption','showCoordinates','edit',
  'linkClass','linkContent','presentationContent',extract('innerCell','presentCell')+'\nreturn innerCell;')(
  node,icon,c=>c.value,()=>null,{name:'Test'},{display:(c,v)=>v},()=>true,true,
  new Map([[2,{pairs:[{}]}]]),()=>'Kg',t,()=>'Option',false,()=>{},
  helpers.linkClass,helpers.linkContent,(c,v)=>v);
const field=(value,type)=>inner({col:2,row:2,name:'B2',value,rule:{type}});
assert.equal(field(0,'decimal').children[0].children[0],'0');
assert.equal(field('','decimal').children[0].children[0].children[0],'—');
assert.equal(field(0,'decimal').children[1].children[0].icon,'edit');
assert.equal(field('','list').children.length,1);
let seconds=0, remembered=false;
const timer={durationIn:()=>150,format:()=>'2:30',mode:()=>'quadro',start:s=>seconds=s,clockURL:()=>'shortcuts://test'};
const renderTimer=new Function('node','icon','mutable','timer','presentationGrid','sectionRows','valueOf','t','rememberTimerReturn',
  extract('timerButton','rememberTimerReturn')+'\nreturn timerButton;')(
  node,icon,()=>false,timer,true,new Map([[3,{role:'summary'}]]),c=>c.value,t,()=>remembered=true);
const action=renderTimer({row:3,value:'Pausa 2:30'});
action.attrs.click();
assert.equal(seconds,150);
assert.ok(action.children.some(x=>x?.children?.[0]==='Avvia timer'));
timer.mode=()=>'iphone';
const ios=renderTimer({row:3,value:'Pausa 2:30'});
ios.attrs.click();
assert.equal(ios.attrs.href,'shortcuts://test');
assert.equal(remembered,true);
// Verify actual link controls still call their original handlers.
let destination=null, warning=null;
const renderLink=new Function('node','valueOf','pendingEntry','active','book','returnConfirmation',
  'go','status','source','linkClass','linkContent','t',extract('innerCell','presentCell')+'\nreturn innerCell;')(
  node,c=>c.value,()=>null,{name:'Test'},{display:(c,v)=>v},/^Conferma Rientro$/,
  target=>destination=target,message=>warning=message,{kind:'google'},
  helpers.linkClass,helpers.linkContent,t);
const target={sheet:'Other',name:'A17'};
const internal=renderLink({col:1,row:1,value:'Apri\nDa fare',link:{internal:target}});
assert.equal(internal.tag,'button');
internal.attrs.click();
assert.equal(destination,target);
const external=renderLink({col:1,row:1,value:'Manuale',link:{url:'https://example.com/manual'}});
assert.equal(external.tag,'a');
assert.equal(external.attrs.href,'https://example.com/manual');
assert.equal(external.attrs.rel,'noopener noreferrer');
const missing=renderLink({col:1,row:1,value:'Scheda',link:{missing:true}});
missing.attrs.click();
assert.ok(warning.includes('Destinazione non disponibile'));
// The source-colored rectangle must not sit behind a rounded button.
const applyStyle=new Function('W','mutable','presentationGrid','valueOf','isEditedCell',
  extract('styleCell','isEditedCell')+'\nreturn styleCell;')({dark:fill=>fill==='#172b38'},c=>!!c.rule,true,c=>c.value,()=>false);
function fakeElement(kind) {
  const classes=new Set(), props=new Map();
  return {classes,props,style:{setProperty:(k,v)=>props.set(k,v)},classList:{
    toggle:(k,v)=>v?classes.add(k):classes.delete(k),add:k=>classes.add(k)
  },querySelector:s=>kind==='link'&&s.endsWith('.is-link')||kind==='input'&&s.endsWith('> .hit')?{}:null};
}
const linkCell=fakeElement('link');
applyStyle(linkCell,{name:'A4',style:{fill:'#172b38'},link:{url:'https://example.com'},value:'Test'});
assert.ok(linkCell.classes.has('adaptive-link-cell'));
assert.ok(linkCell.classes.has('source-dark'));
assert.equal(linkCell.props.get('--fill'),'#172b38');
const inputCell=fakeElement('input');
applyStyle(inputCell,{name:'B5',style:{fill:'#fff0bf'},rule:{type:'decimal'},value:0});
assert.ok(inputCell.classes.has('adaptive-input-cell'));
assert.ok(!inputCell.classes.has('is-empty-input'));
const plainCell=fakeElement('plain');
applyStyle(plainCell,{name:'A1',style:{fill:'#fff'},value:'Heading'});
assert.ok(!plainCell.classes.has('adaptive-link-cell')&&!plainCell.classes.has('adaptive-input-cell'));
// Session headings recognize explicit period/title patterns without changing cells.
const sessionHelpers=new Function('presentationGrid','dashboardRows','sectionRows','rows','presentCell','mutable','book','valueOf','node',
  extract('parseSessionHeading','adaptiveSpans')+'\nreturn {parseSessionHeading,adaptiveSessionHeaders,renderSessionHeader};');
const sessionCell=(value,extra={})=>({value,style:{points:18,bold:true},...extra});
const sessionCells=[
  sessionCell('SETTIMANA 01 / 12 · TIRATA'),
  sessionCell('Settimana 02 / 12\nGambe A'),
  sessionCell('Week 7\nUpper'),
  sessionCell('Settimana 4'),
  sessionCell('Settimana 03 / 12\nSpinta',{rule:{}}),
  sessionCell('Week 9\nPush',{link:{}}),
  sessionCell('Settimana 5\nSquat',{style:{points:12,bold:true}}),
  sessionCell('SETT. 11 / 20 · Full body')
];
const sessionIndices=sessionCells.map((_,i)=>i+1);
const sessionAPI=(enabled=true,dashboard=null,sections=new Map())=>sessionHelpers(
  enabled,dashboard,sections,sessionIndices,c=>c,()=>false,{display:(c,v)=>v},c=>c.value,node);
const sessionGeometry=r=>({full:true,cell:sessionCells[r-1],inputs:[],merge:{top:r,bottom:r,left:1,right:4}});
const sessionResult=sessionAPI().adaptiveSessionHeaders(sessionGeometry);
assert.equal(sessionResult.size,4);
assert.equal(sessionResult.get(1).title,'TIRATA');
assert.equal(sessionResult.get(2).title,'Gambe A');
assert.equal(sessionResult.get(3).period,'Week 7');
assert.equal(sessionResult.get(8).period,'Settimana 11 / 20');
assert.equal(sessionAPI(false).adaptiveSessionHeaders(sessionGeometry).size,0);
assert.equal(sessionAPI(true,new Map()).adaptiveSessionHeaders(sessionGeometry).size,0);
assert.ok(!sessionAPI(true,null,new Map([[2,{}]])).adaptiveSessionHeaders(sessionGeometry).has(2));
assert.ok(!sessionAPI().adaptiveSessionHeaders(r=>({...sessionGeometry(r),full:r!==1})).has(1));
assert.equal(sessionAPI().renderSessionHeader(sessionResult.get(2)).children[1].children[0],'Gambe A');
console.log('Adaptive control and session heading checks passed.');
