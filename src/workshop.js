import {area, perimeter, normalize, judge, MAX_SIDE} from './math.js';
import {encodeCase, decodeCase, validRule, optionsFor, makeLink, solveCase} from './end-cases.js';
import {escapeText as html, dim, say, spoolMark, workshopBoard} from './end-art.js';

const defaults=()=>({lo:1,hi:8,strict:true,base:[4,4]});
const stages=['rule','support','counter','post','open','solve','reveal'];
const bound=(n,a,b)=>Math.max(a,Math.min(b,n));

let loadedPuzzle;
export function mount(root,c){
  const {t,icon}=c;
  const s=c.state.workshop;
  const supplied=c.puzzle;
  if(!validRule(s.draft))s.draft=defaults();
  if(!stages.includes(s.stage))s.stage='rule';
  if(['support','counter'].includes(s.stage)&&!validRule({...s.draft,base:s.pick}))s.stage='rule';
  if(s.stage==='post'&&!encodeCase(s.draft))s.stage='rule';
  let entryError=false;
  function receive(challenge){
    s.received=encodeCase(challenge);
    s.guess=[...challenge.base];
    s.stage='solve';
    delete s.solved;
  }
  if(supplied!=null){
    const challenge=decodeCase(supplied);
    const id=challenge?encodeCase(challenge):'invalid';
    if(id!==loadedPuzzle){
      if(challenge)receive(challenge);
      else{s.stage='open';s.returnStage='rule';entryError=true;}
    }else if(id==='invalid'&&s.stage==='open')entryError=true;
    loadedPuzzle=id;
  }else loadedPuzzle=undefined;
  if(s.stage==='solve'||s.stage==='reveal'){
    const challenge=decodeCase(s.received);
    if(!challenge){s.stage='open';s.returnStage='rule';}
    else if(!validRule({...challenge,base:s.guess})||(s.stage==='reveal'&&!solveCase(challenge,s.guess)))receive(challenge);
  }
  if(!['rule','post','solve','reveal'].includes(s.returnStage))s.returnStage='rule';
  const draft=s.draft;
  const playing=()=>s.stage==='solve'||s.stage==='reveal';
  const own=()=>!!s.received&&s.received===encodeCase(draft);
  const active=()=>playing()?decodeCase(s.received):draft;
  const editable=()=>s.stage==='rule'?draft.base:playing()?s.guess:s.pick;
  const note=()=>root.querySelector('.ws-message');
  const labels={
    support:t('For the rule','支持例'),
    counter:t('Against it','反例'),
    solve:t('Your try','你的图形'),
    reveal:t('Your answer','你的答案')
  };
  const contextText=(s)=>s.strict?t('A longer fence always means more land.','围栏越长，面积一定越大。'):t('A longer fence never encloses less land.','围栏更长时，面积一定不会减少。');

  const ruletext=s=>`<div class="ws-ruling"><p>${contextText(s)}</p><small>${t('Whole sides','整数边长')} ${s.lo}–${s.hi} m · ${t('Given field','基准草地')} ${dim(s.base)} m</small></div>`;
  const drawing=()=>{
    const obj=active();
    if(s.stage==='rule')return workshopBoard(t,obj.base,null,t('Your field','基准草地'));
    return workshopBoard(t,obj.base,editable(),labels[s.stage]);
  };
  const button=(cmd,label,shape='arrow',cls='primary')=>`<button type="button" class="btn ${cls}" data-ws="${cmd}">${label}${shape?icon(shape):''}</button>`;
  const back=(cmd='back',label=t('Back','上一步'))=>`<button type="button" class="btn" data-ws="${cmd}">${icon('back')}${label}</button>`;
  const inputRow=(name,label,value,lo,hi)=>`<div class="ws-field"><span id="ws-${name}">${label}</span>
    <div class="ws-dial">
    <button type="button" data-ws="adjust" data-input="${name}" data-inc="-1" aria-label="${t('Decrease '+label.toLowerCase(),'减少'+label)}" aria-disabled="${value===lo}">${icon('minus')}</button>
    <select id="ws-number-${name}" data-select="${name}" aria-labelledby="ws-${name}">${Array.from({length:hi-lo+1},(_,i)=>`<option value="${i+lo}" ${i+lo===value?'selected':''}>${i+lo} m</option>`).join('')}</select>
    <button type="button" data-ws="adjust" data-input="${name}" data-inc="1" aria-label="${t('Increase '+label.toLowerCase(),'增加'+label)}" aria-disabled="${value===hi}">${icon('plus')}</button>
    </div></div>`;
  function controls(){
    const {lo,hi}=active();
    const [a,b]=editable();
    return `<div class="ws-sizes">${inputRow('a',t('Height','竖边'),a,lo,hi)}${inputRow('b',t('Width','横边'),b,lo,hi)}</div>`;
  }
  function rule(){
    return `<div class="ws-rule-editor"><div class="ws-comparison" role="group" aria-label="${t('Rule for a longer fence','围栏更长时的规则')}">
     <span>${t('A longer fence means the area…','如果围栏更长，面积……')}</span>
     <div>${[true,false].map(strict=>`<button aria-pressed="${draft.strict===strict}" data-ws="strict" data-flag="${strict}">${strict?t('must grow','一定增大'):t('cannot shrink','不会变小')}</button>`).join('')}</div>
    </div>
    ${controls()}
    <details class="ws-bounds" ${s.mapOpen?'open':''}>
      <summary>${icon('map')}<span data-map-caption>${t('Map','地图')} · ${draft.lo}–${draft.hi} m</span>${icon('down')}</summary>
      <div class="ws-sizes">${inputRow('lo',t('Minimum','最小值'),draft.lo,1,draft.hi)}${inputRow('hi',t('Maximum','最大值'),draft.hi,draft.lo,MAX_SIDE)}</div>
    </details>
    <p class="ws-stat" role="status"></p></div>`;
  }
  function validType(){
    const {counter,support}=optionsFor(draft);
    return counter.length>0&&support.length>0;
  }
  function previewRule(){
    const status=root.querySelector('.ws-stat');
    if(s.stage==='rule'){
      const ok=validType();
      status.classList.toggle('ws-advice',!ok);
      status.innerHTML=ok?icon('check')+t('Both kinds of evidence are possible.','这组条件既能找到支持例，也能找到反例。'):
        t('You need both kinds of evidence. Try a wider range or change the given field.','这组条件缺少支持例或反例。试试扩大范围或修改基准。')+
        ` <button class="ws-inline" data-ws="resetRule">${t('Use 4 × 4','用 4 × 4')}</button>`;
      root.querySelector('[data-ws=next]').disabled=!ok;
    }else if(status){
      const pick=editable();
      status.textContent=t('New fence','新围栏')+' '+perimeter(pick)+' m · '+t('Land','面积')+' '+area(pick)+' m²';
    }
  }

  function editor(){
    const isRule=s.stage==='rule';
    const solve=s.stage==='solve';
    const obj=active();
    const head={
      rule:t('Make a mystery','设计新谜案'),
      support:t('Find a witness','找到一位证人'),
      counter:t('Plant a clue','藏起一个反例'),
      solve:t('Find the exception','找出反例')
    }[s.stage];
    const ask={
      rule:t('Pick a field and a claim. Then find two examples, one on each side of the argument.','先选一块基准草地和一句猜想，再各找一个支持例和反例。'),
      support:t('Build a rectangle with a longer fence that fits your rule.','围出一块周长更大的长方形，让它符合你的规则。'),
      counter:t('Now keep the fence longer, but break your rule. Your friend will have to do the same.','再围一块周长更大的长方形，这次要推翻规则。朋友也要完成同样的任务。'),
      solve:t('Build any rectangle that has a longer fence but breaks the claim.','以给定的草地为基准，做一块周长更大、却能推翻猜想的长方形。')
    }[s.stage];
    const action={rule:t('Add evidence','添加证据'),support:t('Keep witness','收下证词'),counter:t('Seal the case','封存谜案'),solve:t('Test my answer','检查我的答案')}[s.stage];
    const label=solve?t('A puzzle for you','收到的谜案'):t('Puzzle maker','出题工坊')+' · '+(1+stages.indexOf(s.stage))+' / 3';
    const tail=isRule?`<button class="ws-text" data-ws="open">${icon('book')}${t('Enter a code','输入挑战码')}</button>`:
      solve?(own()?back('post',t('My card','我的出题卡')):back('open',t('Other code','换个码'))):back();
    screen(label,head,ask,`<div class="ws-board ex-board">${drawing()}</div>`,
      (isRule?rule():ruletext(obj)+controls()+'<p class="ws-stat" role="status"></p>')+
      `<p class="ws-message" role="alert" hidden></p>
      <div class="actions ws-actions">${tail}${button('next',action,s.stage==='counter'?'lock':'arrow')}</div>`);
    previewRule();
  }


  function screen(label,head,ask,art,body){
    root.innerHTML=`<div class="stage-grid ws-layout ws-${s.stage}">
      <div class="ws-head"><div class="eyebrow">${label}</div>
        <h1 tabindex="-1">${head}</h1><p class="lead">${ask}</p></div>
      ${art}<div class="ws-body">${body}</div></div>`;
  }

  function postal(){
    const code=encodeCase(draft);
    const link=makeLink(location.href,code);
    const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
    const postcard=`<article class="ws-card">
      <div class="ws-letterhead"><div><div class="eyebrow">${t('Two Metres Short','消失的两米')}</div>
        <h2>${t('Can you break my rule?','你能推翻我的规则吗？')}</h2></div>
        ${spoolMark(t('A sealed puzzle','谜案封印'))}</div>
      <p class="ws-claim">${contextText(draft)}</p>
      <div class="ws-maildata">${smallPlot(draft.base,t('Given field','基准草地'))}
       <div><b>${dim(draft.base)} m</b><p>${t('Fence','围栏')} ${perimeter(draft.base)} m</p>
        <p>${t('Land','面积')} ${area(draft.base)} m²</p>
        <p>${t('Whole sides','整数边长')} ${draft.lo}–${draft.hi} m</p></div></div>
      <p>${t('Draw a rectangle with a longer fence that breaks the rule.','请画出一个周长更大、却能推翻规则的长方形。')}</p>
      <div class="ws-gridpaper">
        <svg viewBox="0 0 150 150" aria-hidden="true">
          <path stroke="#9ea997" stroke-width=".42" d="${Array.from({length:16},(_,i)=>'M'+10*i+' 0v150 M0 '+10*i+'h150').join(' ')}"/>
        </svg>
        <p>${t('Fence','周长')} __________ m　 ${t('Land','面积')} __________ m²</p>
      </div>
      <div class="ws-postmark"><span>${t('Puzzle code','挑战码')}</span><code>${code}</code></div>
    </article>`;
    screen(t('Puzzle maker · Ready','出题工坊 · 可以寄出了'),t('Pass it on.','寄给朋友吧'),
      t('Your friend gets the question first. Your two examples stay hidden until they find a counterexample.','朋友会先看到问题。等他们找出反例，才会看到你的两份证据。'),postcard,
      `<div class="actions ws-mailbuttons">
        ${button('copyCode',t('Copy code','复制挑战码'),'copy','green')}
        ${link?button('copyLink',t('Copy link','复制链接'),'share'):''}
        ${button('print',t('Print','打印'),'print','')}
       </div>
       <div class="ws-copy" hidden><input readonly aria-label="${t('Select and copy','请手动复制')}"></div>
       <p class="ws-message" role="status" hidden></p>
       <p class="ws-note">${local||!link?t('Local preview. On another device, open “Make a mystery” and enter the code.','本地预览中。跨设备请在对方的出题工坊里输入挑战码。'):t('Offline, enter the code in “Make a mystery”. It contains just the puzzle and your two examples.','离线时也能在出题工坊输入挑战码。码内仅含题目和两份证据。')}</p>
       <div class="actions ws-actions">
         ${button('try',t('Try it','自己试玩'),'play','')}
         ${button('back',t('Edit','修改'),'edit','')}
         <button class="ws-text" data-ws="open">${icon('book')}${t('Enter a code','输入挑战码')}</button>
       </div>`);
  }

  function enter(){
    screen(t('Field post','草地邮局'),t('Open a puzzle','打开谜案'),
      t('Type a puzzle code from a friend. Spaces and dashes are optional.','输入朋友分享的挑战码，空格和连字符可以省略。'),
      `<div class="ws-envelope">${envelope(t)}</div>`,
      `<form class="ws-form">
        <label for="ws-code">${t('Puzzle code','挑战码')}</label>
        <input id="ws-code" autocomplete="off" maxlength="48" autocapitalize="characters" spellcheck="false" placeholder="P1-□□□□-□□□□" aria-describedby="ws-problem">
        <p class="ws-message" id="ws-problem" role="alert" hidden></p>
        <div class="actions ws-actions">${back()}
         <button class="btn primary" type="submit">${t('Open','打开')}${icon('arrow')}</button>
         ${['solve','reveal'].includes(s.returnStage)?button('make',t('Make my own','我来出题'),'edit',''):''}
        </div></form>`);
    if(entryError)badCode();
  }
  function badCode(){
    root.querySelector('#ws-code').setAttribute('aria-invalid','true');
    say(note(),t('Check the code. It starts with P1 and has eight more letters or digits.','请核对挑战码。P1 后应有 8 个字母或数字。'));
  }
  function reveal(){
    const obj=active();
    const equal=area(obj.base)===area(s.guess);
    const same=normalize(s.guess).every((x,i)=>x===obj.counter[i]);
    const rows=[
      [t('Given field','基准草地'),obj.base],
      [t('For the rule','支持例'),obj.support],
      [t('Their exception','出题人的反例'),obj.counter],
      [t('Your exception','你的反例'),s.guess]
    ];
    screen(t('Field post · Opened','草地邮局 · 已拆封'),t('You cracked it!','谜案解开了！'),
      (equal?t('The area stayed the same. That breaks “must grow”.','面积相同就足以推翻“一定增大”。'):t('The fence got longer and the area shrank.','你的围栏更长，面积却更小。'))+' '+
       (same?t('You and the puzzle maker found the same rectangle.','你和出题人找到的是同一个长方形。'):t('You found a different counterexample!','你还找到了与出题人不同的反例！')),
      `<div class="ws-board ex-board">${drawing()}</div>`,
      `<table class="ws-receipt"><caption>${t('Inside the envelope','信封里的证据')}</caption>
       <thead><tr><th scope="col">${t('Evidence','证据')}</th><th scope="col">${t('Sides (m)','边长 (m)')}</th><th scope="col">${t('Fence','周长')}</th><th scope="col">${t('Land','面积')}</th></tr></thead>
       <tbody>${rows.map(([label,r])=>`<tr><th scope="row">${label}</th><td>${dim(r)}</td><td>${perimeter(r)} m</td><td>${area(r)} m²</td></tr>`).join('')}</tbody></table>
       <div class="actions ws-actions">
        ${own()?back('post',t('My card','我的出题卡')):''}
        ${button('open',t('Other code','换个码'),'book','')}
        ${button('make',t('Make my own','我也来出题'))}
       </div>`);
  }

  function render(focus=false){
    if(s.stage==='post')postal();
    else if(s.stage==='reveal')reveal();
    else if(s.stage==='open')enter();
    else editor();
    if(focus){
      const h=root.querySelector('h1');
      h.focus({preventScroll:true});
      if(root.getBoundingClientRect().top<0)window.scrollTo({top:0,behavior:'instant'});
      if(!c.reduced())root.firstElementChild.animate(
        [{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],
        {duration:180,easing:'ease-out'});
    }
    if(s.stage==='open')root.querySelector('#ws-code').focus({preventScroll:true});
    c.save();
  }
  function change(stage,sound='pick'){
    s.stage=stage;
    c.sound(sound);
    render(true);
  }

  function attempt(){
    if(s.stage==='rule'){
      if(!validType())return;
      s.pick=[...(draft.support||draft.base)];
      change('support');
      return;
    }
    const expected=s.stage==='support'?'support':'counter';
    const obj=active();
    const pick=editable();
    const value=judge(obj.base,pick,obj.strict);
    if(value!==expected){
      const equal=area(pick)===area(obj.base);
      const reason={
        short:t('Too short. The fence must be longer than ','围栏短了。它必须长于 ')+perimeter(obj.base)+t(' m.',' 米。'),
        tie:t('Same fence length. Can you make it longer?','围栏一样长。能再长一些吗？'),
        support:equal?t('Equal areas still fit “cannot shrink”. Try less land.','面积相同仍然符合“不会变小”。试着再减小一点面积。'):
          t('More land fits this claim. Try a longer, thinner field.','面积增大符合这句猜想。试试更狭长的草地。'),
        counter:equal?t('The areas tie. Find a field with more land.','面积相同。请找到面积更大的草地。'):
          t('That breaks the claim! First find a field that supports it.','这个例子推翻了猜想！先找一块符合猜想的草地。')
      }[value];
      say(note(),reason);
      c.sound('undo');
      return;
    }
    if(s.stage==='support'){
      draft.support=[...s.pick];
      s.pick=[...(draft.counter||draft.base)];
      change('counter','thread');
    }else if(s.stage==='counter'){
      draft.counter=[...s.pick];
      if(!encodeCase(draft)){change('rule','undo');return;}
      s.done=true;
      change('post','win');
    }else if(s.stage==='solve'&&solveCase(obj,pick)){
      s.solved=true;
      change('reveal','win');
    }
  }


  function resetEvidence(){
    delete draft.support;
    delete draft.counter;
    delete s.pick;
  }
  function update(name,value){
    const obj=active();
    const isRange=['lo','hi'].includes(name);
    if(!Number.isInteger(value))return;
    if(isRange){
      if(s.stage!=='rule')return;
      draft[name]=name==='lo'?bound(value,1,draft.hi):bound(value,draft.lo,MAX_SIDE);
      draft.base=draft.base.map(n=>bound(n,draft.lo,draft.hi));
      root.querySelector('[data-map-caption]').textContent=t('Map','地图')+' · '+draft.lo+'–'+draft.hi+' m';
      for(const control of root.querySelectorAll('select[data-select]')){
        const k=control.dataset.select;
        const min=k==='lo'?1:draft.lo;
        const max=k==='hi'?MAX_SIDE:draft.hi;
        const v=k==='lo'||k==='hi'?draft[k]:draft.base[k==='a'?0:1];
        if(+control.options[0].value!==min||+control.options[control.options.length-1].value!==max){
          control.replaceChildren(...Array.from({length:max-min+1},(_,i)=>new Option((min+i)+' m',String(min+i))));
        }
        control.value=String(v);
      }
    }else{
      const k=name==='a'?0:1;
      editable()[k]=bound(value,obj.lo,obj.hi);
      root.querySelector('[data-select="'+name+'"]').value=String(editable()[k]);
    }
    for(const control of root.querySelectorAll('select[data-select]')){
      control.previousElementSibling.setAttribute('aria-disabled',String(control.selectedIndex===0));
      control.nextElementSibling.setAttribute('aria-disabled',String(control.selectedIndex===control.options.length-1));
    }
    if(s.stage==='rule')resetEvidence();
    say(note(),'');
    root.querySelector('.ws-board').innerHTML=drawing();
    previewRule();
    c.sound('tap');
    c.save();
  }
  function goBack(){
    if(s.stage==='open'){
      entryError=false;
      change(s.returnStage||'rule','undo');
    }else if(s.stage==='post'){
      s.pick=[...draft.counter];
      change('counter','undo');
    }else if(s.stage==='counter'){
      s.pick=[...draft.support];
      change('support','undo');
    }else change('rule','undo');
  }
  async function copy(link) {
    const code=encodeCase(draft);
    const text=link?makeLink(location.href,code):code;
    const fallback=root.querySelector('.ws-copy');
    fallback.hidden=true;
    try{
      await navigator.clipboard.writeText(text);
      if(!fallback.isConnected)return;
      say(note(),link?t('Puzzle link copied.','挑战链接已复制。'):t('Puzzle code copied.','挑战码已复制。'));
      c.sound('pick');
    }catch{
      if(!fallback.isConnected)return;
      fallback.hidden=false;
      const field=fallback.firstElementChild;
      field.value=text;
      field.focus();
      field.select();
      say(note(),t('Copy the selected text to share.','请复制已选中的文字。'));
    }
  }
  const opts={signal:c.signal};
  root.addEventListener('toggle',e=>{
    if(e.target.matches('.ws-bounds')){s.mapOpen=e.target.open;c.save();}
  },{...opts,capture:true});
  root.addEventListener('change',e=>{
    const k=e.target.dataset.select;
    if(k)update(k,Number(e.target.value));
  },opts);
  root.addEventListener('input',e=>{
    if(e.target.id!=='ws-code')return;
    e.target.removeAttribute('aria-invalid');
    say(note(),'');
    entryError=false;
  },opts);
  root.addEventListener('submit',e=>{
    if(!e.target.matches('.ws-form'))return;
    e.preventDefault();
    const obj=decodeCase(root.querySelector('#ws-code').value);
    if(!obj){badCode();return;}
    receive(obj);
    entryError=false;
    change('solve','thread');
  },opts);
  root.addEventListener('click',e=>{
    const button=e.target.closest('button[data-ws]');
    if(!button||button.disabled||button.getAttribute('aria-disabled')==='true')return;
    switch(button.dataset.ws){
      case 'next':attempt();break;
      case 'back':goBack();break;
      case 'open':s.returnStage=s.stage;entryError=false;change('open');break;
      case 'make':change('rule');break;
      case 'post':if(encodeCase(draft))change('post');break;
      case 'copyCode':copy(false);break;
      case 'copyLink':copy(true);break;
      case 'print':window.print();break;
      case 'try':receive(decodeCase(encodeCase(draft)));change('solve');break;
      case 'resetRule':
        Object.assign(draft,defaults());
        resetEvidence();
        change('rule','undo');break;
      case 'strict':{
        const strict=button.dataset.flag==='true';
        if(draft.strict===strict)break;
        draft.strict=strict;
        resetEvidence();
        root.querySelectorAll('[data-ws=strict]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
        previewRule();
        c.sound('pick');
        c.save();
        break;
      }
      case 'adjust':{
        const k=button.dataset.input;
        const n=Number(root.querySelector('[data-select="'+k+'"]').value);
        update(k,n+Number(button.dataset.inc));
        break;
      }
    }
  },opts);
  render();
}


function smallPlot(r,title){
  const cell=140/Math.max(...r);
  const [h,w]=[cell*r[0],cell*r[1]];
  return `<svg viewBox="0 0 160 160" role="img" aria-label="${html(title+' '+dim(r))}">
    <defs><pattern id="post-squares" patternUnits="userSpaceOnUse" width="${cell}" height="${cell}">
      <rect x=".6" y=".6" width="${cell-1.2}" height="${cell-1.2}" rx="1.5" fill="#b6cf82"/>
    </pattern></defs>
    <g transform="translate(${(160-w)/2} ${(160-h)/2})">
      <rect width="${w}" height="${h}" fill="url(#post-squares)" stroke="#9f3928" stroke-width="3"/>
      <rect width="${w}" height="${h}" fill="none" stroke="#fcecbb" stroke-width=".9" stroke-dasharray="2 4"/>
    </g></svg>`;
}
function envelope(t){
  return `<div class="ws-address">
     <span class="eyebrow">${t('Field post','草地邮局')}</span>
     <span>${t('To a fellow detective','致小侦探')}</span>
     <svg aria-hidden="true" viewBox="0 0 280 48"><path d="M4 23 Q 38 8 81 21 T 167 23 Q 183 18 182 7 C183 -2 138 11 181 27 T 270 22" stroke="#bc3725" stroke-width="4" fill="none" stroke-linecap="round"/></svg>
    </div>
    <div class="ws-flap">${spoolMark(t('Sealed','密封'))}</div>`;
}
