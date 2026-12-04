(function (root) {
'use strict';
const grades = [
  ['11','11級','小学1年程度'],['10','10級','小学2年程度'],['9','9級','小学3年程度'],
  ['8','8級','小学4年程度'],['7','7級','小学5年程度'],['6','6級','小学6年程度'],
  ['5','5級','中学1年程度'],['4','4級','中学2年程度'],['3','3級','中学3年程度'],
  ['p2','準2級','高校1年程度'],['2','2級','高校2年程度'],['p1','準1級','高校3年程度'],['1','1級','大学程度・一般']
];
const recipes = {};
const banks = {};
const put = (key, ...makers) => { banks[key] = makers; };
const item = (question, answer, explanation, figure = '', mode = 'short') =>
  ({question, answer: String(answer), explanation, figure, mode});
const part = (question, answer, explanation) => ({question, answer: String(answer), explanation});
const letter = i => String.fromCharCode(65+i);
const list = xs => xs.join('、');
const mathMinus = s => String(s).replaceAll('-','−');
const gcd = (a,b) => b ? gcd(b,a%b) : Math.abs(a);
function frac(a,b) {
  if (b === 0) throw Error('分母が0');
  if (b < 0) return frac(-a,-b);
  const g=gcd(a,b);
  return b===g ? mathMinus(a/g) : `<span class="frac"><span>${mathMinus(a/g)}</span><span>${b/g}</span></span>`;
}
const ratio = (a,b) => `${a/gcd(a,b)}：${b/gcd(a,b)}`;
const decimal = (n, places=1) => mathMinus(n / 10**places);
const signed = n => n<0 ? `− ${-n}` : `+ ${n}`;
const term = (a,x) => a===0 ? '0' : a===1 ? x : a===-1 ? '−'+x : mathMinus(a)+x;
const linear = (a,b,x='x') => b ? `${term(a,x)} ${signed(b)}` : term(a,x);
const power = (x,n) => n===0 ? '1' : n===1 ? x : `${x}<sup>${n}</sup>`;
const rootOf = n => `√<span class="radicand">${n}</span>`;
const quad = (a,b,c,x='x') => {
  const start=term(a,power(x,2));
  const middle=b ? ` ${b<0?'−':'+'} ${term(Math.abs(b),x)}` : '';
  return start+middle+(c ? ' '+signed(c) : '');
};
const coord = (x,y) => `(${mathMinus(x)}, ${mathMinus(y)})`;
const factors = (a,b) => `(x ${signed(-a)})(x ${signed(-b)})`;
const choose = (n,k) => {
  let result=1;
  for(let i=1;i<=k;i++) result=result*(n-i+1)/i;
  return result;
};
function rng(seed) {
  let state=seed>>>0;
  return {
    int(min,max) {
      state=(state+0x6D2B79F5)>>>0;
      let t=state;
      t=Math.imul(t^(t>>>15),t|1);
      t^=t+Math.imul(t^(t>>>7),t|61);
      return min+Math.floor(((t^(t>>>14))>>>0)/4294967296*(max-min+1));
    },
    pick(xs) {return xs[this.int(0,xs.length-1)];},
    shuffle(xs) {
      const copy=[...xs];
      for(let i=copy.length-1;i>0;i--) {const j=this.int(0,i);[copy[i],copy[j]]=[copy[j],copy[i]];}
      return copy;
    }
  };
}
const fig = (label, body, w=290,h=115) =>
  `<svg class="diagram" role="img" aria-label="${label}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const line = (x,y,u,v,extra='') => `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="currentColor" ${extra}/>`;
const rect = (x,y,w,h,fill='none') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="currentColor"/>`;
const circle = (x,y,r,fill='none') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="currentColor"/>`;
const label = (x,y,text,extra='') => `<text x="${x}" y="${y}" fill="currentColor" font-size="13" text-anchor="middle" ${extra}>${text}</text>`;
const poly = (coords,fill='none') => `<polygon points="${coords}" fill="${fill}" stroke="currentColor"/>`;
function grid(w,h,cell=18) {
  const ox=25,oy=22;
  let body='';
  for(let i=0;i<=w;i++) body+=line(ox+i*cell,oy,ox+i*cell,oy+h*cell,'stroke-opacity=".5"');
  for(let i=0;i<=h;i++) body+=line(ox,oy+i*cell,ox+w*cell,oy+i*cell,'stroke-opacity=".5"');
  return {ox,oy,cell,body,width:ox*2+w*cell,height:oy*2+h*cell};
}
function axis(points=[], segments=[]) {
  const end=25, step=12, zero=100;
  const px=x=>zero+step*x, py=y=>zero-step*y;
  let body='';
  for(let k=-6;k<=6;k++) {
    if (!k) continue;
    body+=line(px(k),end,px(k),200-end,'stroke-opacity=".16"')+
      line(end,py(k),200-end,py(k),'stroke-opacity=".16"');
    if(k%2===0) body+=label(px(k),115,mathMinus(k))+label(86,py(k)+4,mathMinus(k));
  }
  body+=line(19,100,179,100)+line(100,181,100,20)+label(183,96,'x')+label(112,23,'y')+label(91,113,'O');
  for(const [a,b,c,d] of segments) body+=line(px(a),py(b),px(c),py(d),'stroke-width="2"');
  for(const [x,y,name,tx=10,ty=-6] of points) body+=circle(px(x),py(y),3,'currentColor')+label(px(x)+tx,py(y)+ty,name);
  return fig('座標平面',body,200,195);
}
function hours(h,m) {
  const point=(a,l)=>[60+Math.sin(a)*l,60-Math.cos(a)*l];
  let body=circle(60,60,49);
  for(let i=1;i<=12;i++){
    const a=i*Math.PI/6;
    body+=label(...point(a,39).map((p,j)=>p+(j?4:0)),i);
    body+=line(...point(a,45),...point(a,48));
  }
  body+=line(60,60,...point(Math.PI*(h+m/60)/6,23),'stroke-width="3"')+
    line(60,60,...point(Math.PI*m/30,33),'stroke-width="1.5"')+circle(60,60,2,'currentColor');
  return fig('はりの ついた とけい',body,120,120);
}
const table = (head,rows) => `<table class="math-table"><thead><tr>${head.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table>`;
function bars(xs) {
  const max=Math.max(...xs),step=16;
  let body=line(32,12,32,22+max*step)+line(32,22+max*step,186,22+max*step);
  for(let v=0;v<=max;v++) {
    const y=22+(max-v)*step;
    body+=line(32,y,185,y,'stroke-opacity=".22"')+label(19,y+4,v);
  }
  xs.forEach((x,i)=>{
    body+=rect(46+46*i,22+(max-x)*step,25,x*step,'#ddd')+label(58+46*i,39+max*step,letter(i));
  });
  return fig('A、B、Cの数を表す棒グラフ',body,196,49+max*step);
}
function polygonPicture(shape,w,h,wLabel,hLabel) {
  const coords={rect:'32,20 180,20 180,86 32,86',tri:'32,86 80,20 180,86',par:'32,86 62,20 210,20 180,86',trap:'32,86 62,20 148,20 180,86'};
  const heightX=shape==='tri'?80:shape==='par'||shape==='trap'?62:32;
  let body=poly(coords[shape])+label(106,104,wLabel??w);
  if(shape!=='rect') body+=line(heightX,20,heightX,86,'stroke-dasharray="4 3"');
  body+=label(heightX+19,62,hLabel??h);
  return fig('長さを示した図形',body,230,114);
}
const counter = (n,shape='dot') => {
  let body='';
  for(let i=0;i<n;i++){
    const x=19+22*(i%10),y=17+23*Math.floor(i/10);
    body+=shape==='box'?rect(x-5,y-5,10,10,'#ddd'):circle(x,y,5,i%2?'white':'#222');
  }
  return fig('数をかぞえる図',body,240,n>10?57:33);
};
const words = r => r.pick(['りんご','みかん','おはじき','ボール','ビー玉','どんぐり']);
const calc = (expression,answer,why=`${expression} = ${answer}`) => item(`${expression} を計算しなさい。`,answer,why);
const count = (r,min=2,max=10) => r.int(min,max);
const rawFrac = (a,b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;

put('e1add',r=>{const a=count(r,1,8),b=count(r,1,9-a);return item(`${a} ＋ ${b} ＝ □`,a+b,`${a} に ${b} を たすと ${a+b}。`);},
 r=>{const a=count(r,6,9),b=count(r,5,9);return item(`${a} ＋ ${b} ＝ □`,a+b,`${a} に ${10-a} を たすと 10。のこりの ${a+b-10} を たすと ${a+b}。`);},
 r=>{const a=count(r,0,9);return item(`□ ＋ 0 ＝ ${a}`,a,`0 を たしても かずは おなじです。`);},
 r=>{const a=count(r,1,6),b=count(r,1,9-a);return item(`${10*a} ＋ ${10*b} ＝ □`,10*(a+b),`10 が ${a}こ と ${b}こ。あわせて 10 が ${a+b}こ。`);},
 r=>{const a=count(r,3,7),b=count(r,3,7),c=count(r,1,5);return item(`${a} ＋ ${b} ＋ ${c} ＝ □`,a+b+c,`はじめに ${a} と ${b} を たして ${a+b}。つぎに ${c} を たします。`);});
put('e1sub',r=>{const a=count(r,7,18),b=count(r,2,7);return item(`${a} − ${b} ＝ □`,a-b,`${a} から ${b} を ひくと ${a-b}。`);},
 r=>{const a=count(r,5,16),b=count(r,1,a-2);return item(`${a} − □ ＝ ${b}`,a-b,`${a} から ${b} を ひくと、□ は ${a-b}。`);});
put('e1num',r=>{const a=count(r,4,19);return item('●と ○を あわせて、いくつ ありますか。',a,`ひだりから ひとつずつ かぞえると ${a}。`,counter(a));},
 r=>{const a=count(r,12,36);return item(`10 が ${Math.floor(a/10)} こ、1 が ${a%10} こ あります。いくつ ですか。`,a,`${Math.floor(a/10)*10} と ${a%10} を あわせます。`);},
 r=>{const a=count(r,15,74);return item(`${a-1}、□、${a+1} と ならびます。□に はいる かずは なんですか。`,a,`${a-1} の つぎは ${a}。`);});
put('e1time',r=>{const h=count(r,1,12),m=r.pick([0,30]);return item('とけいは なんじ ですか。はんの ときは「はん」も かきましょう。',`${h}じ${m?'はん':''}`,`ながい はりは ${m?'6':'12'}。みじかい はりは ${h}${m?'と '+(h%12+1)+'の あいだ':''}。`,hours(h,m));},
 r=>{const h=count(r,1,11);return item(`${h}じの 1じかん あとは なんじ ですか。`,`${h+1}じ`,`${h} に 1を たします。`);});
put('e1shape',r=>{const i=r.int(0,2);const xs=r.shuffle([['さんかく',poly('22,52 42,16 62,52')],['しかく',rect(22,16,41,36)],['まる',circle(42,34,19)]]);return item(`${letter(i)}は、さんかく・しかく・まるの どれですか。`,xs[i][0],`かたちを くらべると、${xs[i][0]}です。`,fig('ちがうかたちの図',xs.map((x,j)=>`<g transform="translate(${80*j} 0)">${x[1]}${label(42,73,letter(j))}</g>`).join(''),240,80));},
 r=>{const a=count(r,3,8),b=a+count(r,1,4),j=r.int(0,1);const xs=j?[a,b]:[b,a];return item('Aと Bの どちらが ながいですか。',letter(j),`${letter(j)}の ほうが ながいです。`,fig('長さのちがう線',xs.map((x,i)=>label(14,23+29*i,letter(i))+line(33,19+29*i,33+x*13,19+29*i,'stroke-width="4"')).join(''),220,62));});
put('e1story',r=>{const a=count(r,3,9),b=count(r,2,9),w=words(r);return item(`${w}が ${a} こ あります。${b} こ もらいました。ぜんぶで なんこ ありますか。`,`${a+b}こ`,`${a} ＋ ${b} ＝ ${a+b}`);},
 r=>{const a=count(r,9,18),b=count(r,2,8),w=words(r);return item(`${w}が ${a} こ あります。${b} こ あげると、のこりは なんこ ですか。`,`${a-b}こ`,`${a} − ${b} ＝ ${a-b}`);},
 r=>{const a=count(r,4,9),b=count(r,1,a-1);return item(`あかい いろがみが ${a} まい、あおい いろがみが ${b} まい あります。あかい いろがみは なんまい おおいですか。`,`${a-b}まい`,`${a} − ${b} ＝ ${a-b}`);});
put('e2add',r=>{const a=count(r,15,86),b=count(r,11,96);return item(`${a} ＋ ${b} ＝ □`,a+b,`一のくらいの和は ${a%10+b%10}。十のくらいと合わせると ${a+b}。`);},
 r=>{const a=count(r,20,80),b=count(r,6,19);return item(`${a} ＋ □ ＝ ${a+b}`,b,`${a+b} − ${a} ＝ ${b}`);});
put('e2sub',r=>{const a=count(r,61,99),b=count(r,12,57);return item(`${a} − ${b} ＝ □`,a-b,`${a} から ${Math.floor(b/10)*10} をひき、さらに ${b%10} をひきます。`);},
 r=>{const a=count(r,11,28),b=count(r,31,62);return item(`□ − ${a} ＝ ${b}`,a+b,`${b} に ${a} をたします。`);});
put('e2mul',r=>{const a=count(r,2,9),b=count(r,2,9);return item(`${a} × ${b} ＝ □`,a*b,`${a} のだんの ${b} 番目は ${a*b}。`);},
 r=>{const a=count(r,2,9),b=count(r,2,9);return item(`${a} × □ ＝ ${a*b}`,b,`${a} のだんで ${a*b} になるのは ${b} 番目。`);});
put('e2unit',r=>{const a=count(r,2,8),b=count(r,1,9);return item(`${a} cm ${b} mm は 何 mm ですか。`,`${a*10+b} mm`,`1 cm ＝ 10 mm。 ${a*10} ＋ ${b} ＝ ${a*10+b}。`);},
 r=>{const a=count(r,1,5),b=count(r,12,80);return item(`${a} m ${b} cm は 何 cm ですか。`,`${a*100+b} cm`,`1 m ＝ 100 cm。 ${a*100} ＋ ${b} ＝ ${a*100+b}。`);},
 r=>{const h=count(r,1,11),m=count(r,1,11)*5;return item('とけいを見て、何時何分か答えましょう。',`${h}時${m}分`,`長いはりは ${m/5}。5分ずつ数えると ${m}分。`,hours(h,m));});
put('e2num',r=>{const a=count(r,1,9),b=count(r,1,9),c=count(r,1,9);return item(`100 が ${a}こ、10 が ${b}こ、1 が ${c}こ。あわせた数を書きましょう。`,100*a+10*b+c,`くらいごとの数を合わせます。`);},
 r=>{const a=count(r,11,98),b=count(r,0,9),c=count(r,1,9);return item(`${100*a+10*b+c} の 十のくらいの数字を書きましょう。`,b,`右から2番目が十のくらい。`);});
put('e2story',r=>{const a=count(r,2,9),b=count(r,2,9),w=words(r);return item(`ふくろ ${a}つに、${w}を ${b}こずつ 入れます。ぜんぶで 何こですか。`,`${a*b}こ`,`${b} × ${a} ＝ ${a*b}`);},
 r=>{const a=count(r,13,43),b=count(r,12,39);return item(`赤い紙が ${a}まい、青い紙が ${b}まいあります。ぜんぶで 何まいですか。`,`${a+b}まい`,`${a} ＋ ${b} ＝ ${a+b}`);});
put('e2shape',r=>{const a=count(r,2,7),b=count(r,2,7);return item(`長方形の向かい合う辺の長さは同じです。図のアの長さを答えましょう。`,`${a} cm`,`上と下の長さは同じです。`,fig('長方形の図',rect(33,24,125,57)+label(96,17,a+' cm')+label(96,100,'ア')+label(180,57,b+' cm'),210,106));},
 r=>{const i=r.int(0,1),xs=[3,4];return item(`${i?'長方形':'三角形'}の ちょう点は いくつ ありますか。`,xs[i],`角の先を 1つずつ 数えると ${xs[i]}つです。`,i?polygonPicture('rect','',''):polygonPicture('tri','',''));});
put('e2data',r=>{const a=count(r,3,9),b=count(r,4,9),c=count(r,2,8),i=r.int(0,2),xs=[a,b,c];return item(`表は集めた木の実の数です。${letter(i)}さんは 何こ 集めましたか。`,`${xs[i]}こ`,`${letter(i)}さんの らんに ${xs[i]} とあります。`,table(['名前','A','B','C'],[['数（こ）',...xs]]));},
 r=>{const a=count(r,3,7),b=count(r,4,9);return item('表の A と B を 合わせると 何こですか。',`${a+b}こ`,`${a} ＋ ${b} ＝ ${a+b}`,table(['名前','A','B'],[['数（こ）',a,b]]));});
put('e3calc',r=>{const a=count(r,122,849),b=count(r,101,768);return calc(`${a} ＋ ${b}`,a+b,`一、十、百のくらいの順にたします。`);},
 r=>{const a=count(r,521,942),b=count(r,115,499);return calc(`${a} − ${b}`,a-b,`一のくらいから順にひき、必要なときは上のくらいからくり下げます。`);},
 r=>{const a=count(r,13,96),b=count(r,2,9);return calc(`${a} × ${b}`,a*b,`${Math.floor(a/10)*10} × ${b} と ${a%10} × ${b} をたします。`);},
 r=>{const a=count(r,12,99),b=count(r,10,49);return calc(`${a} × ${b}`,a*b,`${a} × ${Math.floor(b/10)*10} と ${a} × ${b%10} をたします。`);});
put('e3div',r=>{const a=count(r,2,9),b=count(r,2,9);return calc(`${a*b} ÷ ${a}`,b,`${a} × ${b} ＝ ${a*b}。`);},
 r=>{const a=count(r,3,9),b=count(r,2,8),c=count(r,1,a-1);return item(`${a*b+c} ÷ ${a} の商とあまりを求めましょう。`,`商 ${b}、あまり ${c}`,`${a*b+c} ＝ ${a} × ${b} ＋ ${c}。`);});
put('e3frac',r=>{const d=count(r,4,9),a=count(r,1,d-2),b=count(r,1,d-a);return calc(`${rawFrac(a,d)} ＋ ${rawFrac(b,d)}`,frac(a+b,d),`分母を ${d} のままにして、分子を ${a} ＋ ${b} にします。${rawFrac(a+b,d)} も正答です。`);},
 r=>{const a=count(r,11,75),b=count(r,2,24);return calc(`${decimal(a)} ＋ ${decimal(b)}`,decimal(a+b),`0.1のまとまりが ${a} ＋ ${b} 個です。`);},
 r=>{const a=count(r,30,86),b=count(r,3,28);return calc(`${decimal(a)} − ${decimal(b)}`,decimal(a-b),`0.1のまとまりが ${a} − ${b} 個です。`);});
put('e3unit',r=>{const a=count(r,1,9),b=count(r,30,879);return item(`${a} km ${b} m は何 m ですか。`,`${1000*a+b} m`,`1 km ＝ 1000 m。`);},
 r=>{const a=count(r,1,5),b=count(r,51,890);return item(`${a} kg ${b} g は何 g ですか。`,`${1000*a+b} g`,`1 kg ＝ 1000 g。`);},
 r=>{const a=count(r,1,4),b=count(r,9,56);return item(`${a}時間${b}分は何分ですか。`,`${60*a+b}分`,`60 × ${a} ＋ ${b} ＝ ${60*a+b}。`);});
put('e3shape',r=>{const d=count(r,3,8);return item(`半径が ${d} cm の円の直径を求めましょう。`,`${d*2} cm`,`直径は半径の2倍です。`,fig('中心と半径を示した円',circle(61,56,43)+line(61,56,104,56)+circle(61,56,2,'black')+label(83,49,d+' cm'),125,111));},
 r=>{const a=count(r,4,8),b=count(r,2,a-1);return item('長方形のまわりの長さを求めましょう。',`${2*(a+b)} cm`,`向かい合う辺の長さは同じです。(${a}＋${b})×2＝${2*(a+b)}。`,polygonPicture('rect',a,b,a+' cm',b+' cm'));});
put('e3story',r=>{const a=count(r,4,9),b=count(r,3,8),c=count(r,1,a-1),w=words(r);return item(`${w}が ${a*b+c}こあります。${a}こずつふくろに入れると、${a}こ入ったふくろは何ふくろでき、何こあまりますか。`,`${b}ふくろ、${c}こ`,`${a*b+c} ÷ ${a} ＝ ${b} あまり ${c}。`);},
 r=>{const a=count(r,12,29),b=count(r,3,9),w=words(r);return item(`${w}が 1箱に ${a}こずつ入っています。${b}箱では何こですか。`,`${a*b}こ`,`${a} × ${b} ＝ ${a*b}。`);});
put('e3data',r=>{const xs=r.shuffle([count(r,2,3),count(r,4,5),count(r,6,7)]),i=r.int(0,2);return item(`ぼうグラフは本を借りた人数です。${letter(i)}組の人数を読みましょう。`,`${xs[i]}人`,`${letter(i)} のぼうの高さは ${xs[i]}。`,bars(xs));},
 r=>{const xs=r.shuffle([count(r,2,3),count(r,4,5),count(r,6,7)]);return item('いちばん多い組は、いちばん少ない組より何人多いですか。',`${Math.max(...xs)-Math.min(...xs)}人`,`最大の ${Math.max(...xs)} から最小の ${Math.min(...xs)} をひきます。`,bars(xs));});
put('e4calc',r=>{const a=count(r,12,57),b=count(r,11,21);return calc(`${100*a+b} ＋ ${100*b+a}`,101*(a+b),`位をそろえてたします。`);},
 r=>{const a=count(r,12,49),b=count(r,11,58);return calc(`${a*b} ÷ ${a}`,b,`${a} × ${b} ＝ ${a*b}。`);},
 r=>{const a=count(r,13,49),b=count(r,2,9),c=count(r,3,18);return calc(`${a} ＋ ${b} × ${c}`,a+b*c,`先に ${b} × ${c} を計算します。`);},
 r=>{const a=count(r,14,39),b=count(r,2,7),c=count(r,2,9);return calc(`(${a} − ${b}) × ${c}`,(a-b)*c,`かっこの中を先に計算します。`);});
put('e4dec',r=>{const a=count(r,123,579),b=count(r,23,198);return calc(`${decimal(a,2)} ＋ ${decimal(b,2)}`,decimal(a+b,2),`小数点をそろえてたします。`);},
 r=>{const a=count(r,46,86),b=count(r,2,9);return calc(`${decimal(a)} × ${b}`,decimal(a*b),`0.1 が ${a} × ${b} 個分。`);},
 r=>{const a=count(r,12,36),b=count(r,2,9);return calc(`${decimal(a*b)} ÷ ${b}`,decimal(a),`0.1 が ${a*b} 個あると考えて等分します。`);});
put('e4frac',r=>{const d=count(r,4,9),a=count(r,2,d-1),b=count(r,1,a-1);return calc(`${rawFrac(a,d)} − ${rawFrac(b,d)}`,frac(a-b,d),`分母は ${d} のまま分子をひきます。${rawFrac(a-b,d)} も正答です。`);},
 r=>{const d=count(r,3,7),a=count(r,d+1,2*d-1);return item(`${a}/${d} を帯分数で表しましょう。`,`${Math.floor(a/d)} と ${frac(a%d,d)}`,`${a} ÷ ${d} の商が整数部分、あまりが分子です。`);});
put('e4unit',r=>{const a=count(r,8,41),b=count(r,13,88);return item(`${a} °の角と ${b} °の角をとなり合わせにして、重ならないように並べました。合わせた角度を求めましょう。`,`${a+b}°`,`${a} ＋ ${b} ＝ ${a+b}。`);},
 r=>{const a=count(r,2,19);return item(`${a} m² は何 cm² ですか。`,`${a*10000} cm²`,`1 m² ＝ 100 cm × 100 cm ＝ 10000 cm²。`);},
 r=>{const a=count(r,23,76),b=count(r,11,39);return item(`${a*100+b} を百の位までのがい数にしましょう。`,a*100,`十の位は ${Math.floor(b/10)} なので切り捨てます。`);});
put('e4shape',r=>{const a=count(r,7,16),b=count(r,3,9);return item('長方形の面積を求めましょう。',`${a*b} cm²`,`たて×横＝${b}×${a}。`,polygonPicture('rect',a,b,a+' cm',b+' cm'));},
 r=>{const a=count(r,11,19),b=count(r,7,14),c=count(r,2,5),d=count(r,2,5);
 return item(`長方形の右上から ${c} cm × ${d} cm の長方形を切り取った残りの面積を求めましょう。`,`${a*b-c*d} cm²`,`${a}×${b} − ${c}×${d} ＝ ${a*b-c*d}。`,fig('かどを切り取った長方形',poly('25,24 120,24 120,47 160,47 160,91 25,91')+line(120,24,160,24,'stroke-dasharray="4 3"')+line(160,24,160,47,'stroke-dasharray="4 3"')+label(90,111,a+' cm')+label(15,64,b+' cm','transform="rotate(-90 15 64)"')+label(140,17,c+' cm')+label(184,40,d+' cm'),220,117));});
put('e4data',r=>{const a=count(r,8,19),b=count(r,3,8),c=count(r,2,7);return item('表で、前の日より初めて増えた日は、前の日より数がいくつ多いですか。',b,`2日目は減り、3日目に ${a-c} から ${a-c+b} に増えます。`,table(['日','1日目','2日目','3日目'],[['数',a,a-c,a-c+b]]));},
 r=>{const xs=r.shuffle([count(r,1,3),count(r,4,5),count(r,6,8)]);return item('3組の合計人数を求めましょう。',`${xs.reduce((a,b)=>a+b)}人`,`${xs.join('＋')} を計算します。`,bars(xs));});
put('e4story',r=>{const a=count(r,125,280),b=count(r,3,8),c=count(r,30,90);return item(`1冊 ${a} 円のノートを ${b} 冊と、${c} 円の消しゴムを1個買いました。代金は何円ですか。`,`${a*b+c} 円`,`${a}×${b}＋${c}＝${a*b+c}。`);},
 r=>{const a=count(r,4,9),b=count(r,11,27),c=count(r,1,a-1);return item(`${a*b+c}枚のカードを ${a}人で同じ数ずつ分けます。1人分と、あまる枚数を求めましょう。`,`1人 ${b}枚、あまり ${c}枚`,`${a*b+c}÷${a}＝${b} あまり ${c}。`);});
put('e5frac',r=>{const d=r.pick([3,5,7]),e=r.pick([4,8,11]),a=count(r,1,d-1),b=count(r,1,e-1);return calc(`${frac(a,d)} ＋ ${frac(b,e)}`,frac(a*e+b*d,d*e),`分母を ${d*e} に通分すると、分子は ${a*e} ＋ ${b*d}。`);},
 r=>{const d=r.pick([3,5,7]),e=r.pick([4,8,11]),a=count(r,d+1,2*d-1),b=count(r,1,e-1);return calc(`${frac(a,d)} − ${frac(b,e)}`,frac(a*e-b*d,d*e),`分母を ${d*e} にそろえて引きます。`);});
put('e5dec',r=>{const a=count(r,13,89),b=count(r,11,47);return calc(`${decimal(a)} × ${decimal(b)}`,decimal(a*b,2),`整数として ${a} × ${b} ＝ ${a*b}。小数点を左へ2けた移します。`);},
 r=>{const a=count(r,13,69),b=count(r,11,39);return calc(`${decimal(a*b,2)} ÷ ${decimal(b)}`,decimal(a),`わられる数とわる数を10倍しても商は同じです。`);});
put('e5int',r=>{const a=count(r,2,9),b=count(r,2,8);return item(`${a*4} と ${a*4*b} の最大公約数を求めましょう。`,a*4,`${a*4*b} は ${a*4} の ${b} 倍なので、共通する約数の最大は ${a*4}。`);},
 r=>{const a=count(r,2,9),b=r.pick([3,5,7]);return item(`${a*2} と ${a*b} の最小公倍数を求めましょう。`,a*2*b,`2と ${b} は互いに素なので、共通する ${a} を1回だけかけ、${a}×2×${b}。`);});
put('e5shape',r=>{const a=count(r,5,15),b=count(r,3,9),tri=r.int(0,1);return item(`${tri?'三角形':'平行四辺形'}の面積を求めましょう。`,tri?`${a*b/2} cm²`:`${a*b} cm²`,`底辺×高さ${tri?'÷2':''} です。`,polygonPicture(tri?'tri':'par',a,b,a+' cm',b+' cm'));},
 r=>{const a=count(r,3,9),b=count(r,a+1,14),c=count(r,2,8);return item(`上底 ${a} cm、下底 ${b} cm、高さ ${c} cm の台形の面積を求めましょう。`,`${(a+b)*c/2} cm²`,`(上底＋下底)×高さ÷2。`,polygonPicture('trap',b,c,b+' cm',c+' cm'));},
 r=>{const a=count(r,3,9),b=count(r,3,9),c=count(r,3,9);return item(`たて ${a} cm、横 ${b} cm、高さ ${c} cm の直方体の体積を求めましょう。`,`${a*b*c} cm³`,`${a}×${b}×${c} ＝ ${a*b*c}。`,fig('直方体',rect(30,38,103,59)+poly('30,38 55,15 158,15 133,38')+poly('133,38 158,15 158,74 133,97')+label(81,114,b+' cm')+label(177,68,c+' cm')+label(161,99,a+' cm'),202,123));});
put('e5ratio',r=>{const a=count(r,12,49),b=count(r,1,9);return item(`${a*10} 人の ${b*10}％は何人ですか。`,`${a*b}人`,`${b*10}％ ＝ ${decimal(b)} なので、${a*10} にかけます。`);},
 r=>{const a=count(r,10,49),b=count(r,1,8);return item(`定価 ${a*100} 円の品物を ${b} 割引で買います。代金を求めましょう。`,`${a*(100-10*b)} 円`,`定価の ${10-b} 割を払います。`);},
 r=>{const a=count(r,11,39),b=count(r,1,9);return item(`${a*10} 人のうち ${a*b} 人が自転車で来ました。自転車で来た割合を百分率で表しましょう。`,`${b*10}％`,`${a*b}÷${a*10}＝${decimal(b)}。`);});
put('e5data',r=>{const a=count(r,20,49),b=count(r,2,10),c=count(r,2,9),xs=r.shuffle([a-b,a+b+c,a-c,a]);return item('4回の記録の平均を求めましょう。',a,`合計 ${4*a} を4でわります。`,table(['回','1','2','3','4'],[['記録',...xs]]));},
 r=>{const a=count(r,3,12),b=count(r,3,9);return item('代金が本数に比例します。□に入る数を答えましょう。',a*b,`1本あたり ${a} 円。${b} 本では ${a*b} 円。`,table(['本数','1','2',b],[['代金（円）',a,2*a,'□']]));});
put('e6frac',r=>{const a=count(r,2,7),b=count(r,8,12),c=count(r,1,6),d=count(r,7,11);return calc(`${frac(a,b)} × ${frac(c,d)}`,frac(a*c,b*d),`分子どうし、分母どうしをかけ、約分します。`);},
 r=>{const a=count(r,2,7),b=count(r,8,12),c=count(r,2,6),d=count(r,7,11);return calc(`${frac(a,b)} ÷ ${frac(c,d)}`,frac(a*d,b*c),`${frac(c,d)} の逆数 ${frac(d,c)} をかけます。`);},
 r=>{const a=count(r,3,8),b=count(r,2,7),c=count(r,9,13);return calc(`${a} − ${frac(b,c)} × ${c}`,a-b,`かけ算を先に計算すると ${b} になります。`);});
put('e6ratio',r=>{const a=count(r,2,9),b=count(r,2,9),c=count(r,3,9);return item(`${a*c}：${b*c} をもっとも簡単な整数の比にしましょう。`,ratio(a,b),`両方を最大公約数 ${gcd(a*c,b*c)} でわります。`);},
 r=>{let a=count(r,2,5),b=count(r,3,7);const g=gcd(a,b);a/=g;b/=g;const c=count(r,4,14);return item(`赤いひもと青いひもの長さの比は ${a}：${b} で、合わせて ${(a+b)*c} cm です。赤いひもは何 cm ですか。`,`${a*c} cm`,`1つ分は ${(a+b)*c}÷(${a}＋${b})＝${c} cm。赤は ${a} つ分。`);});
put('e6shape',r=>{const a=count(r,2,12);return item(`半径 ${a} cm の円の面積を求めましょう。円周率は3.14とします。`,`${decimal(314*a*a,2)} cm²`,`${a} × ${a} × 3.14。`,fig('円',circle(72,52,39)+line(72,52,111,52)+circle(72,52,2,'black')+label(91,45,a+' cm'),146,105));},
 r=>{const a=count(r,2,9),b=count(r,3,11);return item(`底面の半径が ${a} cm、高さが ${b} cm の円柱の体積を求めましょう。円周率は3.14とします。`,`${decimal(314*a*a*b,2)} cm³`,`底面積 ${a} × ${a} × 3.14 に高さ ${b} をかけます。`);},
 r=>{const a=count(r,3,9),b=count(r,2,5);return item(`縮尺が 1：${b*1000} の地図で、${a} cm は実際には何 m ですか。`,`${a*b*10} m`,`実際は ${a*b*1000} cm。100 cm ＝ 1 m。`);});
put('e6data',r=>{const p=count(r,2,6),a=count(r,6,11),b=count(r,2,5),c=12-b;return item('表は記録ごとの人数です。最頻値（いちばん人数が多い記録）を求めましょう。',`${a+p} m`,`人数の最大は ${c} 人で、記録は ${a+p} m。`,table(['記録（m）',a,a+p,a+2*p],[['人数',b,c,b+1]]));},
 r=>{const a=count(r,2,8),b=count(r,2,8),c=count(r,2,8);return item(`次の5人の記録の中央値を求めましょう。`,a+b,`小さい順に並べると3番目は ${a+b}。`,table(['人','A','B','C','D','E'],[['記録',a+b+c,a,a+2*b+c,a+b,a+1]]));});
put('e6rel',r=>{const a=count(r,2,7),b=count(r,3,8),c=count(r,3,8);return item('x と y が反比例しています。表の □ に入る数を求めましょう。',a,`x と y の積は ${a*b*c}。これを ${b*c} でわります。`,table(['x',b,b*c],[['y',a*c,'□']]));},
 r=>{const a=count(r,2,12),b=count(r,6,17);return item(`y が x に比例し、x ＝ 3 のとき y ＝ ${3*a} です。x ＝ ${b} のとき y を求めましょう。`,a*b,`x が1増えるごとに y が ${a} 増えるので、y ＝ ${a} × x。`);});
put('e6story',r=>{const a=count(r,60,98),b=count(r,4,18);return item(`毎分 ${a} m の速さで ${b} 分歩きました。進んだ道のりを求めましょう。`,`${a*b} m`,`道のり＝速さ×時間。`);},
 r=>{const a=count(r,14,27),b=count(r,6,14);return item(`${a*b} km を ${b} 時間で走りました。時速を求めましょう。`,`時速 ${a} km`,`${a*b}÷${b}＝${a}。`);});

put('e6count',r=>{const a=count(r,4,10),b=count(r,3,7);return item(`くじに赤いカードが ${a} 種類、青いカードが ${b} 種類あります。それぞれから1種類ずつ選ぶ組み合わせは何通りですか。`,`${a*b}通り`,`赤の1種類ごとに青の選び方が ${b} 通りあるので、${a}×${b}。`);},
 r=>{const a=count(r,4,9);return item(`${a} 種類の色から、ちがう2色を選ぶ方法は何通りですか。選ぶ順番は区別しません。`,`${a*(a-1)/2}通り`,`順番を区別すると ${a}×${a-1} 通り。どの2色も順序を変えて2回数えているので、2でわります。`);});
put('m1number',r=>{const a=count(r,2,17),b=count(r,2,13),c=count(r,2,17);return calc(`(−${a}) ＋ ${b} − ${c}`,mathMinus(-a+b-c),`${a+c} を引くことと ${b} を足すことを合わせます。`);},
 r=>{const a=count(r,2,8),b=count(r,2,7);return calc(`(−${a})<sup>2</sup> ÷ (−${b})`,frac(-a*a,b),`平方は正なので、負の数で割ると答えは負です。`);},
 r=>{const a=count(r,2,9),b=count(r,2,9),c=count(r,2,9);return calc(`−${a} × (−${b}) − ${c}`,a*b-c,`負の数どうしの積は正。積 ${a*b} から ${c} を引きます。`);},
 r=>{const a=count(r,2,11),b=count(r,2,13),c=count(r,2,11);return calc(`−${a} − (−${b}) ＋ ${c}`,mathMinus(-a+b+c),`負の数を引くことは、その反対の正の数を加えることです。`);});
put('m1expr',r=>{const a=count(r,2,9),b=count(r,2,8),c=count(r,2,9);return item(`${a}(x − ${b}) ＋ ${c}x を簡単にしなさい。`,linear(a+c,-a*b),`分配法則で ${a}x − ${a*b}。同類項をまとめます。`);},
 r=>{const a=count(r,2,9),b=count(r,2,7);return item(`x ＝ −${b} のとき、${a}x ＋ x<sup>2</sup> の値を求めなさい。`,mathMinus(-a*b+b*b),`x に −${b} を代入して −${a*b} ＋ ${b*b}。`);});
put('m1eq',r=>{const a=count(r,2,9),b=count(r,2,9),x=r.pick([-8,-6,-4,-2,2,4,6,8]);return item(`方程式 ${linear(a,b)} ＝ ${mathMinus(a*x+b)} を解きなさい。`,`x ＝ ${mathMinus(x)}`,`両辺から ${b} を引くと ${a}x ＝ ${mathMinus(a*x)}。両辺を ${a} で割ります。`);},
 r=>{const a=count(r,2,7),b=count(r,1,9),x=count(r,2,12);return item(`方程式 (x ＋ ${b}) ÷ ${a} ＝ ${x} を解きなさい。`,`x ＝ ${a*x-b}`,`両辺に ${a} をかけ、両辺から ${b} を引きます。`);});
put('m1prop',r=>{const a=r.pick([-4,-3,2,3,4]),x=count(r,2,9);return item(`y は x に比例し、x ＝ 2 のとき y ＝ ${mathMinus(2*a)} です。x ＝ ${x} のときの y を求めなさい。`,mathMinus(a*x),`比例定数は ${mathMinus(a)} なので y ＝ ${a===1?'':' '+mathMinus(a)}x。`);},
 r=>{const a=count(r,2,7),b=count(r,2,9);return item(`y は x に反比例し、x ＝ 1 のとき y ＝ ${a*b} です。x ＝ ${a} のときの y を求めなさい。`,b,`xy ＝ ${a*b} が一定。`);});
put('m1space',r=>{const a=count(r,2,8),b=count(r,4,11);return item(`底面の半径 ${a} cm、高さ ${b} cm の円すいの体積を求めなさい。`,`${frac(a*a*b,3)}π cm³`,`底面積は ${a*a}π cm²。底面積×高さ÷3です。`);},
 r=>{const a=count(r,2,8),b=count(r,2,9);return item(`底面の半径 ${a} cm、高さ ${b} cm の円柱の表面積を求めなさい。`,`${2*a*(a+b)}π cm²`,`底面2枚で ${2*a*a}π cm²。側面積は円周×高さで ${2*a*b}π cm²。`);});
put('m1data',r=>{const a=count(r,4,19),b=count(r,2,8),xs=r.shuffle([a-b,a,a+2,a+3,a+5]);return item(`次のデータの中央値を求めなさい。 ${list(xs)}`,a+2,`並べ替えて中央の3番目を読みます。`);},
 r=>{const a=count(r,2,8),b=count(r,2,8),c=count(r,2,8);return item('10点以上20点未満の階級の相対度数を分数で求めなさい。',frac(b,a+b+c),`この階級の度数 ${b} を、度数の合計 ${a+b+c} で割ります。`,table(['階級（点）','0以上10未満','10以上20未満','20以上30未満'],[['度数',a,b,c]]));});
put('m1story',r=>{const a=count(r,80,180),b=count(r,4,9),c=count(r,10,79);return item(`1冊 ${a} 円のノートを数冊と、${c} 円の消しゴムを1個購入し、${a*b+c} 円を支払いました。ノートは何冊買いましたか。`,`${b}冊`,`冊数を x とすると ${a}x ＋ ${c} ＝ ${a*b+c}。`);},
 r=>{const a=count(r,3,12),b=count(r,4,11);return item(`連続する2つの整数の和が ${2*(a*b)+1} です。2つの整数を求めなさい。`,list([a*b,a*b+1]),`小さい方を x とすると x ＋ (x＋1) ＝ ${2*a*b+1}。`);});
put('construct',r=>{const i=r.int(0,2),d=count(r,0,24),hi=count(r,26,50);const a=[30,85],b=[125+d,85],c=[84,hi];
 const base=line(...a,...b)+circle(...a,2,'black')+circle(...b,2,'black')+label(a[0],103,'A')+label(b[0],103,'B')+(i?line(...a,...c)+circle(...c,2,'black')+label(c[0]+10,c[1]-5,'C'):'');
 const drawing=fig('作図用の線と点',base,177,111);
 const theta=Math.atan2(c[1]-a[1],c[0]-a[0])/2;
 const mid=(a[0]+b[0])/2;
 const answerMark=i===0?line(mid,12,mid,99,'stroke-width="2.3"'):i===1?
   line(...a,a[0]+118*Math.cos(theta),a[1]+118*Math.sin(theta),'stroke-width="2.3"'):line(c[0],c[1],c[0],100,'stroke-width="2.3"');
 const solutionFigure=fig('太線は作図の完成線',base+answerMark,177,111);
 const prompts=['線分ABの垂直二等分線を作図しなさい。','∠BACの二等分線を作図しなさい。','点Cを通る直線ABの垂線を作図しなさい。'];
 const solutions=['A・Bを中心に、ABの半分より大きい同じ半径で円弧を描く。2交点を結ぶ。','Aを中心に弧を描き、2辺との交点をP、Qとする。P、Qを中心に同じ半径の弧を描く。角の内側にある交点とAを結ぶ。','Cを中心にABと2点で交わる弧を描く。交点をP、Qとし、線分PQの垂直二等分線を作図する。'];
 return {...item(prompts[i]+' 定規とコンパスを使い、作図の線は残すこと。',i===0?'ABの中点を通り、ABと直角に交わる直線。':i===1?'Aから出て、∠BACを等しい2つに分ける半直線。':'Cを通り、ABと直角に交わる直線。',solutions[i],drawing,'draw'),solutionFigure};});
put('m2expr',r=>{const a=count(r,2,8),b=count(r,2,9),c=count(r,2,9);return item(`${a}x ＋ ${b}y − (x − ${c}y) を簡単にしなさい。`,`${term(a-1,'x')} ＋ ${b+c}y`,`括弧の前が負なので括弧の中の符号を変え、x と y の項をそれぞれまとめます。`);},
 r=>{const a=count(r,2,7),b=count(r,2,5),c=count(r,2,6);return calc(`${a}x<sup>2</sup>y × (−${b}xy<sup>2</sup>) ÷ ${c}xy　（xy ≠ 0）`,`${frac(-a*b,c)} x<sup>2</sup>y<sup>2</sup>`,`係数と文字ごとに計算します。積のあと、x と y を1つずつ約分します。`);});
put('m2eq',r=>{const x=count(r,2,11),y=count(r,2,13),a=count(r,2,6);return item(`連立方程式を解きなさい。<br>x ＋ y ＝ ${x+y}<br>${a}x − y ＝ ${mathMinus(a*x-y)}`,`x ＝ ${x}、y ＝ ${y}`,`2式を加えると ${a+1}x ＝ ${(a+1)*x}。x を最初の式に代入して y を求めます。`);},
 r=>{const x=count(r,2,9),y=count(r,3,11),a=count(r,2,9);return item(`連立方程式を解きなさい。<br>x − y ＝ ${mathMinus(x-y)}<br>${a}x ＋ y ＝ ${a*x+y}`,`x ＝ ${x}、y ＝ ${y}`,`2式を加えて y を消去すると ${a+1}x ＝ ${(a+1)*x}。`);});
put('m2linear',r=>{const a=r.pick([-3,-2,-1,1,2,3]),b=r.int(-4,4),x=count(r,2,5);return item(`一次関数 y ＝ ${linear(a,b)} について、x ＝ ${x} のときの y を求めなさい。`,mathMinus(a*x+b),`式に x ＝ ${x} を代入します。`);},
 r=>{const a=r.pick([-2,-1,1,2]),b=r.int(-2,2);return item('図の直線を表す一次関数の式を求めなさい。',`y ＝ ${linear(a,b)}`,`切片は ${mathMinus(b)}。x が2増えると y は ${mathMinus(2*a)} 変わるので、傾きは ${mathMinus(a)}。`,axis([[0,b,'A',12,14],[2,2*a+b,'B',13,-5]],[[-2,-2*a+b,2,2*a+b]]));},
 r=>{const a=r.pick([-3,-2,1,2,3]),b=count(r,1,4);return item(`2点 ${coord(1,a+b)}、${coord(3,3*a+b)} を通る直線の式を求めなさい。`,`y ＝ ${linear(a,b)}`,`傾きは y の変化量を x の変化量2で割って ${mathMinus(a)}。1点を代入すると切片は ${b}。`);});
put('m2angle',r=>{const a=count(r,22,68),b=count(r,25,65);return item(`三角形の2つの内角が ${a}°、${b}° のとき、残りの内角を求めなさい。`,`${180-a-b}°`,`三角形の内角の和は180°。`,fig('三角形の3つの角',poly('21,85 144,85 103,15')+label(43,80,a+'°')+label(122,80,b+'°')+label(101,39,'x'),175,101));},
 r=>{const a=count(r,5,13);return item(`正${a}角形の1つの内角を求めなさい。`,`${frac(180*(a-2),a)}°`,`内角の和は (${a} − 2) × 180°。これを ${a} で割ります。`);});
put('m2prob',r=>{const a=count(r,2,10),b=count(r,2,10),c=count(r,2,10);return item(`袋に赤玉 ${a} 個、青玉 ${b} 個、白玉 ${c} 個がある。どの玉も同様に確からしく出るとき、1個取り出して白玉でない確率を求めなさい。`,frac(a+b,a+b+c),`白玉でない場合の数は ${a+b}。全体は ${a+b+c}。`);},
 r=>{const a=count(r,3,11),b=count(r,2,10);return item(`同様に確からしい赤玉 ${a} 個、青玉 ${b} 個から続けて2個を取り出す。取り出した玉を戻さないとき、2個とも赤玉である確率を求めなさい。`,frac(a*(a-1),(a+b)*(a+b-1)),`1回目は ${frac(a,a+b)}、赤玉を引いた後の2回目は ${frac(a-1,a+b-1)}。この積です。`);});
put('m2data',r=>{const a=count(r,12,28),b=count(r,3,7);return item('表の五数要約から四分位範囲を求めなさい。',b+6,`第3四分位数 ${a+b+6} から第1四分位数 ${a} を引きます。`,table(['最小値','第1四分位数','中央値','第3四分位数','最大値'],[[a-3,a,a+b,a+b+6,a+b+11]]));},
 r=>{const a=count(r,12,29),b=count(r,2,7),c=count(r,3,8);return item(`データ ${list([a-1,a,a+b,a+b+1,a+b+c,a+b+c+1,a+b+c+2,a+b+c+3])} の第1四分位数を求めなさい。`,a+b/2,`下位4個の中央2個 ${a} と ${a+b} の平均です。`);});
put('congruence',r=>{const a=count(r,5,12),b=count(r,4,11),s=r.int(0,1);const points=s?'AとD':'BとE';
 const figs=fig('2つの三角形',poly('23,82 112,82 48,25')+poly('152,82 241,82 177,25')+label(15,99,'A')+label(115,101,'B')+label(48,20,'C')+label(148,99,'D')+label(242,101,'E')+label(177,20,'F'),262,109);
 return item(`図の△ABCと△DEFで、AB ＝ DE ＝ ${a} cm。${s?`AC ＝ DF ＝ ${b} cm、∠BAC ＝ ∠EDF`:`BC ＝ EF ＝ ${b} cm、∠ABC ＝ ∠DEF`} である。△ABC ≡ △DEF を証明しなさい。`,'△ABC ≡ △DEF',`AB＝DE、${s?'AC＝DF':'BC＝EF'}、その間の ${points} の角が等しい。2組の辺とその間の角がそれぞれ等しいので合同です。`,figs,'long');});
put('m3expand',r=>{const a=count(r,2,12),b=count(r,2,9);return item(`${factors(a,-b)} を展開しなさい。`,quad(1,b-a,-a*b),`xの係数は ${b} − ${a}、定数項は (−${a}) × ${b}。`);},
 r=>{const a=count(r,2,11);return item(`(x ＋ ${a})<sup>2</sup> を展開しなさい。`,quad(1,2*a,a*a),`(x＋a)²＝x²＋2ax＋a²。`);});
put('m3factor',r=>{const a=count(r,2,13),b=count(r,2,12);return item(`${quad(1,-a-b,a*b)} を因数分解しなさい。`,factors(a,b),`積が ${a*b}、和が −${a+b} になる2数は −${a} と −${b}。`);},
 r=>{const a=count(r,2,15);return item(`x<sup>2</sup> − ${a*a} を因数分解しなさい。`,factors(a,-a),`平方の差の公式 a²−b²＝(a−b)(a＋b) を使います。`);});
put('m3root',r=>{const a=count(r,2,8),b=r.pick([2,3,5,6,7]);return calc(rootOf(a*a*b),`${a}${rootOf(b)}`,`根号内を平方数 ${a*a} と ${b} の積にします。`);},
 r=>{const a=count(r,2,7),b=count(r,2,6),c=r.pick([2,3,5,6]);return calc(`${rootOf(a*a*c)} ＋ ${rootOf(b*b*c)}`,`${a+b}${rootOf(c)}`,`それぞれの根号を簡単にして、同じ根号の係数を足します。`);});
put('m3eq',r=>{const a=count(r,2,12),b=-count(r,2,12);return item(`2次方程式 ${quad(1,-a-b,a*b)} ＝ 0 を解きなさい。`,`x ＝ ${mathMinus(b)}, ${a}`,`${factors(a,b)} ＝ 0 と因数分解し、各因数を0にします。`);},
 r=>{const a=count(r,2,9),b=r.pick([2,3,5,6,7]);return item(`方程式 x<sup>2</sup> ＝ ${a*a*b} を解きなさい。`,`x ＝ ±${a}${rootOf(b)}`,`正負2つの平方根を求め、根号を簡単にします。`);});
put('m3quad',r=>{const a=r.pick([-3,-2,-1,1,2,3]),b=count(r,2,5);return item(`y ＝ ${term(a,'x<sup>2</sup>')} で x が1から ${b} まで増加するとき、変化の割合を求めなさい。`,mathMinus(a*(b+1)),`y の差 ${mathMinus(a*(b*b-1))} を x の差 ${b-1} で割ります。`);},
 r=>{const a=r.pick([-3,-2,1,2,3]),b=count(r,2,6);return item(`y ＝ ax<sup>2</sup> のグラフが点 ${coord(b,a*b*b)} を通る。a を求めなさい。`,mathMinus(a),`点の座標を代入し、${b*b}a ＝ ${mathMinus(a*b*b)} を解きます。`);});
put('m3geom',r=>{const a=count(r,2,8);const triple=r.pick([[3,4,5],[5,12,13],[8,15,17]]);const [x,y,z]=triple.map(n=>n*a);return item(`直角をはさむ2辺が ${x} cm、${y} cm のとき、斜辺の長さを求めなさい。`,`${z} cm`,`三平方の定理より c²＝${x}²＋${y}²＝${z*z}。`,fig('直角三角形',poly('30,84 162,84 30,18')+poly('30,72 42,72 42,84')+label(98,106,x+' cm')+label(17,52,y+' cm','transform="rotate(-90 17 52)"'),190,113));},
 r=>{const a=count(r,4,18),b=count(r,3,9),c=count(r,2,5);return item(`相似な2つの三角形の相似比が ${ratio(b,c)} である。比の前の数に対応する三角形の面積が ${a*b*b} cm² のとき、比の後の数に対応する三角形の面積を求めなさい。`,`${a*c*c} cm²`,`面積比は相似比の2乗。${a*b*b} × (${c}/${b})² です。`);},
 r=>{const a=count(r,22,69);return item(`同じ弧に対する円周角が ${a}° のとき、その弧に対する中心角を求めなさい。`,`${2*a}°`,`中心角は同じ弧に対する円周角の2倍。`);});
put('similarity',r=>{const a=count(r,4,9),b=count(r,5,13),k=count(r,2,4);
 const drawing=fig('△ABCと、辺AB・AC上に点D・Eを取った図',poly('91,15 27,103 170,103')+line(62,55,127,55)+label(91,12,'A')+label(19,117,'B')+label(179,117,'C')+label(50,55,'D')+label(140,55,'E'),200,126);
 return { ...item(`△ABCの辺AB、AC上に点D、Eを取り、DE ∥ BC とする。AD ＝ ${a} cm、AB ＝ ${a*k} cm、BC ＝ ${b*k} cm。`,'','',drawing,'long'),
 parts:[part('△ADE ∽ △ABC を証明しなさい。','△ADE ∽ △ABC','∠DAE＝∠BAC は共通。平行線の同位角から ∠ADE＝∠ABC。2組の角がそれぞれ等しい。'),part('DEの長さを求めなさい。',b+' cm',`DE：BC＝AD：AB＝1：${k}。`)]};});
put('sampling',r=>{const a=count(r,2,9),b=count(r,11,31),c=count(r,22,51);return item(`箱から無作為に ${b*10} 個取り出すと、${a*b} 個が赤だった。箱にもともと ${c*b*10} 個入っていたとき、赤い玉の総数を割合から推定しなさい。`,`約 ${a*b*c} 個`,`標本の赤の割合は ${frac(a,10)}。これに総数 ${c*b*10} をかけます。`);},
 r=>{const a=count(r,4,8),b=count(r,3,11),c=count(r,12,29);return item(`池で魚 ${a*b} 匹に印をつけて放した。よく混ざった後、無作為に ${a*c} 匹を捕まえると、印のある魚は ${a} 匹だった。池の魚の総数を推定しなさい。`,`約 ${a*b*c} 匹`,`印ありの割合は標本で 1/${c}。印をつけた ${a*b} 匹が全体の約 1/${c} と考えます。`);});

put('h1poly',r=>{const a=count(r,2,9),b=count(r,1,11);return item(`${quad(1,-a-b,a*b)} を因数分解しなさい。`,factors(a,b),`積が ${a*b}、和が −${a+b} になる2数を探します。`);},
 r=>{const a=count(r,2,8),b=count(r,2,9);return item(`(x − ${a})<sup>2</sup> ＋ ${b}(x − ${a}) を展開しなさい。`,quad(1,b-2*a,a*a-a*b),`2つの項を展開し、x の項と定数項をそれぞれまとめます。`);});
put('h1ineq',r=>{const a=count(r,2,8),b=a+count(r,1,7);return item(`不等式 ${quad(1,-a-b,a*b)} ＜ 0 を解きなさい。`,`${a} ＜ x ＜ ${b}`,`左辺を ${factors(a,b)} と因数分解。積は2つの根の間で負です。`);},
 r=>{const a=count(r,2,9),b=count(r,1,12);return item(`不等式 ${linear(-a,b)} ≧ ${b+a*a} を解きなさい。`,`x ≦ −${a}`,`両辺から ${b} を引いて −${a} で割ると不等号の向きが逆になります。`);});
put('h1graph',r=>{const a=r.pick([-3,-2,-1,1,2,3]),b=r.int(-5,5),c=r.int(-6,6);return item(`放物線 y ＝ ${quad(a,-2*a*b,a*b*b+c)} の頂点を求めなさい。`,coord(b,c),`${term(a,'(x '+signed(-b)+')²')} ${signed(c)} と平方完成します。`);},
 r=>{const a=count(r,1,5),b=count(r,2,7);return item(`関数 y ＝ ${quad(-a,2*a*b,-a*b*b+5)} の最大値と、そのときの x を求めなさい。`,`最大値 5、x ＝ ${b}`,`平方完成すると −${a}(x−${b})²＋5。平方の項が0で最大。`);});
put('h1trig',r=>{const tri=r.pick([[3,4,5],[5,12,13],[8,15,17]]);const i=r.int(0,1),k=count(r,2,6),a=tri[i]*k,c=tri[2]*k;
 return item(`直角三角形で、鋭角 θ の向かいの辺が ${a}、斜辺が ${c} のとき、sin θ と cos θ を求めなさい。`,`sin θ ＝ ${frac(a,c)}、cos θ ＝ ${frac(tri[1-i]*k,c)}`,`三平方の定理で残りの辺は ${tri[1-i]*k}。各辺を斜辺で割ります。`);},
 r=>{const a=count(r,3,11),b=count(r,3,11);return item(`2辺が ${a} cm と ${b} cm、その間の角が30°の三角形の面積を求めなさい。`,`${frac(a*b,4)} cm²`,`面積は ½×${a}×${b}×sin 30°。sin 30°＝½。`);},
 r=>{const a=count(r,2,9),b=count(r,2,9);return item(`2辺が ${a}、${b} で間の角が120°のとき、その向かいの辺の長さを求めなさい。根号の形でよい。`,rootOf(a*a+b*b+a*b),`余弦定理。cos 120°＝−½ なので、辺の平方は ${a*a}＋${b*b}＋${a*b}。`);});
put('h1count',r=>{const n=count(r,5,12),k=count(r,2,4);return item(`${n} 人から役割を区別せずに ${k} 人選ぶ方法は何通りか。`,`${choose(n,k)}通り`,`${n} 人から ${k} 人を選ぶ組合せ。順を区別した数を ${k}! で割ります。`);},
 r=>{const a=count(r,3,8),b=count(r,3,8),k=count(r,2,3);return item(`赤い球 ${a} 個と青い球 ${b} 個を区別できるものとし、同様に確からしく同時に ${k} 個を選ぶ。すべて赤い確率を求めなさい。`,frac(choose(a,k),choose(a+b,k)),`全体は ${choose(a+b,k)} 通り。赤だけの場合は ${choose(a,k)} 通り。`);});
put('h1stats',r=>{const a=count(r,12,39),b=count(r,2,7);return item(`3つの値 ${list([a-b,a,a+b])} のデータの分散を求めなさい。`,frac(2*b*b,3),`平均は ${a}。偏差の平方は ${b*b}、0、${b*b}。その平均を求めます。`);},
 r=>{const a=count(r,2,7),b=count(r,3,9),c=count(r,2,6);return item(`データの分散が ${a} である。各値を ${b} 倍して ${c} を加えたデータの分散を求めなさい。`,a*b*b,`加えた定数は偏差に影響しません。偏差の平方は ${b*b} 倍です。`);});
put('h1integer',r=>{const a=count(r,2,9),b=count(r,2,11),c=count(r,1,a-1);return item(`${a*b+c} を ${a} で割ったときの余りを求めなさい。`,c,`${a*b+c}＝${a}×${b}＋${c}。`);},
 r=>{const a=count(r,2,10),b=count(r,3,9);return item(`${a*(b+1)} と ${a*b} の最大公約数をユークリッドの互除法で求めなさい。`,a,`最初の余りは ${a}。次に ${a*b} を ${a} で割ると余りは0。`);});
put('h1case',r=>{const a=count(r,3,8),b=count(r,4,9),c=count(r,4,9);return { ...item(`縦 ${a} m、横 ${b} m の長方形の花壇の外周に、外側へ幅 x m の通路をつくる。通路の幅は4辺で等しい。`,'','','','long'),
 parts:[part('通路だけの面積を x の式で表しなさい。',quad(4,2*(a+b),0)+' m²',`外側の面積 (${a}＋2x)(${b}＋2x) から花壇の面積 ${a*b} を引きます。`),part(`通路の面積が ${4*c*c+2*(a+b)*c} m² になる幅を求めなさい。`,c+' m',`面積の式に代入して整理すると (x−${c})(4x＋${4*c+2*(a+b)})＝0。幅は正なので x＝${c}。`)]};});

put('h2log',r=>{const a=count(r,2,6),b=count(r,2,5),c=count(r,1,4);return calc(`log<sub>${a}</sub> ${a**b} ＋ log<sub>${a}</sub> ${a**c}`,b+c,`それぞれ ${b} と ${c} です。`);},
 r=>{const a=count(r,2,5),b=count(r,1,5);return item(`方程式 log<sub>${a}</sub>(x ＋ ${b}) ＝ 3 を解きなさい。`,`x ＝ ${a**3-b}`,`定義より x＋${b}＝${a}³。真数が正であることも満たします。`);});
put('h2trig',r=>{const a=r.pick([30,45,60]);return item(`0° ≦ θ ＜ 360° で cos θ ＝ cos ${a}° を満たすすべての θ を求めなさい。`,`${a}°、${360-a}°`,`単位円で x 座標が等しい2点は x 軸について対称。`);},
 r=>{const a=r.pick([30,45,60]);return item(`0° ≦ θ ＜ 360° で sin θ ＝ sin ${a}° を満たすすべての θ を求めなさい。`,`${a}°、${180-a}°`,`単位円で y 座標が等しい2点は y 軸について対称。`);});
put('h2diff',r=>{const a=count(r,1,7),b=count(r,2,9),c=count(r,2,14);return item(`関数 f(x) ＝ ${term(a,'x³')} − ${b}x² ＋ ${c} の導関数を求めなさい。`,quad(3*a,-2*b,0),`各項を微分します。定数項の導関数は0。`);},
 r=>{const a=count(r,2,8),b=count(r,1,7),x=count(r,1,6);return item(`曲線 y ＝ ${quad(a,b,0)} の x ＝ ${x} における接線の傾きを求めなさい。`,2*a*x+b,`y′ ＝ ${linear(2*a,b)} に x ＝ ${x} を代入します。`);});
put('h2int',r=>{const a=count(r,1,6),b=count(r,2,7);return item(`定積分 ∫<sub>0</sub><sup>${b}</sup> ${3*a}x² dx を求めなさい。`,a*b**3,`原始関数 ${term(a,'x³')} の上端と下端での値の差。`);},
 r=>{const a=count(r,2,8),b=count(r,1,7);return item(`定積分 ∫<sub>0</sub><sup>${b}</sup> (${linear(2*a,3)}) dx を求めなさい。`,a*b*b+3*b,`原始関数は ${quad(a,3,0)}。`);});
put('h2seq',r=>{const a=count(r,2,12),b=count(r,2,7),n=count(r,5,13);return item(`初項 ${a}、公差 ${b} の等差数列の初項から第 ${n} 項までの和を求めなさい。`,n*(2*a+(n-1)*b)/2,`末項は ${a+(n-1)*b}。項数×(初項＋末項)÷2。`);},
 r=>{const a=count(r,2,8),b=count(r,2,4),n=count(r,4,8);return item(`初項 ${a}、公比 ${b} の等比数列の第 ${n} 項を求めなさい。`,a*b**(n-1),`初項に公比を ${n-1} 回かけます。`);});
put('h2coord',r=>{const a=count(r,2,8),b=r.int(-7,7),c=count(r,2,9);return item(`点 ${coord(a,b)} を中心に、半径 ${c} の円の方程式を求めなさい。`,`(x ${signed(-a)})² ＋ ${b?'(y '+signed(-b)+')²':'y²'} ＝ ${c*c}`,`中心からの距離の平方が ${c*c} になる点を表します。`);},
 r=>{const a=count(r,2,7),b=count(r,2,9),c=count(r,2,5);return item(`点 ${coord(a,b)} と点 ${coord(a+3*c,b-4*c)} の距離を求めなさい。`,5*c,`座標の差が ${3*c} と −${4*c}。三平方の定理を使います。`);});
put('h2complex',r=>{const a=count(r,2,8),b=count(r,2,9),c=count(r,1,7);return calc(`(${a} ＋ ${b}i)(${a} − ${c}i)`,`${a*a+b*c}${b===c?'':' '+signed(a*(b-c))+'i'}`,`展開し、i²＝−1 を使って実部と虚部をまとめます。`);},
 r=>{const a=count(r,2,7),b=count(r,2,8);return item(`複素数の範囲で x² − ${2*a}x ＋ ${a*a+b*b} ＝ 0 の解を求めなさい。`,`x ＝ ${a} ± ${b}i`,`平方完成すると (x−${a})² ＝ −${b*b}。`);});
put('h2bin',r=>{const n=count(r,4,9),k=count(r,1,n-1),a=count(r,2,4);return item(`(x ＋ ${a})<sup>${n}</sup> を展開したとき、x<sup>${k}</sup> の係数を求めなさい。`,choose(n,k)*a**(n-k),`x を選ぶ ${k} 個の因子を ${choose(n,k)} 通りに決め、残りから ${a} を選びます。`);},
 r=>{const a=count(r,3,7),b=count(r,4,8);return item(`n ＝ ${b}、成功確率 1/${a} の二項分布の平均を求めなさい。`,frac(b,a),`二項分布の平均は np。`);});
put('h2area',r=>{const a=count(r,2,7),b=count(r,2,8);return { ...item(`放物線 y ＝ ${quad(-a,a*b,0)} と x 軸で囲まれた部分を考える。`,'','','','long'),parts:[part('放物線と x 軸との交点の x 座標を求めなさい。',`0、${b}`,`ax(${b}−x)＝0 と因数分解。`),part('囲まれた部分の面積を求めなさい。',frac(a*b**3,6),`区間 [0,${b}] で放物線は x 軸以上。原始関数 −${frac(a,3)}x³ ＋ ${frac(a*b,2)}x² の値の差を取ります。`)]};});
put('h3limit',r=>{const a=count(r,2,13),b=count(r,2,8);return item(`極限 lim<sub>x→0</sub> sin(${a}x)/(${b}x) を求めなさい。`,frac(a,b),`sin(${a}x)/(${a}x) → 1。`);},
 r=>{const a=count(r,2,8),b=count(r,2,8);return item(`極限 lim<sub>x→∞</sub> (${a}x² ＋ 1)/(${b}x² ＋ x) を求めなさい。`,frac(a,b),`分母・分子を x² で割ります。`);});
put('h3diff',r=>{const a=count(r,2,8),b=count(r,1,8);return item(`y ＝ e<sup>${a}x</sup> sin(${b}x) を微分しなさい。`,`e<sup>${a}x</sup>(${a} sin(${b}x) ＋ ${b} cos(${b}x))`,`積の微分と合成関数の微分法を使います。`);},
 r=>{const a=count(r,2,8),b=count(r,2,9);return item(`y ＝ log(${a}x² ＋ ${b}) を微分しなさい。ただし log は自然対数。`,`${2*a}x / (${a}x² ＋ ${b})`,`中身の導関数を中身で割ります。`);});
put('h3int',r=>{const a=count(r,2,8);return item(`定積分 ∫<sub>0</sub><sup>π/2</sup> ${a} sin x cos x dx を求めなさい。`,frac(a,2),`u＝sin x と置換すると ${a}∫<sub>0</sub><sup>1</sup> u du。`);},
 r=>{const a=count(r,2,6),b=count(r,2,5);return item(`定積分 ∫<sub>1</sub><sup>${b}</sup> ${a}/x dx を求めなさい。`,`${a} log ${b}`,`x＞0 で原始関数は ${a} log x（自然対数）です。`);},
 r=>{const a=count(r,2,7);return item(`定積分 ∫<sub>0</sub><sup>1</sup> ${a}xe<sup>x</sup> dx を求めなさい。`,a,`部分積分すると原始関数は ${a}(x−1)e<sup>x</sup>。上端は0、下端は −${a}。`);});
put('h3vector',r=>{const a=count(r,2,7),b=count(r,2,9),c=count(r,1,6),d=count(r,3,8);return item(`ベクトル u ＝ (${a}, ${b}, −${c})、v ＝ (${d}, −1, 2) の内積を求めなさい。`,mathMinus(a*d-b-2*c),`対応する成分をかけ、その和を取ります。`);},
 r=>{const a=count(r,2,7),b=count(r,2,8),c=count(r,1,5);return item(`2点 A${coord(a,b)}、B${coord(a+3*c,b+6*c)} について、線分ABを1：2に内分する点を求めなさい。`,coord(a+c,b+2*c),`AからベクトルABの3分の1だけ進んだ点です。`);});
put('h3polar',r=>{const a=count(r,2,8),i=r.pick([1,2,3]);const angles=['','π/6','π/4','π/3'];const xs=['',`${frac(a,2)}${rootOf(3)}`,`${frac(a,2)}${rootOf(2)}`,frac(a,2)],ys=['',frac(a,2),`${frac(a,2)}${rootOf(2)}`,`${frac(a,2)}${rootOf(3)}`];return item(`極座標 (r, θ) ＝ (${a}, ${angles[i]}) の点を直交座標 (x, y) で表しなさい。`,`(${xs[i]}, ${ys[i]})`,`x＝r cos θ、y＝r sin θ を使います。`);},
 r=>{const a=count(r,2,9),b=r.pick([1,2,3]);return item(`z ＝ ${a}(cos(π/${2*b}) ＋ i sin(π/${2*b})) のとき、z<sup>${2*b}</sup> を求めなさい。`,mathMinus(-(a**(2*b))),`ド・モアブルの定理より、偏角はπ、絶対値は ${power(a,2*b)}。`);});
put('h3conic',r=>{const a=count(r,3,8),b=count(r,1,a-1);return item(`楕円 x²/${a*a} ＋ y²/${b*b} ＝ 1 の2つの焦点の座標を求めなさい。`,`(±${rootOf(a*a-b*b)}, 0)`,`長軸が x 軸なので、原点から各焦点までの距離は √(a²−b²)。`);},
 r=>{const a=count(r,2,8),b=count(r,1,7);return item(`双曲線 x²/${a*a} − y²/${b*b} ＝ 1 の漸近線を求めなさい。`,`y ＝ ±${frac(b,a)}x`,`左辺を0と置いて因数分解します。`);});
put('h3volume',r=>{const a=count(r,2,8),b=count(r,1,7);return { ...item(`曲線 y ＝ ${a}x と直線 x ＝ ${b}、x 軸で囲まれる部分を、x 軸のまわりに1回転させる。`,'','','','long'),parts:[part('x における断面積を式で表しなさい。',`${a*a}πx²`,`断面は半径 ${a}x の円。`),part('回転体の体積を求めなさい。',`${frac(a*a*b**3,3)}π`,`断面積を x＝0 から x＝${b} まで積分します。`)]};});
put('h3series',r=>{const a=count(r,2,8),b=count(r,2,6);return item(`無限級数 Σ<sub>n＝0</sub><sup>∞</sup> ${a} (−1/${b})<sup>n</sup> の和を求めなさい。`,frac(a*b,b+1),`公比の絶対値は1未満なので、和は初項÷(1−公比)。`);},
 r=>{const a=count(r,2,8),b=count(r,3,7);return item(`無限級数 Σ<sub>n＝1</sub><sup>∞</sup> (${a}/${b}<sup>n</sup>) の和を求めなさい。`,frac(a,b-1),`初項は ${frac(a,b)}、公比は 1/${b}。`);});
put('h3optimization',r=>{const a=count(r,2,9),b=count(r,1,8);return { ...item(`x ≧ 0 において f(x) ＝ x<sup>${a}</sup>e<sup>−${b}x</sup> とする。`,'','','','long'),parts:[part('f′(x) を求めなさい。',`x<sup>${a-1}</sup>e<sup>−${b}x</sup>(${a}−${b}x)`,'積の微分法を使い、共通因子をくくります。'),part('最大となる x と、そのときの値を求めなさい。',`x ＝ ${frac(a,b)}、最大値 (${frac(a,b)})<sup>${a}</sup>e<sup>−${a}</sup>`,`正の x では導関数の符号は ${a}−${b}x の符号。f は増加から減少へ変化します。`)]};});

put('uDiff',r=>{const a=count(r,2,7),b=count(r,2,8);return item(`f(x,y) ＝ x<sup>${a}</sup>y² ＋ ${b}xy に対し、混合偏導関数 ∂²f/∂x∂y を求めなさい。`,`${2*a}${power('x',a-1)}y ＋ ${b}`,`まず y で偏微分し、次に x で偏微分します。`);},
 r=>{const a=count(r,2,9),b=count(r,2,8);return item(`f(x,y) ＝ e<sup>${a}x</sup> cos(${b}y) のラプラシアン f<sub>xx</sub> ＋ f<sub>yy</sub> を求めなさい。`,a===b?'0':`${term(a*a-b*b,`e<sup>${a}x</sup> cos(${b}y)`)}`,`x で2回偏微分すると ${a*a}f、y で2回偏微分すると −${b*b}f。`);},
 r=>{const a=count(r,2,8);return item(`a ＝ ${a} とする。x＝0 のまわりで e<sup>ax</sup> のテイラー展開の x³ の係数を求めなさい。`,frac(a**3,6),`3階導関数の x＝0 の値 ${a**3} を 3! で割ります。`);});
put('uInt',r=>{const a=count(r,2,7),b=count(r,2,9);return item(`領域 0 ≦ x ≦ ${a}、0 ≦ y ≦ ${b} 上で xy² を重積分しなさい。`,frac(a*a*b**3,6),`長方形領域なので、∫x dx と ∫y² dy の積です。`);},
 r=>{const a=count(r,2,8);return item(`∫<sub>0</sub><sup>∞</sup> xe<sup>−${a}x</sup> dx を求めなさい。`,frac(1,a*a),`部分積分し、境界で xe<sup>−${a}x</sup>→0。残るのは (1/${a})∫<sub>0</sub><sup>∞</sup>e<sup>−${a}x</sup> dx。`);});
put('uLinear',r=>{const a=count(r,2,7),b=count(r,1,a-1);return item(`実対称行列 A の固有値を2つ求めなさい。`,list([a-b,a+b]),`固有方程式は (${a}−λ)²−${b*b}＝0。`,table(['第1列','第2列'],[[a,b],[b,a]]));},
 r=>{const a=count(r,2,8),b=count(r,2,8),c=count(r,2,8);return item(`次の行列の行列式を求めなさい。`,a*b*c,`上三角行列なので、対角成分の積。`,table(['第1列','第2列','第3列'],[[a,a+b,c],[0,b,b+c],[0,0,c]]));});
put('uOde',r=>{const a=count(r,2,8),b=count(r,2,9);return item(`微分方程式 y′ ＝ −${a}y、初期条件 y(0) ＝ ${b} を満たす解を求めなさい。`,`y ＝ ${b}e<sup>−${a}x</sup>`,`一般解は Ce<sup>−${a}x</sup>。初期条件から C を決定。`);},
 r=>{const a=count(r,2,7),b=count(r,2,9);return item(`y″ ＋ ${a*a}y ＝ 0、y(0)＝0、y′(0)＝${a*b} を満たす解を求めなさい。`,`y ＝ ${b} sin(${a}x)`,`一般解 A cos(${a}x) ＋ B sin(${a}x) に初期条件を入れると A＝0、${a}B＝${a*b}。`);});
put('uStats',r=>{const a=count(r,2,8),b=count(r,3,9);return item(`独立な確率変数 X、Y の分散が ${a}、${b} である。Var(2X−3Y) を求めなさい。`,4*a+9*b,`独立なら共分散は0。係数を2乗して分散にかけます。`);},
 r=>{const a=count(r,2,8),b=count(r,2,6);return item(`ポアソン分布 X ～ Poisson(${a}) に対し、P(X ＝ ${b}) を求めなさい。`,`${frac(a**b,Array.from({length:b},(_,i)=>i+1).reduce((x,y)=>x*y,1))} e<sup>−${a}</sup>`,`確率質量関数 e<sup>−λ</sup>λ<sup>k</sup>/k! に代入します。`);});
put('uComplex',r=>{const a=count(r,2,9),b=count(r,2,9);return item(`f(z) ＝ e<sup>${a}z</sup>/(z−${b}) の z ＝ ${b} における留数を求めなさい。`,`e<sup>${a*b}</sup>`,`単純極なので (z−${b})f(z) の極限。`);},
 r=>{const a=count(r,2,8),b=count(r,2,8);return item(`正向きの円 |z|＝${a+1} に沿う複素積分 ∮ z<sup>${b}</sup>/(z−${a}) dz を求めなさい。`,`${2*a**b}πi`,`円内の単純極 z＝${a} の留数は ${a**b}。2πi をかけます。`);});
put('uDouble',r=>{const a=count(r,2,8),k=count(r,1,5);return { ...item(`領域 D ＝ {(x,y) | x ≧ 0, y ≧ 0, x ＋ y ≦ ${a}} を考える。`,'','','','long'),
 parts:[part('D の面積を求めなさい。',frac(a*a,2),'直角をはさむ2辺の長さが等しい三角形です。'),
 part(`∬<sub>D</sub> ${term(k,'xy')} dxdy を求めなさい。`,frac(k*a**4,24),`内側を y＝0 から ${a}−x まで積分すると (${frac(k,2)})x(${a}−x)²。x＝0 から ${a} まで展開して積分します。`)]};});
put('uEigen',r=>{const a=count(r,2,8),b=count(r,1,a-1);return { ...item(`実対称行列 A を次のように定める。`,'','',table(['第1列','第2列'],[[a,b],[b,a]]),'long'),
 parts:[part('A の固有値と、各固有値に対応する単位固有ベクトルを1つずつ求めなさい。',`λ＝${a+b}： (1,1)/√2、λ＝${a-b}： (1,−1)/√2`,`特性方程式 (${a}−λ)²−${b*b}＝0。各固有空間は対応するベクトルの定数倍で、長さを1にします。符号を反転した単位ベクトルも可。`),
 part('整数 n ≧ 1 に対し、Aⁿ の左上成分を求めなさい。',`((${a+b})ⁿ ＋ (${a-b})ⁿ)/2`,`直交する2本の単位固有ベクトルを列に並べた行列で対角化。各固有空間への射影の左上成分はどちらも 1/2。`)]};});
put('uOptimize',r=>{const a=count(r,2,7),b=count(r,2,7);return { ...item(`単位円 x² ＋ y² ＝ 1 上で f(x,y) ＝ ${a}x ＋ ${b}y を考える。`,'','','','long'),
 parts:[part('ラグランジュの未定乗数法の条件式を立てなさい。',`${a} ＝ 2λx、${b} ＝ 2λy、x²＋y²＝1`,`制約の勾配 (2x,2y) は円上で0でないため、f の勾配と平行になります。`),
 part('最大値と、それをとる点を求めなさい。',`最大値 ${rootOf(a*a+b*b)}、点 (${a},${b})/${rootOf(a*a+b*b)}`,`条件式から λ＝±√(${a*a+b*b})/2。f＝2λなので正の方が最大。コーシー・シュワルツの不等式でも示せます。`)]};});
put('uNum',r=>{const p=r.pick([3,5,7,11,13]),n=count(r,2,8);return item(`合同式 x² ≡ 1 (mod ${p}) の解を ${p} を法としてすべて求め、理由を述べなさい。さらに正の整数 x＜${p*n} で条件を満たす個数を求めなさい。`,`x ≡ 1, ${p-1} (mod ${p})、${2*n} 個`,`素数 ${p} が (x−1)(x＋1) を割るのでどちらかの因数を割ります。0以上 ${p*n} 未満には各剰余類が ${n} 個ずつあり、0は解でありません。`,'','long');},
 r=>{const a=count(r,2,8),b=count(r,2,9);return item(`整数 n を用いて ${a}n(n＋1) がつねに ${2*a} の倍数であることを示せ。さらに 1≦n≦${b} で ${a}n(n＋1) が ${2*a} を超える n の個数を求めよ。`,`${b-1} 個`,`n と n＋1 の片方は偶数なので積は偶数。正の範囲では n＝1 で ${2*a}、n≧2 で ${2*a} より大きくなります。`,'','long');});
put('e2written',r=>{const a=count(r,3,9),b=count(r,2,9);return item(`箱が ${a} つあり、どの箱にもカードが ${b} まいずつ入っています。式と、カードのまい数を書きましょう。`,`式 ${b} × ${a} ＝ ${a*b}、答え ${a*b}まい`,`1つ分のまい数 × 箱の数です。`,'','work');},
 r=>{const a=count(r,36,89),b=count(r,7,29);return item(`画用紙が ${a} まいあります。${b} まい使うと、何まいのこりますか。式と答えを書きましょう。`,`式 ${a} − ${b} ＝ ${a-b}、答え ${a-b}まい`,`はじめの数から使った数をひきます。`,'','work');});
put('e1written',r=>{const a=count(r,4,9),b=count(r,3,8);return item(`いろがみが ${a} まい あります。${b} まい もらうと なんまい ですか。しきと こたえを かきましょう。`,`${a} ＋ ${b} ＝ ${a+b}、${a+b}まい`,`はじめの かずと、もらった かずを たします。`,'','work');},
 r=>{const a=count(r,9,17),b=count(r,2,8);return item(`いろがみが ${a} まい あります。${b} まい つかうと なんまい のこりますか。しきと こたえを かきましょう。`,`${a} − ${b} ＝ ${a-b}、${a-b}まい`,`はじめの かずから、つかった かずを ひきます。`,'','work');});
put('e3written',r=>{const a=count(r,4,9),b=count(r,7,19);return item(`花のたね ${a*b} こを ${a} 人に同じ数ずつ分けます。1人分は何こですか。式と答えを書きましょう。`,`${a*b} ÷ ${a} ＝ ${b}、${b}こ`,`たねの数を人数でわります。`,'','work');},
 r=>{const a=count(r,4,9),b=count(r,7,19);return item(`工作で ${a} 人が色紙を ${b} まいずつ使います。ぜんぶで何まい使いますか。式と答えを書きましょう。`,`${b} × ${a} ＝ ${a*b}、${a*b}まい`,`1人分の数に人数をかけます。`,'','work');});
put('m1graph',r=>{const a=r.pick([-2,-1,1,2,3]);return item(`解答用紙の座標平面に、比例 y ＝ ${term(a,'x')} のグラフをかきなさい。`,`点 O と ${coord(2,2*a)} を通る直線。`,`x ＝ 0 と x ＝ 2 に対応する点を取り、2点を通る直線をかきます。`,axis(),'plot');},
 r=>{const a=r.pick([-2,-1,1,2]),b=count(r,1,3);return item(`点 A${coord(a,b)} と点 B${coord(-a,b)} を座標平面にかき、線分ABの長さを求めなさい。`,`A・Bは指定の位置、長さは ${2*Math.abs(a)}。`,`y 座標が同じなので、長さは x 座標の差の絶対値です。`,axis(),'plot');});
put('m2graph',r=>{const a=r.pick([-2,-1,1,2]),b=r.int(-3,3);return item(`解答用紙の座標平面に、一次関数 y ＝ ${linear(a,b)} のグラフをかきなさい。`,`点 ${coord(0,b)} と ${coord(1,a+b)} を通る直線。`,`切片は ${mathMinus(b)}。x が1増えると y は ${mathMinus(a)} 変わります。`,axis(),'plot');},
 r=>{const a=r.pick([-3,-2,1,2]),b=count(r,1,3);return item(`2点 ${coord(-1,b-a)} と ${coord(1,b+a)} を通る直線を解答用紙にかきなさい。`,`指定2点を通る直線。式は y ＝ ${linear(a,b)}。`,`傾きは ${mathMinus(2*a)}÷2＝${mathMinus(a)}。y 軸との交点は ${coord(0,b)}。`,axis(),'plot');});
put('m3written',r=>{const a=count(r,4,10),b=count(r,2,8);return item(`横が縦より ${b} cm 長い長方形の面積が ${a*(a+b)} cm² である。縦と横の長さを、途中の式も示して求めなさい。`,`縦 ${a} cm、横 ${a+b} cm`,`縦を x cm とすると x(x＋${b})＝${a*(a+b)}。因数分解すると ${factors(a,-a-b)}＝0。長さは正なので x＝${a}。`,'','long');},
 r=>{const a=count(r,3,8),b=count(r,2,5);return item(`相似な2つの図形の相似比は 1：${b}。小さい方の面積は ${a} cm² である。面積比を示して、大きい方の面積を求めなさい。`,`${a*b*b} cm²`,`面積比は相似比の2乗、すなわち 1：${b*b}。よって ${a}×${b*b}＝${a*b*b}。`,'','long');});
put('h2motion',r=>{const a=count(r,2,7),b=count(r,2,6);return { ...item(`時刻 t（0≦t≦${b}）で速度 v(t) ＝ ${a}t(${b}−t) とする。`,'','','','long'),
 parts:[part('速度が最大となる時刻を求めなさい。',`t ＝ ${frac(b,2)}`,`下に開く2次関数で、v(t)＝0 となる t は0と ${b}。頂点はその中点です。`),part('この時間内に進んだ距離を求めなさい。',frac(a*b**3,6),`v(t)≧0 なので、v(t) を0から ${b} まで積分します。`)]};});
put('h2rec',r=>{const a=count(r,2,7),d=count(r,1,6),k=count(r,2,6);return { ...item(`数列 {a<sub>n</sub>} は a<sub>1</sub>＝${a}、a<sub>n＋1</sub>＝${k}a<sub>n</sub>＋${(k-1)*d} を満たす。`,'','','','long'),
 parts:[part(`b<sub>n</sub>＝a<sub>n</sub>＋${d} として、b<sub>n＋1</sub> と b<sub>n</sub> の関係を求めなさい。`,`b<sub>n＋1</sub>＝${k}b<sub>n</sub>`,`漸化式の両辺に ${d} を加え、右辺を因数分解します。`),
 part('a<sub>n</sub> を n の式で表しなさい。',`a<sub>n</sub>＝${a+d}・${k}<sup>n−1</sup>−${d}`,`b<sub>n</sub> は初項 ${a+d}、公比 ${k} の等比数列。`)]};});
put('h2tangent',r=>{const a=count(r,2,6),b=count(r,2,7);return { ...item(`放物線 y＝${a}x² と、x＝${b} におけるその接線 ℓ を考える。`,'','','','long'),
 parts:[part('ℓ の方程式を求めなさい。',`y ＝ ${linear(2*a*b,-a*b*b)}`,`導関数は ${2*a}x なので傾きは ${2*a*b}。点 ${coord(b,a*b*b)} を通る直線にします。`),
 part('放物線、ℓ、y 軸で囲まれる部分の面積を求めなさい。',frac(a*b**3,3),`放物線から接線の高さを引くと ${a}(x−${b})²。0から ${b} まで積分します。`)]};});
put('h2normal',r=>{const a=count(r,2,8),b=count(r,2,7);return { ...item(`独立な試行で1回の成功確率が 1/${a}。試行を ${a*b} 回行い、成功回数を X とする。`,'','','','long'),
 parts:[part('X の期待値と分散を求めなさい。',`期待値 ${b}、分散 ${frac(b*(a-1),a)}`,`二項分布の期待値 np、分散 np(1−p) に代入します。`),
 part('少なくとも1回成功する確率を式で表しなさい。',`1 − (${frac(a-1,a)})<sup>${a*b}</sup>`,`余事象は ${a*b} 回すべてが失敗する場合です。`)]};});
put('h3param',r=>{const a=count(r,2,8),b=count(r,2,7);return { ...item(`媒介変数 t を用いて x＝${a} cos t、y＝${b} sin t（0≦t＜2π）で曲線 C を表す。`,'','','','long'),
 parts:[part('C の x、y による方程式を求めなさい。',`x²/${a*a} ＋ y²/${b*b} ＝ 1`,`cos²t＋sin²t＝1 を使って t を消去します。`),
 part('t＝π/4 における接線の傾きを求めなさい。',frac(-b,a),`dy/dx＝(dy/dt)/(dx/dt)。この t では sin t と cos t が等しい。`)]};});
put('h3plane',r=>{const a=count(r,2,7),b=count(r,2,7),c=count(r,2,7);return { ...item(`座標空間の点 A(${a},0,0)、B(0,${b},0)、C(0,0,${c}) を通る平面 H を考える。`,'','','','long'),
 parts:[part('H の方程式を求めなさい。',`x/${a}＋y/${b}＋z/${c}＝1`,`各軸との切片を指定する式を立て、3点の代入で確かめます。`),
 part('原点 O と3点 A、B、C を頂点とする四面体の体積を求めなさい。',frac(a*b*c,6),`底面△OAB の面積は ${frac(a*b,2)}、高さは ${c}。`)]};});
put('uNormal',r=>{const a=count(r,2,9),b=count(r,2,8),k=r.pick([1,2,3,4,5,6]);
 const cumulative=[500000,691462,841345,933193,977250,993790,998650][k];
 return { ...item(`確率変数 X は平均 ${a}、標準偏差 ${b} の正規分布に従う。巻末の標準正規分布表を使ってよい。`,'','','','long'),
 parts:[part('X を標準化した確率変数 Z を X の式で表しなさい。',`Z＝(X−${a})/${b}`,'平均を引き、標準偏差で割ります。'),
 part(`P(|X−${a}|≦${b*k/2}) を小数第4位まで求めなさい。`,((2*cumulative-1000000)/1000000).toFixed(4),`標準化すると P(−${k/2}≦Z≦${k/2})。対称性より 2Φ(${k/2})−1。表から Φ(${k/2})≈${(cumulative/1000000).toFixed(6)}。`)]};},
 r=>{const a=count(r,5,15),b=count(r,2,7),k=r.pick([2,4,6]);
 const cumulative=[500000,691462,841345,933193,977250,993790,998650][k];
 return item(`確率変数 X は平均 ${a}、標準偏差 ${b} の正規分布に従う。巻末の標準正規分布表を用い、P(X＞${a+b*k/2}) を小数第4位まで求めなさい。標準化の式も示しなさい。`,((1000000-cumulative)/1000000).toFixed(4),`Z＝(X−${a})/${b} と置くと P(X＞${a+b*k/2})＝P(Z＞${k/2})＝1−Φ(${k/2})。表から Φ(${k/2})≈${(cumulative/1000000).toFixed(6)}。`,'','long');});
put('uComplexLong',r=>{const a=count(r,2,7),b=count(r,2,6);return { ...item(`有理関数 f(z)＝1/((z−${a})²(z＋${b})) を考える。`,'','','','long'),
 parts:[part(`z＝${a} における留数を求めなさい。`,frac(-1,(a+b)**2),`(z−${a})²f(z)＝1/(z＋${b}) の導関数を z＝${a} で評価します。`),part(`正向きの円 |z−${a}|＝1 に沿う積分を求めなさい。`,`${frac(-2,(a+b)**2)}πi`,`円内にある極は z＝${a} だけなので、留数に2πiをかけます。`)]};});
put('uJacobian',r=>{const a=count(r,2,8),b=count(r,2,7);return { ...item(`楕円領域 D：x²/${a*a}＋y²/${b*b}≦1 を考える。変換 x＝${a}r cos θ、y＝${b}r sin θ を使う。`,'','','','long'),
 parts:[part('面積要素 dxdy を drdθ によって表しなさい。',`${a*b}r drdθ`,`偏微分で作るヤコビ行列の行列式は ${a*b}r(cos²θ＋sin²θ)。`),part('D 上で x² を積分しなさい。',`${frac(a**3*b,4)}π`,`変換後の積分は ${a**3*b}∫<sub>0</sub><sup>1</sup>r³dr ∫<sub>0</sub><sup>2π</sup>cos²θ dθ。2つの積分は 1/4 と π。`)]};});
put('uOdeLong',r=>{const a=count(r,2,6),b=count(r,2,7);return { ...item(`初期値問題 y″−${2*a}y′＋${a*a}y＝0、y(0)＝${b}、y′(0)＝0 を考える。`,'','','','long'),
 parts:[part('微分方程式の一般解を求めなさい。',`y＝(C₁＋C₂x)e<sup>${a}x</sup>`,`特性方程式 (λ−${a})²＝0 は重根を持ちます。`),part('初期条件を満たす解を求めなさい。',`y＝(${b}−${a*b}x)e<sup>${a}x</sup>`,`y(0)＝C₁ から C₁＝${b}。y′(0)＝C₂＋${a}C₁＝0。`)]};});

// The new templates are used only by SK2. Templates and slot order above remain stable for SK1.
put('g9add',r=>{
  const a=count(r,24,78),b=count(r,16,57);
  return item(`${a} ＋ ${b}`,a+b,`${a} に ${Math.floor(b/10)*10} をたし、次に ${b%10} をたします。`);
});
put('g9sub2',r=>{
  const a=count(r,64,98),b=count(r,25,53);
  return item(`${a} − ${b}`,a-b,`${a} から ${Math.floor(b/10)*10} をひき、次に ${b%10} をひきます。`);
});
put('g9sub3',r=>{
  const a=count(r,514,968),b=count(r,137,493);
  return item(`${a} − ${b}`,a-b,'百、十、一のくらいをそろえてひきます。');
});
put('g9mixed',r=>{
  const a=count(r,143,375),b=count(r,102,265),c=count(r,59,102);
  return item(`${a} ＋ ${b} − ${c}`,a+b-c,`左から順に計算します。${a}＋${b}＝${a+b}。`);
},r=>{
  const a=count(r,302,562),b=count(r,126,288),c=count(r,107,296);
  return item(`${a} − ${b} ＋ ${c}`,a-b+c,`左から順に計算します。${a}−${b}＝${a-b}。`);
});
put('g9times',r=>{
  const a=count(r,2,9),b=count(r,2,9);
  return item(`${a} × ${b}`,a*b,`${a} のだんの ${b} 番目の答えです。`);
});
put('g9times2',r=>{
  const a=count(r,14,36),b=count(r,12,41);
  return item(`${a} × ${b}`,a*b,`${a} × ${Math.floor(b/10)*10} と ${a} × ${b%10} をたします。`);
});
put('g9division',r=>{
  const a=count(r,3,9),b=count(r,3,9);
  return item(`${a*b} ÷ ${a}`,b,`${a} に ${b} をかけると ${a*b} になります。`);
},r=>{
  const a=count(r,3,9),b=count(r,3,9);
  return item(`${a*b} ÷ ${b}`,a,`${b} に ${a} をかけると ${a*b} になります。`);
});
put('g9decimal',r=>{
  const a=count(r,22,74),b=count(r,13,61);
  return item(`${decimal(a)} ＋ ${decimal(b)}`,decimal(a+b),'小数点をそろえ、同じくらいどうしをたします。');
},r=>{
  const a=count(r,44,82),b=count(r,11,43);
  return item(`${decimal(a)} − ${decimal(b)}`,decimal(a-b),'小数点をそろえ、同じくらいどうしをひきます。');
});
put('g9fraction',r=>{
  const d=count(r,4,9),a=count(r,1,d-2),b=count(r,1,d-a-1);
  return item(`${rawFrac(a,d)} ＋ ${rawFrac(b,d)}`,rawFrac(a+b,d),'分母をそのままにして分子をたします。');
},r=>{
  const d=count(r,4,9),a=count(r,2,d-1),b=count(r,1,a-1);
  return item(`${rawFrac(a,d)} − ${rawFrac(b,d)}`,rawFrac(a-b,d),'分母をそのままにして分子をひきます。');
});

const pairedGroups = {
  'g9story': r=>{
    const names=r.pick([['画用紙','まい'],['しおり','まい'],['カード','まい'],['ビーズ','こ']]);
    const [name,unit]=names, a=count(r,3,9),b=count(r,2,7),c=count(r,2,5);
    return {
      intro:`工作クラブで ${name}を使います。小さい箱1つに ${a}${unit} ずつ入っています。`,
      items:[
        item(`小さい箱が ${b}つ あると、全部で何${unit}ですか。`,`${a*b}${unit}`,`1箱の数 ${a} に箱の数 ${b} をかけます。`),
        item(`大きい箱には、小さい箱1つに入っている数の ${c}倍 入っています。大きい箱1つに入っている数を、式と答えで書きましょう。`,`${a*c}${unit}`,`${a} × ${c} ＝ ${a*c}。`,'','work')
      ],
      solutionNote:`何倍を求めるときは、もとにする数に倍の数をかけます。`
    };
  },
  'g9solid': r=>{
    const a=count(r,3,8),b=count(r,a+2,a+7);
    const picture=fig('立体のたてと高さは同じ長さ、横はそれより長い',poly('25,43 115,43 148,20 58,20')+poly('25,43 115,43 115,103 25,103')+poly('115,43 148,20 148,80 115,103')+label(72,117,b+' cm')+label(16,72,a)+label(153,97,a+' cm'),174,124);
    return {
      intro:`下の箱は、横が ${b} cm、たてと高さがどちらも ${a} cm です。`,
      figure:picture,
      items:[
        item(`${a} cm の辺は何本ありますか。`,'8本','たての辺が4本、高さの辺が4本です。'),
        item('正方形の面は何まいありますか。','2まい','たてと高さの辺でできる面が、向かい合って2まいあります。')
      ]
    };
  },
  'g9mass': r=>{
    const a=count(r,13,27),b=count(r,5,10),c=count(r,2,4);
    const objects=r.pick([['かばん','お弁当'],['工作箱','材料'],['箱','本']]);
    return {
      intro:`持ちものの重さをはかりました。空の${objects[0]}は ${decimal(a)} kg、${objects[1]}は ${decimal(b)} kg です。`,
      figure:table(['持ちもの','重さ（kg）'],[[objects[0],decimal(a)],[objects[1],decimal(b)]]),
      items:[
        item('2つを合わせた重さは何 kg ですか。',`${decimal(a+b)} kg`,`${decimal(a)} ＋ ${decimal(b)} ＝ ${decimal(a+b)}。`),
        item(`別に ${decimal(a+c)} kg のにもつがあります。そのにもつの重さは何 g ですか。`,`${100*(a+c)} g`,`1 kg ＝ 1000 g なので、${decimal(a+c)} × 1000。`)
      ]
    };
  },
  'g9tile': r=>{
    const a=count(r,21,64),h=count(r,2,8),v=count(r,2,8);
    const picture=fig('一行目に基準の数とア、二行目にイ、ウ、エがある数の表',
      Array.from({length:6},(_,i)=>{
        const x=10+45*(i%3), y=8+34*Math.floor(i/3);
        return rect(x,y,45,34)+label(x+22,y+22,[a,'ア','', 'イ','ウ','エ'][i]);
      }).join(''),156,83);
    return {
      intro:`下の表では、右のマスへ1つ進むごとに ${h}、下のマスへ1つ進むと ${v} 大きくなります。`,
      figure:picture,
      items:[
        {...item('ア、イに入る数をそれぞれ書きましょう。',`ア ${a+h}、イ ${a+v}`,`アは ${a}＋${h}。イは ${a}＋${v}。`), fields:['ア','イ']},
        {...item('ウ、エに入る数をそれぞれ書きましょう。',`ウ ${a+v+h}、エ ${a+v+2*h}`,`イから右へ1つでウ、右へ2つでエです。`), fields:['ウ','エ']}
      ]
    };
  }
};
put('g9isosceles',r=>{
  const options=r.shuffle([
    {pts:'0,0 40,0 20,40',valid:true},
    {pts:'0,0 40,0 0,40',valid:true},
    {pts:'0,0 60,0 20,40',valid:false},
    {pts:'0,0 60,0 0,40',valid:false}
  ]);
  const markers=['ア','イ','ウ','エ'];
  const diagram=options.map(({pts},i)=>{
    const x=8+78*i,y=22;
    return `<g transform="translate(${x} ${y})">${[0,20,40,60].map(n=>line(n,0,n,40,'stroke-opacity=".24"')).join('')}${[0,20,40].map(n=>line(0,n,60,n,'stroke-opacity=".24"')).join('')}${poly(pts)}${label(30,62,markers[i])}</g>`;
  }).join('');
  const answers=markers.filter((_,i)=>options[i].valid);
  return {...item('方眼の三角形のうち、二等辺三角形を2つ選び、記号で答えましょう。',answers.join('、'),'2つの辺の長さが等しい三角形を選びます。方眼上の横とたての移動が同じ2辺や、左右対称の2辺を比べましょう。',fig('方眼上の4つの三角形',diagram,316,90)),fields:['1つ目','2つ目']};
});
put('g9circle',r=>{
  const d=count(r,4,11);
  return item(`直径が ${2*d} cm の円の中心を O といいます。円の上の点 A、B、C から O までの長さのうち、OA の長さを書きましょう。`,`${d} cm`,'円の中心から円の線までの長さは半径です。半径は直径の半分です。',fig('円周上の3点と中心',circle(55,51,37)+poly('55,14 87,69.5 23,69.5')+line(55,51,55,14)+circle(55,51,2.2,'black')+label(65,54,'O')+label(55,11,'A')+label(91,83,'B')+label(19,83,'C'),110,99));
},r=>{
  const d=count(r,4,11);
  return item(`円の中心 O と円の線の上の点 A をむすぶと、長さが ${d} cm でした。この円の直径は何 cm ですか。`,`${2*d} cm`,'中心と円の線の上の点をむすんだ長さは半径です。直径は半径の2倍です。',fig('円と半径',circle(55,52,37)+line(55,52,92,52)+circle(55,52,2.2,'black')+label(55,68,'O')+label(98,47,'A'),110,99));
});
put('p1trig421',r=>{
  const a=r.pick([2,3,4,5]),b=r.pick([7,8,9]);
  return item(`0＜θ＜π/2、tan θ＝${frac(a,b)} のとき、cos 2θ を求めなさい。`,frac(b*b-a*a,b*b+a*a),'倍角の公式 cos 2θ＝(1−tan²θ)/(1＋tan²θ) に代入します。');
},r=>{
  const a=count(r,2,5),b=count(r,6,10);
  return item(`0＜θ＜π/2、tan θ＝${frac(a,b)} のとき、sin 2θ を求めなさい。`,frac(2*a*b,a*a+b*b),'倍角の公式 sin 2θ＝2 tan θ/(1＋tan²θ) に代入します。');
});
put('p1log421',r=>{
  const a=count(r,3,7),k=count(r,1,4);
  return item(`不等式 log<sub>${a}</sub>(x−${k})≦2 を解きなさい。`,`${k}＜x≦${k+a*a}`,'真数は正です。底が1より大きいので x−係数の範囲へ不等号の向きを保って移します。');
},r=>{
  const a=count(r,2,5),k=count(r,1,6);
  return item(`不等式 log<sub>1/${a}</sub>(x＋${k})＜−2 を解きなさい。`,`x＞${a*a-k}`,'底は0より大きく1より小さいので、x＋定数の不等号は逆向きになります。得られた範囲で真数は正です。');
});
put('uAlgebra2026',r=>{
  const a=count(r,2,5),b=count(r,2,8),n=count(r,5,12)*4+r.pick([0,1,2,3]);
  return item(`多項式 (x−${a})<sup>${n}</sup>＋${b} を (x−${a})²＋1 で割った余りを求めなさい。`,n%2?linear(n%4===1?1:-1,n%4===1?b-a:b+a):(n%4===0?b+1:b-1),`y＝x−${a} と置きます。y²≡−1、y⁴≡1 なので、指数 ${n} を4で割った余り ${n%4} を使います。`);
},r=>{
  const a=count(r,3,8),b=count(r,2,9),n=count(r,3,10)*3+r.pick([0,1,2]);
  const rem=[b+1,linear(1,b-a),linear(-1,b+a-1)][n%3];
  return item(`(x−${a})<sup>${n}</sup>＋${b} を (x−${a})²＋(x−${a})＋1 で割った余りを求めなさい。`,rem,`y＝x−${a} と置くと y³≡1、y²≡−y−1。指数を3で割った余りを用いて1次以下にします。`);
});
put('uPlane2026',r=>{
  const a=count(r,2,8),b=count(r,2,7),c=count(r,1,7);
  return item(`点 P(${a},${b},${c}) から平面 2x−y＋2z＋3＝0 までの距離を求めなさい。`,frac(Math.abs(2*a-b+2*c+3),3),'平面の法線ベクトル (2,−1,2) の長さは3。平面式の左辺にPを代入した値の絶対値を3で割ります。');
},r=>{
  const a=count(r,2,9),b=count(r,2,8),c=count(r,3,9);
  return item(`平面 x＋2y−2z＝${a} と平面 x＋2y−2z＝${a+b+c} の距離を求めなさい。`,frac(b+c,3),'平行面の定数項の差の絶対値を、共通の法線ベクトルの長さ3で割ります。');
});
put('uTaylor2026',r=>{
  const a=count(r,2,7),b=count(r,2,8);
  return item(`e<sup>${a}x</sup>cos(${b}x) のマクローリン展開で x⁴ の係数を求めなさい。`,frac(a**4-6*a*a*b*b+b**4,24),'次数の組 (4,0)、(2,2)、(0,4) の寄与を加えます。');
},r=>{
  const a=count(r,2,8),b=count(r,2,7);
  return item(`e<sup>${a}x</sup>sin(${b}x) のマクローリン展開で x³ の係数を求めなさい。`,frac(3*a*a*b-b**3,6),'次数の組 (2,1) と (0,3) の寄与を加えます。');
});
put('uMatrix2026',r=>{
  const a=count(r,3,8),b=count(r,1,a-1);
  const M=Array.from({length:4},(_,i)=>Array.from({length:4},(_,j)=>i===j?a:b));
  return item('次の4次正方行列の行列式を求めなさい。',(a-b)**3*(a+3*b),`すべての成分が同じベクトルの固有値は ${a+3*b}、成分の和が0の3次元部分空間の固有値は ${a-b}。積が行列式です。`,table(['第1列','第2列','第3列','第4列'],M));
},r=>{
  const a=count(r,2,8),b=count(r,2,9);
  const M=[[a,b,3,2],[b,a+b,3,2],[0,0,a+1,2],[0,0,1,b+1]];
  const value=(a*(a+b)-b*b)*((a+1)*(b+1)-2);
  return item('次の4次正方行列の行列式を求めなさい。',value,'下左ブロックが零なので、左上と右下の2次ブロックの行列式をそれぞれ計算してかけます。',table(['第1列','第2列','第3列','第4列'],M));
});

put('p1complex421',r=>{
  const k=count(r,2,8),i=r.int(0,3);
  const [a,b]=[[k,k],[-k,k],[-k,-k],[k,-k]][i];
  return {...item(`虚数単位を i とし、z＝${linear(b,a,'i')} とします。`,'',''),parts:[
    part('|z| を求めなさい。',`${k}${rootOf(2)}`,'実部と虚部の二乗和の平方根をとります。'),
    part('z の偏角を 0≦θ＜2π の範囲で求めなさい。', ['π/4','3π/4','5π/4','7π/4'][i],'実部・虚部の符号で象限を特定し、絶対値が等しいことを利用します。')
  ]};
});
put('p1conic421',r=>{
  const a=count(r,2,7),b=count(r,2,8),h=count(r,1,6);
  return {...item(`双曲線 (x−${h})²/${a*a}−y²/${b*b}＝1 について、次の問いに答えなさい。`,'',''),parts:[
    part('焦点の座標を求めなさい。',`(${h}±${rootOf(a*a+b*b)}, 0)`,'中心は (h,0)。中心から各焦点までの距離は分母の和の平方根です。'),
    part('2本の漸近線の方程式を求めなさい。',`y＝±${frac(b,a)}(x−${h})`,'双曲線の式の右辺を0として因数分解します。')
  ]};
});
put('p1cubic421',r=>{
  const a=count(r,3,7),b=count(r,2,a-1),n=count(r,2,5);
  return item(`x＝${n}＋∛(${a}＋${b}) とします。x を解にもつ、最高次の係数が1の三次方程式を1つ作り、理由を示しなさい。`,`(x−${n})³−${a+b}＝0`,`x−${n} を3乗すると ${a+b} です。展開した同値な方程式でも正答とします。`,'','long');
},r=>{
  const a=count(r,2,5),b=count(r,2,4),c=count(r,1,6);
  return item(`u＝∛(${a}＋${rootOf(b)})、v＝∛(${a}−${rootOf(b)}) とします。t＝u＋v が満たす三次方程式を1つ作り、理由を示しなさい。`,
    `t³−3∛(${a*a-b})t−${2*a}＝0`,'(u＋v)³＝u³＋v³＋3uv(u＋v) と展開し、u³＋v³ と uv をそれぞれ代入します。','','long');
});
put('p1sum421',r=>{
  const a=count(r,2,7),n=count(r,4,11);
  return item(`和 Σ<sub>k＝1</sub><sup>${n}</sup> ${a}/(k(k＋1)) を求め、導出を示しなさい。`,frac(a*n,n+1),`1/(k(k＋1))＝1/k−1/(k＋1) と分解すると中間項が消え、${a}(1−1/${n+1}) になります。`,'','long');
},r=>{
  const a=count(r,2,6),n=count(r,3,8);
  return item(`和 Σ<sub>k＝1</sub><sup>${n}</sup> k(k＋${a}) を求め、導出を示しなさい。`,n*(n+1)*(2*n+1)/6+a*n*(n+1)/2,'項を k² と k の和に分け、平方和と等差数列の和の公式を使います。','','long');
});
put('p1locus421',r=>{
  const a=count(r,2,8),b=count(r,1,5);
  return item(`複素数 z が |z−${b}|＝${a} を満たしながら動くとき、w＝1/(z−${b}) の軌跡を求め、逆も確かめなさい。`,`原点中心、半径 ${frac(1,a)} の円`,`|w|＝1/|z−${b}|。逆にこの円上の w は0ではなく、z＝${b}＋1/w が元の条件を満たします。`,'','long');
},r=>{
  const a=count(r,2,6),b=count(r,2,8);
  return item(`複素数 z が |z|＝${a} を満たしながら動くとき、w＝(${b}i)z＋1 の軌跡を求め、その理由を示しなさい。`,`中心 1、半径 ${a*b} の円`,`|w−1|＝|${b}i| |z|＝${a*b}。この円の各点は z＝(w−1)/(${b}i) から得られます。`,'','long');
});
put('p1matrix421',r=>{
  const a=count(r,2,8),b=count(r,2,8);
  return {...item('行列 A を次で定めます。小問 (1) は答えだけを書き、小問 (2) は導出を示しなさい。','','',table(['第1列','第2列'],[[a,b],[0,a]]),'long'),parts:[
    {...part('行列 A² を求めなさい。',`[[${a*a}, ${2*a*b}], [0, ${a*a}]]`,'行列の積を成分ごとに計算します。'), mode:'short'},
    part('正の整数 n に対して Aⁿ を求めなさい。',`[[${a}ⁿ, n・${a}ⁿ⁻¹・${b}], [0, ${a}ⁿ]]`,'A を aI＋N と分解します。N²＝0 なので、二項展開で次数0と1の項だけが残ります。')
  ]};
},r=>{
  const a=count(r,3,9),b=count(r,1,a-1);
  return {...item('実対称行列 A を次で定めます。小問 (1) は答えだけを書き、小問 (2) は導出を示しなさい。','','',table(['第1列','第2列'],[[a,b],[b,a]]),'long'),parts:[
    {...part('固有値を2つ求めなさい。',`${a+b}、${a-b}`,'固有方程式の解です。'), mode:'short'},
    part('正の整数 n に対し、Aⁿ の第1行第2列の成分を求めなさい。',`((${a+b})ⁿ−(${a-b})ⁿ)/2`,'固有ベクトル (1,1)、(1,−1) を用いて対角化し、対応する成分を取り出します。')
  ]};
});
put('p1integer421',r=>{
  const a=count(r,3,9),m=count(r,12,24);
  return {...item(`整数の組について考えます。小問 (1) は答えだけを書き、小問 (2) は数え方も示しなさい。`,'','','','long'),parts:[
    {...part(`正の整数 x,y について x＋2y＝${a} を満たす組の個数を求めなさい。`,Math.floor((a-1)/2),'y は1から floor((a−1)/2) まで動けます。'), mode:'short'},
    part(`非負整数 x,y,z で x＋y＋z＝${m} かつ x≧${a} を満たす組の個数を求めなさい。`,choose(m-a+2,2),`x′＝x−${a} に置き換えます。${m-a} 個の同じものを2本の仕切りで3組に分けます。`)
  ]};
});
put('p1arc421',r=>{
  const a=count(r,2,9),b=count(r,1,5);
  return {...item(`0≦t≦π で曲線 C を x＝${a} cos t、y＝${a} sin t＋${b} と定めます。`,'','','','long'),parts:[
    part('C の長さを求めなさい。',`${a}π`,'速さ √((dx/dt)²＋(dy/dt)²) は一定で a。0から π まで積分します。'),
    part(`C と直線 y＝${b} で囲まれる部分を、その直線を軸に1回転してできる立体の体積を求めなさい。`,`${frac(4*a**3,3)}π`,'半径 a の球になります。断面積 π(a²−x²) を −a から a まで積分しても求められます。')
  ]};
});
put('m1electric',r=>{
  const floor=count(r,7,11),a=count(r,2,4),b=count(r,a+1,a+4);
  return item(`エレベーターが ${floor} 階から ${a} 階分下がり、その後 ${b} 階分上がりました。最初の階から見て何階分上がりましたか。`,b-a,`下がった分を負と考えて −${a}＋${b}＝${b-a}。`);
},r=>{
  const floor=count(r,5,8),a=count(r,4,6),b=count(r,1,3);
  return item(`エレベーターが ${floor} 階から ${a} 階分上がり、その後 ${b} 階分下がりました。着いた階を答えなさい。`,`${floor+a-b} 階`,`${floor}＋${a}−${b}＝${floor+a-b}。`);
});
put('m1prism',r=>{
  const a=count(r,3,7),b=count(r,3,8),h=count(r,4,12);
  return item(`底面が直角をはさむ2辺の長さ ${a} cm、${b} cm の直角三角形で、高さ ${h} cm の三角柱の体積を求めなさい。`,`${a*b*h/2} cm³`,`底面積は ${a}×${b}÷2 cm²。これに高さ ${h} cm をかけます。`);
},r=>{
  const n=count(r,4,8);
  return item(`底面が ${n}角形の角柱の頂点、辺、面の個数を答えなさい。`,`頂点 ${2*n}、辺 ${3*n}、面 ${n+2}`,'頂点は上下2枚に、辺は上下2枚と側面のつなぎ目に、面は側面と上下2枚に分けて数えます。');
});
put('e4pattern362',r=>{
  const n=count(r,4,8),a=count(r,2,5);
  return item(`正方形のタイルを並べます。1だん目は ${a} まいで、次のだんになるたびに ${a} まいずつ増えます。${n} だん目は何まいですか。`,`${a*n} まい`,`各だんの枚数は ${a} × (だんの番号) です。`,table(['だん','1','2','3'],[['枚数',a,2*a,3*a]]));
},r=>{
  const a=count(r,4,9),b=count(r,2,5),n=count(r,4,8);
  return item(`数が ${a}、${a+b}、${a+2*b}、… のように、同じきまりで並んでいます。左から ${n} 番目の数を求めましょう。`,a+b*(n-1),`1番目から ${n-1} 回、${b} ずつふえます。`);
});

put('e5prism362',r=>{
  const a=count(r,4,10),b=2*count(r,2,5),h=count(r,3,9);
  return item(`底面が底辺 ${a} cm、高さ ${b} cm の三角形である三角柱があります。三角柱の高さが ${h} cm のとき、体積を求めましょう。`,`${a*b*h/2} cm³`,`三角形の底面積 ${a*b/2} cm² に三角柱の高さ ${h} cm をかけます。`);
},r=>{
  const a=count(r,3,7),b=count(r,2,9);
  return item(`底面積が ${a*b} cm² の角柱があります。体積が ${a*b*b} cm³ になるとき、高さを求めましょう。`,`${b} cm`,`体積を底面積で割ります。`);
});
put('e5net362',r=>{
  const r1=count(r,3,7),r2=count(r,4,9),x=21,y=51,h=32;
  const panels=rect(x,y,30,h)+rect(x+30,y,40,h)+rect(x+70,y,50,h);
  const net=fig('三角柱の側面を開いた図',panels+label(36,101,r1*3+' cm')+label(71,101,r1*4+' cm')+label(116,101,r1*5+' cm')+label(159,70,r2+' cm'),185,114);
  return {...item(`底面が辺の長さ ${3*r1} cm、${4*r1} cm、${5*r1} cm の直角三角形で、高さが ${r2} cm の三角柱です。解答用紙の側面3まいにつながる底面2まいを、形がわかるようにかきましょう。`,
    '同じ直角三角形を、帯の上側と下側に1まいずつ付けた図。',
    'それぞれの三角形の辺の長さを、つなげる長方形の辺の長さとそろえます。図は一例です。',net,'draw'),
    solutionFigure:fig('展開図の一例',panels+poly('51,51 91,51 51,21')+poly('51,83 91,83 51,113'),185,126),
    rubric:'合同な直角三角形を帯の反対側に1面ずつ描き、接する辺の長さが一致していれば可。図の例と違う付け方でも、組み立てられれば可。'
  };
});
put('e6reflect362',r=>{
  const n=count(r,2,3), start=1+r.int(0,1);
  const grid=Array.from({length:9},(_,i)=>line(12+i*15,12,12+i*15,87,'stroke-opacity=".27"')).join('')
    +Array.from({length:6},(_,i)=>line(12,12+i*15,132,12+i*15,'stroke-opacity=".27"')).join('');
  // Put both rectangles on grid edges and keep them away from the symmetry axis.
  const left=rect(12+(4-n)*15,12+start*15,n*15,30,'#ccc');
  const right=rect(72,12+start*15,n*15,30,'#ccc');
  const axisLine=line(72,8,72,91,'stroke-dasharray="4 3"');
  return {...item('点線を対称の軸として、左の図形に線対称になる図形を解答用紙にかきましょう。',
    '点線の右側に、軸からの距離が対応する長方形。','各頂点を対称の軸の反対側へ、軸から同じマス数だけ離してとり、辺を結びます。',fig('線対称の問題の方眼',grid+left+axisLine,150,96),'draw'),
    solutionFigure:fig('線対称の完成例',grid+left+right+axisLine,150,96),
    rubric:'対称の軸をはさんで各頂点が同じ高さ・同じ距離にあること。'
  };
});
put('e4line362',r=>{
  const a=count(r,13,20),b=count(r,2,4),c=count(r,2,4),d=count(r,1,3);
  const vals=[a,a+b,a+b-c,a+b-c+d];
  const ys=vals.map(v=>99-(v-10)*4);
  const chart=Array.from({length:17},(_,i)=>{
    const y=99-i*4;
    return line(30,y,189,y,'stroke-opacity=".25"')+(i%4===0?label(15,y+4,10+i):'');
  }).join('')+line(30,34,30,99)+line(30,99,189,99)
    +ys.map((y,i)=>circle(40+i*43,y,2.6,'black')+label(40+i*43,118,i+1+'時')+(i?line(40+(i-1)*43,ys[i-1],40+i*43,y):'')).join('');
  return item('図の折れ線は気温の変化を表しています。2時から3時に、気温は何度下がりましたか。',`${c} 度`,`2時は ${vals[1]} 度、3時は ${vals[2]} 度。2つの差を求めます。`,fig('1時から4時までの気温の折れ線グラフ',chart,196,126));
});

put('m1fractionReverse',r=>{
  const a=count(r,3,10),b=count(r,2,a-1),x=count(r,6,15);
  return item(`ある数の ${frac(b,a)} が ${b*x} です。ある数を求めなさい。`,a*x,`${b*x} を ${b} で割ると全体の 1/${a}。その値に ${a} をかけます。`);
},r=>{
  const a=count(r,4,10),b=count(r,2,a-1),x=count(r,6,15);
  return item(`ある量のうち ${frac(b,a)} を使うと、${(a-b)*x} g が残りました。もとの量は何 g ですか。`,`${a*x} g`,`残りはもとの ${frac(a-b,a)}。残量を ${a-b} で割ってから ${a} をかけます。`);
});
put('m1scale362',r=>{
  const a=count(r,3,9),b=count(r,2,8);
  return item(`縮尺 1：${a*1000} の地図で2地点の距離が ${b} cm でした。実際の距離を m で求めなさい。`,`${a*b*10} m`,`実際は ${b}×${a*1000} cm。100 cm＝1 m。`);
},r=>{
  const a=count(r,3,7),b=count(r,2,9);
  return item(`縮尺 1：${a*1000} の地図があります。実際に ${a*b*10} m 離れた2地点を、地図では何 cm 離してかきますか。`,`${b} cm`,`実際の距離を cm に直し、${a*1000} で割ります。`);
});
put('m1balance362',r=>{
  const a=count(r,2,7),b=count(r,2,9),c=count(r,2,5);
  return item(`てこの左右で（おもりの重さ）×（支点からの距離）が等しいときにつり合います。左に ${a*c} g のおもりを支点から ${b} cm の位置に置きます。右の支点から ${c*b} cm の位置には何 g を置けばよいですか。`,`${a} g`,`右のおもりを x g とすると ${a*c}×${b}＝${c*b}x。両辺を ${c*b} で割ります。`);
},r=>{
  const a=count(r,3,8),b=count(r,2,7);
  return item(`左右の（おもりの重さ）×（支点からの距離）が等しいとき、てこはつり合います。${a*10} g のおもりを ${b} cm の位置に置きます。右の ${a*5} g のおもりは何 cm の位置に置きますか。`,`${2*b} cm`,'右の重さは左の半分なので、距離は2倍です。');
});

const repeat = (bank,n) => Array.from({length:n},()=>bank);
const S = (...names) => names.flatMap(x=>Array.isArray(x)?repeat(...x):[x]);
const page = (...groups) => groups.map(x=>typeof x==='string'?[x]:x);
const bases = {
 '11-0':[page(S(['e1add',4],['e1sub',4],['e1num',2])), page(S('e1num','e1shape')), page(S('e1shape','e1time')), page(S('e1story','e1num')),page(S('e1story','e1time')),page(S('e1story','e1written'))],
 '10-0':[page(S(['e2add',3],['e2sub',3],['e2mul',4])),page(S('e2num','e2unit')),page(S('e2unit','e2shape')),page(S('e2shape','e2data')),page(S('e2mul','e2story')),page(S('e2story','e2written'))],
 '9-0':[page(S(['e3calc',5],['e3div',3],['e3frac',2])),page(S('e3frac','e3unit')),page(S('e3shape','e3unit')),page(S('e3story','e3shape')),page(S('e3data','e3data')),page(S('e3story','e3written'))],
 '8-0':[page(S(['e4calc',6],['e4dec',4],['e4frac',2])),page(S('e4unit','e4unit','e4dec'),S('e4shape','e4shape')),page(S('e4story','e4story'),S('e4data','e4unit')),page(S('e4frac','e4calc'),S('e4dec','e4story')),page(S('e4shape','e4unit','e4data')),page(S('e4story','e4story!'))],
 '7-0':[page(S(['e4calc',4],['e5dec',4],['e5frac',4])),page(S('e5int','e5int','e5int'),S('e5shape','e5shape')),page(S('e5ratio','e5ratio'),S('e4unit','e5data')),page(S('e5shape','e5shape','e4dec'),S('e5data','e5data')),page(S('e5ratio','e4story')),page(S('e5ratio','e5ratio!'))],
 '6-0':[page(S(['e6frac',5],['e5dec',3])),page(S('e5frac','e5int','e6frac','e6ratio'),S('e6ratio','e6story'),S('e6rel')),page(S('e6shape','e6shape'),S('e6shape','e5shape')),page(S('e6data','e6data','e5data'),S('e6rel','e6rel')),page(S('e6story','e6ratio'),S('e6rel','e6count')),page(S('e6story','e6ratio!'))],
 '5-1':[page(S(['m1number',6])),page(S(['m1number',3],['m1expr',3])),page(S(['m1expr',3],['m1eq',3])),page(S(['m1eq',4])),page(S('m1prop','m1prop','m1space')),page(S('m1space','m1prop'),S('m1data','m1story','m1story'))],
 '4-1':[page(S(['m1number',2],['m2expr',4])),page(S(['m2expr',4],['m2eq',4])),page(S(['m2eq',2],['m2linear',4])),page(S(['m2angle',3],'m2linear')),page(S('m2prob','m2prob','m2data')),page(S('m2data','m2angle','m1space'))],
 '3-1':[page(S(['m3expand',3],['m3root',3])),page(S(['m3factor',6])),page(S(['m3eq',4])),page(S(['m3quad',4],['m3eq',2])),page(S('m3geom','m3geom','m3geom','m2angle')),page(S('m3geom','m2prob','sampling','m2data'))],
 '5-2':[page(S('m1number','m1expr'),S('m1eq','m1prop')),page(S('m1story','m1story'),S('m1prop','m1graph')),page(S('m1space','m1space','m1space')),page(S('m1data','m1data','m1data'),S('m1expr','m1eq')),page(S('m1story!','m1prop!')),page(S('construct','m1space!'))],
 '4-2':[page(S('m2expr','m2eq'),S('m2linear','m2linear')),page(S('m2angle','m2angle')),page(S('m2eq!','m2eq','m2linear'),S('m2prob','m2prob')),page(S('m2data','m2data','m2prob'),S('m2angle','m1space')),page(S('m2graph','m2linear!')),page(S('congruence','m2prob!'))],
 '3-2':[page(S('m3expand','m3root'),S('m3eq','m3factor')),page(S('m3quad','m3quad','m3quad'),S('m3eq','m3root')),page(S('m3geom','m3geom','m3geom')),page(S('m3geom','m2angle'),S('sampling','m2data','m2prob')),page('m3written'),page(S('similarity','m3geom!'))],
 'p2-1':[page(S('h1poly','m3root','h1ineq')),page(S('h1graph','m3eq')),page(S('h1ineq','h1graph','h1stats')),page(S('h1trig','h1trig')),page(S('h1count','h1count','h1stats')),page(S('h1integer','h1poly'))],
 'p2-2':[page('h1ineq','h1graph'),page(S('h1count!','m2prob')),page(S('h1trig!','h1trig')),page('h1stats!'),page(S('h1integer!','h1graph!')),page('h1case')],
 '2-1':[page('h2complex','h2bin','h1poly'),page('h2coord','h2trig','h2log'),page('h2log','h2diff','h2int'),page('h2seq','h2seq'),page('h2trig','h2bin'),page('h2int','h1stats')],
 '2-2':[page(['h2rec','h2seq!'],['h2normal','h1stats!']),page(['h2log!','h2trig!']),page(['h2coord!','h2complex!']),page(['h2tangent','h2motion']),page(['h2area','h2tangent']),page(['h2normal','h2rec'])],
 'p1-1':[page('h3limit','h3diff'),page('h3int'),page('h3vector'),page('h3polar'),page('h3conic'),page('h3series')],
 'p1-2':[page(['h3plane','h3vector!']),page(['h3param','h3conic!'],['h3series!','h3limit!']),page(['h3polar!','h3param']),page(['h3volume','h3int!']),page(['h3optimization','h3volume']),page(['h3plane','h3optimization'])],
 '1-1':[page('uLinear','uDiff'),page('uOde'),page('uInt'),page('uComplex'),page('uStats'),page(['uDiff'])],
 '1-2':[page(['uNum'],['uOdeLong','uOde!']),page(['uJacobian','uInt!']),page(['uComplexLong','uComplex!']),page(['uNormal']),page(['uDouble','uJacobian'],['uEigen']),page()]
};
const refreshed = {
 '11-0':[page(S(['e1add',5],['e1sub',5])),page(S('e1num','e1num')),page(S('e1shape','e1num')),page(S('e1written','e1story')),page(S('e1time','e1shape')),page(S('e1story','e1time'))],
 '10-0':[page(S(['e2add',3],['e2sub',3],['e2mul',4])),page(S('e2story','e2written')),page(S('e2unit','e2num')),page(S('e2unit','e2data')),page(S('e2shape','e2shape')),page(S('e2story','e2data'))],
 '9-0':[page(S('g9add','g9sub2','g9sub3','g9mixed','g9times','g9times2','g9division','g9division','g9decimal','g9fraction')),page('@g9story'),page('@g9solid'),page('@g9mass'),page(S('g9isosceles','g9circle')),page('@g9tile')],
 '8-0':[page(S(['e4calc',6],['e4dec',4],['e4frac',2])),page(S('e4unit','e4unit','e4dec'),S('e4data','e4data')),page(S('e3unit','e3unit'),S('e3shape','e3shape')),page(S('e4frac','e4frac')),page(S('e4data','e4line362','e4line362'),S('e4story!','e4shape')),page(S('e4pattern362','e4pattern362'))],
 '7-0':[page(S(['e4calc',4],['e5dec',4],['e5frac',4])),page(S('e4unit','e4unit','e4calc'),S('e4story','e4story')),page(S('e5data','e5data'),S('e5shape','e5shape')),page(S('e5frac','e5frac'),S('e5ratio','e5ratio!')),page(S('e5prism362','e5prism362','e5net362')),page(S('e4pattern362','e4pattern362'))],
 '6-0':[page(S(['e6frac',5],['e5dec',3])),page(S('e5int','e5int'),S('e6ratio','e6ratio'),S('e6rel','e6rel','e6frac')),page(S('e5ratio','e5ratio'),S('e6data','e6data')),page(S('e6shape','e6shape'),S('e6rel','e6rel','e6rel')),page(S('e6count','e6count'),S('e6shape','e6reflect362')),page(S('e4pattern362','e6ratio!'))],
 '5-1':[page(S(['e5dec',3],['e5frac',3])),page(S(['e6frac',4],['m1number',2])),page(S('e5int','e5int'),S('e5int','e5int'),S('e6ratio','e6ratio')),page(S('e6rel','e6rel'),S('m1number','m1number','m1expr','m1expr')),page(S('m1expr','m1expr'),S('m1eq','m1eq')),page(S('m1prop','m1prop'))],
 '5-2':[page(S('m1fractionReverse','m1fractionReverse'),S('m1electric','m1electric')),page(S('e5shape','e5shape'),S('m1prop','m1graph')),page(S('m1scale362','e3unit','m1scale362'),S('m1story','m1story','m1story!')),page(S('m1balance362','m1balance362')),page(S('m1prism','m1prism!')),page(S('e4pattern362','e4pattern362'))],
 'p2-1':[page(S('h1poly','m3root','h1ineq')),page(S('h1graph','m3eq')),page(S('h1ineq','h1graph','h1stats')),page(S('h1trig','h1trig')),page(S('h1count','h1count','h1stats')),page(S('h1integer','h1poly'))],
 'p1-1':[page('p1trig421','p1log421'),page('h3vector'),page('p1complex421'),page('p1conic421'),page('h3int'),page('h3limit')],
 'p1-2':[page(['p1cubic421']),page(['p1sum421'],['p1locus421']),page(['p1matrix421']),page(['p1integer421']),page(['h3optimization']),page(['p1arc421'])],
 '1-1':[page('uAlgebra2026','uComplex'),page('uPlane2026'),page('uTaylor2026'),page('uStats'),page('uMatrix2026'),page('uOde|uInt')]
};
const previousQuestionPageGroups=new Set(['5-1:1','p2-1:1','p2-1:3','p2-1:5']);
const selective = new Set(['1-2','p1-2','2-2']);
const titleFor = stage => ['','計算技能検定','数理技能検定'][stage];
function validateQuestion(q) {
  if (!q.question || !['short','work','long','draw','plot'].includes(q.mode)) return false;
  if (q.parts && !q.parts.length) return false;
  const contents=q.parts||[q];
  return contents.every(v=>v.answer && v.explanation && !/NaN|Infinity|undefined/.test(v.answer+' '+v.explanation));
}
function verifySeed(grade,stage,seed) {
  const key=grade+'-'+stage;
  if (!Object.hasOwn(bases,key)||!Number.isInteger(seed)||seed<0||seed>0xffffffff) throw Error('再現コードを確認してください。');
  return key;
}
function generate(grade,stage,seed,version=2) {
  const key=verifySeed(grade,stage,seed);
  const random=rng(seed), ordered=(version===2&&refreshed[key])||bases[key], used=new Set(), templateUse=new Map();
  let number=0,group=0;
  function make(pool) {
    const pick=pool.length>1 ? random.int(0,pool.length-1) : 0;
    const token=pool[pick],force=token.endsWith('!'),bank=token.replace(/!$/,'');
    if(version===2&&bank.includes('|')) return make(bank.split('|'));
    const makers=banks[bank], prior=templateUse.get(bank)||0;
    const start=prior ? prior%makers.length : random.int(0,makers.length-1);
    for(let attempt=0;attempt<260;attempt++){
      const variant=(start+Math.floor(attempt/10))%makers.length;
      const q=makers[variant](random);
      const unique=q.question+'|'+q.figure+'|'+(q.parts||[]).map(p=>p.question).join('|');
      if(used.has(unique)||!validateQuestion(q)) continue;
      used.add(unique); templateUse.set(bank,variant+1);
      let mode=q.mode;
      if(force&&mode==='short'){
        const instruction=stage===0?'式と答えを書きましょう。':'途中の式や理由も書きなさい。';
        q.question+=' '+instruction;
        mode=stage===0?'work':'long';
      }
      number++;
      return {...q,mode,number,bank,variant,unique};
    }
    throw Error('条件を満たす問題を用意できませんでした。');
  }
  const pages=ordered.map((groups,pageIndex)=>groups.map((tokens,i)=>{
    const continued=version===2&&i===0&&previousQuestionPageGroups.has(key+':'+pageIndex);
    if(!continued) group++;
    if(version===2&&tokens[0].startsWith('@')){
      const bank=tokens[0].slice(1);
      const shared=pairedGroups[bank](random);
      const items=shared.items.map((q,j)=>{
        if (!validateQuestion(q)) throw Error('共通の図や条件を持つ問題を生成できませんでした。');
        return {...q,number:++number,bank,variant:j,unique:shared.intro+'|'+q.question};
      });
      return {...shared,number:group,items};
    }
    const items=selective.has(key)?[make(tokens)]:tokens.map(token=>make([token]));
    return continued?{number:group,continued,items}:{number:group,items};
  }));
  const questions=pages.flatMap(gs=>gs.flatMap(g=>g.items));
  return {key,grade,stage,code:codeFor(grade,stage,seed,version),pages,questions,seed};
}
const codeFor=(grade,stage,seed,version)=>`SK${version}-${grade.toUpperCase()}-${stage}-${seed.toString(36).toUpperCase().padStart(7,'0')}`;
function restore(code) {
  const match=/^SK([12])-(P[12]|1[01]|[1-9])-([012])-([0-9A-Z]{7})$/i.exec(code.trim());
  if(!match) throw Error('再現コードを確認してください。');
  return generate(match[2].toLowerCase(),Number(match[3]),parseInt(match[4],36),Number(match[1]));
}
function varied(a,b) {
  return a.questions.some((q,i)=>q.bank!==b.questions[i]?.bank||q.variant!==b.questions[i]?.variant);
}
function randomExam(grade,stage,previous) {
  for(let tries=0;tries<50;tries++){
    const seed=new Uint32Array(1);
    if(root.crypto?.getRandomValues) root.crypto.getRandomValues(seed);
    else seed[0]=Math.floor(Math.random()*4294967296);
    const exam=generate(grade,stage,seed[0]);
    if(!previous||previous.key!==exam.key||(exam.code!==previous.code&&varied(exam,previous))) return exam;
  }
  throw Error('新しい問題を生成できませんでした。もう一度お試しください。');
}
const api={grades,bases,refreshed,banks,generate,restore,randomExam,varied,titleFor,validateQuestion};
if(typeof module==='object'&&module.exports) module.exports=api;
root.Suken=api;
})(globalThis);
