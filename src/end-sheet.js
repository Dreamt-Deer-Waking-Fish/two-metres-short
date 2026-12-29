import {area, perimeter, same, normalize} from './math.js';
import {scoreCuts, scoreScale, scaleRules, ribbonEquation, targets, baseFence} from './end-logic.js';
import {escapeText as html, dim, spoolMark} from './end-art.js';
import {record as original, today, move} from './field-core.js';
import {record as after} from './wall.js';
import {record as lab} from './lab.js';

const count=n=>Number.isSafeInteger(n)&&n>0?n:0;
const available=r=>Array.isArray(r)&&r.length===2&&[[1,8],[2,7],[2,8]].some(v=>same(v,r));
const validCut=x=>x&&Array.isArray(x.forecasts)&&Array.isArray(x.edges)
  &&x.forecasts.length===2&&x.edges.length===2&&x.forecasts.every(n=>[-2,0,2].includes(n))
  &&x.edges.every(n=>Number.isInteger(n)&&n>=0&&n<16);
const validScale=x=>x&&Object.hasOwn(scaleRules,x.rule)&&scoreScale(x).measurement;

function fieldRecord(s,t){
  const {answer,reason,confidence}=original(s,t);
  // Locking a prediction starts the animation. Only a completed trace or a
  // later repair step establishes that the learner saw the measurement.
  const saved=move(s.solution);
  const last=move(s.moved);
  const fixed=saved?.fits?saved:last?.fits&&(s.done||s.step==='fixed')?last:null;
  const measured=!!(s.unwound||fixed||count(s.attempts)||['repair','retry','fixed'].includes(s.step));
  const evidence=measured?[t('Measured '+today.perimeter+' m','缺口实测 '+today.perimeter+' 米'),
    fixed?t('Repaired '+fixed.perimeter+' m','修复后 '+fixed.perimeter+' 米'):''].filter(Boolean).join(' · '):'';
  const result=fixed?
    t('Moved a corner. Area stayed at '+fixed.area+' m².','把角格移到缺口，面积保持在 '+fixed.area+' m²。'):
    measured?t('Repair unfinished.','尚未完成修复。'):'';
  return {answer,reason,confidence,evidence,result};
}

export function collect(state,t,sample=false){
  const exam=state.exam||{};
  const firstCuts=validCut(exam.cutFirst)?exam.cutFirst:null;
  const firstScale=validScale(exam.scaleFirst)?exam.scaleFirst:null;
  const recentCuts=validCut(exam.cutLast)?exam.cutLast:firstCuts;
  const recentScale=validScale(exam.scaleLast)?exam.scaleLast:firstScale;
  const cutCount=firstCuts?Math.max(1,count(exam.cutTries)):0;
  const scaleCount=firstScale?Math.max(1,count(exam.scaleTries)):0;
  const example=available(state.rect?.example)?normalize(state.rect.example):null;
  const hints=Object.values(state.hints||{}).reduce((n,x)=>n+count(x),0);
  const next=['field','rect','wall','lab','proof','exam'].find(k=>!state[k]?.done);
  return {
    field:fieldRecord(state.field||{},t),
    wall:after(state.wall||{},t),
    map:lab(state.lab||{},t).result,
    proof:state.proof?.done?(state.proof.kind==='similar'?'similar':'fixed'):null,
    hints, example, sample, next,
    cutCount, scaleCount, firstCuts, firstScale, recentCuts, recentScale,
    cutMatch:!!recentCuts&&scoreCuts(recentCuts).every(v=>v.correct),
    scaleMatch:!!recentScale&&scoreScale(recentScale).correct,
  };
}

function smallField(r) {
  const size=11;
  const x=(96-r[1]*size)/2, y=(52-r[0]*size)/2;
  let result='';
  for(let i=0;i<r[0];i++)for(let j=0;j<r[1];j++){
    result+=`<rect x="${x+size*j+.5}" y="${y+size*i+.5}" width="10" height="10" rx="1.5" fill="${(i+j)%2?'#98b965':'#b0cb73'}"/>`;
  }
  return `<svg class="rc-field" viewBox="0 0 96 52" aria-hidden="true" focusable="false">
    ${result}<rect x="${x}" y="${y}" width="${r[1]*size}" height="${r[0]*size}" rx="2" stroke="#b43b26" stroke-width="2.5" fill="none"/>
    <rect x="${x}" y="${y}" width="${r[1]*size}" height="${r[0]*size}" rx="2" stroke="#fef0bb" stroke-dasharray="2 4" stroke-width="1" fill="none"/>
    </svg>`;
}

