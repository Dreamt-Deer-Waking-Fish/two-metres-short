import {pairs, same, area, perimeter} from './math.js'
const archive=pairs()
export const totals=archive.reduce((a,e)=>{a[e.kind]++;return a},{up:0,equal:0,down:0,tie:0})
export const N=archive.length
export const categories=['up','equal','down','tie']
export const valid=example=>Array.isArray(example)&&example.length===2&&[[1,8],[2,7],[2,8]].some(r=>same(r,example))
// Place every possible pair once. The same pick stays on the same dot across visits.
export function weave(example){
 const mine=valid(example)?example:[2,7]
 const items=archive.map(p=>({...p,mine:same(p.a,[4,4])&&same(p.b,mine)}))
 let s=38512
 for(let i=items.length-1;i>0;i--){
  s=(s*16807)%2147483647
  const j=s%(i+1)
  ;[items[i],items[j]]=[items[j],items[i]]
 }
 return items
}
export const asText=r=>r.join(' × ')
export function speak(p,t){
 const side=r=>t(`${asText(r)}, ${perimeter(r)} metres of fence, ${area(r)} square metres`,`${asText(r)}，周长 ${perimeter(r)} 米，面积 ${area(r)} 平方米`)
 return side(p.a)+' → '+side(p.b)
}
export const options={
 answer:{yes:['Yes','能'],no:['No','不能'],unsure:['Not sure','不确定']},
 reason:{most:['Most of the cases fit.','符合规律的例子占大多数。'],one:['One exception breaks “always”.','只要有一个例外，“一定”就不成立。'],new:['We need an even bigger sample.','我们还需要看更多例子。']},
 confidence:{guess:['A guess','我在猜'],likely:['Fairly sure','比较有把握'],sure:['Very sure','很确定']}
}
export function record(state={},t){
 const result=state.done?(state.reason==='one'&&state.answer==='no'?t('Explained why one is enough','解释了为什么一个反例就够了'):t('Revisited the claim','回看了原来的说法')):''
 return Object.fromEntries([...Object.keys(options).map(key=>[key,options[key][state[key]]?t(...options[key][state[key]]):'']),['result',result]])
}
export function demo(){return {answer:'no',reason:'one',confidence:'sure',done:true,all:true,step:3}}
export function preview(){return {...demo(),all:false,step:3}}
