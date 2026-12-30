'use strict';
const C = PUCalc, P = PUPresets;
const main = document.querySelector('#main');
const KEY = 'pu-grade-calculator-simple-v1';
const validPages = ['gpa', 'cgpa', 'percentage'];
const pagePaths = {gpa:'/', cgpa:'/cgpa/', percentage:'/cgpa-to-percentage/'};
const documentPage = validPages.includes(document.documentElement.dataset.page) ? document.documentElement.dataset.page : 'gpa';
const hashPage = () => validPages.includes(location.hash.slice(1)) ? location.hash.slice(1) : null;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const f = C.format;
const cr = n => Number(n).toLocaleString(undefined, {maximumFractionDigits: 2});
const blank = (kind, semester=1) => kind === 'gpa' ? {name:'', code:'', credits:'3', grade:''} : {name:'', semester, credits:'', grade:''};
const defaultPreset = () => ({mode:'manual', programme:'', id:'', semester:'1', applied:null});
const defaultTarget = () => ({current:'', completed:'', goal:'', next:'', linked:false});
const defaults = () => ({
  level:'ug', gpa:Array.from({length:5}, () => blank('gpa')),
  cgpa:Array.from({length:3}, (_,i) => blank('cgpa', i+1)),
  percent:'', theme:'light', collapsed:false,
  preset:{gpa:defaultPreset(), cgpa:defaultPreset()}, preferred:{programme:'',id:''},
  target:defaultTarget(), cgpaTab:'calculate'
});
let state = defaults(), page = hashPage() || documentPage, copyText = '', addSemester = '';

// Build a validated state from storage without touching the live state.
function readState() {
  const state=defaults();
  try {
    const saved = localStorage.getItem(KEY) || localStorage.getItem('pu-academic-planner-v2') || localStorage.getItem('pu-grade-v1');
    if (!saved) return state;
    const x = JSON.parse(saved);
    const str = v => typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, 200) : '';
    state.level = x.level === 'grad' ? 'grad' : 'ug';
    state.theme = x.theme === 'dark' ? 'dark' : 'light';
    state.collapsed = Boolean(x.collapsed);
    for (const kind of ['gpa','cgpa']) {
      if (Array.isArray(x[kind]) && x[kind].length) {
        const seen = new Set();
        state[kind] = x[kind].slice(0,100).map((row,i) => {
          const r = {name:kind==='gpa'?str(row?.name):'', credits:str(row?.credits), grade:str(row?.grade)};
          if (kind === 'gpa') {
            r.code = str(row?.code);
            if (r.grade!=='I'&&!C.allowed(state.level).some(([g])=>g===r.grade)) r.grade='';
          } else {
            let n = Number(row?.semester);
            if (!Number.isSafeInteger(n) || n<1 || n>1000 || seen.has(n)) {
              n=i+1; while(seen.has(n)) n++;
            }
            r.semester=n; seen.add(n);
          }
          return r;
        });
      }
      const raw = x.preset?.[kind], selected = P.get(raw?.id), applied = raw?.applied;
      const p = state.preset[kind];
      if (selected || P.programmes.includes(raw?.programme)) {
        p.programme=selected?.programme || raw.programme;
        p.id=selected?.id || '';
        p.semester=P.getSemester(p.id,raw?.semester)?String(raw.semester):'1';
        p.mode=raw?.mode==='manual'?'manual':'preset';
      }
      if(P.getSemester(applied?.id,applied?.semester)) p.applied={id:applied.id,semester:String(applied.semester)};
    }
    const preferred = P.get(x.preferred?.id);
    const legacy = P.get(state.preset.gpa.id)||P.get(state.preset.cgpa.id);
    const prefProgramme = preferred?.programme || (P.programmes.includes(x.preferred?.programme)?x.preferred.programme:legacy?.programme);
    if(prefProgramme) state.preferred={programme:prefProgramme,id:preferred?.id||(!x.preferred&&legacy?.programme===prefProgramme?legacy.id:'')||''};
    if(state.level==='grad') state.preset.gpa.mode='manual';
    state.percent=str(x.percent);
    for(const k of ['current','completed','goal','next']) state.target[k]=str(x.target?.[k]);
    state.target.linked=x.target?.linked===true;
    state.cgpaTab=x.cgpaTab==='target'||(!x.cgpaTab&&x.targetOpen)?'target':'calculate';
  } catch {}
  return state;
}
// Every calculator shares one storage entry, and several can be open at once.
// Track each part separately so a page saves only what it changed itself.
const topParts=['level','gpa','cgpa','percent','theme','collapsed','preferred','target','cgpaTab'];
const split=s=>({...Object.fromEntries(topParts.map(k=>[k,JSON.stringify(s[k])])),
  presetGpa:JSON.stringify(s.preset.gpa),presetCgpa:JSON.stringify(s.preset.cgpa)});
