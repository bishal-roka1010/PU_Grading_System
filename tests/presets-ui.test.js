'use strict';
// Event-level tests. This intentionally does not claim pixel/viewport coverage.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=['calculator.js','conversion.js','presets.js','app.js'].map(f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')).join('\n;\n');
const KEY='pu-grade-calculator-simple-v1';
function start(page,storage=new Map()) {
 const nodes=new Map(),listeners={},windowListeners={};
 const make=()=>({innerHTML:'',textContent:'',value:'',disabled:false,dataset:{},style:{},attrs:{},classList:{toggle(){},remove(){},contains(){return false}},setAttribute(k,v){this.attrs[k]=v},removeAttribute(){},focus(){}});
 const doc={documentElement:{...make(),dataset:{page}},querySelector(s){if(!nodes.has(s))nodes.set(s,make());return nodes.get(s)},querySelectorAll(){return []},addEventListener(k,cb){listeners[k]=cb}};
 let approve=true,confirmations=0;
 const ctx={document:doc,localStorage:{getItem:k=>storage.get(k)||null,setItem(k,v){storage.set(k,v)}},location:{hash:'',protocol:'https:'},window:{innerWidth:1366,addEventListener(k,cb){windowListeners[k]=cb},scrollTo(){},isSecureContext:false},console,setTimeout(){},confirm(){confirmations++;return approve}};
 vm.createContext(ctx);vm.runInContext(source,ctx,{filename:'browser-scripts.js'});
 return {storage,get state(){return JSON.parse(storage.get(KEY))},get confirmations(){return confirmations},approve:v=>approve=v,
  window:(type,event={})=>windowListeners[type](event),
  node:s=>doc.querySelector(s),
  click(action,value,index){listeners.click({target:{closest(s){return s==='button[data-action]'?{dataset:{action,value,index},disabled:false}:null}}})},
  change(id,value){listeners.change({target:{id,value,closest:()=>null}})},
  row(row,field,value){listeners.input({target:{dataset:{field},value,closest:s=>s==='[data-row]'?{dataset:{row:String(row)}}:null}})},
  rowChange(row,field,value){listeners.change({target:{dataset:{field},value,closest:s=>s==='[data-row]'?{dataset:{row:String(row)}}:null}})},
  target(field,value){listeners.input({target:{dataset:{targetField:field},value,closest:()=>null}})}
 };
}
const g=start('gpa');
assert(g.node('#main').innerHTML.includes('Manual entry'));
g.click('entry-mode','preset');
g.change('preset-program','BE Computer Engineering');
assert.equal(g.state.gpa.length,5);
assert.match(g.node('#preset-controls').innerHTML,/16 curriculum credits/);
assert(!g.node('#preset-controls').innerHTML.includes('id="preset-variant"'));
g.click('load-preset');
assert.equal(g.state.gpa.length,6);
assert.equal(g.state.gpa[5].credits,'1');
assert.match(g.node('#preset-status').textContent,/Loaded: BE Computer Engineering/);
g.row(0,'grade','B-');
assert.match(g.node('#result').innerHTML,/Partial/);
assert.match(g.node('#result').innerHTML,/Based on 1 of 6 rows/);
assert.match(g.node('#quick-result').innerHTML,/Partial SGPA/);
assert.match(g.node('#result').innerHTML,/disabled>Copy result/);
['B-','C+','C','C+','C+','A'].forEach((v,i)=>g.rowChange(i,'grade',v));
assert.match(g.node('#result').innerHTML,/<strong>2\.44<\/strong>/);
assert.match(g.node('#result').innerHTML,/All 6 subjects counted/);
assert(!g.node('#result').innerHTML.includes('partial-label'));
g.row(5,'grade','I');
assert.match(g.node('#result').innerHTML,/Partial/);
g.row(5,'grade','A');
g.row(5,'credits','2');
assert.match(g.node('#preset-status').textContent,/Modified: /);
assert.match(g.node('#result').innerHTML,/<strong>2\.54<\/strong>/);
g.row(5,'credits','1');
g.change('preset-semester','2');
assert.match(g.node('#preset-status').textContent,/Selection not yet loaded/);
g.approve(false);
g.click('load-preset');
assert.equal(g.confirmations,1);
assert.equal(g.state.gpa[0].grade,'B-');
assert.equal(g.state.gpa[5].name,'Mechanical Workshop');
g.click('reset');
assert.equal(g.state.gpa[0].grade,'B-');
g.click('remove',undefined,0);
assert.equal(g.state.gpa.length,6);
g.click('entry-mode','manual');
assert.equal(g.state.gpa[0].grade,'B-');
g.click('entry-mode','preset');
g.approve(true);
g.click('load-preset');
assert.equal(g.state.preset.gpa.applied.semester,'2');
assert(g.state.gpa.every(r=>r.grade===''));
g.change('preset-program','BE Civil Engineering');
assert(g.node('#preset-controls').innerHTML.includes('id="preset-variant"'));
assert.equal(g.state.preset.gpa.id,'');
g.change('preset-variant','be-civil-2022');
assert.match(g.node('#preset-controls').innerHTML,/2022 curriculum/);
g.click('load-preset');
assert.equal(g.state.gpa[0].name,'Applied Chemistry');
assert.equal(g.state.preset.gpa.applied.id,'be-civil-2022');
g.click('reset');
assert.equal(g.state.gpa.length,5);
assert.equal(g.state.preset.gpa.mode,'manual');
g.change('level','grad');
assert(!g.node('#main').innerHTML.includes('id="preset-controls"'));
g.change('level','ug');
// Preference is shared, but CGPA rows are NOT replaced automatically.
const c=start('cgpa',g.storage);
assert.equal(c.state.cgpa.length,3);
c.click('entry-mode','preset');
assert.equal(c.state.preset.cgpa.programme,'BE Civil Engineering');
assert.equal(c.state.preset.cgpa.id,'be-civil-2022');
c.change('preset-program','BE Computer Engineering');
c.change('preset-semester','2');
c.click('load-preset');
assert.deepEqual(c.state.cgpa.map(r=>r.credits),['16','17']);
c.row(0,'grade','2.44');
assert.match(c.node('#result').innerHTML,/Partial/);
c.row(1,'grade','3.11');
assert.match(c.node('#result').innerHTML,/<strong>2\.79<\/strong>/);
c.click('cgpa-tab','target');
assert.match(c.node('#main').innerHTML,/Use calculated CGPA/);
c.click('use-cgpa');
assert.equal(c.state.target.linked,true);
assert.equal(c.state.target.current,'2.79');
assert.equal(c.state.target.completed,'33');
assert.equal(c.state.target.next,'17');
assert.match(c.node('#main').innerHTML,/Use semester 3 credits \(17\)/);
assert.match(c.node('#main').innerHTML,/readonly/);
c.target('goal','3.00');c.target('next','16');
assert.match(c.node('#target-result').innerHTML,/<strong>3\.45<\/strong>/);
const reloaded=start('cgpa',c.storage);
assert.equal(reloaded.state.cgpaTab,'target');
assert.equal(reloaded.state.target.linked,true);
assert.match(reloaded.node('#target-result').innerHTML,/<strong>3\.45<\/strong>/);
reloaded.click('cgpa-tab','calculate');
reloaded.row(1,'grade','3.20');
reloaded.click('cgpa-tab','target');
assert.equal(reloaded.state.target.current,'2.83');
assert.equal(reloaded.state.target.next,'16'); // custom next credits preserved
reloaded.click('use-next');
assert.equal(reloaded.state.target.next,'17');
reloaded.click('cgpa-tab','calculate');
reloaded.row(0,'grade','');
reloaded.click('cgpa-tab','target');
assert.equal(reloaded.state.target.current,'');
assert.match(reloaded.node('#main').innerHTML,/Linked results are incomplete/);
reloaded.click('unlink-cgpa');
reloaded.target('current','2.80');reloaded.target('completed','60');reloaded.target('goal','3.00');reloaded.target('next','18');
assert.match(reloaded.node('#target-result').innerHTML,/<strong>3\.67<\/strong>/);
reloaded.target('goal','4');
assert.match(reloaded.node('#target-result').innerHTML,/Not reachable/);
reloaded.target('next','0');
assert.match(reloaded.node('#target-result').innerHTML,/positive credits/);
reloaded.approve(false);reloaded.click('reset-target');
assert.equal(reloaded.state.target.current,'2.80');
reloaded.approve(true);reloaded.click('reset-target');
assert.equal(reloaded.state.target.current,'');
assert.equal(reloaded.state.cgpa[1].grade,'3.20');
reloaded.click('cgpa-tab','calculate');
reloaded.click('remove',undefined,0);
assert.equal(reloaded.state.cgpa[0].semester,2);
reloaded.click('add');
assert.deepEqual(reloaded.state.cgpa.map(r=>r.semester),[1,2]);
// Upgrade v1.2 draft without losing grades, selected curriculum or target fields.
const legacy=new Map([[KEY,JSON.stringify({level:'ug',gpa:[{name:'Math',credits:'3',grade:'B'}],cgpa:[{name:'',credits:'16',grade:'2.44'}],preset:{gpa:{id:'be-computer-mth112',semester:'1',applied:{id:'be-computer-mth112',semester:'1'}}},target:{current:'2.80',completed:'60',goal:'3.00',next:'18'},targetOpen:true,theme:'dark'})]]);
const old=start('cgpa',legacy);
assert.equal(old.state.gpa[0].grade,'B');
assert.equal(old.state.preset.gpa.mode,'preset');
assert.equal(old.state.cgpa[0].semester,1);
assert.equal(old.state.theme,'dark');
assert.equal(old.state.cgpaTab,'target');
assert.match(old.node('#target-result').innerHTML,/<strong>3\.67<\/strong>/);
// Pages open together share one storage entry without erasing each other's work.
{
 const shared=new Map(), a=start('gpa',shared), b=start('cgpa',shared);
 b.row(0,'credits','16');b.row(0,'grade','3.5');
 // No storage event has reached page A, as when it is held in back/forward memory.
 a.rowChange(0,'grade','A');
 assert.equal(a.state.cgpa[0].grade,'3.5');
 assert.equal(a.state.cgpa[0].credits,'16');
 assert.equal(a.state.gpa[0].grade,'A');
 // The same calculator in another tab adopts the edit before adding its own.
 const c=start('gpa',shared);
 a.rowChange(0,'grade','B');
 c.window('storage',{key:KEY});
 assert.match(c.node('#result').innerHTML,/<strong>3\.00<\/strong>/);
 c.rowChange(1,'grade','A');
 a.window('pageshow',{persisted:true});
 a.rowChange(2,'grade','A');
 assert.deepEqual(a.state.gpa.slice(0,3).map(r=>r.grade),['B','A','A']);
 assert.equal(a.state.cgpa[0].grade,'3.5');
 // Clearing storage while a page is open keeps that page's work.
 a.window('pageshow',{persisted:true});shared.clear();a.rowChange(3,'grade','C');
 assert.deepEqual(a.state.gpa.slice(0,4).map(r=>r.grade),['B','A','A','C']);
 assert.equal(a.state.cgpa[0].grade,'3.5');
}
// A completed SGPA can be sent to a semester on the CGPA page.
{
 const t=start('gpa');
 const grade=v=>t.state.gpa.forEach((_,i)=>t.rowChange(i,'grade',v));
 const semesters=()=>t.state.cgpa.map(r=>[r.semester,r.credits,r.grade]);
 t.rowChange(0,'grade','A');
 assert.match(t.node('#result').innerHTML,/data-action="add-to-cgpa" disabled/);
 t.click('add-to-cgpa');assert.deepEqual(semesters()[0],[1,'','']);
 grade('B');
 t.click('add-to-cgpa');
 assert.match(t.node('#add-cgpa-status').textContent,/Select which semester/);
 // Unused later rows go; skipped semesters stay so the CGPA is partial.
 t.change('add-semester','2');t.click('add-to-cgpa');
 assert.deepEqual(semesters(),[[1,'',''],[2,'15','3.00']]);
 t.change('add-semester','4');t.click('add-to-cgpa');
 assert.deepEqual(semesters(),[[1,'',''],[2,'15','3.00'],[3,'',''],[4,'15','3.00']]);
 // Identical results need no confirmation; different ones do.
 t.click('add-to-cgpa');assert.equal(t.confirmations,0);
 grade('A');t.approve(false);t.click('add-to-cgpa');
 assert.equal(t.confirmations,1);assert.equal(semesters()[3][2],'3.00');
 t.approve(true);t.click('add-to-cgpa');assert.equal(semesters()[3][2],'4.00');
 // A loaded curriculum supplies the semester, replacing an earlier choice.
 t.click('entry-mode','preset');t.change('preset-program','BE Computer Engineering');t.click('load-preset');
 ['B-','C+','C','C+','C+','A'].forEach((v,i)=>t.rowChange(i,'grade',v));
 t.click('add-to-cgpa');
 assert.deepEqual(semesters()[0],[1,'16','2.44']);
}
console.log('Preset groups, partial/complete grades, confirmation, shared preference, exact CGPA linking, next-credit suggestion, stable semesters and v1.2 migration passed.');