function example(r,t){
  if(!r)return `<div class="rc-none">${t('No rectangle recorded yet.','还没有构造长方形。')}</div>`;
  const plot=x=>`<div class="rc-plot">${smallField(x)}
    <div><b>${dim(x)} m</b><p>${perimeter(x)} m · ${area(x)} m²</p></div></div>`;
  const gap=16-area(r);
  const change='+'+(perimeter(r)-16)+' m · '+(gap?'−'+gap+' m²':t('same area','面积相同'));
  return `<div class="rc-plots">${plot([4,4])}<span aria-hidden="true">→</span>${plot(r)}
    <strong>${change}</strong></div>`;
}

function dialogue(label,question,data,t){
  const answer=html(data.answer)||t('Unanswered','未回答');
  return `<section class="rc-quote"><h3>${label}</h3>
    <p class="rc-question">${question}</p>
    <p><b>${answer}</b>${data.confidence?`<span> · ${html(data.confidence)}</span>`:''}</p>
    <div>${html(data.reason)||'—'}</div>
    ${data.evidence?`<p class="rc-evidence">${html(data.evidence)}</p>`:''}
    ${data.result?`<p class="rc-extra">${html(data.result)}</p>`:''}</section>`;
}

function transfers(o,t){
  const check=(pass,msg)=>`<span class="${pass?'rc-pass':'rc-review'}">
    <span aria-hidden="true">${pass?'✓':'?'}</span><span class="rc-sr">${pass?t('Correct','正确'):t('Revisit','待复查')}</span> ${html(msg)}</span>`;
  function cut(attempt,i){
    if(!attempt)return '—';
    const a=scoreCuts(attempt)[i];
    const prediction=[t('Less','变短'),t('Same','不变'),t('More','变长')][1+attempt.forecasts[i]/2];
    const sides=[t('top','上'),t('right','右'),t('bottom','下'),t('left','左')].filter((_,b)=>attempt.edges[i]&(1<<b));
    const number=sides.length;
    return check(a.predicted,prediction)+' '+check(a.marked,t(number+(number===1?' edge':' edges'),number+' 条边'))+
      `<small class="rc-extra">${sides.join(t(', ','、'))||t('None marked','未标边')}</small>`;
  }
  function scale(attempt){
    if(!attempt)return '—';
    const s=scoreScale(attempt);
    return check(s.refuted,'k = '+s.measurement.label)+' '+check(s.repaired,t('Rule ','条件 ')+scaleRules[attempt.rule])+
      `<small class="rc-extra">${html(ribbonEquation(s.measurement))}</small>`;
  }
  const retried=o.cutCount>1||o.scaleCount>1;
  const row=(label,n,first,last,cutIndex=null)=>`<tr><th scope="row">${label}<small class="rc-extra">${cutIndex!==null?'3 m × 5 m · ':''}${t(n+(n===1?' try':' tries'),n+' 次作答')}</small>
    ${cutIndex!==null&&n?`<small class="rc-extra">${t('Measured ','实测 ')}${baseFence+targets[cutIndex].delta} m</small>`:''}</th>
    <td>${first}</td>${retried?`<td>${n>1?last:'—'}</td>`:''}</tr>`;
  return `<table class="rc-tasks">
    <thead><tr><th scope="col">${t('On my own','独立调查')}</th>
      <th scope="col">${t('First try','第一次作答')}</th>
      ${retried?`<th scope="col">${t('Latest retry','最近一次重试')}</th>`:''}</tr></thead>
    <tbody>
     ${row(t('A · Bottom middle','A · 底边中格'),o.cutCount,cut(o.firstCuts,0),cut(o.recentCuts,0),0)}
     ${row(t('B · Bottom left','B · 左下角格'),o.cutCount,cut(o.firstCuts,1),cut(o.recentCuts,1),1)}
     ${row(t('Ribbon · 4 m','丝带 · 4 米'),o.scaleCount,scale(o.firstScale),scale(o.recentScale))}
    </tbody></table>`;
}