state=readState();
let synced=split(state);
function store() {
  try {
    // With nothing saved yet (or storage cleared), keep the whole live state.
    const mine=split(state), latest=localStorage.getItem(KEY)?readState():state;
    for(const k of topParts) if(mine[k]!==synced[k]) latest[k]=state[k];
    if(mine.presetGpa!==synced.presetGpa) latest.preset.gpa=state.preset.gpa;
    if(mine.presetCgpa!==synced.presetCgpa) latest.preset.cgpa=state.preset.cgpa;
    localStorage.setItem(KEY,JSON.stringify(latest));
    synced=mine;
  } catch {}
}
// Adopt changes saved by another tab, redrawing only if this view shows them.
function syncState() {
  try {if(!localStorage.getItem(KEY))return} catch {return}
  const before=split(state), next=readState();
  // The open CGPA tab and sidebar width belong to each window.
  next.cgpaTab=state.cgpaTab;next.collapsed=state.collapsed;
  state=next;synced=split(state);
  const shown=page==='percentage'?['percent']:page==='gpa'?['gpa','level','presetGpa']:
    state.cgpaTab==='target'?['cgpa','target','presetCgpa']:['cgpa','presetCgpa'];
  if(shown.some(k=>before[k]!==synced[k]))render();else applyTheme();
}

