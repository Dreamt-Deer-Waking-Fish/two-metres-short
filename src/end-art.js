import {artURL} from './assets.js'
/**
 * Paper, fibre, wood and yarn cut-outs for the last chapters.
 * Illustrations share a 600×448 coordinate system with the HTML controls.
 */
import {CUTS,targets,baseFence,ribbonEquation} from './end-logic.js';
import {area,perimeter} from './math.js';
export const escapeText=value=>String(value ?? '').replace(/[&<>"']/g, s=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[s]));
export function say(node,message) {
  if (node) { node.hidden=!message; node.textContent=message; }
}
export const dim=r=>r.join(' × ');
const el=(name,attrs,inner='')=>'<'+name+' '+attrs+'>'+inner+'</'+name+'>';
const text=(x,y,s,size=22,colour='#fff4d8',opts='')=>el('text',
  'x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+colour+'" font-family="var(--body)" text-anchor="middle" font-weight="850" '+opts,escapeText(s));
const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const rect=(x,y,w,h,r,c,opts='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" '+opts+'/>';
const path=(d,c,w,opts='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" '+opts+'/>';
const shift=(x,y,obj,opts='')=>el('g','transform="translate('+x+' '+y+') '+opts+'"',obj);

export function spoolMark(title) {
  return '<svg class="end-mark" viewBox="0 0 80 80" role="img" aria-label="'+escapeText(title)+'">'+
    circle(40,40,38,'#bd3b25')+circle(40,40,35,'#f8d288')+circle(40,40,33,'#b63e27')+
    '<circle cx="40" cy="40" r="29.5" stroke="#f3c387" fill="none" stroke-dasharray="3 3" stroke-width="1.8"/>'+
    shift(40,40,rect(-12,-14,24,29,4,'#f1b946')+
      rect(-17,-19,34,7,3,'#ffefc7')+rect(-17,12,34,7,3,'#ffefc7')+
      [0,1,2,3,4].map(i=>path('M-11 '+(-6+i*4)+' l22 -4','#fff3ce',2.5)).join('')+
      path('M10 1 q14 0 9 11 t9 4','#fff3ce',2.4),'rotate(-16)')+'</svg>';
}
function defs(id) {
  const grad=(suffix,a,b,c)=>'<linearGradient id="'+id+suffix+'" x2="0%" y2="100%">'+
    '<stop stop-color="'+a+'"/><stop offset=".42" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>';
  return '<defs>'+
    grad('wood','#ffdd8e','#e2a454','#925326')+
    grad('grass','#c5db80','#9cc362','#749941')+
    grad('spool','#ff754c','#dc412c','#8e281e')+
    grad('cloth','#f8d384','#ffd899','#dda54c')+
    '<pattern patternUnits="userSpaceOnUse" id="'+id+'wool" width="312" height="312"><image href="'+artURL('grass')+'" width="312" height="312"/></pattern>'+
    '<pattern patternUnits="userSpaceOnUse" id="'+id+'stitch" width="12" height="12" patternTransform="rotate(34)"><rect width="3" height="12" fill="#ffccb5" opacity=".45"/></pattern>'+
    '<pattern patternUnits="userSpaceOnUse" id="'+id+'grid" width="30" height="30"><path d="M30 0H0V30" stroke="#fdf1c6" opacity=".12" fill="none"/></pattern>'+
    '<g id="'+id+'pin">'+circle(2,3,8,'#19352e88')+circle(0,0,7.6,'#784015')+circle(0,-2,6.5,'#ca8244')+circle(0,-3,6,'#f6bc61')+circle(-1,-4,3,'#fbd991')+circle(0,-3,1.6,'#cd874e')+'</g>'+
    '<g id="'+id+'flower">'+path('M1 2 Q-9 7 -5 12 M0 10 10 9','#4f7b34',4)+
      [0,1,2,3,4,5].map(i=>'<ellipse cx="0" cy="5.8" rx="3.8" ry="5.6" fill="#fff5d3" stroke="#e5cb93" stroke-width=".7" transform="rotate('+60*i+')"/>').join('')+
      circle(0,0,4.1,'#d89c3f')+circle(-.5,-.8,3.6,'#ffce50')+'</g>'+
    '<g id="'+id+'sprig">'+path('M0 1 l-6 -6 M0 1 l2 -10 M1 1 l7 -5','#567e39',3)+path('M-2 -4 l-4 -3 M1 -2 l1 -7','#cedf81',1.6)+'</g>'+
    '</defs>';
}
const use=(id,x,y,s=1,turn=0)=>'<use href="#'+id+'" transform="translate('+x+' '+y+') rotate('+turn+') scale('+s+')"/>';
const yarn=(d,w=7,opts='')=>'<g '+opts+'>'+
    path(d,'#28332050',w+2,'transform="translate(0,3)"')+
    path(d,'#7b2c22',w+1)+path(d,'#d53e29',w-1)+
    path(d,'#ff8160',w*.55,'stroke-dasharray="1.5 5.2"')+
    path(d,'#ffb699',w*.17,'transform="translate(-.8,-.8)" opacity=".68"')+'</g>';
const tack=(id,x,y,scale=1)=>use(id+'pin',x,y,scale);
const edge=(x,y,w,h)=>'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z';
function board(id,label,body) {
  return '<svg viewBox="0 0 600 448" role="img" class="end-illustration" aria-label="'+escapeText(label)+'" stroke-linecap="round" stroke-linejoin="round">'+
    defs(id)+rect(18,18,564,412,20,'url(#'+id+'grid)')+
    rect(13,13,574,422,23,'none','stroke="#d3c9a3" stroke-width="1.8" stroke-dasharray="5 7" opacity=".76"')+
    [[30,30],[570,30],[570,418],[30,418]].map(([x,y])=>tack(id,x,y,.7)).join('')+
    body+'</svg>';
}
function patch(id,x,y,w,h,index) {
  const turn=(index*19)%40;
  const r=Math.min(8,w*.095,h*.095), thickness=Math.min(h*.15,7);
  return rect(x,y+thickness,w,h,r,'#456936')+
     rect(x,y+thickness*.5,w,h,r,'#688e42')+
     rect(x,y,w,h,r,'url(#'+id+'grass)')+
     rect(x,y,w,h,r,'url(#'+id+'wool)','opacity=".84"')+
     rect(x,y,w,h,r,index%2?'#f3df7c21':'#4c88241a')+
     rect(x+1,y+1,w-2,h-2,r,'none','stroke="#e7eea0" stroke-width="1.8" opacity=".47"')+
     (w>38?rect(x+4,y+4,w-8,h-8,r,'none','stroke="#436a32" stroke-width="1.25" stroke-dasharray="3 5" opacity=".46"'):'')+
     (w>32?use(id+'sprig',x+w*.25,y+h*.70,w/115,turn-20)+
      use(id+'sprig',x+w*.78,y+h*.30,w/155,-turn+20)+
      (index%5===1||index%9===0?use(id+'flower',x+w*.38,y+h*.39,w/102,turn):'')+
      (index%8===3?use(id+'flower',x+w*.7,y+h*.66,w/134,turn):''):'');
}
function seal(id,x,y,label,size=24,w=170) {
  return shift(x,y,rect(-w/2+1,-17,w,43,10,'#183f32aa')+
    rect(-w/2,-22,w,44,10,'url(#'+id+'cloth)')+
    rect(-w/2+5,-17,w-10,34,6,'none','stroke="#936622" stroke-dasharray="3 4"')+
    text(0,8,label,size,'#293e32'));
}
function dimensions(x,y,w,h,horizontal,vertical) {
  return path('M'+x+' '+(y-19)+' v-9 h'+(w*.5-38)+' m76 0 h'+(w*.5-38)+' v9','#f8d689',2)+
    text(x+w/2,y-21,horizontal,21,'#ffdfa0')+
    path('M'+(x-18)+' '+y+' h-9 v'+(h*.5-34)+' m0 68 v'+(h*.5-34)+' h9','#f8d689',2)+
    shift(x-20,y+h/2,text(0,0,vertical,21,'#ffdfa0'),'rotate(-90)');
}
const ox=90,oy=92,unit=84;
export function edgeCoordinates(which,i) {
  const [x,y]=CUTS[which];
  const [dx,dy]=[[.5,0],[1,.5],[.5,1],[0,.5]][i];
  return [(ox+(x+dx)*unit)/600*100,(oy+(y+dy)*unit)/448*100];
}
export function fieldBoard(t,active=-1,marked=0,answer=false,forecast=null) {
  const id='transfer';
  const [gx,gy]=CUTS[active]||[-1,-1];
  const x=ox+gx*unit,y=oy+gy*unit;
  let elements=dimensions(ox,oy,unit*5,unit*3,'5 m','3 m');
  elements+=rect(ox-4,oy+8,unit*5+9,unit*3+10,9,'#17372cb3');
  for(let j=0;j<3;j++) for(let i=0;i<5;i++) {
    if(i===gx && j===gy) continue;
    elements+=patch(id,ox+i*unit+.6,oy+j*unit+.6,unit-1.2,unit-1.2,j*5+i);
  }
  const U=unit;
  const outline=active<0 ? edge(ox,oy,5*U,3*U) :
    'M'+(x+U)+' '+(oy+3*U)+' H'+(ox+5*U)+' V'+oy+' H'+ox+' V'+(y+(active===0?U:0))+' H'+x;
  elements+=yarn(outline,8);
  for(let j=0;j<=3;j++) for(let i=0;i<=5;i++){
    if(i>0&&i<5&&j>0&&j<3)continue;
    if(active===1&&i===0&&j===3)continue;
    elements+=tack(id,ox+i*U,oy+j*U,.88);
  }
  if(active<0) {
    for(let i=0;i<2;i++){
      const [a,b]=CUTS[i];
      const xp=ox+a*U,yp=oy+b*U;
      elements+=rect(xp+6,yp+6,U-12,U-12,9,'#ffe96b4d','stroke="#fff0ba" stroke-width="3.4" stroke-dasharray="6 5"');
      elements+=shift(xp+U/2,yp+U/2,circle(2,4,22,'#24392659')+circle(0,0,22,'#c18439')+
        circle(0,-2,21,'#ffd279')+circle(0,-2,18,'#fff0c5')+text(0,6,i?'B':'A',24,'#23483d'));
    }
    elements+=text(300,402,t('Each square is 1 m × 1 m','每格都是 1 米 × 1 米'),20,'#ffefca');
  } else {
    const mark=answer?targets[active].mask:marked;
    const edges=['M'+x+' '+y+'h'+U,'M'+(x+U)+' '+y+'v'+U,'M'+x+' '+(y+U)+'h'+U,'M'+x+' '+y+'v'+U];
    elements+=rect(x+1,y+3,U-2,U-3,4,'#214d43');
    edges.forEach((d,i)=>{
      if (mark&(1<<i)) elements+=yarn(d,answer?9:7.5,'class="exam-new-line"');
      else {
        elements+=path(d,'#ffe9b3',3.6,'stroke-dasharray="6 7"');
        if(answer){
          const [e,f]=edgeCoordinates(active,i);
          elements+=shift(e*6,f*4.48,circle(0,0,11,'#ffe6af')+path('M-5 -5 L5 5 M5 -5L-5 5','#793825',3.1));
        }
      }
    });
    elements+=text(x+42,y+49,active?'B':'A',23,'#ffe5ad');
    const z=targets[active];
    if(answer) elements+=seal(id,300,398,baseFence+' − '+z.removed+' + '+z.added+' = '+(baseFence+z.delta)+' m',23,245);
    else if(forecast!==null) {
      const choice=[t('less','变短'),t('the same','不变'),t('more','变长')][1+forecast/2];
      elements+=seal(id,300,398,t('Your prediction · ','你的预测 · ')+choice,20,294);
    }else elements+=text(300,406,t('Select every new fence edge','选出所有新露出的边'),20,'#ffefca');
  }
  const label=active<0?t('A 5 m by 3 m field. A is the middle square on the bottom edge. B is the bottom left corner.','5 米 × 3 米的草地。A 在底边正中，B 在左下角。')
    :t('Field missing the '+(active?'bottom left corner.':'middle square of the bottom edge.'),active?'左下角缺一格。':'底边中间缺一格。');
  const mask=answer?targets[active].mask:marked;
  const directions=[t('top','上'),t('right','右'),t('bottom','下'),t('left','左')].filter((_,i)=>mask&(1<<i));
  const info=active<0?'':(answer?t(' New edges. ',' 新增围栏。'):t(' Marked edges. ',' 已选的边。'))+
    (directions.join(t(', ','、'))||t('None','无'));
  return board(id,label+info,elements);
}
function spool(id,x,y,k=1) {
  let coils='';
  for(let i=0;i<14;i++) coils+=path('M-33 '+(-38+i*6)+' q33 12 66 0',i%2?'#ff855b':'#ae261c',3,'opacity=".74"');
  return shift(x,y, '<ellipse cx="4" cy="56" rx="51" ry="13" fill="#183328" opacity=".65"/>'+
    rect(-43,39,86,20,8,'url(#'+id+'wood)')+
    rect(-34,-47,68,94,12,'url(#'+id+'spool)')+coils+
    path('M-31 -18 Q-6 8 26 30','#a6261d',8)+path('M-31 -20 Q-6 6 26 28','#ff7145',5)+
    rect(-44,-52,88,17,7,'url(#'+id+'wood)')+
    '<ellipse cy="-51" rx="43" ry="12" fill="#f8c176" stroke="#b87030" stroke-width="2"/>'+
    '<ellipse cy="-51" rx="13" ry="6" fill="#865025"/><ellipse cy="-49" rx="9" ry="3" fill="#603519"/>','scale('+k+') rotate(-7)');
}
export function ribbonBoard(t,measurement=null) {
  const id='scaleart',ratio=measurement?.value || 1;
  const size = 330/Math.max(1,ratio);
  const start=161;
  const stem=(y,w)=>{
    const len=Math.max(.001,w);
    return rect(start,y-19,len,39,5,'#451d1e66')+
       rect(start,y-23,len,40,5,'url(#'+id+'spool)')+
       rect(start,y-23,len,40,5,'url(#'+id+'stitch)')+
       (len>10?[y-16,y+10].map(v=>path('M'+start+' '+v+' h'+len,'#ffdfb6',1.8,'stroke-dasharray="4 5"')).join(''):'')+
       (len>30?rect(start+len-6,y-25,8,44,2,'url(#'+id+'wood)'):'');
  };
  let b=path('M70 78 q15 -28 75 -19 l58 9 q27 5 39 -8 M358 60 q10 12 32 7 l72 -9 q51 -7 68 20','#ffdc91',2.7,'opacity=".86"');
  b+=seal(id,300,60,t('Ribbon','丝带'),23,116);
  b+=text(324,131,'4 m',29);
  b+=stem(175,size)+spool(id,122,174,.85);
  b+=path('M'+(start+size)+' 201 V227 M'+(start+size)+' 275 V334','#f4d888',2.3,'stroke-dasharray="3 6"');
  if(measurement){
    const txt=ribbonEquation(measurement);
    b+=text(315,259,txt.length>32?t('Lengths shown to scale','长度按比例显示'):txt,txt.length>32?22:Math.min(27,615/Math.max(txt.length,1)),'#ffefcf');
    b+='<g class="exam-reveal-ribbon">'+stem(303,size*ratio)+'</g>';
    b+=text(300,398,({same:t('Same length','长度相同'),less:t('Shorter','变短了'),more:t('Longer','变长了')})[measurement.relation],21,'#ffe6a6');
  }else{
    b+=text(323,265,'4 m × k = ?',27,'#ffefa9');
    b+=rect(start,283,330,40,6,'#688a784d','stroke="#e9ddbc" stroke-width="2" stroke-dasharray="5 6"');
    b+=text(300,396,t('Can you break the rule?','你能找到反例吗？'),21,'#ffefca');
  }
  b+=spool(id,122,303,.85);
  return board(id,measurement?t('Multiplier k = ','乘数 k = ')+measurement.label+' · '+ribbonEquation(measurement):
    t('A four-metre ribbon multiplied by k. The new length is unknown.','用原长 4 米的丝带乘以 k，新长度未知。'),b);
}
export function workshopBoard(t,base,pick=null,label='') {
  const id='postart';
  const k=Math.min(68,217/Math.max(...base,...(pick||[1])));
  const w=k*(pick?1:1.03);
  const plot=(r,x,top,caption,pc)=>{
    const width=w*r[1],height=w*r[0],left=x-width/2,y=top-height/2;
    const d=edge(left,y,width,height);
    let g=rect(left,y+9,width,height,5,'#112f29aa');
    if(w<20) {
      g+=rect(left,y,width,height,3,'url(#'+id+'wool)');
      for(let i=1;i<r[1];i++)g+=path('M'+(left+i*w)+' '+y+'v'+height,'#477741',1);
      for(let i=1;i<r[0];i++)g+=path('M'+left+' '+(y+i*w)+'h'+width,'#477741',1);
    } else {
      for(let i=0;i<r[1];i++)for(let j=0;j<r[0];j++)
        g+=patch(id,left+i*w+.5,y+j*w+.5,w-1,w-1,j* r[1]+i);
    }
    g+=yarn(d,Math.min(7,w*.28));
    for(const ix of [0,1]) for(const iy of [0,1]) g+=tack(id,left+ix*width,y+iy*height,Math.min(.9,w/24));
    if(pc)g+=rect(left-8,y-8,width+16,height+18,6,'none','stroke="#fee28e" stroke-width="2.2" stroke-dasharray="6 6"');
    return seal(id,x,58,caption,20,Math.min(210,Math.max(144,caption.length*12+32)))+g+
      text(x,360,dim(r),25)+text(x,396,perimeter(r)+' m  ·  '+area(r)+' m²',21,'#ffdf9d');
  };
  let b='';
  if(pick){
    b+=path('M300 62 V396','#d4c6978a',2,'stroke-dasharray="4 5"');
    b+=plot(base,158,211,t('Given','基准'),false)+plot(pick,442,211,label||t('Yours','你的图形'),true);
  }else b+=plot(base,300,207,label||t('Given','基准'),false);
  const desc=r=>dim(r)+', '+perimeter(r)+' m, '+area(r)+' m²';
  return board(id,t('Reference ','基准 ')+desc(base)+(pick?t('. Candidate ','，待验证 ')+desc(pick):''),b);
}