export function reasoningSheet(o,t){
  const title=t('My reasoning card','我的推理卡');
  return `<article class="rc-sheet" aria-label="${title}">
    <header class="rc-pagehead">
      <div><div class="rc-topline">${t('Two Metres Short','消失的两米')}
        ${o.sample?`<strong>${t('Sample answers','模拟作答')}</strong>`:''}</div>
        <h2>${title}</h2></div>
      <span class="rc-hints">${t('Hints used','使用提示')} <b>${o.hints}</b></span>
      ${spoolMark(t('Field notebook seal','牧场手记印章'))}
    </header>
    <div class="rc-questions">
      ${dialogue(t('First prediction','我的初猜'),t('How much yarn with a gap?','取走一格后，围一圈要多长的线？'),o.field,t)}
      ${dialogue(t('My answer at the wall','我在证据墙的回答'),t('Do 572 examples prove “always”?','572 个例子能证明“一定”吗？'),o.wall,t)}
    </div>
    <section class="rc-case"><h3>${t('My counterexample','我构造的反例')}</h3>
      ${example(o.example,t)}
      <p class="rc-map"><b>${t('Map','地图')}</b> · ${html(o.map)||'—'}</p>
      <p class="rc-extra">${o.proof==='similar'?
        t('Similar rectangles · With scale factor k > 1, the perimeter grows by a factor of k and the area by k².','相似长方形 · 按 k > 1 等比放大时，周长变为原来的 k 倍，面积变为原来的 k² 倍。'):
        o.proof?t('Fix side a > 0. Extending the other by x > 0 adds 2x of fence and ax of land.','固定一边 a > 0，另一边增加 x > 0，周长增加 2x，面积增加 ax。'):
         t('Proof not finished yet.','证明尚未完成。')}</p>
    </section>
    ${transfers(o,t)}
    <footer class="rc-key">
      <span>${t('✓ Matches','✓ 吻合')}</span><span>${t('? Revisit','? 待复查')}</span><span>${t('— No entry','— 暂无记录')}</span>
    </footer>
    <div class="rc-extra rc-reflect"><b>${t('A question to take away','带走一个问题')}</b>
      ${o.example&&area(o.example)===16?
        t('Can you change that rectangle so the fence is still longer than 16 m, but the area drops below 16 m²?','怎样改动你的长方形，使周长仍然超过 16 米，而面积小于 16 平方米？'):
        t('Can a longer fence give exactly the same area? Show how you know.','围栏更长，面积能恰好相同吗？你是怎么知道的？')}
    </div>
  </article>`;
}


