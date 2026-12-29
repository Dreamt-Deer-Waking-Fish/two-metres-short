import test from 'node:test';
import assert from 'node:assert/strict';
import {collect,reasoningSheet,standalone} from '../src/end-sheet.js';
import {demo as field} from '../src/field.js';
import {demo as wall} from '../src/wall.js';
import {demo as lab} from '../src/lab.js';
import {demo as exam} from '../src/exam.js';
import {commitCut,commitScale} from '../src/end-logic.js';

const en=x=>x;
const zh=(_,x)=>x;
function journey(){
  return {field:field(),wall:wall(),lab:lab(),proof:{done:true,kind:'fixed'},
    rect:{example:[7,2],done:true},exam:exam(),hints:{rect:2,field:1}};
}

test('Missing and partial progress have no fabricated first attempts or rectangle',()=>{
  const empty=collect({},en);
  assert.equal(empty.next,'field');
  assert.equal(empty.example,null);
  assert.equal(empty.firstCuts,null);
  assert.equal(empty.firstScale,null);
  assert.equal(empty.cutMatch,false);
  assert.equal(empty.scaleMatch,false);
  const s=journey();
  s.exam={edges:[11,3],forecasts:[2,0],multiplier:'1',rule:'gt'};
  s.rect.example=[4,5];
  s.proof={};
  const pending=collect(s,en);
  assert.equal(pending.next,'proof');
  assert.equal(pending.proof,null);
  assert.equal(pending.example,null);
  assert.equal(pending.cutCount,0);
  assert.equal(pending.scaleCount,0);
});

test('A locked prediction is distinct from a completed measurement and a validated repair',()=>{
  const s={answer:'less',reason:'area',confidence:'sure',step:'wind',locked:true,unwound:false};
  const card=(state,t=en)=>collect({field:state},t).field;
  assert.deepEqual(card(s),{answer:'Less than 16 m',reason:'Less grass means less yarn.',confidence:'Very sure',evidence:'',result:''});
  assert.equal(card({...s,unwound:true}).evidence,'Measured 18 m');
  assert.equal(card({...s,step:'repair'}).evidence,'Measured 18 m');
  assert.equal(card({...s,step:'retry',moved:6,attempts:1}).evidence,'Measured 18 m');
  assert.equal(card({...s,step:'fixed',done:true,moved:6}).evidence,'Measured 18 m');
  assert.equal(card({...s,step:'fixed',done:true,moved:0}).evidence,'Measured 18 m · Repaired 16 m');
  assert.equal(card({...s,step:'retry',done:true,solution:0,moved:6}).evidence,'Measured 18 m · Repaired 16 m');
  assert.equal(card({...s,step:'wind',done:true,solution:15,moved:6},zh).evidence,'缺口实测 18 米 · 修复后 16 米');
});

test('Recorded choices, confidence, hints, personal counterexample and both proof paths reach the sheet',()=>{
  const s=journey();
  const o=collect(s,en,true);
  assert.equal(o.next,undefined);
  assert.equal(o.hints,3);
  assert.deepEqual(o.example,[2,7]);
  assert.equal(o.cutMatch,true);
  assert.equal(o.scaleMatch,true);
  const page=reasoningSheet(o,en);
  for(const text of [o.field.answer,o.field.reason,o.field.confidence,o.wall.answer,o.wall.reason,o.wall.confidence,o.map,'+2 m · −2 m²','Sample answers','2x','top, right, left','k = 1/2','Rule k &gt; 1','4 m × 1/2 = 2 m','First prediction','Measured 18 m · Repaired 16 m','My answer at the wall']){
    assert.ok(text&&page.includes(text),text);
  }
  s.proof.kind='similar';
  s.rect.example=[2,8];
  const other=reasoningSheet(collect(s,zh),zh);
  assert.match(other,/面积相同/);
  assert.match(other,/k²/);
  assert.match(other,/缺口实测 18 米 · 修复后 16 米/);
  assert.match(other,/4 m × 1\/2 = 2 m/);
  assert.match(other,/条件 k &gt; 1/);
  assert.doesNotMatch(other,/模拟作答/);
});

test('A retry leaves both first answers visible with separate latest outcomes',()=>{
  const s=journey();
  Object.assign(s.exam,{edges:[0,0],forecasts:[2,0],rule:'gte',multiplier:'1'});
  assert.ok(commitCut(s.exam));
  assert.ok(commitScale(s.exam));
  const o=collect(s,en);
  const page=reasoningSheet(o,en);
  assert.equal(o.cutCount,2);
  assert.equal(o.scaleCount,2);
  assert.equal(o.scaleMatch,false);
  assert.equal(o.cutMatch,false);
  for(const text of ['First try','Latest retry','k = 1/2','Rule k ≥ 1','3 edges','0 edges','4 m × 1 = 4 m'])assert.ok(page.includes(text),text);
});

test('The offline sheet is inert and only exports intended fields',()=>{
  const s=journey();
  s.workshop={received:'SECRET'};
  s.exam.multiplier='SECRET';
  s.name='SECRET';
  const o=collect(s,en);
  o.wall.reason='<img src=x onerror="bad()">';
  o.field.answer='</div><script>bad()</script>';
  const result=standalone(reasoningSheet(o,en),'en');
  assert.match(result,/&lt;img/);
  assert.match(result,/&lt;script/);
  assert.match(result,/default-src 'none'/);
  assert.match(result,/<h1 class="rc-sr">Two Metres Short<\/h1>/);
  assert.doesNotMatch(result,/SECRET|<script|<img|<a |<iframe|https?:/i);
});
