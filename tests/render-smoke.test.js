/* Initial rendering and calculation interaction smoke test using a DOM stub. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=['calculator.js','conversion.js','presets.js','app.js'].map(f=>fs.readFileSync(require('node:path').join(__dirname,'..',f),'utf8')).join('\n;\n');
const sample={level:'ug',gpa:[{name:'Math',credits:'3',grade:'A'}],cgpa:[{name:'Semester 1',credits:'15',grade:'3.5'}],percent:'2.86',records:[{name:'Old record',gpa:3.5,credits:15}]};
for(const [page,heading] of Object.entries({gpa:'GPA Calculator',cgpa:'CGPA Calculator',percentage:'CGPA to Percentage Converter'})){
 for(const populated of [false,true]){
  const nodes=new Map(),listeners={};
  const make=()=>({innerHTML:'',textContent:'',dataset:{},style:{},classList:{toggle(){},remove(){}},addEventListener(){},setAttribute(){},removeAttribute(){},focus(){}});
  const doc={documentElement:{...make(),dataset:{page}},querySelector(s){if(!nodes.has(s))nodes.set(s,make());return nodes.get(s)},querySelectorAll(){return []},addEventListener(k,cb){listeners[k]=cb}};
  const ctx={document:doc,localStorage:{getItem:k=>populated&&k==='pu-academic-planner-v2'?JSON.stringify(sample):null,setItem(k,v){assert.equal(k,'pu-grade-calculator-simple-v1');assert(!Object.hasOwn(JSON.parse(v),'records'))}},location:{hash:'',protocol:'https:'},window:{addEventListener(){},scrollTo(){},isSecureContext:false},console,setTimeout(){},confirm(){return true}};
  vm.createContext(ctx);vm.runInContext(source,ctx,{filename:'browser-scripts.js'});
  assert.equal(vm.runInContext('state.theme',ctx),'light');
  assert(doc.querySelector('#main').innerHTML.includes('<h1>'+heading+'</h1'),page);
  if(populated&&page==='percentage')assert(doc.querySelector('#result').innerHTML.includes('72.68%'));
  if(populated&&page==='gpa')assert(doc.querySelector('#result').innerHTML.includes('4.00'));
  if(populated&&page==='cgpa')assert(doc.querySelector('#result').innerHTML.includes('3.50'));
  listeners.click({target:{closest(s){if(s!=="button[data-action]")return null;return{dataset:{action:'theme'},disabled:false}}}});assert.equal(vm.runInContext('state.theme',ctx),'dark');
  if(page==='percentage'){
   listeners.input({target:{id:'percent',value:'3.50'}});assert(doc.querySelector('#result').innerHTML.includes('82.48%'));
   listeners.input({target:{id:'percent',value:'3.141'}});
   assert(doc.querySelector('#feedback').textContent.includes('at most two decimal places'));
   assert(doc.querySelector('#result').innerHTML.includes('Entered CGPA</span><strong>—</strong>'));
  }
  else {
   const len=vm.runInContext('state[page].length',ctx);
   listeners.click({target:{closest(s){if(s!=="button[data-action]")return null;return{dataset:{action:'add'},disabled:false}}}});
   assert.equal(vm.runInContext('state[page].length',ctx),len+1);
   listeners.click({target:{closest(s){if(s!=="button[data-action]")return null;return{dataset:{action:'remove',index:len},disabled:false}}}});
   assert.equal(vm.runInContext('state[page].length',ctx),len);
  }
 }
}
for(const [page,path] of Object.entries({gpa:'/',cgpa:'/cgpa/',percentage:'/cgpa-to-percentage/'})){
 let redirect;
 const ctx={document:{documentElement:{dataset:{page:'gpa'}},querySelector(){return {}},addEventListener(){}},localStorage:{getItem(){return null}},location:{hash:'#'+page,protocol:'https:',replace(p){redirect=p}},window:{addEventListener(){},isSecureContext:false},console};
 vm.createContext(ctx);
 vm.runInContext(source,ctx);
 assert.equal(redirect,path);
}
console.log('All three direct routes, legacy links, blank/migrated state, and sample interactions passed.');
