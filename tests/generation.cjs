const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const engine=require('../mock/engine.js');
require('../mock/sources.js');
const fixture=require('./sk1-fixtures.json');

for (const [code,digest] of Object.entries(fixture)) {
  const restored=engine.restore(code);
  assert.equal(crypto.createHash('sha256').update(JSON.stringify(restored)).digest('hex'),digest,code);
}

function determinant(matrix) {
  if(matrix.length===1) return matrix[0][0];
  return matrix[0].reduce((sum,n,j)=>sum+(-1)**j*n*determinant(matrix.slice(1).map(row=>row.filter((_,k)=>k!==j))),0);
}
function checkArithmeticPair(group) {
  const [x,y]=group.intro.match(/ごとに (\d+).*進むと (\d+)/).slice(1).map(Number);
  const constant=Number(group.figure.match(/>([0-9]+)<\/text>/)[1]);
  const entries=group.items.flatMap(item=>item.answer.match(/[0-9]+/g)).map(Number);
  assert.deepEqual(entries,[constant+x,constant+y,constant+x+y,constant+2*x+y]);
}
const datedPages={
  '5-1':[6,6,6,6,4,2],'5-2':[4,4,6,2,2,2],
  '7-0':[12,5,4,4,3,2],'8-0':[12,5,4,2,5,2]
};
for(const spec of globalThis.SukenSources.papers){
  const grade=spec.grade.replace('j','p'),key=grade+'-'+spec.stage;
  const signatures=new Set(),topicalSlots=Array.from({length:spec.questionCount},()=>new Set());
  for(let i=0;i<128;i++){
    const seed=(Math.imul(i,2654435761)+0x9e3779b9)>>>0;
    const exam=engine.generate(grade,spec.stage,seed);
    assert(exam.code.startsWith('SK2-'),key);
    assert.equal(exam.questions.length,spec.questionCount,key);
    assert.deepEqual(exam.pages.map(groups=>groups.flatMap(g=>g.items).length),datedPages[key]||spec.bodyPages,key);
    assert.deepEqual(exam.questions.map(q=>q.number),Array.from({length:spec.questionCount},(_,i)=>i+1),key);
    assert.equal(new Set(exam.questions.map(q=>q.unique)).size,spec.questionCount,key);
    assert(exam.questions.every(engine.validateQuestion),key);
    assert.deepEqual(engine.restore(exam.code),exam,key);
    const signature=exam.questions.map(q=>q.unique).join('\n');
    assert(!signatures.has(signature),key);
    signatures.add(signature);
    exam.questions.forEach((q,j)=>topicalSlots[j].add(q.bank));
    if(spec.selection) {
      assert.deepEqual(spec.selection.required,[6,7]);
      assert.equal(spec.selection.choose,key==='2-2'?3:2);
      assert(exam.questions.every(q=>q.mode==='long'),key);
    }
    if(key==='9-0'){
      assert.deepEqual(exam.pages.map(p=>p[0].items.length),[10,2,2,2,2,2]);
      assert.equal(exam.questions[11].mode,'work');
      for(const i of [16,18,19]) assert.equal(exam.questions[i].fields.length,2);
      assert.equal(exam.questions[12].answer,'8本');
      assert.equal(exam.questions[13].answer,'2まい');
      checkArithmeticPair(exam.pages[5][0]);
    }
    if(key==='5-1') assert.deepEqual(exam.pages.slice(0,2).map(p=>p[0].number),[1,1]);
    if(key==='5-2') for(const i of [13,17]) assert.equal(exam.questions[i].mode,'long');
    if(key==='6-0'||key==='7-0') assert.equal(exam.questions[27].mode,'draw');
    if(key==='8-0') assert.equal(exam.questions[26].mode,'work');
    if(key==='1-1') {
      const problem=exam.questions[5];
      const entries=Array.from(problem.figure.matchAll(/<td>(-?[0-9]+)<\/td>/g),m=>Number(m[1]));
      assert.equal(entries.length,16);
      const rows=Array.from({length:4},(_,row)=>entries.slice(row*4,row*4+4));
      assert.equal(Number(problem.answer),determinant(rows));
    }
    if(key==='p1-1') {
      assert.equal(exam.questions[3].parts.length,2);
      assert.equal(exam.questions[4].parts.length,2);
    }
  }
  if(key==='1-1') {
    assert.deepEqual([...topicalSlots[4]],['uStats']);
    assert.deepEqual([...topicalSlots[5]],['uMatrix2026']);
    assert.deepEqual([...topicalSlots[6]].sort(),['uInt','uOde']);
  }
  const first=engine.generate(grade,spec.stage,3);
  const next=engine.randomExam(grade,spec.stage,first);
  assert.notEqual(first.code,next.code,key);
  assert(engine.varied(first,next),key);
}
for(const code of ['','SK3-9-0-0000000','SK1-9-2-0000000','SK2-9-0-ZZZZZZZ']) assert.throws(()=>engine.restore(code));
console.log('20区分 × 128種のSK2、60件のSK1互換、出題順と解答形式の検証に合格');
