(function(root){
  'use strict';
  const grades=[['A',4],['A-',3.7],['B+',3.3],['B',3],['B-',2.7],['C+',2.3],['C',2],['C-',1.7],['D+',1.3],['D',1],['F',0]];
  const allowed=level=>level==='grad'?grades.filter(([g])=>!['C-','D+','D'].includes(g)):grades;
  function num(v,min,max){
    if(v===null||v===undefined||String(v).trim()==='')return null;
    const n=Number(v);return Number.isFinite(n)&&n>=min&&n<=max?n:null;
  }
  function gradeNumber(v,min=0,max=4){
    const n=num(v,min,max);
    return n!==null&&Math.abs(n*100-Math.round(n*100))<=1e-7?n:null;
  }
  function weighted(rows,kind='course',level='ug'){
    let points=0,credits=0,used=0,invalid=0,incomplete=0;
    for(const row of rows){
      const entered=String(row.grade??'').trim()!=='';
      if(!entered||(kind==='course'&&row.grade==='I')){
        incomplete++;
        continue;
      }
      const c=num(row.credits,0.01,1000);
      const g=kind==='course'?allowed(level).find(([letter])=>letter===row.grade)?.[1]:gradeNumber(row.grade);
      if(c===null||g===null||g===undefined){invalid++;continue}
      credits+=c;points+=c*g;used++;
    }
    return {value:credits?points/credits:null,points,credits,used,invalid,incomplete};
  }
  // Round only for display. Correct tiny binary floating-point errors at a half-cent.
  function format(value,decimals=2){
    if(value===null||value===undefined)return '—';
    const n=Number(value),factor=10**decimals;
    return (Math.round((n+Number.EPSILON*Math.max(1,Math.abs(n)))*factor)/factor).toFixed(decimals);
  }
  function pct(value,table){
    const n=num(value,2,4);
    if(n===null||Math.abs(n*100-Math.round(n*100))>1e-7)return null;
    return table[Math.round(n*100)]??null;
  }
  // Estimate the minimum next-semester SGPA needed to meet or exceed a target.
  function targetCgpa({current,completed,next,goal}={}){
    const c=num(current,0,4), done=num(completed,0.01,10000),
      upcoming=num(next,0.01,10000), target=num(goal,0,4);
    if([c,done,upcoming,target].some(v=>v===null))return null;
    const total=done+upcoming, prior=c*done;
    const required=(target*total-prior)/upcoming;
    const possible=required<=4+1e-9;
    // Round upward to a hundredth so a displayed minimum never understates the goal.
    const minimum=possible?Math.max(0,Math.min(4,Math.ceil(required*100-1e-9)/100)):null;
    return {required,minimum,possible,max:(prior+4*upcoming)/total,min:prior/total};
  }
  const api={grades,allowed,num,gradeNumber,weighted,format,pct,targetCgpa};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PUCalc=api;
})(typeof globalThis!=='undefined'?globalThis:this);
