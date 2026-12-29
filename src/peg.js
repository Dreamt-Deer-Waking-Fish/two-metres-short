// The same knitted handle works on three linked fields and on the proof strip.
// The native range remains the alternate tap target and keyboard control.
export function peg(angle=0,r=1){
 return `<g data-peg="" transform="scale(${r})">
  <circle cy="3" r="17" fill="#81431f" stroke="#6f300d" stroke-width="1.4"/>
  <circle cy=".5" r="17" fill="url(#rx-gold)" stroke="#934318" stroke-width="1.6"/>
  <circle r="13.5" fill="none" stroke="#894a1b" stroke-width="1.3" stroke-dasharray="1.1 2.2"/>
  <path d="M-8 0H8M-4 -4 -8 0 -4 4M4 -4 8 0 4 4" transform="rotate(${angle})" fill="none" stroke="#602d11" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle r="32" fill="transparent"/>
 </g>`
}
export function makeDraggable(host,slider,dx,dy,c,begin){
 let track=null
 const emit=(type)=>slider.dispatchEvent(new Event(type,{bubbles:true}))
 function point(event){
  return new DOMPoint(event.clientX,event.clientY).matrixTransform(track.transform)
 }
 host.addEventListener('pointerdown',event=>{
  const peg=event.target.closest('[data-peg]')
  if(!peg||track||event.button!==0||!event.isPrimary)return
  event.preventDefault()
  begin?.()
  track={transform:peg.ownerSVGElement.getScreenCTM().inverse(),value:Number(slider.value),id:event.pointerId,
   x:event.clientX,y:event.clientY,moved:false}
  track.at=point(event)
  host.setPointerCapture(track.id)
  host.classList.add('pr-dragging')
  slider.focus({preventScroll:true})
  c.sound('pick')
 })
 host.addEventListener('pointermove',event=>{
  if(event.pointerId!==track?.id)return
  if(Math.hypot(event.clientX-track.x,event.clientY-track.y)>5)track.moved=true
  const v=point(event)
  const offset=((v.x-track.at.x)*dx+(v.y-track.at.y)*dy)/(dx*dx+dy*dy)
  const next=Math.max(+slider.min,Math.min(+slider.max,Math.round(track.value+offset)))
  if(next!==+slider.value){slider.value=next;emit('input')}
 })
 function end(event){
  if(event.pointerId!==track?.id)return
  const was=track.value,dragged=track.moved
  track=null
  host.classList.remove('pr-dragging')
  if(event.type==='pointercancel'){slider.value=was;emit('input')}
  else if(!dragged&&was===Number(slider.value)){
   slider.value=was===+slider.max?slider.min:slider.max
   emit('input')
  }
  emit('change')
 }
 host.addEventListener('pointerup',end)
 host.addEventListener('pointercancel',end)
 host.addEventListener('lostpointercapture',e=>{
   if(track?.id===e.pointerId){track=null;host.classList.remove('pr-dragging');emit('change')}
 })
}
