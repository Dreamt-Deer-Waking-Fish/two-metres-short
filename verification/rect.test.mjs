import test from 'node:test';
import assert from 'node:assert/strict';
import {demo as rectDemo, preview as rectPreview} from '../src/rect.js';
import {demo, preview, record} from '../src/lab.js';
import {
  settings, defaultRule, savedPair, excluded, examine, checkResult, remember,
  bookmark, describe, rotationNote, sideRange, skipNote, verdict, route, viewedIndex
} from '../src/rect-rules.js';

const en = (a,b) => a;
const zh = (a,b) => b;

test('a personal exception survives rotation but invalid or untested plots do not transfer', () => {
  const solved=rectDemo();
  assert.deepEqual(savedPair(solved),[[4,4],[2,7]]);
  assert.equal(savedPair(rectPreview()),null);
  assert.deepEqual(savedPair({example:[8,2]}),[[4,4],[2,8]]);
  assert.deepEqual(savedPair({example:[8,1]}),[[4,4],[1,8]]);
  for (const example of [[1,9],[0,8],['2',7],[2.1,7],[3,6],[4,4],[8],[],null]) {
    assert.equal(savedPair({example}),null);
  }
  const custom = settings({lo:1,exclude:[[7,2],[4,4]]});
  assert.equal(excluded(custom,savedPair(solved)),true);
  assert.equal(excluded(custom,savedPair({example:[2,8]})),false);
  assert.equal(examine(custom).failures.length,23);
});

test('preview and demo states are separate notebooks and carry no display strings', () => {
  const a=preview(), b=demo();
  assert.equal(a.step,'map');
  assert.deepEqual(a.follow.example,[3,8]);
  assert.equal(a.history,undefined);
  assert.equal(b.tests,4);
  assert.equal(b.done,true);
  assert.deepEqual(b.history.map(x=>[x.hi,x.strict,x.kind,x.tested,x.breaks]),[
    [8,true,'fit',98,0],
    [9,true,'equal',197,1],
    [9,false,'fit',197,0],
    [10,false,'down',356,1]
  ]);
  assert.match(record(b,en).result,/9 m tie, 10 m decrease/);
  assert.match(record(b,zh).result,/9 米持平，10 米减少/);
  assert.match(record(a,en).result,/5 × 5 → 3 × 8/);
  assert.equal(record({},zh).result,'');
  b.follow.example[0]=7;
  assert.equal(a.follow.example[0],3);
});

test('empty comparisons never get a successful verdict or a fabricated sample', () => {
  const rule=settings({lo:8,hi:8});
  const data=examine(rule);
  assert.equal(data.tested,0);
  assert.equal(data.first,null);
  assert.equal(data.sample,null);
  assert.equal(checkResult(rule).kind,'empty');
  assert.match(verdict(data,en),/No pair/);
  assert.match(verdict(data,zh),/没有/);
  remember(rule);
  assert.match(record(rule,en).result,/No comparable/);
});

test('the area tie becomes a valid plotted example only under the weaker rule', () => {
  const strict=examine({...defaultRule(),hi:9});
  const weak=examine({...defaultRule(),hi:9,strict:false});
  assert.deepEqual(weak.sample,strict.first);
  assert.equal(weak.first,null);
  assert.match(verdict(strict,en),/Both cover 36/);
  assert.match(verdict(weak,en),/All 197 tested pairs fit/);
  const outside=examine({...defaultRule(),hi:10,strict:false});
  assert.match(verdict(outside,en),/2 m more yarn, 2 m² less/);
  assert.match(verdict(outside,zh),/草地少了 2 平方米/);
});

test('a pinned plot, skipped pair or new condition cannot trigger the scripted route', () => {
  const map=defaultRule();
  assert.equal(route(map),true);
  const skip=checkResult({...map,hi:9,exclude:[[4,9],[6,6]]});
  for (const custom of [{lo:1},{base:[5,5]},{mode:'fixed'},{mode:'similar'},{exclude:skip.exclude}]) {
    assert.equal(route({...map,...custom}),false);
  }
  assert.equal(skip.kind,'fit');
  assert.equal(skip.tested,196);
  assert.match(describe(skip,en),/skip 4 × 9/);
  remember(skip);
  assert.match(record(skip,en).result,/restrictions/);
  for(const mode of ['fixed','similar']) {
    const s={...map,mode};
    remember(s);
    assert.match(record(s,zh).result,/范围内成立/);
  }
});

