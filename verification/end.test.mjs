import test from 'node:test';
import assert from 'node:assert/strict';
import {scoreCuts,scoreScale,commitCut,commitScale,targets,factor} from '../src/end-logic.js';
import {encodeCase,decodeCase,makeLink,validateCase,solveCase,optionsFor} from '../src/end-cases.js';

const sample={lo:1,hi:8,strict:true,base:[4,4],support:[3,6],counter:[2,8]};

test('Two cuts use different new boundaries. A correct prediction is not a correct trace.',()=>{
  assert.deepEqual(targets,[{mask:11,added:3,removed:1,delta:2},{mask:3,added:2,removed:2,delta:0}]);
  let passA=0,passB=0;
  for(const prediction of [-2,0,2]) for(let mask=0;mask<16;mask++){
    const [a,b]=scoreCuts({forecasts:[prediction,prediction],edges:[mask,mask]});
    if(a.correct) passA++;
    if(b.correct) passB++;
  }
  assert.equal(passA,1);
  assert.equal(passB,1);
  assert.deepEqual(scoreCuts({forecasts:[2,0],edges:[15,2]}).map(x=>x.correct),[false,false]);
});

test('Positive numbers, strict increase, decimals and exact fractions',()=>{
  for(const raw of ['1','1.00','1/2','.30','12/12','0.00001','0.9999999999999999','１／３','0,5','½']){
    assert.equal(scoreScale({multiplier:raw,rule:'gt'}).correct,true,raw);
  }
  for(const raw of ['1.0000000000000001','99/98','2','0/2','1/0','<x>','Infinity','-0.1','1+3','','0','e','0.00000',null]){
    assert.equal(scoreScale({multiplier:raw,rule:'gt'}).correct,false,String(raw));
  }
  assert.equal(factor('12/15').product,'3.2');
  assert.equal(factor(' 1 / 12 ').product,'1/3');
  assert.equal(factor('1/4').product,'1');
  assert.equal(scoreScale({multiplier:'1',rule:'gte'}).correct,false);
});

test('Retries only update the most recent submission, never the first',()=>{
  const s={forecasts:[0,-2],edges:[2,3],multiplier:'2',rule:'gte'};
  assert.ok(commitCut(s) && commitScale(s));
  s.forecasts[0]=2;s.forecasts[1]=0;s.edges[0]=11;s.multiplier='1';s.rule='gt';
  assert.ok(commitCut(s) && commitScale(s));
  assert.deepEqual(s.cutFirst,{forecasts:[0,-2],edges:[2,3]});
  assert.equal(s.scaleFirst.multiplier,'2');
  assert.equal(s.scaleTries,2);
  assert.equal(s.cutTries,2);
  assert.equal(scoreScale(s.scaleLast).correct,true);
  s.multiplier='0/0';s.edges=[-1,0];
  assert.equal(commitCut(s),false);
  assert.equal(commitScale(s),false);
  assert.equal(s.scaleTries,2);
  assert.equal(s.cutTries,2);
});

test('Any counterexample can answer a challenge. Area ties refute only the strict claim.',()=>{
  assert.ok(validateCase(sample));
  assert.deepEqual(optionsFor(sample).counter,[[1,8],[2,7],[2,8]]);
  assert.ok(solveCase(sample,[7,2]));
  assert.ok(solveCase(sample,[1,8]));
  assert.ok(!solveCase(sample,[9,1]));
  assert.ok(!solveCase(sample,[3,5]));
  assert.ok(!validateCase({...sample,strict:false}));
  assert.ok(validateCase({...sample,strict:false,support:[2,8],counter:[2,7]}));
  assert.ok(!validateCase({...sample,hi:7}));
  assert.ok(!validateCase({...sample,base:[2,2.5]}));
  assert.ok(!validateCase({...sample,base:[2,'2']}));
  assert.deepEqual(optionsFor({...sample,lo:4}).counter,[]);
});

test('Every productive map, both comparison rules, all bases: challenge round trips and no learner data',()=>{
  let seen=0;
  for(let lo=1;lo<=15;lo++) for(let hi=lo;hi<=15;hi++) {
    for(let x=lo;x<=hi;x++) for(let y=x;y<=hi;y++) for(const strict of [true,false]) {
      const s={lo,hi,strict,base:[x,y]};
      const {support,counter}=optionsFor(s);
      if(!support.length || !counter.length) continue;
      const key={...s,support:support[0],counter:counter[0]};
      const code=encodeCase({...key,private:'hidden',attempts:[0,0],name:'Nobody'});
      assert.deepEqual(decodeCase(code),key);
      assert.deepEqual(decodeCase(code.replace(/-/g,' ').toLowerCase()),key);
      assert.equal(code,encodeCase({...key,counter:[...key.counter].reverse()}));
      seen++;
    }
  }
  assert.ok(seen>1000);
});

test('Code rejects transcription errors, malformed payloads and unrelated URL fields',()=>{
  const code=encodeCase(sample);
  for(let i=3;i<code.length;i++) {
    if(code[i]==='-')continue;
    const altered=code.slice(0,i)+(code[i]==='3'?'2':'3')+code.slice(i+1);
    assert.equal(decodeCase(altered),null,altered);
  }
  for(const raw of ['P1-XXXX-XXXX','P1-2222-2222','<svg onload=alert(1)>','?','P3',null,{},'A'.repeat(500)]) assert.equal(decodeCase(raw),null);
  assert.equal(makeLink('https://abc.invalid/book/?foo=hidden&judge=1#history',code),'https://abc.invalid/book/?puzzle='+code);
  assert.equal(makeLink('https://abc.invalid/book/','nonsense'),'');
  assert.equal(makeLink('file:///secret/folder/demo.html',code),'');
  assert.equal(makeLink('javascript:void(0)',code),'');
});
