import {area, perimeter} from './math.js';
import {dims} from './rect-rules.js';
import {artDefs, box, compass, contours, dot, fibre, fill, label, linear, meadow, path, use} from './rect-art.js';

export const rulerX = n => 54+(n-1)*34;

function house(x,y,scale) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cx="1" cy="6" rx="18" ry="4.7" fill="#543918" opacity=".2"/>
    ${box(-11,-9,22,15,1,'#ffe8a8','stroke="#a77b42" stroke-width="1"')}
    ${box(4,-18,3.7,8,.8,'#803f2c')}
    <path fill="#b23724" stroke="#a23924" stroke-width="1" d="M-14 -8L-7 -17H7L14 -8Z"/>
    ${path('M-9 -12H9M-8 -15H8','#e2874f',1.4)}
    ${box(-2,-3,4,9,1,'#643a27')}
    ${box(-8,-4,4,5,.6,'#57725a')}
    ${box(4,-4,4,5,.6,'#57725a')}
    ${path('M-10 4h7M3 4h7','#b4834b',1.1)}
  </g>`;
}

function landscape() {
  const peaks = [
    'M19 391V365Q72 344 114 359T218 354T330 370T423 342T566 355V391Z',
    'M19 390V371Q72 352 157 363T285 359T440 363T566 361V398Z',
    'M19 393V382Q80 367 198 379T353 374T469 373T566 381V396Z'
  ];
  return `
    <path d="${peaks[0]}" fill="#809f75"/>
    <path d="${peaks[1]}" fill="#9cb670"/>
    <path d="${peaks[2]}" fill="#c0ce79"/>
    ${path('M376 349 Q374 357 361 358 T356 368 Q387 367 374 375 T329 390','#b7e2d6',8)}
    ${path('M376 349 Q374 357 361 358 T356 368 Q387 367 374 375 T329 390','#72afa1',4)}
    ${path('M54 367 Q105 386 143 365T201 366T295 369Q313 369 329 381','#f7dda0',4)}
    ${[52,67,103,169,194,226,245,301,325,392,425,452,463,474,517,530,544].map((x,i)=>
      use('pine',x,354+(i*33)%22,1+((19*i)%8)/10)).join('')}
    ${house(135,365,1.25)}${house(266,368,1.5)}${house(413,366,.91)}${house(495,377,1.2)}
    ${Array.from({length:18},(_,i)=>use('tuft',33+30*i,380+(i%3)*3,.64,i*57%45-25)).join('')}
    ${fibre('M40 372C97 370 109 389 155 376S222 389 276 377S345 389 398 376S507 386 549 373',3)}
  `;
}

function roller(x) {
  return `<g data-lm-roller style="transform:translateX(${x}px)">
    ${box(-8,315,26,135,11,'#63371f','opacity=".28"')}
    ${box(-11,310,22,140,11,fill('wood'),'stroke="#724321" stroke-width="1.4"')}
    ${box(-12,325,24,108,6,fill('roll'),'stroke="#bd8b49" stroke-width="1.6"')}
    ${[320,433].map(y=>box(-15,y,30,8,3,fill('brass'),'stroke="#8b5923" stroke-width="1.2"')).join('')}
    <g class="lm-hand">
      ${dot(0,380,20,'#754921')}
      ${dot(0,377,20,fill('gold'),'stroke="#77461c" stroke-width="1.7"')}
      ${dot(0,377,16,'none','stroke="#875b25" stroke-width="1.8" stroke-dasharray="2 3"')}
      ${path('M-5 372L-10 377L-5 382M5 372L10 377L5 382M-9 377H9','#56351f',2.8)}
    </g>
    ${label(0,423,8,18,'#372e1c')}
  </g>`;
}

export function mapArt(t) {
  const x=rulerX(8);
  return `<svg class="lm-drawing" viewBox="0 0 584 474" aria-hidden="true" focusable="false">
    <defs>
      ${artDefs()}
      ${linear('rx-roll',['#ac7d3e','#f4dca1','#fff1c3','#fae4af','#dabb78','#bd8f55'])}
      ${linear('rx-sky',['#ace0da','#e0ebc8','#f1e7b2'],true)}
      <clipPath id="lm-map-clip"><rect x="22" y="327" width="540" height="106" rx="6"/></clipPath>
      <clipPath id="lm-reveal"><rect data-lm-reveal x="22" y="327" width="${x-22}" height="106"/></clipPath>
      <clipPath id="lm-margin"><rect x="19" y="17" width="546" height="438" rx="14"/></clipPath>
      <g id="lm-etched">
        ${landscape()}
      </g>
    </defs>
    ${box(5,10,574,457,28,'#64401f')}
    ${box(5,4,574,458,28,fill('flax'),'stroke="#9d7148" stroke-width="2"')}
    ${box(9,8,566,449,24,'#295948')}
    ${box(14,13,556,439,22,'none','stroke="#f0d598" stroke-width="1.4" stroke-dasharray="6 5"')}
    ${box(20,19,544,426,17,fill('paper'),'stroke="#705131" stroke-width="1.2"')}
    <g clip-path="url(#lm-margin)">
      ${contours()}
      ${use('pine',34,205,1.6)}${use('pine',48,192,1.05)}
      ${use('pine',536,159,1.2)}${use('pine',554,179,1.75)}
      ${compass(522,54,.9)}
      ${house(57,61,1.1)}${use('pine',37,58,1.45)}${use('pine',78,69,.84)}
      ${path('M273 75Q286 96 301 130T296 199Q305 231 287 245T297 305','#91bab0',3,'opacity=".72"')}
      ${path('M265 75Q278 96 293 130T288 199Q297 231 279 245T289 305','#b1cbbe',2,'opacity=".72"')}
      ${path('M283 68Q296 97 311 130T306 199Q315 231 297 245T307 305','#b1cbbe',2,'opacity=".72"')}
    </g>
    ${path('M40 306H544','#9d8657',1.2,'stroke-dasharray="4 6"')}
    <g clip-path="url(#lm-map-clip)">
      ${box(22,327,540,107,4,fill('flax'))}
      <use href="#lm-etched" opacity=".26"/>
      <g clip-path="url(#lm-reveal)">
        ${box(22,327,540,68,0,fill('sky'))}
        ${box(22,392,540,42,0,'#ffecac')}
        <use href="#lm-etched"/>
      </g>
      ${path('M25 392H560','#ab7c4d',1.4)}
    </g>
    ${box(22,327,540,106,6,'none','stroke="#997140" stroke-width="1.5"')}
    <g data-lm-compares></g>
    <g data-lm-ticks></g>
    ${roller(x)}
  </svg>`;
}

function fieldIcon(x,y,type) {
  return type==='area' ?
    `<g transform="translate(${x} ${y}) rotate(11)">
      ${box(-10,-8,20,19,3,'#426329')}
      ${box(-10,-10,20,19,3,fill('grass'),'stroke="#527832"')}
      ${use('tuft',1,5,1.2)}
    </g>` :
    `<g transform="translate(${x} ${y}) rotate(-25)">
      ${box(-9,-9,18,18,4,fill('wood'))}
      ${fibre('M-8 -5H8 M-8 0H8 M-8 5H8',4.6)}
      ${path('M-10 -9 H10 M-10 9 H10','#83431f',4.4)}
      ${path('M-10 -10H10 M-10 8H10','#e2ab57',3)}
    </g>`;
}

function sidePlot(x,r,dx,dy) {
  const w=dx*r[1], h=dy*r[0];
  return `
    ${label(x,82,dims(r)+' m',21)}
    ${meadow(x-w*.5,158-h*.5,r[1],r[0],dx,dy,{reveal:true})}
    ${box(x-108,247,216,45,11,'#e5d2a0','opacity=".6"')}
    ${box(x-108,244,216,45,11,'#fff7dc','stroke="#c8ac76" stroke-width="1.35"')}
    ${fieldIcon(x-88,267,'fence')}
    ${label(x-46,274,perimeter(r)+' m',19)}
    ${path(`M${x-6} 253v27`,'#ba9e6c',1.2)}
    ${fieldIcon(x+13,267,'area')}
    ${label(x+62,274,area(r)+' m²',19)}
  `;
}

export function drawMap(svg,t,rule,result) {
  const {sample,first} = result;
  const title = !sample ? t('No comparison','没有可比较的地块') :
    first ? t('First exception','最早出现的反例') : t('A pair that fits','符合规律的一对');
  const colour = first?'#a73520':'#265744';
  const tag = `
    <path d="M143 28H441L431 44L441 60H143L153 44Z" fill="${colour}"/>
    ${path('M156 32H428M156 56H428','#ffe8b2',1.2,'stroke-dasharray="4 5" opacity=".8"')}
    ${label(292,50,title,19,'#fff8df')}`;
  let content;
  if (sample) {
    const {a,b}=sample;
    const dx=Math.min(40,213/Math.max(a[1],b[1]),158/Math.max(a[0],b[0]));
    content=sidePlot(157,a,dx,.77*dx)+sidePlot(427,b,dx,.77*dx)+`
      ${dot(292,154,18,'#fff7dc','stroke="#9b7a45" stroke-width="1.5"')}
      ${path('M282 154H302M294 146L302 154L294 162',colour,3)}`;
  } else {
    content=compass(292,171,2.4)+label(148,178,'?',52,'#97794a')+label(436,178,'?',52,'#97794a');
  }
  const x=rulerX(rule.hi);
  const ticks=Array.from({length:15},(_,i)=>{
    const n=i+1, u=rulerX(n);
    return path(`M${u} 392v7`,'#866e46',1.4)+label(u,423,n,19,n<rule.lo?'#786f5e':'#3d3927')+
      (n<rule.lo?path(`M${u-10} 418l20 -8`,'#9b8054',2):'');
  }).join('');
  svg.querySelector('[data-lm-compares]').innerHTML=tag+content;
  svg.querySelector('[data-lm-reveal]').setAttribute('width',x-22);
  svg.querySelector('[data-lm-ticks]').innerHTML=ticks;
  const dowel=svg.querySelector('[data-lm-roller]');
  dowel.style.transform=`translateX(${x}px)`;
  dowel.querySelector('text').textContent=rule.hi;
}