test('replaying a rule restores raw parameters without duplicating stale history', () => {
  const s={...defaultRule(),lo:1,base:[4,4],exclude:[[1,8],[4,4]]};
  remember(s);
  remember(s);
  assert.equal(s.tests,1);
  const old=s.history[0];
  s.base[0]=3;
  s.exclude[0][0]=2;
  remember(s);
  assert.deepEqual(old.base,[4,4]);
  assert.deepEqual(old.exclude,[[1,8],[4,4]]);
  assert.deepEqual(checkResult(settings(old)),old);
  assert.deepEqual(Object.keys(settings(old)),Object.keys(defaultRule()));
  for(let i=0;i<50;i++) {
    s.hi=7+(i%2);
    remember(s);
  }
  assert.equal(s.tests,52);
  assert.equal(s.history.length,40);
  assert.equal(s.history.at(-1).hi,8);
  assert.equal(s.history.at(-2).hi,7);
});

test('malformed bound or mode data cannot create an invalid search', () => {
  for(const source of [null,{}, {lo:-1,hi:1.5,strict:'no',mode:'x',base:[],exclude:[null,[]]}]) {
    assert.deepEqual(settings(source),defaultRule());
  }
  assert.deepEqual(settings({lo:13,hi:9}),{...defaultRule(),lo:13,hi:13});
  assert.equal(checkResult({lo:15,hi:16}).kind,'empty');
});

test('the rectangle and map labels identify the integer domain before editing', () => {
  for(const min of [1,3,4]) {
    assert.match(sideRange(min,8,en),new RegExp('Whole metres.*'+min+'–8 m'));
    assert.match(sideRange(min,8,zh),/取整米/);
    assert.match(describe(settings({lo:min,hi:8}),en),/Whole metres/);
    assert.match(describe(settings({lo:min,hi:8}),zh),/取整米/);
  }
  assert.equal(rotationNote(en),'Rotations count once.');
  assert.match(rotationNote(zh),/只计一次/);
});

test('the proof on an unrolled then rewound map refers only to that finite map', () => {
  const s=defaultRule();
  for(const hi of [8,9,8]) {
    s.hi=hi;
    remember(s);
  }
  assert.deepEqual(s.history.map(r=>r.kind),['fit','equal','fit']);
  assert.equal(verdict(examine(s),en),'All 98 tested pairs fit. This proves the rule only for this map.');
  assert.match(verdict(examine(s),zh),/只证明了当前地图内/);
  assert.match(record(s,en).result,/Whole metres/);
});

test('exclusions distinguish a counterexample, a supporter, a tie and an out-of-scope pair', () => {
  const r={...defaultRule(),hi:9,exclude:[[9,4],[6,6]]};
  const first=examine(r);
  assert.equal(first.skipped,'counter');
  assert.equal(first.tested,196);
  assert.match(verdict(first,en),/remaining 196 pairs fit.*breaks the original rule/);
  assert.match(verdict(first,zh),/余下 196 对.*依然不成立/);
  const weaker=examine({...r,strict:false});
  assert.equal(weaker.skipped,'support');
  assert.match(verdict(weaker,en),/skipped pair also fits/);
  for (const other of [{hi:8},{base:[5,5]},{mode:'fixed'},{mode:'similar'}]) {
    const data=examine({...r,...other});
    assert.equal(data.skipped,'outside');
    assert.match(verdict(data,en),/already outside/);
    assert.doesNotMatch(verdict(data,en),/breaks|remaining/);
  }
  const tied=examine({...defaultRule(),exclude:[[5,5],[6,4]]});
  assert.equal(tied.skipped,'tie');
  assert.equal(tied.tested,98);
  assert.match(verdict(tied,en),/equal fence lengths/);
  const more=examine({...r,hi:10});
  assert.equal(more.failures.length,2);
  assert.equal(more.skipped,'counter');
  assert.match(skipNote(more.skipped,en),/breaks the original rule/);
});

test('inspection survives remounts and rotations, and resets on a changed claim or domain', () => {
  const rule=settings({lo:3,hi:8});
  const result=examine(rule);
  const pick=bookmark(rule,result.failures[1]);
  assert.deepEqual(pick.pair,[[5,5],[3,8]]);
  const stored=JSON.parse(JSON.stringify(pick));
  assert.equal(viewedIndex(rule,result,stored),1);
  assert.equal(viewedIndex(rule,result,{...stored,pair:[[8,3],[5,5]]}),1);
  assert.equal(viewedIndex(rule,result,{...stored,pair:[[4,4],[8,3]]}),0);
  assert.equal(viewedIndex(rule,result,{...stored,pair:null}),0);
  assert.equal(viewedIndex(rule,result,undefined),0);
  for(const change of [{hi:9},{lo:2},{strict:false},{mode:'fixed'},{mode:'similar'},
    {base:[3,8]},{exclude:[[4,4],[7,2]]}]) {
    const changed={...rule,...change};
    assert.equal(viewedIndex(changed,examine(changed),stored),0);
  }
  const selected=result.failures[viewedIndex(rule,result,stored)];
  const after=examine({...rule,exclude:[selected.a,selected.b]});
  assert.deepEqual(after.failures,[{a:[4,6],b:[3,8],kind:'equal'}]);
});
