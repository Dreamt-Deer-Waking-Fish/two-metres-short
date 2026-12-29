import {artDefs,fill,use,path,box,label,fibre,compass} from './rect-art.js'
import {peg} from './peg.js'

export function proofDefs(){
 // One origin for all the pieces. Clipping this sheet changes the boundary
 // continuously while leaving the weave and individual flowers in place.
 let grass=''
 for(let j=0;j<8;j++)for(let i=0;i<11;i++){
  const s=(17*i+39*j+41*i*j+4)%97
  const u=32*i+16,v=32*j+16
  grass+=box(u-15.5,v-15,31,30.5,4,s%2?'#f7ed9b':'#406329','opacity=".12" stroke="#345424" stroke-width="1.7"')
   +use('tuft',u+((s%7)-3)*2,v+6,.74,s%59-30)
   +path(`M${u+8} ${v-9}l-2 3`,'#f8efa0',1.3)
  if(s%8===4||s%11===6)grass+=use('daisy',u-4,v-3,.87,s)
  if(s%9===5)grass+=use('daisy',u+1,v-6,.55,s)
 }
 return `<svg aria-hidden="true" class="pr-defs" width="0" height="0"><defs>${artDefs()}
 <g id="pr-grass">${box(0,0,352,256,0,fill('grass'))}${grass}
 ${path(Array.from({length:12},(_,i)=>'M'+32*i+' 0v256').join('')+Array.from({length:9},(_,i)=>'M0 '+i*32+'h352').join(''),'#3e662f',1.05,'opacity=".76"')}</g>
 <pattern id="pr-new" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><rect width="12" height="12" fill="#f6c758"/><path d="M0 0V12" stroke="#ffebb0" stroke-width="5"/></pattern>
 <pattern id="pr-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M0 32V0H32" fill="none" stroke="#907f50" stroke-width="1.5" opacity=".44"/></pattern>
 </defs></svg>`
}
function boundary(x,y,w,h,stroke=5){
 const d=`M${x+4} ${y}h${w-8}q4 0 4 4v${h-8}q0 4-4 4h${8-w}q-4 0-4-4v${8-h}q0-4 4-4Z`
 return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([a,b])=>use('post',a,b,stroke/6)).join('')+fibre(d,stroke)
}
const ghost=(x,y,w,h)=>box(x,y,w,h,3,'none','stroke="#fff6d9" stroke-width="5" stroke-dasharray="7 5"')
 +box(x,y,w,h,3,'none','stroke="#2b5e76" stroke-width="3" stroke-dasharray="7 5"')
