// A new choice can appear underneath a double click. Track a semantic
// activation at this spot, even if the first button has already unmounted.
// Pointer drags, repeated steppers, and keyboard/assistive clicks are separate.
export function guardChoices(root){
 const choices='[data-answer],[data-level],[data-fd=trace],[data-fd=finish],[data-fd=repair],[data-option],[data-wall=back],[data-lm-next],[data-rx=check],[data-ws=next],[data-exam],[data-proof=next],[data-proof=letters],[data-proof=exam]'
 let last=null
 const guard=e=>{
  const b=e.target.closest('button')
  if(!b||!b.matches(choices)||!e.detail||e.button!==0){last=null;return}
  const now=e.timeStamp,meaning=Object.entries(b.dataset).flat().join('/')+'/'+b.textContent
  const distance=last?Math.hypot(e.clientX-last.x,e.clientY-last.y):Infinity
  // Slow devices can deliver a browser-recognised double click well after 290 ms.
  // Replaced DOM buttons can also reset detail to 1. Cover both cases.
  if(last&&distance<=12&&now>=last.at&&(e.detail>1||now-last.at<290)&&meaning!==last.meaning){
   e.preventDefault();e.stopImmediatePropagation();return
  }
  last={x:e.clientX,y:e.clientY,at:now,meaning}
 }
 // Selecting new dimensions is an intervening action even when a keyboard or
 // native select dispatches no pointer click in the document.
 const edited=()=>{last=null}
 root.addEventListener('input',edited,true)
 root.addEventListener('change',edited,true)
 root.addEventListener('click',guard,true)
}
