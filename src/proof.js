import {proofDefs,triptych,drawPlot,strip,largePlot} from './proof-art.js'
import {pull,family,measure} from './proof-core.js'
import {makeDraggable} from './peg.js'

export const preview=()=>({autoplay:true})
export const demo=()=>({stage:'why',done:true,kind:'fixed',x:2,ratio:6,abstract:true,q:100})
const sign=n=>(n>0?'+':n<0?'−':'')+Math.abs(n)
const clamp=(x,min,max,df)=>Number.isInteger(x)&&x>=min&&x<=max?x:df

export function mount(root,c){
 const {t,icon}=c,s=c.state.proof
 s.q=clamp(s.q,0,100,0)
 s.x=clamp(s.x,1,4,2)
 s.ratio=clamp(s.ratio,5,8,6)
 s.param=clamp(s.param,2,12,3)
 if(!['fixed','similar'].includes(s.kind))s.kind=c.state.lab.mode==='similar'?'similar':'fixed'
 const el=key=>root.querySelector('[data-proof="'+key+'"]')
 let frame,timer
 function stop(){
  clearTimeout(timer)
  cancelAnimationFrame(frame)
 }
 function stage(next){
  stop();s.stage=next
  c.sound('pick');c.save()
  render()
  root.focus({preventScroll:true})
  window.scrollTo({top:0,behavior:'instant'})
 }
 function three(){
  const ns=[5,6,7]
  root.innerHTML=proofDefs()+`<article class="pr-three">
   <div class="pr-head">
    <div><p class="eyebrow">${t('One move · three fields','同一招 · 三块草地')}</p><h1>${t('Two metres more.','都多了两米。')}</h1></div>
    <div>${c.pip(t('“Make every square 2 m shorter and 3 m wider. Will all three gain grass?”','“把三个正方形都缩短 2 米，再加宽 3 米。它们都会变大吗？”'))}</div>
   </div>
   <div class="pr-desk"><div class="pr-plots">
    ${ns.map(n=>`<figure data-proof="plot${n}">
      <figcaption><span class="pr-start">${n} × ${n}</span> ${icon('arrow')} <b data-pr="dims"></b></figcaption>
      ${triptych(n,n)}
      <div class="pr-tally"><span>${t('Fence','围栏')} <b data-pr="perim"></b></span><span>${t('Area','面积')} <b data-pr="area"></b></span></div>
      <span class="pr-change" data-pr="change"></span>
    </figure>`).join('')}
   </div></div>
   <div class="pr-yarn actions">
    <button class="btn green" data-proof="play"></button>
    <div class="pr-range"><label for="pr-slide"><span>${t('Square','正方形')}</span><b data-proof="added"></b><span>${t('New shape','新长方形')}</span></label>
    <input id="pr-slide" type="range" min="0" max="100" step="1" value="${s.q}" data-proof="slide" aria-label="${t('Pull the three fences together','同时拉动三条围栏')}"></div>
    <button class="btn primary" data-proof="next">${t('Prove a better rule','证明新规律')} ${icon('arrow')}</button>
   </div>
   <div class="pr-caption"><span class="pr-before">${t('Original square','原正方形')}</span>
   <button class="pr-link" data-proof="formula" aria-expanded="false">${icon('hint')} ${t('Why these three?','为什么是这三块？')}</button></div>
   <p class="pr-note" hidden data-proof="identity">${t('Start with a square of side n. After the full pull the change in area is','如果正方形的边长是 n，拉到底后，面积的变化是')} <b>(n − 2)(n + 3) − n² = n − 6.</b> ${t('Try 5, 6 and 7. Every fence gains 2 × (3 − 2) = 2 m.','分别代入 5、6、7 试试。三块地的围栏都增加 2 × (3 − 2) = 2 米。')}</p>
   <div class="sr" role="status" data-proof="announce"></div></article>`
  const btn=el('play'),slider=el('slide')
  let running=false
  const info=ns.map(n=>{
   const figure=el('plot'+n),part=k=>figure.querySelector('[data-pr="'+k+'"]')
   return {n,figure,dims:part('dims'),p:part('perim'),area:part('area'),change:part('change')}
  })
  function draw(q){
   slider.value=q
   slider.setAttribute('aria-valuetext',t(q+'% pulled, '+q/50+' m extra fence', '拉开 '+q+'%，围栏多 '+q/50+' 米'))
   slider.style.setProperty('--pr-fill',q+'%')
   el('added').textContent=t('Fence +','围栏 +')+q/50+' m'
   for(const item of info){
    const {n,figure}=item,data=pull(n,q)
    drawPlot(figure,n,q/100)
    item.dims.textContent=q?data.a+' × '+data.b:'? × ?'
    item.p.textContent=data.p+' m'
    item.area.textContent=data.area+' m²'
    item.change.textContent=q?sign(data.change)+' m²':t('Area change?','面积变化？')
    item.change.dataset.sign=q?Math.sign(data.change):'none'
   }
   s.q=q
   if(q===100){
    if(!s.seen)c.sound('reveal')
    s.seen=true
    el('announce').textContent=t('All three fences grew by two metres. Area changed by minus one, zero and plus one square metre.','三块地的围栏都增加了两米，面积依次减少一平方米、不变、增加一平方米。')
   }else if(q===0)el('announce').textContent=''
   el('next').disabled=!s.seen
   if(!running){
    btn.innerHTML=icon(q===100?'reset':'play')+(q===100?t('Pull again','再拉一次'):t('Pull all three','一起拉动'))
   }
  }
  function play(){
   stop()
   if(running){running=false;draw(s.q);c.save();return}
   c.sound('thread')
   if(c.reduced()){draw(s.q===100?0:100);c.save();return}
   const start=s.q===100?0:s.q
   running=true
   btn.innerHTML=icon('pause')+t('Pause','暂停')
   let at
   function tick(time){
    if(!at)at=time
    const progress=Math.min(1,(time-at)/(1300*(1-start/100)))
    const q=Math.round(start+(100-start)*(.5-Math.cos(progress*Math.PI)/2))
    if(q!==s.q||progress===1){running=progress!==1;draw(q)}
    if(progress<1)frame=requestAnimationFrame(tick)
    else c.save()
   }
   frame=requestAnimationFrame(tick)
  }
  for(const item of info)makeDraggable(item.figure,slider,.96,.64,c,()=>{stop();running=false;draw(s.q)})
  btn.onclick=play
  slider.oninput=()=>{stop();running=false;draw(Number(slider.value))}
  slider.onchange=()=>{c.save();c.sound('drop')}
  el('next').onclick=()=>stage('why')
  el('formula').onclick=()=>{
   const note=el('identity')
   note.hidden=!note.hidden
   el('formula').setAttribute('aria-expanded',!note.hidden)
   if(!note.hidden)note.scrollIntoView({block:'nearest',behavior:c.reduced()?'instant':'smooth'})
  }
  draw(s.q)
  if(s.autoplay){
   delete s.autoplay
   if(c.reduced())play()
   else timer=setTimeout(play,460)
  }
 }
 function why(){
  const sim=s.kind==='similar'
  const title=sim?t('Keep the shape.','形状不变。'):t('Pin one side.','钉住一条边。')
  const sub=sim?t('Pull both sides by the same factor. The dashed edge marks the original.','让两条边按相同倍数伸长。虚线标出原来的位置。'):t('Slide the far fence out. The striped grass is the new part.','把右边的围栏向外拉。条纹标出的就是新增的草地。')
  root.innerHTML=proofDefs()+`<article class="pr-why stage-grid">
  <div class="pr-mat">
   <div data-proof="strip"></div>
   <div class="pr-range">
     <label for="pr-scale"><span>${sim?t('Scale both sides','同时放大两边'):t('Pull this far','向右拉')}</span><b data-proof="length"></b></label>
     <input type="range" data-proof="scale" id="pr-scale" min="${sim?5:1}" max="${sim?8:4}" step="1" value="${sim?s.ratio:s.x}">
   </div>
  </div>
  <div class="pr-talk">
   <div class="pr-options" role="group" aria-label="${t('Choose a condition','选择条件')}">${['fixed','similar'].map((key,i)=>`<button data-proof="${key}" aria-pressed="${s.kind===key}">${icon(i?'expand':'pin')} ${i?t('Similar shapes','相似长方形'):t('One fixed side','固定一边')}</button>`).join('')}</div>
   <h1>${title}</h1>
   <p class="lead">${sub}</p>
   <div class="pr-tape" data-proof="readout"></div>
   <div class="pr-reason" data-proof="reason" role="status"></div>
   <div class="actions">
    <button class="btn ${s.abstract?'':'primary'}" data-proof="letters" aria-pressed="${!!s.abstract}">${icon(s.abstract?'ruler':'spark')} ${s.abstract?t('Use numbers','看数字'):t('Why it always works','为什么总成立？')}</button>
    <button class="btn primary" data-proof="exam" ${s.abstract?'':'hidden'}>${t('Try it alone','独立调查')} ${icon('arrow')}</button>
   </div>
   <div class="pr-return">
    <button class="pr-link" data-proof="back">${icon('back')} ${t('Three fields','三块地')}</button>
    <button class="pr-link" data-proof="infinite">${icon('star')} ${t('Bonus · Is there a limit?','加题 · 有上限吗？')}</button>
   </div>
  </div></article>`
  const slider=el('scale')
  function draw(){
   const {h,w,k,p,area}=measure(s.kind,s.x,s.ratio)
   el('strip').innerHTML=strip(s,t)
   const label=sim?'× '+k:'+'+s.x+' m'
   el('length').textContent=label
   slider.setAttribute('aria-valuetext',label)
   slider.style.setProperty('--pr-fill',(slider.value-slider.min)/3*100+'%')
   const totals=sim?['× '+k,'× '+k*k]:['+'+2*s.x+' m','+'+3*s.x+' m²']
   el('readout').innerHTML=`<div><span>${t('Sides','边长')}</span><strong>3 × 4</strong> ${icon('arrow')} <strong>${h} × ${w}</strong> <b>${t('metres','米')}</b></div>
    <div><span>${t('Fence','周长')}</span><strong>14 m</strong> ${icon('arrow')} <strong>${p} m</strong><b>${totals[0]}</b></div>
    <div><span>${t('Area','面积')}</span><strong>12 m²</strong> ${icon('arrow')} <strong>${area} m²</strong><b>${totals[1]}</b></div>`
   const fixedWhy=t('If one side stays at <b>a &gt; 0</b>, a longer fence means the other side grew by some <b>x &gt; 0</b>. The two edges add <b>2x</b> of fence. The strip adds <b>ax &gt; 0</b> of grass. Fractional lengths work too.','固定一边 <b>a &gt; 0</b>。周长变长，另一边一定增加了某个长度 <b>x &gt; 0</b>。上下两条边共增加 <b>2x</b>，新增面积 <b>ax &gt; 0</b>。非整数边长也成立。')
   const similarWhy=t('For similar rectangles, a longer fence means a scale factor <b>k &gt; 1</b>. Every edge grows by that factor. The area becomes <b>(ka)(kb) = k²ab &gt; ab</b> for any positive sides.','相似长方形的周长变长，说明放大倍数 <b>k &gt; 1</b>。两边都变为原来的 k 倍。任意正边长都有 <b>(ka)(kb) = k²ab &gt; ab</b>，面积必然增大。')
   el('reason').innerHTML=s.abstract?(sim?similarWhy:fixedWhy):sim?t('Every edge is now <b>'+k+'</b> times as long. The grass covers <b>'+k+' × '+k+' = '+k*k+'</b> times as much ground.','每条边都变为原来的 <b>'+k+'</b> 倍，面积变为原来的 <b>'+k+' × '+k+' = '+k*k+'</b> 倍。'):t('Two edges each gain <b>'+s.x+' m</b>. The new strip measures <b>3 × '+s.x+' = '+3*s.x+' m²</b>. What if we started with different numbers?','两条边各多出 <b>'+s.x+' 米</b>。新增长条的面积是 <b>3 × '+s.x+' = '+3*s.x+' 平方米</b>。换一组数字还成立吗？')
  }
  makeDraggable(el('strip'),slider,50,sim?-37.5:0,c)
  slider.oninput=()=>{s[sim?'ratio':'x']=Number(slider.value);draw()}
  slider.onchange=()=>{c.save();c.sound('drop')}
  for(const key of ['fixed','similar'])el(key).onclick=()=>{
   if(key===s.kind)return
   s.kind=key;c.sound('tap');c.save();why();el(key).focus({preventScroll:true})
  }
  el('letters').onclick=()=>{
   c.sound('reveal');s.abstract=!s.abstract
   if(s.abstract)s.done=true
   c.save();why();el('letters').focus({preventScroll:true})
   if(!c.reduced())el('reason').animate([{opacity:.3,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],{duration:400})
  }
  el('exam').onclick=()=>{c.sound('win');c.go('exam')}
  el('back').onclick=()=>stage('three')
  el('infinite').onclick=()=>stage('infinite')
  draw()
 }

 function infinite(){
  root.innerHTML=proofDefs()+`<article class="stage-grid pr-why">
   <div class="pr-mat">
    <div data-proof="large"></div>
    <div class="pr-range">
     <label for="pr-param"><span>${t('Shorten by t, widen by t + 1','一边缩短 t，另一边加长 t + 1')}</span><b data-proof="param"></b></label>
     <input id="pr-param" type="range" min="2" max="12" step="1" value="${s.param}" data-proof="t">
    </div>
   </div>
   <div class="pr-talk">
    <p class="eyebrow">${t('For curious minds · beyond the map','深入调查 · 地图之外')}</p>
    <h1>${t('How big is safe?','多大才保险？')}</h1>
    <p class="lead">${t('Can we rescue the rule by banning short sides? Pick any whole t ≥ 2. Start with a square of side','只要禁止短边太小，规律就能成立吗？任选整数 t ≥ 2，从一个正方形出发，边长为')} <b>n = t(t + 1) − 1.</b></p>
    <div class="pr-tape" data-proof="example" role="status"></div>
    <p>${t('The yellow strip is one square metre smaller than the blue strip. Every time.','黄色条带总比蓝色条带少一平方米。')} <br><strong>(n − t)(n + t + 1) = n² + n − t(t + 1) = n² − 1.</strong></p>
    <p>${t('The fence gains 2 m. The shortest side, <b>t² − 1</b>, can pass any minimum you set. The slider stops at 12. The argument never stops.','周长增加 2 米。最短边 <b>t² − 1</b> 可以超过任何给定的下限。滑块停在 12，证明可以一直走下去。')}</p>
    <div class="actions"><button class="btn green" data-proof="back">${icon('back')} ${t('Back to the proof','回到证明')}</button></div>
   </div></article>`
  const range=el('t')
  function draw(){
   const item=family(s.param),{a,b,n,oldP,newP,before,after}=item
   range.style.setProperty('--pr-fill',(s.param-2)*10+'%')
   el('param').textContent='t = '+s.param
   el('large').innerHTML=largePlot(item)
   el('example').innerHTML=`<div><span>${t('Sides','边长')}</span><strong>${n} × ${n}</strong>${icon('arrow')}<strong>${a} × ${b}</strong><b>${t('metres','米')}</b></div>
    <div><span>${t('Fence','周长')}</span><strong>${oldP} m</strong>${icon('arrow')}<strong>${newP} m</strong><b>+2 m</b></div>
    <div><span>${t('Area','面积')}</span><strong>${before} m²</strong>${icon('arrow')}<strong>${after} m²</strong><b>−1 m²</b></div>`
  }
  range.oninput=()=>{s.param=Number(range.value);draw()}
  range.onchange=()=>{c.save();c.sound('drop')}
  el('back').onclick=()=>stage('why')
  draw()
 }
 function render(){
  if(s.stage==='infinite')infinite()
  else if(s.stage==='why')why()
  else three()
 }
 render()
 return stop
}