export function triptych(id,n){
 const x=26,y=255
 return `<svg viewBox="0 0 372 285" aria-hidden="true">
 <defs><clipPath id="pclip${id}"><rect data-pr="clip" x="0" y="0" width="160" height="160" rx="5"/></clipPath></defs>
 <g transform="translate(${x} ${y})">
 ${box(0,-224,320,224,2,'url(#pr-grid)')}
 ${use('pine',294,-196,1.4)}${use('pine',311,-194,1.05)}
 <rect data-pr="soil" x="0" y="-9" height="18" width="160" rx="5" fill="url(#rx-sod)"/>
 <g data-pr="grass" transform="translate(0 -160)"><use href="#pr-grass" clip-path="url(#pclip${id})"/></g>
 <g data-pr="line"></g>
 <g data-pr="ghost">${ghost(0,-n*32,n*32,n*32)}</g>
 <g data-pr="corner">${peg(34,.95)}</g>
 </g></svg>`
}
export function drawPlot(figure,n,t){
 const w=(n+3*t)*32,h=(n-2*t)*32
 const part=name=>figure.querySelector(`[data-pr="${name}"]`)
 part('clip').setAttribute('width',w);part('clip').setAttribute('height',h)
 part('grass').setAttribute('transform','translate(0 -224)')
 part('clip').setAttribute('y',224-h)
 part('soil').setAttribute('width',w)
 part('line').innerHTML=boundary(0,-h,w,h,6)
 part('corner').setAttribute('transform',`translate(${w} ${-h})`)
 part('ghost').style.opacity=t===0?0:1
}
const bracket=(x,y,length,txt,col,dir=1)=>path(`M${x} ${y}v${7*dir}h${length}v${-7*dir}`,col,2.3)+label(x+length/2,y+(dir>0?30:-17),txt,20,col)
const pin=(x,y)=>use('stud',x,y,1.38)
export function strip(s,t){
 const sim=s.kind==='similar',a=3,b=4,unit=50,ratio=s.ratio/4
 const w=unit*(sim?b*ratio:b+s.x),h=unit*a*(sim?ratio:1)
 const x=88,y=423,W=unit*b,H=unit*a
 const abs=s.abstract
 const o=abs?'b':b+' m',side=abs?'a':a+' m',extra=abs?'x':s.x+' m',factor=abs?'k':ratio
 const baseColor='#244e47',added='#a7321e'
 const topY=y-h
 const marker=sim?bracket(x,topY-14,w,abs?'kb':w/unit+' m',added,-1):bracket(x+W,topY-14,w-W,extra,added,-1)+bracket(x,topY-14,W,o,baseColor,-1)
 return `<svg viewBox="0 0 560 506" aria-hidden="true"><defs><clipPath id="stripClip">${box(0,0,b*32,a*32,4,'#000')}</clipPath></defs>
 ${compass(499,54,.94)}
 ${use('pine',47,62,1.6)}${use('pine',65,64,1.2)}
 ${box(x,y-300,400,300,0,'url(#pr-grid)')}
 ${box(x+2,y-8,w,20,5,fill('sod'))}
 ${box(x,topY,w,h,4,'url(#pr-new)')}
 <g transform="translate(${x} ${y-H}) scale(${unit/32})"><use clip-path="url(#stripClip)" href="#pr-grass"/></g>
 ${boundary(x,topY,w,h,6.5)}${ghost(x,y-H,W,H)}
 ${sim?'':pin(x,y-H)+pin(x,y)}
 <g transform="translate(${x+w} ${sim?topY:topY+h*.5})">${peg(sim?-37:0,1.16)}</g>
 ${marker}
 ${bracket(x,y+19,W,o,baseColor)}
 ${sim?'':bracket(x+W,y+19,w-W,extra,added)}
 ${path(`M${x-11} ${y-H}h-8v${H}h8`,baseColor,2.5)}
 ${label(x-46,y-H/2+6,side,20,baseColor)}
 ${sim?label(x+w+30,y-h/2+6,abs?'ka':h/unit+' m',18,added):''}
 ${label(x+W/2,y-H/2+8,abs?'a × b':'12 m²',25,'#21391f','stroke="#e5ebae" stroke-width="4" paint-order="stroke"')}
 <g transform="translate(${sim?x+w*.5:x+W+(w-W)/2} ${sim?topY+(h-H)/2:y-H/2}) ${!sim&&s.x===1?'rotate(-90)':''}">
 ${label(0,7,sim?(abs?'(k² − 1)ab':'+'+(a*b*(ratio**2-1))+' m²'):(abs?'+ ax':'+'+s.x*a+' m²'),21,'#773015','stroke="#fff0b8" stroke-width="3" paint-order="stroke"')}</g>
 <g transform="translate(${x+W/2} 54)">
 ${box(-89,-22,178,44,20,'#fcf4d6','stroke="#bb9357" stroke-width="1.6"')}
 ${label(0,6,sim?t('Scale × ','相似比 × ')+factor:t('Pinned side','钉住左边'),18,baseColor)}</g></svg>`
}

export function largePlot({n,a,b}){
 const x=66,y=360,u=420/b,w=n*u,h=a*u
 return `<svg viewBox="0 0 560 430" aria-hidden="true">
 ${box(x,y-w/1.19,w,w/1.19,0,'url(#pr-grid)')}
 <g transform="translate(0 48) scale(1 .86)">
 ${box(x,360-h,420,h+10,4,fill('sod'))}
 ${box(x,360-h,420,h,3,fill('grass'))}
 ${box(x+w,360-h,420-w,h,0,'url(#pr-new)')}
 ${box(x,360-w,w,w-h,0,'#c5dfec','opacity=".8"')}
 ${boundary(x,360-h,420,h,6)}
 ${ghost(x,360-w,w,w)}</g>
 ${bracket(x,378,420,b+' m','#9c3723')}
 ${label(523,360-h*.43+4,a+' m',19,'#9c3723')}
 ${label(x+w/2,360-h*.43,n+' × '+n,24,'#1f4835','stroke="#ebf5b3" stroke-width="5" paint-order="stroke"')}
 ${use('pine',466,49,2.2)}${use('pine',446,62,1.65)}
 </svg>`
}
