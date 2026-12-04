(() => {
'use strict';
const {grades,generate,randomExam,restore,titleFor}=Suken;
const sources=Object.fromEntries(SukenSources.papers.map(s=>[`${s.grade.replace('j','p')}-${s.stage}`,s]));
const $= id=>document.getElementById(id);
const tabNames={questions:'問題用紙',answers:'解答用紙',solutions:'解答・解説'};
const gradeData=grade=>grades.find(g=>g[0]===grade);
const isArithmetic=grade=>Number(grade)>=6;
const examName=grade=>isArithmetic(grade)?'算数検定':'数学検定';
const selectionText=s=>s?`問題1〜5から${s.choose}題を選択。問題6・7は必須。`:'';
const lowerReadings = {
  '問題':'もんだい','解答用紙':'かいとうようし','式':'しき','数字':'すうじ','長方形':'ちょうほうけい','三角形':'さんかくけい',
  '直角':'ちょっかく','時計':'とけい','画用紙':'がようし','辺':'へん','点':'てん','番目':'ばんめ','時間':'じかん',
  '数':'かず','一日':'いちにち','午前':'ごぜん','午後':'ごご','何時何分':'なんじなんぷん','商':'しょう','半径':'はんけい','直径':'ちょっけい','資料':'しりょう'
};
const readingPattern=new RegExp(Object.keys(lowerReadings).sort((a,b)=>b.length-a.length).join('|'),'g');
function withRuby(ex,html) {
  if(ex.stage||Number(ex.grade)<9) return html;
  return html.split(/(<[^>]*>)/).map(piece=>piece.startsWith('<')?piece:
    piece.replace(readingPattern,word=>`<ruby>${word}<rt>${lowerReadings[word]}</rt></ruby>`)).join('');
}
const isRevised=ex=>ex.code.startsWith('SK2-');
const usesGroupedNumbers=ex=>Number(ex.grade)>=3||ex.grade==='p2';
const historyKey='suken-mock-v1-history';
let exam, category='arithmetic', tab='questions', currentPage=0, history=loadHistory();
const previousByType=new Map();
let rendered=[];

function loadHistory() {
  try {
    const saved=JSON.parse(localStorage.getItem(historyKey)||'[]');
    return Array.isArray(saved)?saved.filter(row=>row&&typeof row.code==='string'&&typeof row.when==='number').slice(0,50):[];
  } catch {return [];}
}
function save(ex) {
  const existing=history.find(h=>h.code===ex.code);
  history=[{code:ex.code,when:existing?.when||Date.now()},...history.filter(h=>h.code!==ex.code)].slice(0,50);
  try {localStorage.setItem(historyKey,JSON.stringify(history));}
  catch {return false;}
  return true;
}
function showHistory() {
  const ul=$('history');
  ul.replaceChildren();
  $('history-count').textContent=history.length?'（'+history.length+'件）':'';
  if(!history.length) {
    const li=document.createElement('li');
    li.textContent='保存した試験はまだありません。';
    ul.append(li);
    return;
  }
  for(const h of history) {
    const match=/^SK[12]-(P[12]|1[01]|[1-9])-([012])-/.exec(h.code);
    if(!match) continue;
    const grade=match[1].toLowerCase(),stage=Number(match[2]);
    const li=document.createElement('li'),button=document.createElement('button'),meta=document.createElement('small');
    button.type='button';
    button.append(`${gradeData(grade)[1]}${stage?' '+stage+'次':''}　`);
    meta.textContent=new Date(h.when).toLocaleDateString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
    button.append(meta);
    button.addEventListener('click',()=>restoreCode(h.code,$('status')));
    li.append(button);
    ul.append(li);
  }
}
function setControls(newCategory,grade,stage=1) {
  category=newCategory;
  $('arithmetic').setAttribute('aria-pressed',String(category==='arithmetic'));
  $('mathematics').setAttribute('aria-pressed',String(category==='mathematics'));
  $('stage-block').hidden=category==='arithmetic';
  $('grade').replaceChildren(...grades.filter(g=>isArithmetic(g[0])===(category==='arithmetic'))
    .map(g=>new Option(`${g[1]}（${g[2]}）`,g[0])));
  $('grade').value=grade;
  $('stage').value=String(stage||1);
  updateSpecs();
}
function selectedKey() {
  return $('grade').value+'-'+(category==='arithmetic'?0:$('stage').value);
}
function updateSpecs() {
  const s=sources[selectedKey()];
  $('minutes').textContent=s.minutes+'分';
  $('count').textContent=s.selection?`${s.selection.choose+2}題解答`:s.questionCount+'問';
  $('selection').hidden=!s.selection;
  $('selection').textContent=selectionText(s.selection);
}
function examLabel(ex) {
  return `${gradeData(ex.grade)[1]}${ex.stage?' '+ex.stage+'次':''}`;
}
function examNote(ex,kind) {
  if(kind==='answers'&&ex.stage===0) return '式を求められた問題は、式と答えの両方を書きましょう。';
  return '問題番号を確認して記入してください。';
}
function frame(ex,kind,label,content,number,total,extra='') {
  return `<article class="paper ${kind}" ${extra}>
    <header class="paper-header"><span>オリジナル模擬試験</span><span>${examName(ex.grade)} ${examLabel(ex)}　${label}</span></header>
    ${content}
    <footer class="paper-footer"><span>${ex.code}</span><span>${number} / ${total}</span></footer>
  </article>`;
}
function cover(ex) {
  const s=sources[ex.key], elementary=ex.stage===0;
  const showType=ex.stage?`${ex.stage}次　${titleFor(ex.stage)}`:'問題冊子';
  const rules=elementary
    ? ['答えは、べつの「解答用紙」に書きましょう。','式を書く問題では、式と答えの両方を書きましょう。','図の大きさや長さは、問題に書いてある数字で考えましょう。']
    : ['解答は、別の解答用紙の対応する欄に書いてください。','作図・グラフ・記述の指示がある問題では、その指示に従ってください。',ex.stage===1?'計算過程は必要に応じて問題冊子の余白に書いてください。':'解き方を求められた場合は、途中式や考え方を示してください。'];
  if(s.selection) rules.push(selectionText(s.selection));
  return `<div class="cover-content">
     <p class="paper-series">${examName(ex.grade)}</p><h2 class="paper-grade">${gradeData(ex.grade)[1]}</h2>
     <p class="paper-stage">${showType}</p><div class="cover-time">${s.minutes} 分　／　${s.selection?'全7題から'+(s.selection.choose+2)+'題解答':s.questionCount+' 問'}</div>
     <div class="instructions"><h3>${Number(ex.grade)>=10?'きを つける こと':'試験の注意'}</h3><ul>${rules.map(rule=>'<li>'+withRuby(ex,rule)+'</li>').join('')}</ul></div>
   </div>`;
}
function groupHeading(ex,g,index) {
  if(ex.key==='p2-1') return g.number%2===1&&index===0;
  return g.items.length>1;
}
function qList(ex,groups) {
  return groups.map((g,index)=>{
    const revised=isRevised(ex);
    const grouped=revised?usesGroupedNumbers(ex):g.items.length>1||ex.key==='p2-1';
    const groupNo=!revised&&ex.key==='p2-1'?Math.ceil(g.number/2):g.number;
    const show=revised?grouped&&!g.continued:groupHeading(ex,g,index);
    const selected=sources[ex.key].selection;
    const description=selected?(g.items[0].number<=5?'選択問題':'必須問題'):'';
    const defaultIntro=ex.stage===0?'つぎの 問題に 答えましょう。':'次の問いに答えなさい。';
    const instruction=revised&&groupNo===1&&!g.intro&&Number(ex.grade)>=6?'つぎの 計算を しましょう。':defaultIntro;
    return `<section class="group${g.figure?' shared-figure':''}">${show?`<h3 class="group-label"><span class="box-number">${groupNo}</span><span>${withRuby(ex,g.intro||instruction)}</span></h3>`:''}
    ${g.figure?`<div class="group-figure">${g.figure}</div>`:''}
    ${g.items.map((q,i)=>`<div class="q" data-question="${q.number}">
      <div class="q-line"><span class="q-label ${grouped?'':'box-number'}">${grouped?'('+((revised||ex.key==='p2-1')?q.number:i+1)+')':q.number}</span><div class="q-content">${description?`<b class="selection-label">${description}</b><br>`:''}${withRuby(ex,q.question)}</div></div>
      ${q.figure}
      ${q.parts?`<div class="parts">${q.parts.map((p,j)=>`<div class="part"><span>(${j+1})</span><span>${p.question}</span></div>`).join('')}</div>`:''}
    </div>`).join('')}</section>`;
  }).join('');
}
function referenceSheet() {
  const z=['0.0','0.5','1.0','1.5','2.0','2.5','3.0'];
  const values=['0.500000','0.691462','0.841345','0.933193','0.977250','0.993790','0.998650'];
  return `<div class="paper-body"><h3>標準正規分布表（抜粋）</h3><p>標準正規分布に従う Z について、Φ(z)＝P(Z≦z)。</p><table class="math-table"><thead><tr><th>z</th><th>Φ(z)</th></tr></thead><tbody>${z.map((v,i)=>`<tr><td>${v}</td><td>${values[i]}</td></tr>`).join('')}</tbody></table></div>`;
}
function questionPages(ex) {
  const out=[frame(ex,'cover',tabNames.questions,cover(ex),1,8)];
  ex.pages.forEach((groups,i)=>{
    const items=groups.flatMap(g=>g.items);
    const n=items.length, illustrations=items.filter(q=>q.figure).length+groups.filter(g=>g.figure).length;
    const spacing=n>=7&&illustrations<=1?'quick':n<=3&&groups.length>=2?'separate':n>=4&&ex.stage===1&&illustrations<=1?'mid':'regular';
    const content=n?`<div class="paper-body problem-body ${spacing}">${qList(ex,groups)}</div>`:referenceSheet();
    out.push(frame(ex,'question-paper',tabNames.questions,content,i+2,8,`data-density="${n>=7?'dense':'regular'}" data-format="${isRevised(ex)?'revised':'classic'}" data-body-page="${i+1}" data-grade="${ex.grade}"`));
  });
  out.push(frame(ex,'back',tabNames.questions,`<div class="paper-body"><h3>計算・メモ</h3><div class="note-area"></div></div>`,8,8));
  return out;
}
function answerCell(q,location,elementary) {
  const needsFigure=q.mode==='draw'||q.mode==='plot';
  const expanded=q.mode==='work'||q.mode==='long'||needsFigure;
  const id=`<b>${q.number}${location?' <small>（'+location+'）</small>':''}</b>`;
  let body=needsFigure?q.figure:expanded?`<div class="answer-line">${elementary?'式':''}</div><div class="answer-line">${elementary?'答え':''}</div>`:'';
  if(q.parts&&!needsFigure) body=`<div class="answer-line">(1)</div><div class="answer-line">(2)</div>`;
  return `<div class="answer-cell${expanded?' wide':''}${needsFigure?' plot-cell':''}" data-answer="${q.number}">${id}${body}</div>`;
}
function legacyAnswerPages(ex) {
  const spec=sources[ex.key], selected=spec.selection;
  const pageCount=spec.answerPdfPages;
  const nameLine=`<div class="name-line"><label>${Number(ex.grade)>=10?'なまえ':'氏名'}　<span></span></label></div>`;
  const locations=new Map();
  ex.pages.forEach(gs=>gs.forEach(group=>group.items.forEach((q,i)=>{
    if(group.items.length>1||ex.key==='p2-1') locations.set(q.number,`${ex.key==='p2-1'?Math.ceil(group.number/2):group.number}−${ex.key==='p2-1'?q.number:i+1}`);
  })));
  let contentPages=[];
  if(selected){
    const count=selected.choose+2;
    const boxes=Array.from({length:count},(_,i)=>{
      const selectable=i<selected.choose;
      const label=selectable?`選択 ${i+1}　問題番号 <span class="choice-number"></span>`:`必須　問題 ${6+i-selected.choose}`;
      return `<div class="choice-cell"><b>${label}</b><div class="lines"></div></div>`;
    });
    contentPages=count===4?boxes:boxes.slice(0,3).concat(boxes.slice(3).join(''));
    contentPages=contentPages.map(x=>`<p>${selectionText(selected)}</p><div class="answer-boxes">${x}</div>`);
  } else {
    const qs=ex.questions;
    const split=ex.stage===0&&qs.length===30?17:Math.ceil(qs.length/pageCount);
    let cursor=0;
    for(let i=0;i<pageCount;i++){
      const ending=i===pageCount-1?qs.length:cursor+split;
      const group=qs.slice(cursor,ending);
      cursor=ending;
      contentPages.push(`<p>${examNote(ex,'answers')}</p><div class="answer-grid">${group.map(q=>answerCell(q,locations.get(q.number),!ex.stage)).join('')}</div>`);
    }
  }
  const oneColumn=Number(ex.grade)>=9||ex.stage===2||['1','p1','2','p2'].includes(ex.grade);
  const roomy=['1','p1','2'].includes(ex.grade)&&ex.stage===1;
  return contentPages.map((content,i)=>frame(ex,'answer-paper',tabNames.answers,`<div class="paper-body"><h2 class="answer-title">${tabNames.answers}　${examLabel(ex)}</h2>${i===0?nameLine:''}${content}</div>`,i+1,contentPages.length,`data-extended="${ex.key==='p2-2'}" data-single="${oneColumn}" data-roomy="${roomy}"`));
}
function answerEntry(ex,q) {
  const drawing=q.mode==='draw'||q.mode==='plot';
  const extended=q.mode==='work'||q.mode==='long';
  const split=q.fields||q.parts?.map((_,i)=>'('+(i+1)+')');
  const unit=q.answer.match(/(?:^|[0-9])\s*(cm²|cm³|cm|mm|kg|km|m|g|円|人|本|まい|こ|度|階)$/)?.[1]||'';
  const content=drawing?q.figure:extended?`<div class="answer-work"><span>${ex.stage===0?'式':'途中式・考え方'}</span></div><div class="answer-result"><span>答え</span><span>${unit}</span></div>`:
    split?`<div class="answer-branches">${split.map(name=>`<span>${name}</span>`).join('')}</div>`:`<span class="answer-unit">${unit}</span>`;
  return `<tr data-answer="${q.number}" class="${drawing?'answer-draw':extended?'answer-extended':''}"><th scope="row">${usesGroupedNumbers(ex)?'('+q.number+')':q.number}</th><td>${content}</td></tr>`;
}
function answerTable(ex,questions,locations,grouped) {
  const sig=questions.reduce((all,q)=>{
    const id=locations.get(q.number);
    if(all.at(-1)?.id!==id) all.push({id,questions:[]});
    all.at(-1).questions.push(q);
    return all;
  },[]);
  return `<table class="numbered-answers">${sig.map(g=>'<tbody>'+g.questions.map((q,i)=>{
    const header=grouped&&i===0?`<th class="answer-group-no" scope="rowgroup" rowspan="${g.questions.length}">${g.id}</th>`:'';
    return answerEntry(ex,q).replace('><th scope="row">','>'+header+'<th scope="row">');
  }).join('')+'</tbody>').join('')}</table>`;
}
function revisedAnswerPages(ex) {
  const spec=sources[ex.key];
  if(spec.selection) return legacyAnswerPages(ex);
  const locations=new Map(ex.pages.flat().flatMap(g=>g.items.map(q=>[q.number,g.number])));
  const configs={
    '11-0':[10,10],'10-0':[10,10],'9-0':[10,10],
    '8-0':[17,13],'7-0':[17,13],'6-0':[17,13],
    '5-1':[20,10],'5-2':[10,10],'4-1':[20,10],'4-2':[10,10],
    '3-1':[20,10],'3-2':[10,10],'p2-1':[8,7],'p2-2':[3,3,2,2],
    '2-1':[9,6],'p1-1':[4,3],'1-1':[4,3]
  };
  const counts=configs[ex.key];
  let offset=0;
  return counts.map((n,i)=>{
    const qs=ex.questions.slice(offset,offset+n);
    offset+=n;
    const split=n>=17?n===20?10:Math.ceil(n/2):0;
    const columns=split?[qs.slice(0,split),qs.slice(split)]:[qs];
    const groups=usesGroupedNumbers(ex);
    const headings=`<h2 class="answer-title">${tabNames.answers}　${examLabel(ex)}</h2>
      ${i===0?`<p class="answer-name">${Number(ex.grade)>=10?'なまえ':'氏名'}　<span></span></p>`:''}
      <p>${examNote(ex,'answers')}</p>`;
    const tables=columns.map(chunk=>answerTable(ex,chunk,locations,groups)).join('');
    return frame(ex,'answer-paper',tabNames.answers,`<div class="paper-body">${headings}<div class="numbered-columns" data-columns="${columns.length}">${tables}</div></div>`,i+1,counts.length,`data-extended="${ex.key==='p2-2'}" data-roomy="${['p1-1','1-1','2-1'].includes(ex.key)}"`);
  });
}
function answerPages(ex) {
  return isRevised(ex)?revisedAnswerPages(ex):legacyAnswerPages(ex);
}
const rubricFor = q => q.rubric||({
  work:'式に必要な数・演算があり、答えと単位が整っていること。',
  long:'解説に示した主な根拠と結論を確認。同値な式や妥当な別解も可。',
  draw:'図と解説の条件を満たしていれば可。',
  plot:'解答の座標・形と、軸の目盛りとの対応を確認。'
})[q.mode];
function solutionPages(ex) {
  const qs=ex.questions;
  const selected=sources[ex.key].selection;
  const limit=qs.length<=10?4:9;
  const pages=[];
  for(let i=0;i<qs.length;i+=limit) pages.push(qs.slice(i,i+limit));
  return pages.map((questions,i)=>frame(ex,'solution-paper',tabNames.solutions,
    `<div class="paper-body"><h2 class="answer-title">${tabNames.solutions}　${examLabel(ex)}</h2>
    ${questions.map(q=>`<section class="solution" data-solution="${q.number}"><h3>${q.number}.</h3>
      ${selected?`<span class="selection-label">${q.number<6?'選択':'必須'}</span>`:''}
      ${(q.parts||[q]).map((entry,j)=>`<div class="${q.parts?'sub-solution':''}"><p><b>${q.parts?'('+(j+1)+') ':''}答え</b>　${entry.answer}</p><p>${entry.explanation}</p></div>`).join('')}
      ${q.solutionFigure||''}${isRevised(ex)&&rubricFor(q)?`<p class="marking-note"><b>採点のポイント</b>　${rubricFor(q)}</p>`:''}</section>`).join('')}</div>`,i+1,pages.length));
}
const builders={questions:questionPages,answers:answerPages,solutions:solutionPages};
function refreshPreview() {
  $('preview').innerHTML=rendered[currentPage];
  $('page').value=String(currentPage);
  $('prev').disabled=currentPage===0;
  $('next').disabled=currentPage===rendered.length-1;
}
function showTab(next) {
  tab=next;
  currentPage=0;
  rendered=builders[tab](exam);
  document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));
  $('page').replaceChildren(...rendered.map((_,i)=>new Option(`${i+1} / ${rendered.length}`,String(i))));
  $('print-document').innerHTML=rendered.join('');
  refreshPreview();
}
function showExam(ex) {
  exam=ex;
  previousByType.set(ex.key,ex);
  $('exam-type').textContent=examName(ex.grade)+(ex.stage?' ／ '+titleFor(ex.stage):'');
  $('exam-title').textContent=examLabel(ex)+' オリジナル模擬試験';
  $('code').textContent=ex.code;
  document.title=examLabel(ex)+'｜数検 模擬試験ジェネレーター';
  showTab('questions');
}
function restoreCode(code,status) {
  try {
    const ex=restore(code);
    setControls(isArithmetic(ex.grade)?'arithmetic':'mathematics',ex.grade,ex.stage);
    showExam(ex);
    const persisted=save(ex);
    showHistory();
    status.textContent=persisted?'試験を再表示しました。':'試験を再表示しました。端末への履歴の保存はできませんでした。';
  } catch(err){status.textContent=err.message;}
}
function chooseCategory(next) {
  if(category!==next) setControls(next,next==='arithmetic'?'9':'5',1);
}
function newExam() {
  try{
    const stage=category==='arithmetic'?0:Number($('stage').value);
    const ex=randomExam($('grade').value,stage,previousByType.get(selectedKey()));
    showExam(ex);
    const persisted=save(ex);
    $('status').textContent=persisted?'新しい試験を作成しました。':'試験を作成しました。端末への履歴の保存はできませんでした。';
    showHistory();
  }catch(error){$('status').textContent=error.message;}
}
function showSources() {
  const spec=sources[exam.key], evidence=SukenEvidence[exam.key];
  const currentPaper=exam.pages.map(groups=>groups.reduce((sum,g)=>sum+g.items.length,0));
  const dated=evidence?`<p><strong>${evidence.type}</strong>　<a href="${evidence.url}" target="_blank" rel="noopener">${evidence.name}</a></p><p>${evidence.applied}</p>`:
    '<p>この区分では実施日の確認できる全問資料を紙面構成の根拠にしていません。協会が公開している実施済み問題の見本と現行仕様を使っています。</p>';
  const topicNotes=exam.grade==='1'?`<p>2023〜2026年の<a href="./sources-index.html#themes">出題要約10回分</a>はテーマの補足に使用しました。図や数値の省略箇所は再現していません。</p>`:'';
  $('source-info').innerHTML=`<p><b>${examLabel(exam)}</b>　${spec.minutes}分・${spec.questionCount}${spec.selection?'題掲示':'問'}。 ${selectionText(spec.selection)}</p>
  ${isRevised(exam)?dated:'<p>この試験は旧再現コード（SK1）で開いています。旧版の問題と配列が再現されます。</p>'}
  ${topicNotes}
  <p><b>公式の公開見本で確認した分野</b><br>${spec.sampleTopics}</p>
  <p><b>選択中の問題冊子</b><br>表紙、本文6ページ、裏表紙。1ページ目からの問題数は ${currentPaper.map(n=>n||'資料').join(' / ')}。数学の上位級は大問の数です。</p>
  <p>形式の参照に、実施日が分かる全問資料18実施回・延べ26セットを確認しました。資料の少ない区分を含むため、全級について10年分の出題頻度や本番と同じ難度を示すものではありません。</p>
  <ul><li><a href="${spec.officialSpecUrl}" target="_blank" rel="noopener">協会の現行仕様</a></li>
  <li><a href="${spec.questionUrl}" target="_blank" rel="noopener">公式公開の問題冊子</a> ・ <a href="${spec.answerUrl}" target="_blank" rel="noopener">解答用紙</a> ・ <a href="${spec.solutionUrl}" target="_blank" rel="noopener">模範解答</a></li>
  <li><a href="./sources-index.html">実施日付き資料と出題要約の索引</a> ・ <a href="./suken-research.html" target="_blank" rel="noopener">資料調査レポート</a></li></ul>`;
  $('source-dialog').showModal();
}
async function copyCode() {
  try {
    await navigator.clipboard.writeText(exam.code);
    $('copy').textContent='コピー済み';
    setTimeout(()=>$('copy').textContent='コピー',1400);
  }catch {
    $('code-input').value=exam.code;
    $('restore-form').closest('details').open=true;
    $('code-input').select();
    $('restore-status').textContent='表示されたコードを選択してコピーできます。';
  }
}
$('arithmetic').addEventListener('click',()=>chooseCategory('arithmetic'));
$('mathematics').addEventListener('click',()=>chooseCategory('mathematics'));
$('grade').addEventListener('change',updateSpecs);
$('stage').addEventListener('change',updateSpecs);
$('generate').addEventListener('click',newExam);
$('restore-form').addEventListener('submit',event=>{event.preventDefault();restoreCode($('code-input').value,$('restore-status'));});
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.tab)));
$('page').addEventListener('change',()=>{currentPage=Number($('page').value);refreshPreview();});
$('prev').addEventListener('click',()=>{currentPage--;refreshPreview();});
$('next').addEventListener('click',()=>{currentPage++;refreshPreview();});
$('print').addEventListener('click',()=>window.print());
$('copy').addEventListener('click',copyCode);
$('source-open').addEventListener('click',showSources);
const requestedGrade=new URLSearchParams(location.search).get('grade');
const initialGrade=gradeData(requestedGrade)?requestedGrade:'9';
const initial=generate(initialGrade,isArithmetic(initialGrade)?0:1,9481667);
setControls(isArithmetic(initialGrade)?'arithmetic':'mathematics',initialGrade);
showExam(initial);
showHistory();
})();
