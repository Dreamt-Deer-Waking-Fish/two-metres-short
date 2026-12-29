import {test} from 'node:test'
import assert from 'node:assert/strict'
import {guardChoices} from '../src/activation.js'

// Synthetic event records isolate the time boundary. regression.cjs exercises
// the corresponding browser buttons and their real layout in both motion modes.
function controls(){
 const handlers={}
 guardChoices({addEventListener(type,handler){handlers[type]=handler}})
 const hit=(label,timeStamp,detail=1,x=10,checked=true)=>{
  let stopped=0
  const btn={dataset:{ws:'next'},textContent:label,matches:()=>checked}
  handlers.click({target:{closest:()=>btn},button:0,clientX:x,clientY:40,detail,timeStamp,
   preventDefault(){stopped++},stopImmediatePropagation(){stopped++}})
  assert.ok(stopped===0||stopped===2)
  return stopped===0
 }
 return {hit,edit:kind=>handlers[kind]()}
}

test('A second pointer event must not silently supply a different answer',()=>{
 for(const [delay,detail] of [[0,1],[220,1],[290,2],[364,2],[505,2]]){
  const {hit}=controls()
  assert.equal(hit('Less',100),true)
  assert.equal(hit('One edge',100+delay,detail),false)
 }
})

test('Editing dimensions deliberately unlocks the next workshop action',()=>{
 for(const kind of ['input','change']){
  const {hit,edit}=controls()
  assert.ok(hit('Keep witness',20))
  edit(kind)
  assert.ok(hit('Seal the case',85))
 }
})

test('Keyboard, deliberate revisits, separate targets and steppers stay responsive',()=>{
 const {hit}=controls()
 assert.ok(hit('More',0))
 assert.ok(hit('Choose reason',12,0))
 assert.ok(hit('Next',23))
 assert.ok(hit('Agree',390))
 assert.ok(hit('Switch',421,2,120))
 assert.ok(hit('Switch',460,2,120))
 assert.ok(hit('Add',465,3,120,false))
 assert.ok(hit('Review',481,1,120))
})