/** Shared typesetting keeps the exported, script-free sheet independent of the game. */
export const sheetStyle=`
.rc-sheet,.rc-sheet *{box-sizing:border-box}
.rc-sheet{
  color:#203e35;line-height:1.34;font:650 15px/1.34 var(--body,system-ui,sans-serif);
  overflow-wrap:anywhere;background:#fffbee;position:relative;
  border:1px solid #c7b592;border-radius:6px 9px 8px 5px;
  padding:24px 28px;
}
.rc-sheet h2,.rc-sheet h3,.rc-sheet p{margin:0}
.rc-sheet h2{font:780 32px/1.15 var(--display,Georgia,serif);margin-top:3px}
.rc-sheet b,.rc-sheet strong{font-weight:850}
.rc-sheet h3,.rc-sheet th{font:860 15px/1.3 var(--body,system-ui,sans-serif);letter-spacing:0}
.rc-pagehead,.rc-topline,.rc-plots,.rc-plot,.rc-key{display:flex;align-items:center}
.rc-pagehead{gap:16px;padding-bottom:12px;border-bottom:2px solid #30604b}
.rc-pagehead .end-mark{width:56px;flex:none;transform:rotate(10deg)}
.rc-topline{font-size:12px;letter-spacing:.1em;font-weight:900;color:#9b341d;text-transform:uppercase;gap:8px;flex-wrap:wrap}
.rc-topline strong{background:#ffe0a0;border-radius:4px;padding:2px 6px;color:#763215;letter-spacing:.04em}
.rc-hints{margin-left:auto;font-size:14px;white-space:nowrap}
.rc-hints b{font-size:18px;font-variant-numeric:tabular-nums}
.rc-questions{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);padding:15px 0 13px}
.rc-quote:first-child{padding-right:18px;border-right:1.5px dashed #bdb190}
.rc-quote+.rc-quote{padding-left:18px}
.rc-quote h3,.rc-case h3{color:#933723;margin-bottom:6px}
.rc-quote p{margin-bottom:3px}
.rc-quote p span{color:#475f53}
.rc-quote .rc-question{font-weight:760}
.rc-quote .rc-evidence{margin-top:6px;color:#21583c;font-weight:880}
.rc-sheet .rc-extra{display:block;color:#485c50;font-size:.92em;font-weight:650;margin-top:5px}
.rc-case{border-block:1.5px dashed #b8a782;padding:12px 0}
.rc-plots{gap:14px;justify-content:space-between}
.rc-plot{gap:10px;line-height:1.4}
.rc-plot b{font-size:17px}
.rc-field{width:83px;flex:none}
.rc-plots>span{font-size:25px}
.rc-plots strong{color:#21573d;font-size:15px;background:#e4edc5;border-radius:8px;padding:6px 9px;text-align:center}
.rc-none{font-style:italic}
.rc-sheet .rc-map{margin-top:8px}
.rc-tasks{width:100%;border-collapse:collapse;text-align:left;table-layout:fixed;margin-top:8px;font-variant-numeric:tabular-nums}
.rc-tasks th,.rc-tasks td{padding:5px 4px 5px 0;vertical-align:top;border-bottom:1px dotted #c5b89a}
.rc-tasks th:first-child{width:29%}
.rc-tasks thead th{color:#933723}
.rc-tasks td>span{display:inline-block;max-width:100%;margin-right:.55em}
.rc-tasks td>span>span:first-child{font-weight:950}
.rc-pass{color:#20583d}
.rc-review{color:#a3331c;font-weight:825}
.rc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.rc-key{margin-top:12px;gap:20px;font-size:13px;font-weight:790;color:#526053}
.rc-sheet .rc-reflect{margin-top:16px;padding-top:13px;border-top:1px solid #889684;font-size:1em}
.rc-reflect b{display:block;color:#933723;margin-bottom:3px}
@media screen and (max-width:610px){
 .rc-sheet{padding:16px;font-size:14px}
 .rc-sheet h2{font-size:25px}
 .rc-sheet h3,.rc-sheet th{font-size:14px}
 .rc-pagehead{gap:8px;flex-wrap:wrap;padding-bottom:10px}
 .rc-topline{font-size:11px;gap:5px}
 .rc-hints{font-size:13px;margin-left:0;background:#ffecbf;padding:3px 8px;border-radius:7px}
 .rc-hints b{font-size:15px}
 .rc-pagehead .end-mark{width:43px;margin-left:auto}
 .rc-questions{grid-template-columns:1fr;gap:10px;padding:11px 0}
 .rc-quote:first-child{padding:0;border:none}
 .rc-quote+.rc-quote{padding:10px 0 0;border-top:1px dashed #bdb190}
 .rc-plots{flex-wrap:wrap;justify-content:center;gap:6px 12px}
 .rc-plot{flex-direction:column;gap:3px;text-align:center;flex:1}
 .rc-field{width:72px}
 .rc-plot b,.rc-plots strong{font-size:15px}
 .rc-plots strong{width:100%}
 .rc-tasks th:first-child{width:30%}
 .rc-tasks td>span{display:block;margin-right:0}
 .rc-key{gap:9px;font-size:12px;flex-wrap:wrap}
}
@media print{
 .rc-sheet{width:100%;max-width:184mm;margin:0 auto;background:white;color:#183629;
   border:.8pt solid #758570;padding:5mm 7mm;font-size:10.5pt;line-height:1.32;box-shadow:none;
   break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact}
 .rc-sheet h2{font-size:22pt}
 .rc-sheet h3,.rc-sheet th{font-size:10.5pt}
 .rc-pagehead{padding-bottom:2.5mm}
 .rc-pagehead .end-mark{width:14mm}
 .rc-sheet .rc-extra{display:block!important;font-size:9.5pt;margin-top:2px}
 .rc-questions{padding:2.8mm 0}
 .rc-case{padding:2.5mm 0}
 .rc-plots{gap:3mm}
 .rc-plot{gap:2mm}
 .rc-field{width:19mm}
 .rc-tasks td,.rc-tasks th{padding:1.2mm 1mm 1.2mm 0}
 .rc-sheet .rc-reflect{font-size:10.5pt;margin-top:3mm;padding-top:2.5mm}
 .rc-reflect:after{content:'';display:block;height:9mm;margin-top:8mm;border-block:1px dotted #96a291}
}
`;

export function standalone(sheet,lang){
  const zh=lang==='zh';
  const title=zh?'消失的两米':'Two Metres Short';
  return `<!doctype html><html lang="${zh?'zh-CN':'en'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${title} · ${zh?'我的推理卡':'My reasoning card'}</title>
<style>body{margin:0;--body:Arial,'Microsoft YaHei',sans-serif;--display:Georgia,'Songti SC',serif}
@media screen{body{padding:clamp(8px,3vw,36px);background:#efeadc}main{max-width:760px;margin:auto}}
@page{margin:10mm}
${sheetStyle}</style></head><body><main><h1 class="rc-sr">${title}</h1>${sheet}</main></body></html>`;
}
