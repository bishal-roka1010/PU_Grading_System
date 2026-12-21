(function(root){
  'use strict';
  const grades=[['A',4],['A-',3.7],['B+',3.3],['B',3],['B-',2.7],['C+',2.3],['C',2],['C-',1.7],['D+',1.3],['D',1],['F',0]];
  const allowed=level=>level==='grad'?grades.filter(([g])=>!['C-','D+','D'].includes(g)):grades;
  function num(v,min,max){
    if(v===null||v===undefined||String(v).trim()==='')return null;
    const n=Number(v);return Number.isFinite(n)&&n>=min&&n<=max?n:null;
  }
  function weighted(rows,kind='course',level='ug'){
    let points=0,credits=0,used=0,invalid=0,incomplete=0;
    for(const row of rows){
      const entered=String(row.grade??'').trim()!=='';
      if(!entered){
        if(String(row.name??'').trim()||(kind==='semester'&&String(row.credits??'').trim()))incomplete++;
        continue;
      }
      const c=num(row.credits,0.01,1000);
      const g=kind==='course'?allowed(level).find(([letter])=>letter===row.grade)?.[1]:num(row.grade,0,4);
      if(c===null||g===null||g===undefined){invalid++;continue}
      credits+=c;points+=c*g;used++;
    }
    return {value:credits?points/credits:null,points,credits,used,invalid,incomplete};
  }
  function pct(value,table){
    const n=num(value,2,4);
    if(n===null||Math.abs(n*100-Math.round(n*100))>1e-7)return null;
    return table[Math.round(n*100)]??null;
  }
  const api={grades,allowed,num,weighted,pct};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PUCalc=api;
})(typeof globalThis!=='undefined'?globalThis:this);