const button=(label,action,cls='',attrs='')=>'<button type="button" class="btn '+cls+'" data-action="'+action+'" '+attrs+'>'+label+'</button>';
const select=(opts,value,attrs='')=>'<select '+attrs+'>'+opts.map(([v,l])=>'<option value="'+esc(v)+'" '+(String(v)===String(value)?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select>';
const input=(value,attrs)=>'<input value="'+esc(value)+'" '+attrs+'>';
const head=(title,desc)=>'<div class="page-head"><h1>'+title+'</h1><p>'+desc+'</p></div>';
const metric=(label,value)=>'<div class="summary-row"><span>'+label+'</span><strong>'+value+'</strong></div>';
const variantLabel=p=>p.variant==='MTH 112 course table'?'Earlier course table · MTH 112':p.variant==='ENG 101 course table'?'Earlier course table · ENG 101':p.variant;
const scoreFor=kind=>C.weighted(state[kind],kind==='gpa'?'course':'semester',state.level);
const complete=s=>s.value!==null&&!s.invalid&&!s.incomplete;
const nextSemesterNumber=()=>{
  const used=new Set(state.cgpa.map(r=>r.semester));
  let n=1;while(used.has(n))n++;return n;
};
const rowExists = r => Boolean(r.name?.trim() || r.grade?.trim() || (r.credits!=='' && r.credits!=='3'));
function appliedRows(kind) {
  const a=state.preset[kind].applied;
  return a?(kind==='gpa'?P.subjectRows(a.id,a.semester):P.semesterRows(a.id,a.semester)):null;
}
function sameRows(kind, expected, compareNames=false) {
  return !!expected && state[kind].length===expected.length && state[kind].every((r,i)=>
    C.num(r.credits,0.01,1000)===Number(expected[i].credits) &&
    (kind==='cgpa'?r.semester===expected[i].semester:!compareNames||r.name===expected[i].name));
}
function hasWork(kind) {
  const rows=state[kind], expected=appliedRows(kind);
  if(rows.some(r=>r.grade.trim())) return true;
  if(expected) return !sameRows(kind,expected,true);
  return rows.some(r=>kind==='gpa' ? rowExists(r) : !!r.credits.trim());
}
function replaceAllowed(kind, message) {
  return !hasWork(kind) || confirm(message);
}
function preferredFor(p) {
  if(p.programme || !state.preferred.programme) return;
  p.programme=state.preferred.programme;
  const variants=P.variants(p.programme);
  p.id=variants.some(c=>c.id===state.preferred.id)?state.preferred.id:variants.length===1?variants[0].id:'';
}
function segmented(label,options,current,action) {
  return '<div class="segmented" role="group" aria-label="'+esc(label)+'">'+options.map(([v,l])=>
    button(l,action,'segment','data-value="'+esc(v)+'" aria-pressed="'+(current===v)+'"')).join('')+'</div>';
}
function presetPanel() {
  const p=state.preset[page], selected=P.get(p.id), variants=P.variants(p.programme);
  const opts=[['','Select programme'],...P.programmes.map(name=>[name,name])];
  const semesterOptions=selected?Array.from({length:selected.semesters.length},(_,i)=>[String(i+1),'Semester '+(i+1)]):[['','Select curriculum']];
  const chosen=P.getSemester(p.id,p.semester);
  const expected=chosen?(page==='gpa'?P.credits(chosen):P.credits(selected.semesters.slice(0,Number(p.semester)).flat())):0;
  return '<div class="preset-controls">'+segmented('Entry method',[['manual','Manual entry'],['preset','By programme']],p.mode,'entry-mode')+
    (p.mode==='preset'?'<div class="preset-fields"><label class="field preset-program">Programme'+select(opts,p.programme,'id="preset-program"')+'</label>'+
      (variants.length>1?'<label class="field preset-variant">Curriculum'+select([['','Choose matching version'],...variants.map(c=>[c.id,variantLabel(c)])],p.id,'id="preset-variant"')+'</label>':'')+
      '<label class="field preset-semester">'+(page==='gpa'?'Semester':'Completed through')+select(semesterOptions,selected?p.semester:'','id="preset-semester" '+(!selected?'disabled':''))+'</label>'+
      button(page==='gpa'?'Load subjects':'Load semesters','load-preset','primary preset-load',!selected?'disabled':'')+'</div>'+
      (chosen?'<p class="preset-meta">'+cr(expected)+' curriculum credits · <a href="'+esc(selected.source)+'" target="_blank" rel="noopener noreferrer">'+esc(variants.length===1?variantLabel(selected):'View curriculum')+' ↗</a></p>':'<p class="preset-meta">Select the curriculum matching your transcript.</p>'):'')+
    '<p id="preset-status" class="preset-status" role="status"></p></div>';
}
function updatePresetStatus() {
  const n=document.querySelector('#preset-status');
  if(!n) return;
  const p=state.preset[page], a=p?.applied, c=P.get(a?.id);
  if(!c){n.textContent='';return}
  const expected=appliedRows(page), matches=sameRows(page,expected,true);
  // A changed selection never changes the loaded rows until the load button is used.
  const pending=p.mode==='preset'&&(p.id!==a.id||p.semester!==a.semester);
  n.textContent=(matches?'Loaded: ':'Modified: ')+c.programme+(P.variants(c.programme).length>1?' · '+variantLabel(c):'')+' · '+(page==='gpa'?'Semester '+a.semester:'Through semester '+a.semester)+
    (pending?' · Selection not yet loaded.':matches?'':' · Check edited subjects and credits.');
}
function renderPreset(focus) {
  const node=document.querySelector('#preset-controls');
  if(node){node.innerHTML=presetPanel();updatePresetStatus();if(focus)document.querySelector(focus)?.focus()}
}
function loadPreset() {
  if(page==='percentage'||(page==='gpa'&&state.level!=='ug'))return;
  const p=state.preset[page];
  if(p.mode!=='preset')return;
  const next=page==='gpa'?P.subjectRows(p.id,p.semester):P.semesterRows(p.id,p.semester);
  if(!next)return;
  if(!replaceAllowed(page,'Load this curriculum? Your current entered grades and custom rows will be replaced.'))return;
  addSemester='';state[page]=next;p.applied={id:p.id,semester:p.semester};
  state.preferred={programme:p.programme,id:p.id};
  changeRows();renderPreset();
  document.querySelector('#entries [data-field="grade"]')?.focus();
}
function scale() {
  return '<details class="reference-details"><summary>Grading scale</summary><div class="grade-scale">'+C.allowed(state.level).map(([g,p])=>'<div><strong>'+g+'</strong><span>'+p.toFixed(1)+'</span></div>').join('')+'</div><p>I (Incomplete) is excluded until a final grade is available.</p></details>';
}
function rows() {
  const isGpa=page==='gpa', data=state[page];
  return '<div class="entry-table" role="table" aria-label="'+(isGpa?'Semester subjects':'Semester results')+'">'+
    '<div class="entry-header" role="row"><span role="columnheader">'+(isGpa?'Subject (optional)':'Semester')+'</span><span role="columnheader">Credits</span><span role="columnheader">'+(isGpa?'Grade':'SGPA')+'</span><span class="points" role="columnheader">Honor points</span><span role="columnheader" aria-label="Remove"></span></div>'+
    data.map((r,i)=>{
      const n=isGpa?i+1:r.semester, attr=k=>'data-field="'+k+'" aria-label="'+(isGpa?'Subject ':'Semester ')+n+' '+k+'"';
      const name=isGpa?'<textarea '+attr('name')+' rows="2" placeholder="Subject '+n+'">'+esc(r.name)+'</textarea>':'<span class="semester-label">Semester '+n+'</span>';
      const grade=isGpa?select([['','Select'],...C.allowed(state.level).map(([g,p])=>[g,g+' ('+p.toFixed(1)+')']),['I','I (Incomplete)']],r.grade,attr('grade')):
        input(r.grade,attr('grade')+' type="number" inputmode="decimal" min="0" max="4" step="0.01" placeholder="0.00"');
      return '<div class="entry-row" role="row" data-row="'+i+'"><div class="subject-cell" role="cell">'+
        (isGpa&&r.code?'<span class="course-code" title="Curriculum course code">'+esc(r.code)+'</span>':'')+name+'</div>'+
        '<div class="credit-cell" role="cell"><span class="mobile-label" aria-hidden="true">Credits</span>'+input(r.credits,attr('credits')+' type="number" inputmode="decimal" min="0.01" max="1000" step="any" placeholder="Credits"')+'</div>'+
        '<div class="grade-cell" role="cell"><span class="mobile-label" aria-hidden="true">'+(isGpa?'Grade':'SGPA')+'</span>'+grade+'</div>'+
        '<span class="points" role="cell" data-points="'+i+'">—</span><div class="remove-cell" role="cell"><button class="remove" data-action="remove" data-index="'+i+'" aria-label="Remove '+(isGpa?'subject ':'semester ')+n+'" type="button">×</button></div></div>';
    }).join('')+'</div>';
}
function result(title,value,suffix,status,metrics,method,valid,progress=0,partial=false,extra='') {
  return '<section id="result-card" class="card result" tabindex="-1" aria-live="polite"><div class="result-heading"><h2>'+title+'</h2>'+
    (partial?'<span class="partial-label">Partial</span>':'')+'</div>'+
    '<div class="result-ring '+(page==='percentage'?'percentage-ring':'')+'" style="--progress:'+Math.max(0,Math.min(100,Number(progress)||0))+'%"><div class="result-number"><strong>'+esc(value)+'</strong>'+(suffix?'<span>'+suffix+'</span>':'')+'</div></div>'+
    '<p class="result-status">'+status+'</p><div class="summary">'+metrics+'</div>'+button('Copy result','copy','copy-button',valid?'':'disabled')+extra+
    '<details class="reference-details calculation-details"><summary>Calculation method</summary><p>'+method+'</p></details></section>';
}
// The loaded curriculum supplies the semester unless the student picks another.
const chosenSemester=()=>addSemester||state.preset.gpa.applied?.semester||'';
function addToCgpaPanel(valid) {
  const last=Math.max(10,...state.cgpa.map(r=>r.semester));
  return '<div class="add-cgpa"><label class="field">Add to CGPA as'+
    select([['','Select semester'],...Array.from({length:last},(_,i)=>[String(i+1),'Semester '+(i+1)])],chosenSemester(),'id="add-semester"')+'</label>'+
    button('Add to CGPA','add-to-cgpa','primary',valid?'':'disabled')+'</div><p id="add-cgpa-status" class="add-cgpa-status" role="status"></p>';
}
function addToCgpa() {
  const s=scoreFor('gpa'), n=Number(chosenSemester()), status=document.querySelector('#add-cgpa-status');
  if(!complete(s))return;
  if(!n){status.textContent='Select which semester this is.';document.querySelector('#add-semester')?.focus();return}
  // Match the two-decimal SGPA on a transcript, and drop floating-point noise from credits.
  const credits=String(Number(s.credits.toFixed(6))), grade=f(s.value);
  const row=state.cgpa.find(r=>r.semester===n);
  const differs=(old,value)=>old.trim()!==''&&Number(old)!==Number(value);
  if(row&&(differs(row.credits,credits)||differs(row.grade,grade))&&
    !confirm('Semester '+n+' on the CGPA page has '+(row.credits.trim()||'no')+' credits and '+(row.grade.trim()?'SGPA '+row.grade:'no SGPA')+'. Replace with '+credits+' credits and SGPA '+grade+'?'))return;
  if(row)Object.assign(row,{credits,grade});
  else {
    // Keep skipped semesters visible so the CGPA shows as partial, not complete.
    const highest=Math.max(...state.cgpa.map(r=>r.semester));
    for(let i=highest+1;i<n;i++)state.cgpa.push(blank('cgpa',i));
    state.cgpa.push({...blank('cgpa',n),credits,grade});
    state.cgpa.sort((a,b)=>a.semester-b.semester);
  }
  // Unused rows after the last entered semester would keep the CGPA partial.
  const last=Math.max(...state.cgpa.filter(r=>r.credits.trim()||r.grade.trim()).map(r=>r.semester));
  state.cgpa=state.cgpa.filter(r=>r.semester<=last);
  state.cgpaTab='calculate';store();
  status.innerHTML='Semester '+n+' added: '+credits+' credits, SGPA '+grade+'. <a href="./cgpa/">Open CGPA</a>';
}
function quickResult(title,value,suffix,partial) {
  const el=document.querySelector('#quick-result');
  if(el)el.innerHTML='<div><span>'+(partial?'Partial ': '')+title+'</span><strong>'+esc(value)+' <small>'+suffix+'</small></strong></div>'+button('View result','view-result','small');
}
function cgpaNavigation() {
  return '<div class="cgpa-tabs">'+segmented('CGPA calculator mode',[['calculate','Calculate CGPA'],['target','Target CGPA']],state.cgpaTab,'cgpa-tab')+'</div>';
}
function renderCalc() {
  const isGpa=page==='gpa';
  main.innerHTML=head(isGpa?'GPA Calculator':'CGPA Calculator',isGpa?'Calculate your semester GPA from grades and credit hours.':'Calculate your overall CGPA or find the SGPA needed for your next semester.')+
    (!isGpa?cgpaNavigation():'')+
    '<div class="layout"><section class="card form-card"><div class="card-head"><h2>'+(isGpa?'Semester subjects':'Semester results')+'</h2>'+
    (isGpa?'<label class="field level-field">Academic level'+select([['ug','Undergraduate'],['grad','Graduate']],state.level,'id="level"')+'</label>':'')+'</div>'+
    (!isGpa||state.level==='ug'?'<div id="preset-controls">'+presetPanel()+'</div>':'')+
    '<div id="entries">'+rows()+'</div><div class="actions">'+button('+ Add '+(isGpa?'subject':'semester'),'add','primary')+button('Reset','reset','quiet')+'</div>'+
    '<p class="hint">Use the credits on your transcript. Remove unused rows for a complete result.</p>'+
    '<p class="feedback" id="feedback" role="status"></p>'+(isGpa?scale():'<details class="reference-details"><summary>About CGPA accuracy</summary><p>Use counted credits and transcript SGPAs. Rounded SGPAs and grade replacement after retakes can affect official CGPA.</p></details>')+
    '</section><div id="result" class="result-column"></div></div><div id="quick-result" class="quick-result"></div>';
  updateCalc();
}
function updateCalc() {
  const isGpa=page==='gpa', data=state[page], s=scoreFor(page);
  data.forEach((row,i)=>{
    const v=C.weighted([row],isGpa?'course':'semester',state.level);
    const points=document.querySelector('[data-points="'+i+'"]');if(points)points.textContent=v.used?f(v.points):'—';
    const credit=document.querySelector('[data-row="'+i+'"] [data-field="credits"]');
    const grade=document.querySelector('[data-row="'+i+'"] [data-field="grade"]');
    if(credit)credit.setAttribute('aria-invalid',String((row.credits!==''||row.grade!=='')&&C.num(row.credits,.01,1000)===null));
    if(grade)grade.setAttribute('aria-invalid',String(!isGpa&&row.grade!==''&&C.gradeNumber(row.grade)===null));
  });
  const valid=complete(s), partial=s.value!==null&&!valid, txt=f(s.value), label=isGpa?'SGPA':'CGPA';
  const incompleteText=s.incomplete?s.incomplete+' '+(isGpa?'subject':'semester')+(s.incomplete===1?'':'s')+' awaiting a completed grade.':'';
  document.querySelector('#feedback').textContent=s.invalid?'Check highlighted credits or grades.':partial?incompleteText:'';
  const status=s.value===null?'Enter grades to see your result.':partial?'Based on '+s.used+' of '+data.length+' rows.':'All '+data.length+' '+(isGpa?'subjects':'semesters')+' counted.';
  copyText=valid?label+': '+txt+' / 4.00':'';
  document.querySelector('#result').innerHTML=result('Your '+label,txt,'/ 4.00',status,
    metric('Counted credits',cr(s.credits))+metric('Honor points',f(s.points)),
    isGpa?'Total (grade point × credits) ÷ total credits. F earns zero points.':'Total (SGPA × credits) ÷ total credits. This is an estimate from your semester results.',
    valid,s.value===null?0:s.value*25,partial,isGpa?addToCgpaPanel(valid):'');
  updatePresetStatus();quickResult(label,txt,'/ 4.00',partial);store();
}

function suggestion() {
  const a=state.preset.cgpa.applied, curriculum=P.get(a?.id);
  if(!curriculum||!state.target.linked||!complete(scoreFor('cgpa')))return null;
  const expected=P.semesterRows(a.id,a.semester);
  // Do not infer the next semester from reordered, added, or removed rows.
  if(!expected||expected.length!==state.cgpa.length||!state.cgpa.every((r,i)=>r.semester===expected[i].semester))return null;
  const credits=P.nextCredits(a.id,a.semester);
  return credits===null?null:{credits,semester:Number(a.semester)+1,programme:curriculum.programme};
}
function syncLinkedTarget() {
  if(!state.target.linked)return null;
  const s=scoreFor('cgpa');
  state.target.current=complete(s)?f(s.value):'';
  state.target.completed=complete(s)?String(s.credits):'';
  return complete(s)?s:null;
}
function renderTarget() {
  const linked=syncLinkedTarget(), t=state.target, canImport=complete(scoreFor('cgpa'));
  const field=(key,label,min,max,step,placeholder)=>'<label class="field">'+label+input(t[key],'id="target-'+key+'" data-target-field="'+key+'" type="number" inputmode="decimal" min="'+min+'" max="'+max+'" step="'+step+'" placeholder="'+placeholder+'" '+(t.linked&&['current','completed'].includes(key)?'readonly':'') )+'</label>';
  const suggested=suggestion();
  main.innerHTML=head('CGPA Calculator','Calculate your overall CGPA or find the SGPA needed for your next semester.')+cgpaNavigation()+
    '<div class="layout target-layout"><section class="card form-card"><div class="card-head"><h2>Target CGPA</h2></div>'+
    '<div class="target-source"><div><strong>Current academic record</strong><p id="target-source-status">'+(t.linked?(linked?'Linked to your calculated CGPA.':'Linked results are incomplete. Complete the CGPA calculation first.'):'Use your transcript, or import your completed CGPA calculation.')+'</p></div>'+
      button(t.linked?'Unlink':'Use calculated CGPA',t.linked?'unlink-cgpa':'use-cgpa','small',!canImport&&!t.linked?'disabled':'')+'</div>'+
    '<div class="target-fields">'+field('current','Current CGPA',0,4,.01,'e.g. 2.80')+field('completed','Completed credits',.01,10000,'any','e.g. 60')+
    field('goal','Target CGPA',0,4,.01,'e.g. 3.00')+field('next','Next semester credits',.01,10000,'any','e.g. 18')+'</div>'+
    (suggested?'<div class="next-suggestion">'+button('Use semester '+suggested.semester+' credits ('+cr(suggested.credits)+')','use-next','small')+'</div>':'')+
    '<div class="actions target-actions">'+button('Reset','reset-target','quiet')+'</div>'+
    '<p class="hint">Estimate assumes existing grades stay unchanged and new credits count. Verify credits against your transcript.</p>'+
    '<details class="reference-details"><summary>Calculation method</summary><p>(Target CGPA × total credits after next semester − current honor points) ÷ next semester credits. The minimum is rounded up to two decimals.</p></details></section>'+
    '<div id="target-result" class="result-column"></div></div>';
  updateTarget();store();
}
function updateTarget() {
  const container=document.querySelector('#target-result');if(!container)return;
  const t=state.target, linked=syncLinkedTarget();
  const manualCurrent=C.gradeNumber(t.current), target=C.gradeNumber(t.goal);
  const calc=(!linked&&manualCurrent===null)||target===null?null:C.targetCgpa({current:linked?linked.value:manualCurrent,completed:t.completed,goal:target,next:t.next});
  const values={current:linked?linked.value:manualCurrent,completed:C.num(t.completed,.01,10000),goal:target,next:C.num(t.next,.01,10000)};
  for(const k of ['current','completed','goal','next']){
    const node=document.querySelector('#target-'+k);
    if(node)node.setAttribute('aria-invalid',String(t[k]!==''&&values[k]===null));
  }
  const filled=['current','completed','goal','next'].every(k=>t[k].trim()!=='');
  const text=!calc?(filled?'Use GPAs between 0.00 and 4.00 with up to two decimal places, and positive credits.':'Enter your current record and target to see the required SGPA.'):!calc.possible?'Even a 4.00 SGPA cannot reach this target next semester.':calc.required<=0?'The target can be maintained even with a 0.00 SGPA; passing rules still apply.':'Aim for at least this SGPA.';
  container.innerHTML='<section id="result-card" class="card result target-result" aria-live="polite" tabindex="-1"><div class="result-heading"><h2>Required SGPA</h2></div>'+
    '<div class="target-value'+(calc&&!calc.possible?' unreachable':'')+'"><strong>'+(calc?(calc.possible?f(calc.minimum):'Not reachable'):'—')+'</strong>'+(calc&&!calc.possible?'':'<span>/ 4.00</span>')+'</div>'+
    '<p class="result-status">'+text+'</p>'+
    (calc?'<div class="summary">'+metric('Maximum possible CGPA',f(calc.max,3))+metric('Target CGPA',f(target))+'</div>':'')+
    '<p class="result-note">An estimate, not an official university result.</p></section>';
  store();
}
function renderPercentage() {
  main.innerHTML=head('CGPA to Percentage Converter','Convert your transcript CGPA using the university equivalence table.')+
    '<div class="layout"><section class="card form-card"><div class="card-head"><h2>Enter your CGPA</h2></div>'+
    '<label class="field percent-field">CGPA (out of 4.00)'+input(state.percent,'id="percent" type="number" inputmode="decimal" min="2" max="4" step="0.01" placeholder="e.g. 3.50"')+'<small>2.00–4.00, up to two decimal places.</small></label>'+
    '<div class="actions">'+button('Reset','reset','quiet')+'</div><p class="feedback" id="feedback" role="status"></p>'+
    '<p class="hint">Request an official conversion certificate for formal equivalence.</p></section><div id="result" class="result-column"></div></div>';
  updatePercentage();
}
function updatePercentage() {
  const value=C.pct(state.percent,conversion), n=C.num(state.percent,2,4), valid=value!==null, display=valid?(n===4?'90%+':f(value)+'%'):'—';
  document.querySelector('#feedback').textContent=state.percent===''||valid?'':'Enter a CGPA from 2.00 to 4.00 with at most two decimal places.';
  document.querySelector('#percent')?.setAttribute('aria-invalid',String(state.percent!==''&&!valid));
  copyText=valid?'CGPA '+f(n)+' = '+display:'';
  document.querySelector('#result').innerHTML=result('Percentage equivalent',display,'',valid?(n===4?'90% or above according to the university table.':'Published percentage equivalent.'):'Enter a valid CGPA.',metric('Entered CGPA',valid?f(n):'—'),'Uses the published conversion table, not a multiplication formula.',valid,value??0);
  store();
}
function applyTheme() {
  document.documentElement.dataset.theme=state.theme;
  const b=document.querySelector('#theme-button');b.textContent=state.theme==='dark'?'☀':'☾';
  b.setAttribute('aria-label',state.theme==='dark'?'Switch to light mode':'Switch to dark mode');b.title=state.theme==='dark'?'Switch to light mode':'Switch to dark mode';
}
function render() {
  applyTheme();
  document.querySelector('#app-shell').classList.toggle('collapsed',state.collapsed);updateMenuA11y();
  document.querySelectorAll('.navigation a').forEach(a=>{if(a.dataset.page===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  copyText='';
  if(page==='percentage')renderPercentage();
  else if(page==='cgpa'&&state.cgpaTab==='target')renderTarget();
  else renderCalc();
}
function route() {
  const legacy=hashPage();
  if(legacy&&/^https?:$/.test(location.protocol||'')&&typeof location.replace==='function'){location.replace(pagePaths[legacy]);return}
  page=legacy||documentPage;closeMenu();render();window.scrollTo(0,0);
}
function changeRows(){document.querySelector('#entries').innerHTML=rows();updateCalc()}
function updateMenuA11y() {
  const shell=document.querySelector('#app-shell');
  const open=window.innerWidth<=900?!!shell.classList.contains?.('menu-open'):!state.collapsed;
  document.querySelector('[data-action="menu"]')?.setAttribute('aria-expanded',String(open));
}
function closeMenu(){
  document.querySelector('#app-shell').classList.remove('menu-open');updateMenuA11y();
}
async function copyResult(b) {
  if(!copyText)return;
  try{await navigator.clipboard.writeText(copyText);b.textContent='Copied'}
  catch{
    const a=document.createElement('textarea');a.value=copyText;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();
    let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();b.textContent=ok?'Copied':'Copy unavailable';
  }
  setTimeout(()=>{if(b.isConnected)b.textContent='Copy result'},1800);
}
function editRow(t) {
  const row=t.closest('[data-row]');if(!row||page==='percentage'||(page==='cgpa'&&state.cgpaTab==='target'))return;
  const r=state[page][Number(row.dataset.row)], key=t.dataset.field;
  if(!r||!['name','credits','grade'].includes(key)||r[key]===t.value)return;
  r[key]=t.value;updateCalc();
}
document.addEventListener('click',e=>{
  const nav=e.target.closest('.navigation a');if(nav){closeMenu();return}
  const b=e.target.closest('button[data-action]');if(!b||b.disabled)return;
  const action=b.dataset.action, value=b.dataset.value;
  if(action==='theme'){state.theme=state.theme==='dark'?'light':'dark';applyTheme();store()}
  else if(action==='menu'){
    const shell=document.querySelector('#app-shell');
    if(window.innerWidth<=900){const open=shell.classList.toggle('menu-open');b.setAttribute('aria-expanded',String(open));if(open)document.querySelector('.navigation a')?.focus()}
    else{state.collapsed=!state.collapsed;shell.classList.toggle('collapsed',state.collapsed);updateMenuA11y();store()}
  } else if(action==='close-menu'){closeMenu();document.querySelector('[data-action="menu"]')?.focus()}
  else if(action==='entry-mode'&&page!=='percentage'&&['manual','preset'].includes(value)){
    const p=state.preset[page];p.mode=value;if(value==='preset')preferredFor(p);
    renderPreset('[data-action="entry-mode"][data-value="'+value+'"]');store();
  } else if(action==='cgpa-tab'&&page==='cgpa'&&['calculate','target'].includes(value)){
    state.cgpaTab=value;render();store();document.querySelector('[data-action="cgpa-tab"][data-value="'+value+'"]')?.focus();
  } else if(action==='add'&&page!=='percentage'){
    if(state[page].length>=100)return;
    const row=blank(page,nextSemesterNumber());state[page].push(row);if(page==='cgpa')state.cgpa.sort((a,b)=>a.semester-b.semester);
    const i=state[page].indexOf(row);changeRows();document.querySelector('#entries [data-row="'+i+'"] [data-field="'+(page==='gpa'?'name':'credits')+'"]')?.focus();
  } else if(action==='remove'&&page!=='percentage'){
    const i=Number(b.dataset.index),r=state[page][i];if(!r)return;
    const original=appliedRows(page)?.[i];
    const changed=original?(page==='gpa'?r.name!==original.name||r.credits!==original.credits:r.semester!==original.semester||r.credits!==original.credits):(page==='gpa'?rowExists(r):!!r.credits.trim());
    if((r.grade.trim()||changed)&&!confirm('Remove this row and its entered data?'))return;
    state[page].splice(i,1);if(!state[page].length)state[page].push(blank(page));changeRows();
    document.querySelector('#entries [data-row="'+Math.min(i,state[page].length-1)+'"] [data-field="grade"]')?.focus();
  } else if(action==='load-preset')loadPreset();
  else if(action==='use-cgpa'&&page==='cgpa'){
    if(!complete(scoreFor('cgpa')))return;
    state.target.linked=true;syncLinkedTarget();
    const s=suggestion();if(s&&!state.target.next)state.target.next=String(s.credits);
    renderTarget();document.querySelector('#target-goal')?.focus();
  } else if(action==='unlink-cgpa'&&page==='cgpa'){state.target.linked=false;renderTarget();document.querySelector('#target-current')?.focus()}
  else if(action==='use-next'&&page==='cgpa'){
    const s=suggestion();if(s){state.target.next=String(s.credits);document.querySelector('#target-next').value=state.target.next;updateTarget()}
  } else if(action==='reset-target'&&page==='cgpa'){
    if(['current','completed','goal','next'].some(k=>state.target[k])&&!confirm('Clear target CGPA inputs?'))return;
    state.target=defaultTarget();renderTarget();document.querySelector('#target-current')?.focus();
  } else if(action==='reset'){
    if(page==='percentage')state.percent='';
    else {
      if(!replaceAllowed(page,'Clear all entered grades and custom rows on this calculator?'))return;
      if(page==='gpa')addSemester='';
      state[page]=defaults()[page];state.preset[page]=defaultPreset();
    }
    render();store();document.querySelector(page==='percentage'?'#percent':'#entries [data-field="grade"]')?.focus();
  } else if(action==='view-result'){
    const result=document.querySelector('#result-card');result?.scrollIntoView?.({block:'start',behavior:'auto'});result?.focus();
  } else if(action==='add-to-cgpa'&&page==='gpa')addToCgpa();
  else if(action==='copy')copyResult(b);
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(page==='cgpa'&&t.dataset?.targetField&&['current','completed','goal','next'].includes(t.dataset.targetField)){
    const k=t.dataset.targetField;
    // Manual changes explicitly unlink the exact source calculation.
    if(state.target.linked&&['current','completed'].includes(k)){state.target.linked=false;state.target[k]=t.value;renderTarget();document.querySelector('#target-'+k)?.focus();return}
    state.target[k]=t.value;updateTarget();return;
  }
  if(t.id==='percent'){state.percent=t.value;updatePercentage();return}
  editRow(t);
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(page!=='percentage'&&t.id==='preset-program'){
    const p=state.preset[page], programme=P.programmes.includes(t.value)?t.value:'';
    const variants=P.variants(programme);
    p.programme=programme;p.id=variants.length===1?variants[0].id:state.preferred.programme===programme&&variants.some(c=>c.id===state.preferred.id)?state.preferred.id:'';
    p.semester='1';if(programme)state.preferred={programme,id:p.id};
    renderPreset('#preset-program');store();return;
  }
  if(page!=='percentage'&&t.id==='preset-variant'){
    const p=state.preset[page];p.id=P.variants(p.programme).some(v=>v.id===t.value)?t.value:'';
    state.preferred={programme:p.programme,id:p.id};renderPreset('#preset-variant');store();return;
  }
  if(page!=='percentage'&&t.id==='preset-semester'){
    const p=state.preset[page];if(P.getSemester(p.id,t.value))p.semester=t.value;
    renderPreset('#preset-semester');store();return;
  }
  if(t.id==='add-semester'){addSemester=t.value;document.querySelector('#add-cgpa-status').textContent='';return}
  if(t.id==='level'){
    const level=t.value==='grad'?'grad':'ug';
    const unsupported=state.gpa.some(r=>r.grade&&r.grade!=='I'&&!C.allowed(level).some(([g])=>g===r.grade));
    if(unsupported&&!confirm('Changing the academic level clears grades not available in the selected scale. Continue?')){t.value=state.level;return}
    state.level=level;if(level==='grad')state.preset.gpa.mode='manual';
    state.gpa.forEach(r=>{if(r.grade&&r.grade!=='I'&&!C.allowed(level).some(([g])=>g===r.grade))r.grade=''});render();store();document.querySelector('#level')?.focus();return;
  }
  editRow(t);
});
window.addEventListener('hashchange',route);
window.addEventListener('resize',updateMenuA11y);
window.addEventListener('storage',e=>{if(e.key===KEY)syncState()});
// Back/forward can restore a page from memory that missed storage events.
window.addEventListener('pageshow',e=>{if(e.persisted)syncState()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('#app-shell').classList.contains?.('menu-open')){closeMenu();document.querySelector('[data-action="menu"]')?.focus()}});
if(typeof navigator!=='undefined'&&navigator.serviceWorker&&window.isSecureContext){
  navigator.serviceWorker.getRegistrations().then(regs=>Promise.all(regs.filter(r=>r.active?.scriptURL===new URL('/sw.js',location.origin).href).map(r=>r.unregister()))).catch(()=>{});
}
if(hashPage()&&/^https?:$/.test(location.protocol||''))route();else render();
