'use strict';
const C=PUCalc;
const main=document.querySelector('#main');
const KEY='pu-grade-calculator-simple-v1';
const validPages=['gpa','cgpa','percentage'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f=(n,d=2)=>n===null||n===undefined?'—':Number(n).toFixed(d);
const cr=n=>Number(n).toLocaleString(undefined,{maximumFractionDigits:2});
const blank=kind=>({name:'',credits:kind==='gpa'?'3':'',grade:''});
const defaults=()=>({level:'ug',gpa:Array.from({length:5},()=>blank('gpa')),cgpa:Array.from({length:3},()=>blank('cgpa')),percent:'',theme:'light',collapsed:false});
let state=defaults(),page=validPages.includes(location.hash.slice(1))?location.hash.slice(1):'gpa',copyText='';
function loadState(){
  try{
    const current=localStorage.getItem(KEY);
    // Previous planner data is never deleted; only copy calculator drafts.
    const old=current||localStorage.getItem('pu-academic-planner-v2')||localStorage.getItem('pu-grade-v1');
    if(!old)return;
    const x=JSON.parse(old),str=v=>typeof v==='string'||typeof v==='number'?String(v).slice(0,200):'';
    state.level=x.level==='grad'?'grad':'ug';state.theme=['light','dark'].includes(x.theme)?x.theme:'light';state.collapsed=Boolean(x.collapsed);
    for(const kind of ['gpa','cgpa']){
      if(Array.isArray(x[kind])&&x[kind].length){
        state[kind]=x[kind].slice(0,100).map(r=>({name:kind==='gpa'?str(r?.name):'',credits:str(r?.credits),grade:str(r?.grade)}));
        if(kind==='gpa')state[kind].forEach(r=>{if(!C.allowed(state.level).some(([g])=>g===r.grade))r.grade=''});
      }
    }
    state.percent=str(x.percent);
  }catch{}
}
function store(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
loadState();
function button(text,action,cls='',extra=''){return '<button type="button" class="btn '+cls+'" data-action="'+action+'" '+extra+'>'+text+'</button>'}
function select(options,selected,attrs=''){return '<select '+attrs+'>'+options.map(([v,label])=>'<option value="'+esc(v)+'" '+(String(v)===String(selected)?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select>'}
function input(val,attrs){return '<input value="'+esc(val)+'" '+attrs+'>'}
function head(title,desc){return '<div class="page-head"><div><h1>'+title+'</h1><p>'+desc+'</p></div></div>'}
function summary(label,val){return '<div class="summary-row"><span>'+label+'</span><strong>'+val+'</strong></div>'}
function result(title,subtitle,value,suffix,status,rows,method,valid,progress=0){
 return '<section class="card result" aria-live="polite"><div class="result-heading"><h2>'+title+'</h2>'+(subtitle?'<p>'+subtitle+'</p>':'')+'</div><div class="result-ring '+(page==='percentage'?'percentage-ring':'')+'" style="--progress:'+Math.max(0,Math.min(100,Number(progress)||0))+'%"><div class="result-number"><strong>'+esc(value)+'</strong>'+(suffix?'<span class="suffix">'+suffix+'</span>':'')+'</div></div><p class="result-status">'+status+'</p><div class="summary">'+rows+'</div>'+button('Copy result','copy','',valid?'':'disabled')+'<div class="method"><strong>Calculation method</strong>'+method+'</div></section>';
}
function scale(){return '<details class="details"><summary>View '+(state.level==='grad'?'graduate':'undergraduate')+' grading scale</summary><div class="grade-scale">'+C.allowed(state.level).map(([g,p])=>'<div class="grade-item '+(g==='F'?'fail':'')+'"><b>'+g+'</b><small>'+p.toFixed(1)+'</small></div>').join('')+'</div></details>'}
function rows(){
 const isGpa=page==='gpa',data=state[page];
 return '<div class="table-wrap"><table class="entry-table"><thead><tr><th class="'+(isGpa?'course-name':'semester-name')+'">'+(isGpa?'Subject (optional)':'Semester')+'</th><th class="credits">Credits</th><th class="grade">'+(isGpa?'Letter grade':'SGPA')+'</th><th class="points">Honor points</th><th class="remove-cell" aria-label="Remove row"></th></tr></thead><tbody>'+data.map((r,i)=>{
  const attr=k=>'data-field="'+k+'" aria-label="'+(isGpa?'Subject ':'Semester ')+(i+1)+' '+k+'"';
  const name=isGpa?input(r.name,attr('name')+' placeholder="Subject '+(i+1)+'" type="text"'):'<span>Semester '+(i+1)+'</span>';
  const grade=isGpa?select([['','Select grade'],...C.allowed(state.level).map(([g,p])=>[g,g+' ('+p.toFixed(1)+')'])],r.grade,attr('grade')):input(r.grade,attr('grade')+' type="number" min="0" max="4" step="0.01" placeholder="0.00–4.00"');
  return '<tr data-row="'+i+'"><td class="'+(isGpa?'course-name':'semester-name')+'">'+name+'</td><td>'+input(r.credits,attr('credits')+' type="number" min="0.01" max="1000" step="any" placeholder="Credits"')+'</td><td>'+grade+'</td><td class="points" data-points="'+i+'">—</td><td class="remove-cell"><button class="remove" data-action="remove" data-index="'+i+'" aria-label="Remove '+(isGpa?'subject':'semester')+' '+(i+1)+'" type="button">×</button></td></tr>'
 }).join('')+'</tbody></table></div>';
}
function renderCalc(){
 const isGpa=page==='gpa';
 main.innerHTML=head(isGpa?'GPA Calculator':'CGPA Calculator',isGpa?'Calculate your semester grade point average (SGPA) using subject grades and credit hours.':'Calculate your cumulative grade point average using semester GPAs and credit hours.')+
 '<div class="layout"><section class="card form-card"><div class="card-head"><div><h2>'+(isGpa?'Semester subjects':'Semester results')+'</h2></div>'+(isGpa?'<label class="field level-field">Academic level'+select([['ug','Undergraduate'],['grad','Graduate']],state.level,'id="level"')+'</label>':'')+'</div><div id="entries">'+rows()+'</div><div class="actions">'+button('+ Add '+(isGpa?'subject':'semester'),'add','primary')+button('Reset','reset','reset')+'</div><p class="feedback" id="feedback" role="status"></p><p class="hint">'+(isGpa?'Edit the credits to match each subject. Only completed grades count; F earns zero points.':'Use the credits counted in your transcript. Rounded SGPAs and grade replacement after retakes can affect official CGPA.')+'</p>'+(isGpa?'<div id="scale">'+scale()+'</div>':'')+'</section><div id="result"></div></div>';
 updateCalc();
}
function updateCalc(){
 const isGpa=page==='gpa',data=state[page],s=C.weighted(data,isGpa?'course':'semester',state.level);
 data.forEach((row,i)=>{const v=C.weighted([row],isGpa?'course':'semester',state.level);const target=document.querySelector('[data-points="'+i+'"]');if(target)target.textContent=v.used?f(v.points):'—'});
 const feedback=document.querySelector('#feedback');
 feedback.textContent=s.invalid?'Check credits and grades in the incomplete or invalid rows.':s.incomplete?'Incomplete rows are not included in the result.':'';
 const valid=s.value!==null&&s.invalid===0&&s.incomplete===0,txt=f(s.value);
 const status=s.value===null?'Enter your '+(isGpa?'subject grades':'semester GPAs')+' to calculate the result.':s.invalid||s.incomplete?'Calculated from completed rows only.':'Credit-weighted average.';
 copyText=valid?(isGpa?'SGPA: ':'CGPA: ')+txt+' / 4.00':'';
 document.querySelector('#result').innerHTML=result(isGpa?'Your SGPA':'Your CGPA','',txt,'/ 4.00',status,summary('Total counted credits',cr(s.credits))+summary(isGpa?'Graded subjects':'Semesters counted',String(s.used))+summary('Total honor points',f(s.points)),isGpa?'Total (grade point × credits) ÷ total credits.':'Total (SGPA × credits) ÷ total credits.',valid,s.value===null?0:s.value*25);
 store();
}
function renderPercentage(){
 main.innerHTML=head('CGPA to Percentage Converter','Convert your transcript CGPA using Pokhara University’s published equivalence table.')+
 '<div class="layout"><section class="card form-card"><div class="card-head"><div><h2>Enter your CGPA</h2></div></div><label class="field percent-field">CGPA (out of 4.00)'+input(state.percent,'id="percent" type="number" min="2" max="4" step="0.01" placeholder="e.g. 3.50"')+'<small>2.00–4.00, up to two decimal places. Result updates automatically.</small></label><div class="actions percent-actions">'+button('Reset','reset','reset')+'</div><p class="feedback" id="feedback" role="status"></p><p class="hint">A CGPA of 4.00 corresponds to 90% or above. Request an official conversion certificate from the university for formal equivalence.</p></section><div id="result"></div></div>';
 updatePercentage();
}
function updatePercentage(explicit=false){
 const value=C.pct(state.percent,conversion),n=C.num(state.percent,2,4),valid=value!==null,display=valid?(n===4?'90%+':f(value)+'%'):'—';
 document.querySelector('#feedback').textContent=state.percent===''?(explicit?'Enter your CGPA first.':''):valid?'':'Enter a CGPA from 2.00 to 4.00 with at most two decimal places.';
 copyText=valid?'CGPA '+f(n)+' = '+display:'';
 document.querySelector('#result').innerHTML=result('Percentage equivalent','',display,'',valid?(n===4?'90% or above according to the published table.':'Equivalent percentage for the entered CGPA.'):'Enter a valid CGPA to see the percentage.',summary('Entered CGPA',n===null?'—':f(n)),'Uses the published equivalence table, not a multiplication formula.',valid,value??0);
 store();
}
function applyTheme(){
 document.documentElement.dataset.theme=state.theme;
 const themeButton=document.querySelector('#theme-button');
 themeButton.textContent=state.theme==='dark'?'☀':'☾';
 themeButton.setAttribute('aria-label',state.theme==='dark'?'Switch to light mode':'Switch to dark mode');
 themeButton.title=state.theme==='dark'?'Switch to light mode':'Switch to dark mode';
}
function render(){
 applyTheme();
 document.querySelector('#app-shell').classList.toggle('collapsed',state.collapsed);
 document.querySelectorAll('.navigation a').forEach(a=>{if(a.dataset.page===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(page==='percentage')renderPercentage();else renderCalc();
}
function route(){const next=location.hash.slice(1);page=validPages.includes(next)?next:'gpa';document.querySelector('#app-shell').classList.remove('menu-open');render();window.scrollTo(0,0)}
function changeRows(){document.querySelector('#entries').innerHTML=rows();updateCalc()}
async function copyResult(buttonElement){
 if(!copyText)return;
 try{await navigator.clipboard.writeText(copyText);buttonElement.textContent='Copied';setTimeout(()=>{if(buttonElement.isConnected)buttonElement.textContent='Copy result'},1800)}
 catch{
  const area=document.createElement('textarea');area.value=copyText;area.style.position='fixed';area.style.opacity='0';document.body.appendChild(area);area.select();
  let ok=false;try{ok=document.execCommand('copy')}catch{}area.remove();buttonElement.textContent=ok?'Copied':'Copy unavailable';
  setTimeout(()=>{if(buttonElement.isConnected)buttonElement.textContent='Copy result'},1800);
 }
}
document.addEventListener('click',e=>{
 const nav=e.target.closest('.navigation a');if(nav){document.querySelector('#app-shell').classList.remove('menu-open');return}
 const b=e.target.closest('button[data-action]');if(!b||b.disabled)return;
 const action=b.dataset.action;
 if(action==='theme'){state.theme=state.theme==='dark'?'light':'dark';applyTheme();store()}
 else if(action==='menu'){const shell=document.querySelector('#app-shell');if(window.innerWidth<=900)shell.classList.toggle('menu-open');else{state.collapsed=!state.collapsed;shell.classList.toggle('collapsed',state.collapsed);store()}}
 else if(action==='close-menu'){document.querySelector('#app-shell').classList.remove('menu-open')}
 else if(action==='add'&&page!=='percentage'){if(state[page].length>=100)return;state[page].push(blank(page));changeRows();document.querySelector('#entries tr:last-child input')?.focus()}
 else if(action==='remove'&&page!=='percentage'){state[page].splice(Number(b.dataset.index),1);if(!state[page].length)state[page].push(blank(page));changeRows()}
 else if(action==='reset'){
  if(page==='percentage'){state.percent=''}
  else state[page]=defaults()[page];
  render();store();
 }
 else if(action==='convert'&&page==='percentage')updatePercentage(true);
 else if(action==='copy')copyResult(b);
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='percent'){state.percent=t.value;updatePercentage();return}
 const tr=t.closest('tr[data-row]');
 if(tr&&t.dataset.field&&page!=='percentage'){state[page][Number(tr.dataset.row)][t.dataset.field]=t.value;updateCalc()}
});
document.addEventListener('change',e=>{
 if(e.target.id==='level'){
  const level=e.target.value;
  const unsupported=state.gpa.some(r=>r.grade&&!C.allowed(level).some(([g])=>g===r.grade));
  if(unsupported&&!confirm('Changing the academic level will clear grades that are not available in the new scale. Continue?')){e.target.value=state.level;return}
  state.level=level;state.gpa.forEach(r=>{if(r.grade&&!C.allowed(level).some(([g])=>g===r.grade))r.grade=''});render();store();
 }
});
window.addEventListener('hashchange',route);
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('#app-shell').classList.remove('menu-open')});
// Remove only a previous version of this app's service worker. The new site
// does not install one or interfere with other sites' service workers.
if(typeof navigator!=='undefined'&&navigator.serviceWorker&&window.isSecureContext){
 navigator.serviceWorker.getRegistrations().then(regs=>Promise.all(regs.filter(r=>r.active?.scriptURL===new URL('sw.js',location.href).href).map(r=>r.unregister()))).catch(()=>{});
}
render();
