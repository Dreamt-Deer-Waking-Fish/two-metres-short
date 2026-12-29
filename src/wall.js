import {weave,totals,options,speak,asText,categories,valid} from './wall-logic.js'
import {area,perimeter} from './math.js'
export {preview,demo,record} from './wall-logic.js'

const names={
 up:['More grass','面积增加'],equal:['Same area','面积相同'],down:['Less grass','面积减少'],tie:['Same fence','周长相同']
}
const shortNames={up:['More','增加'],equal:['Equal','相等'],down:['Less','减小'],tie:['P tie','同周长']}
const columns=30,w=540,h=378
const center=i=>[9+i%columns*18,9+Math.floor(i/columns)*18]
const tags={up:'+',equal:'=',down:'−',tie:'/'}
function gridSVG(points,focus,t){
 const [x,y]=center(focus)
 const path=`M30 380C40 241 338 426 216 231S${x-70} ${y+150} ${x} ${y}`
 return `<svg class="ew-grid" viewBox="0 0 540 378" role="slider" tabindex="0" aria-label="${t('Inspect the evidence. Use the arrow keys.','查看证据，使用方向键移动。')}" aria-valuemin="1" aria-valuemax="630" aria-valuenow="1" focusable="true" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <g id="purl-up"><circle cy="1.7" r="6.7" fill="#0c291e"/><circle r="6.55" fill="#7cbd85"/><circle r="5.8" cy="-.65" fill="#a8d799"/><path d="M-2.8 0h5.6M0-2.8v5.6" stroke="#38734e" stroke-width="1.6" stroke-linecap="round"/></g>
 <g id="purl-down"><path d="M0-8 8 0 0 8-8 0Z" fill="#ff8457" stroke="#ffbe98"/><path d="M-3.1 0H3.1" stroke="#6f2917" stroke-linecap="round" stroke-width="2"/></g>
 <g id="purl-equal"><rect x="-6.8" y="-6.8" width="13.6" height="13.6" rx="2.5" fill="#ffd26d"/><path d="M-3.1-1.6H3.1M-3.1 1.6H3.1" stroke="#70500a" stroke-width="1.7" stroke-linecap="round"/></g>
 <g id="purl-tie"><circle r="5.4" fill="#284339" stroke="#bdc5ad" stroke-width="1.5"/><path d="M-4 4 4-4" stroke="#bdc5ad" stroke-width="1.5"/></g></defs>
 ${points.map(({kind,mine},i)=>{const [cx,cy]=center(i)
 return `<g transform="translate(${cx} ${cy})"><circle r="5.25" fill="#152c24" stroke="#4b7765" stroke-width=".9"/><use href="#purl-${kind}" style="--beat:${(i%30)*.012+Math.floor(i/30)*.029}s" class="ew-knot ew-${kind} ${mine?'ew-mine':''}"/></g>`}).join('')}
 <g class="ew-cord" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <g class="ew-draw"><path d="${path}" pathLength="1" stroke="#712214" stroke-width="7"/><path d="${path}" pathLength="1" stroke="#f04c30" stroke-width="5"/><path d="${path}" pathLength="1" stroke="#ff9975" stroke-width="1.3"/></g>
 <circle cx="${x}" cy="${y}" r="10" stroke="#ff6845" stroke-width="4"/><circle cx="${x}" cy="${y}" r="12" stroke="#fff0cc" stroke-width="1.3"/>
 </g><g class="ew-focus"><circle r="10.7" fill="none" stroke="#102e23" stroke-width="4"/><circle r="10.7" fill="none" stroke="white" stroke-width="2.5"/></g>
 </svg>`
}

