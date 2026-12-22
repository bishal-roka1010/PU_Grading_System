'use strict';
const assert = require('node:assert/strict');
const C = require('../calculator.js');
const P = require('../presets.js');
const expected = {
  'be-computer-mth112':[16,17,17,16,18,17,18,18],
  'be-software-mth112':[17,17,17,16,17,17,18,14],
  'be-civil-mth112':[17,17,17,17,18,16,18,16],
  'be-civil-2022':[15,18,16,17,17,20,17,9],
  'be-electrical-mth112':[17,17,17,18,17,17,16,18],
  'be-electrical-2022':[16,17,18,17,17,18,17,9],
  'be-it-2022':[18,16,17,17,17,17,18,9],
  'be-mechanical-2024':[16,17,18,17,17,18,16,11],
  'bba-legacy':[15,15,15,15,15,15,15,15],
  'bba-2025':[16,16,16,16,16,17,17,6],
  'bba-bi-legacy':[15,15,15,15,18,15,15,12],
  'bba-finance-2025':[16,16,16,16,16,18,16,6]
};
assert.equal(P.programmes.length,9);
assert.equal(P.curricula.length,12);
assert.equal(P.variants('BE Civil Engineering').length,2);
assert.equal(P.nextCredits('be-civil-2022',5),20);
assert.equal(P.nextCredits('be-civil-2022',8),null);
for (const p of P.curricula) {
  assert.equal(p.semesters.length,8);
  assert.deepEqual(p.semesters.map(P.credits),expected[p.id]);
  assert(p.source.startsWith('https://'));
  for(let sem=1;sem<=8;sem++) {
    const rows=P.subjectRows(p.id,sem);
    assert(rows.every(r=>r.name&&Number(r.credits)>0&&r.grade===''));
    const score=C.weighted(rows.map(r=>({...r,grade:'A'})));
    assert.equal(score.value,4);
    assert.equal(score.credits,expected[p.id][sem-1]);
    assert.equal(P.semesterRows(p.id,sem).length,sem);
    assert.equal(P.subjectRows(p.id,sem)[0].grade,'');
  }
}
assert.equal(P.subjectRows('unknown',1),null);
assert.equal(P.subjectRows('be-computer-mth112',0),null);
assert.equal(P.semesterRows('be-computer-mth112',9),null);
assert.equal(P.semesterRows('be-computer-mth112',1.5),null);
// Regression case: the original student's 16-credit semester.
const first=P.subjectRows('be-computer-mth112',1);
assert.equal(first.find(x=>x.name==='Mechanical Workshop').credits,'1');
const result=C.weighted(first.map((r,i)=>({...r,grade:['B-','C+','C','C+','C+','A'][i]})));
assert.equal(result.credits,16);
assert.equal(result.points.toFixed(2),'39.10');
assert.equal(result.value.toFixed(2),'2.44');
// Feasible, impossible, zero-required, upper bound, and invalid input.
const target=(current,completed,next,goal)=>C.targetCgpa({current,completed,next,goal});
assert.equal(target(2.8,60,18,3).minimum,3.67);
assert.equal(target(2,100,10,3.5).possible,false);
assert.equal(target(2,100,10,3.5).minimum,null);
assert.equal(target(4,60,10,2).minimum,0);
assert.equal(target(3,60,20,3.25).minimum,4);
assert.equal(target(3.7,12,20,3.8).minimum,3.86);
assert.equal(target(3,60,0,3),null);
assert.equal(target(4.01,60,18,3),null);
assert.equal(target('',60,18,3),null);
assert.equal(target(3,60,18,-1),null);
const imported=C.weighted([{credits:16,grade:2.44},{credits:17,grade:3.11}],'semester');
assert.equal(imported.value.toFixed(2),'2.79');
assert.equal(target(imported.value,imported.credits,16,3).minimum,3.45);
assert.equal(target(imported.value.toFixed(2),imported.credits,16,3).minimum,3.44);
console.log('96 semester presets, credit totals, 2.44 GPA regression and target CGPA tests passed.');
