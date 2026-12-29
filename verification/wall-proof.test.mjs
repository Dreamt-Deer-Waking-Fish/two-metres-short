import test from 'node:test'
import assert from 'node:assert/strict'
import {weave,totals,record,demo,valid,speak} from '../src/wall-logic.js'
import {pull,family,measure} from '../src/proof-core.js'

test('The wall contains every unordered pair, with one pin for the current example',()=>{
 for(const entry of [[1,8],[2,7],[2,8],[8,2],[7,2],[8,1]]){
  const wall=weave(entry)
  assert.equal(wall.length,630)
  const keys=new Set()
  const cases={up:0,tie:0,down:0,equal:0}
  for(const {a:[i,j],b:[k,l],kind} of wall){
   assert.ok(1<=i&&i<=j&&j<=8&&1<=k&&k<=l&&l<=8)
   assert.ok(i+j<=k+l)
   assert.ok(i!==k||j!==l)
   const key=[10*i+j,10*k+l].sort().join('/')
   assert.ok(!keys.has(key));keys.add(key)
   assert.equal(kind,i+j===k+l?'tie':i*j<k*l?'up':i*j===k*l?'equal':'down')
   cases[kind]++
  }
  assert.deepEqual(cases,{up:572,equal:6,down:18,tie:34})
  assert.deepEqual(totals,cases)
  const mine=wall.filter(p=>p.mine)
  assert.equal(mine.length,1)
  assert.deepEqual(mine[0].a,[4,4])
  assert.deepEqual(mine[0].b,entry.slice().sort())
  assert.equal(wall.filter(p=>p.kind==='up'||p.mine).length,573)
  assert.match(speak(mine[0],x=>x),/square metres/)
 }
})

test('The 573 displayed pairs are a subset, and an invalid opening is only a sample',()=>{
 const before=weave([2,7]),after=weave([8,1])
 assert.deepEqual(before.map(p=>p.a),after.map(p=>p.a))
 assert.deepEqual(before.map(p=>p.b),after.map(p=>p.b))
 for(const e of [null,[],[2,6],[4,4],[8,8],[8,1,2]]){
  assert.equal(valid(e),false)
  assert.deepEqual(weave(e).find(p=>p.mine).b,[2,7])
 }
})

test('All answer combinations stay distinct on a bilingual reasoning card',()=>{
 for(const t of [(x,y)=>x,(x,y)=>y]){
  const cards=new Set()
  for(const answer of ['yes','no','unsure'])for(const reason of ['one','most','new'])for(const confidence of ['guess','likely','sure']){
   const card=record({...demo(),answer,reason,confidence},t)
   assert.ok(Object.values(card).every(Boolean))
   cards.add([card.answer,card.reason,card.confidence].join('/'))
  }
  assert.equal(cards.size,27)
  assert.deepEqual(record({},t),{answer:'',reason:'',confidence:'',result:''})
 }
})

test('One coupled pull has exact geometry at all 101 stops on three plots',()=>{
 for(const n of [5,6,7])for(let q=0;q<=100;q++){
  const {a,b,p,area,change}=pull(n,q)
  assert.ok(Math.abs(2*(a+b)-p)<1e-12)
  assert.ok(Math.abs(a*b-area)<1e-12)
  assert.ok(Math.abs(p-4*n-2*q/100)<1e-12)
  assert.ok(Math.abs(change-(n*q/100-6*q*q/10000))<1e-12)
 }
 assert.deepEqual([5,6,7].map(n=>pull(n,100).change),[-1,0,1])
})

test('Stretching and scaling express distinct reasons for strict growth',()=>{
 for(let x=1;x<=4;x++){
  const fixed=measure('fixed',x,8)
  assert.equal(fixed.area,12+3*x);assert.equal(fixed.p,14+2*x)
  const k=1+x/4,scaled=measure('similar',1,4+x)
  assert.equal(scaled.p,14*k);assert.equal(scaled.area,12*k*k)
 }
})

test('The extension reproduces the opening tradeoff even beyond the visible slider',()=>{
 for(let t=2;t<=1000;t++){
  const {n,a,b,before,after,oldP,newP}=family(t)
  assert.equal(a,t*t-1)
  assert.equal(b,n+t+1)
  assert.equal(n*n,before)
  assert.equal(a*b,after)
  assert.equal(newP-oldP,2)
  assert.equal(after-before,-1)
 }
 assert.deepEqual(family(3),{n:11,a:8,b:15,before:121,after:120,oldP:44,newP:46})
})