export function mount(root,c){
 const {t,icon}=c, s=c.state.wall
 const real=valid(c.state.rect.example)
 const points=weave(c.state.rect.example), own=points.findIndex(p=>p.mine)
 const mineLabel=real&&!c.judge?t('Your pair','你的反例'):t('Sample pair','示例反例')
 const counts=totals
 if(s.pairKey!==undefined&&s.pairKey!==own){delete s.pin;delete s.all}
 s.pairKey=own
 const done=()=>s.step===3
 const allowed=i=>s.all||points[i].kind==='up'||i===own&&done()
 const first=points.findIndex(p=>p.kind==='up')
 let pin=Number.isInteger(s.pin)&&s.pin>=0&&s.pin<points.length&&allowed(s.pin)?s.pin:done()?own:first
 let inspect=done()||s.pin===pin
 root.innerHTML=`<div class="stage-grid ew-frame">
 <div class="ew-loom">
 <div class="ew-hoop">
 <span class="ew-stud"></span><span class="ew-stud"></span><span class="ew-stud"></span><span class="ew-stud"></span>
 <div class="ew-head"><b></b><span>${t('Whole metres · 1–8','整数边长 · 1–8 米')}</span></div>
 ${gridSVG(points,own,t)}
 <div class="ew-foot"></div></div>
 <div class="ew-read" aria-live="polite"></div>
 </div>
 <div class="ew-story"></div></div>`
 const find=sel=>root.querySelector(sel)
 const main=find('.ew-frame'),board=find('.ew-grid'),text=find('.ew-story'),read=find('.ew-read')
 const label=kind=>t(...names[kind])
 const value=r=>`<div class="ew-val"><b>${asText(r)}</b><span>${perimeter(r)} m</span><span>${area(r)} m²</span></div>`
 function select(i,manual=false){
  if(!allowed(i))return
  pin=i;const p=points[pin]
  if(manual){s.pin=i;c.save();inspect=true;main.classList.add('ew-inspecting')}
  find('.ew-focus').setAttribute('transform',`translate(${center(pin).join(' ')})`)
  find('.ew-focus').style.opacity=inspect&&pin!==own?'1':'0'
  board.setAttribute('aria-valuenow',String(pin+1))
  board.setAttribute('aria-valuetext',speak(p,t))
  read.innerHTML=`<button class="ew-change" data-step="-1" aria-label="${t('Previous pair','上一对')}">${icon('prev')}</button>
   <div class="ew-info"><div><span class="ew-status">${p.mine?mineLabel+' · ':''}${label(p.kind)}</span></div>
    <div class="ew-compare">${value(p.a)} ${icon('arrow')} ${value(p.b)}</div></div>
   <button class="ew-change" data-step="1" aria-label="${t('Next pair','下一对')}">${icon('next')}</button>`
 }
 function move(delta,kind){
  let i=pin
  for(let n=0;n<points.length;n++){
   i=(i+delta+points.length)%points.length
   if(allowed(i)&&(!kind||points[i].kind===kind)){select(i,true);return}
  }
 }
 function refresh(){
  main.dataset.show=s.all?'all':done()?'one':'green'
  find('.ew-head b').textContent=s.all?t('All 630 pairs','全部 630 对'):done()?t('Selection · 572 + 1','选取展示 · 572 + 1'):t('572 supporting pairs','572 对支持案例')
  find('.ew-foot').innerHTML=s.all?categories.map(k=>`<button type="button" data-kind="${k}" title="${t('Find the next pair · ','找到下一对 · ')+label(k)}"><b>${tags[k]}</b> ${counts[k]} <span>${label(k)}</span><small>${t(...shortNames[k])}</small><i class="sr-only">${t('Next match','查看下一对')} · ${label(k)}</i></button>`).join(''):`<span>${icon('eye')} ${t('Select a stitch to inspect a pair','点按针脚，逐对比较面积与周长')}</span>`
  if(!done()){
   const k=['answer','reason','confidence'][s.step||0]
   const question={
     answer:t('Do these 572 examples prove Pip’s rule?','572 个例子能证明这句话吗？'),
     reason:t('What led you there?','你是怎么想的？'),
     confidence:t('How sure are you of your reasoning?','你对自己的理由有多确定？')
   }
   text.innerHTML=`<div class="eyebrow">${icon('star')} ${t('The evidence wall','牧场证据墙')}</div>
    <h1>${t('572 witnesses','572 名证人')}</h1>
    ${c.pip(t('“Look! In every pair I pinned, the longer fence encloses more grass.”','“看，我钉上去的每一对里，围栏越长，草地就越大。”'))}
    <p class="ew-claim">${t('For rectangles, more fence <em>always</em> means more grass.','只要是长方形，围栏越长，面积就<em>一定</em>越大。')}</p>
    <div class="ew-q"><span>${1+(s.step||0)} / 3</span>${question[k]}</div>
    <div class="ew-options ew-opt-${k}">${Object.entries(options[k]).map(([id,labels])=>`<button type="button" class="btn ${s[k]===id?'green':''}" data-option="${id}">${k==='confidence'?`<span class="ew-ball ${id}"></span>`:''}${t(...labels)}</button>`).join('')}</div>
    ${s.step?`<button class="ew-back" data-wall="back">${icon('back')} ${t('Previous question','上个问题')}</button>`:''}`
  }else{
   const {a,b}=points[own]
   const custom=s.answer==='no'&&s.reason==='one'
   const answer=t(`${asText(b)} needs ${perimeter(b)-perimeter(a)} m more fence than 4 × 4, yet it covers ${area(b)===16?'the same area':(16-area(b))+' m² less'}.`,`${asText(b)} 比 4 × 4 多用 ${perimeter(b)-16} 米围栏，面积却${area(b)===16?'相同':'少了 '+(16-area(b))+' 平方米'}。`)
   text.innerHTML=`<div class="eyebrow">${icon('pin')} ${s.all?t('The full archive','完整记录'):mineLabel}</div>
   <h1>${s.all?t('24 exceptions','24 个反例'):t('One is enough.','一个就够了。')}</h1>
   ${s.all?`<p class="lead">${t('With whole sides from 1 to 8 metres, rotations count once. That gives 36 rectangles and 630 pairs. Set aside 34 with equal fences. Of the other 596, 572 fit.','边长取 1 到 8 的整数米，旋转只算一次。36 种长方形组成 630 对。去掉周长相等的 34 对，余下的 596 对里有 572 对符合规律。')}</p>
   <p class="ew-claim">${t('In 6 the area stays the same. In 18 it shrinks. Both break “always bigger”.','6 对面积相等，18 对面积变小。两种情况都能推翻“一定更大”。')}</p>`:`<p class="lead">${answer}</p>
   <p class="ew-claim ew-cross">${t('More fence <s>always</s> means more grass.','围栏越长，面积就<s>一定</s>越大。')}</p>
   ${c.pip(custom?t('“You’re right. All 572 pairs still fit. Only my word ‘always’ has to go.”','“你说得对。那 572 对都没算错，错的是‘一定’这两个字。”'):t('“Keep the 572. Can you find the word that one exception takes away?”','“572 对都可以保留。一个反例，能划掉我说的哪两个字？”'))}`}
   <div class="ew-more"><button data-wall="toggle" class="ew-toggle">${icon(s.all?'pin':'eye')} ${s.all?t('Spotlight my pair','聚焦这一对'):t('Reveal all 630 pairs','展开全部 630 对')}</button>
   <button data-wall="repeat" class="ew-back">${icon('reset')} ${t('Replay','重放')}</button></div>
   <div class="actions"><button class="btn primary" data-wall="advance">${t('Repair the rule','修正规律')} ${icon('arrow')}</button></div>`
  }
  select(allowed(pin)?pin:done()?own:first)
  c.save()
 }
 function spot(){
  inspect=true;s.done=true;s.step=3;s.all=false;pin=own;delete s.pin
  main.classList.remove('ew-inspecting','ew-arrival')
  void main.offsetWidth;main.classList.add('ew-arrival')
  refresh();c.sound('reveal')
 }
 const click=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const d=b.dataset
  if(d.step){
   const active=document.activeElement===b;move(+d.step)
   if(active)read.querySelector(`[data-step="${d.step}"]`).focus({preventScroll:true})
  }else if(d.kind){move(1,d.kind);c.sound('tap')}
  else if(d.option){
   s[['answer','reason','confidence'][s.step||0]]=d.option
   if(s.step===2){spot();if(matchMedia('(max-width:820px)').matches)main.scrollIntoView({block:'start',behavior:c.reduced()?'instant':'smooth'})}
   else{s.step=1+(s.step||0);c.sound('tap');refresh()}
   if(!e.detail)text.querySelector('button')?.focus()
  }else if(d.wall==='back'){s.step--;refresh();if(!e.detail)text.querySelector('button').focus()}
  else if(d.wall==='advance'){c.sound('pick');c.go('lab')}
  else if(d.wall==='toggle'){s.all=!s.all;pin=own;delete s.pin;main.classList.add('ew-inspecting');refresh();c.sound('thread');if(!e.detail)text.querySelector('[data-wall="toggle"]').focus();else if(matchMedia('(max-width:820px)').matches)main.scrollIntoView({block:'start',behavior:c.reduced()?'instant':'smooth'})}
  else if(d.wall==='repeat')spot()
 }
 main.addEventListener('click',click)
 board.addEventListener('keydown',e=>{
   const change={ArrowRight:1,ArrowLeft:-1,ArrowDown:30,ArrowUp:-30}
   if(change[e.key]){e.preventDefault();move(change[e.key])}
   if(e.key==='Home'||e.key==='End'){e.preventDefault();select(e.key==='Home'?points.findIndex((p,i)=>allowed(i)):points.findLastIndex((p,i)=>allowed(i)),true)}
 })
 board.addEventListener('click',e=>{
   const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse())
   if(x<0||x>=w||y<0||y>=h)return
   const i=Math.floor(x/18)+columns*Math.floor(y/18)
   if(allowed(i)){select(i,true);c.sound('tap')}
   else if(done()){s.all=true;refresh();select(i,true);c.sound('thread')}
   else c.note(t('An unpinned pair. Make a prediction to open the full archive.','这对还没有展示，先做出预测再打开完整记录。'))
 })
 if(done()&&!s.all)main.classList.add('ew-arrival')
 refresh()
}
