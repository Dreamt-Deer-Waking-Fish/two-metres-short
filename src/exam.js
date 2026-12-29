import {fieldBoard, ribbonBoard, edgeCoordinates, escapeText as html, say} from './end-art.js';
import {commitCut, commitScale, scoreCuts, scoreScale, factor, scaleRules, ribbonEquation, baseFence, targets} from './end-logic.js';

const phases=['predict','edgeA','edgeB','findings','multiply','closing'];
const directions=[['Top','上边'],['Right','右边'],['Bottom','下边'],['Left','左边']];
const rules=Object.entries(scaleRules);

export function demo() {
  const s={phase:'closing', forecasts:[2,0], edges:[11,3], multiplier:'1/2', rule:'gt'};
  commitCut(s);
  commitScale(s);
  return s;
}

export function mount(root,c) {
  const {t,icon}=c;
  const s=c.state.exam;
  let compareOwn=false;
  const measuredNote=t('Each cut takes 1 m². The crosses show old edges lost. The red line follows the new boundary.','两次都拿走了 1 m²。叉号是消失的边，红线沿着新边界。');
  if (!Array.isArray(s.forecasts)||s.forecasts.length!==2) s.forecasts=[null,null];
  if (!Array.isArray(s.edges)||s.edges.length!==2) s.edges=[0,0];
  if (!Array.isArray(s.none)||s.none.length!==2) s.none=[false,false];
  if (!phases.includes(s.phase) || (s.phase==='findings'&&!s.cutLast) || (s.phase==='closing'&&!s.scaleLast)) s.phase='predict';
  const buttons=(next,label,disabled=false,back='',backLabel=t('Back','上一步'))=>`
    <div class="actions end-actions">${back?`<button type="button" class="btn" data-exam="${back}">${icon(back==='redoCuts'||back==='redoScale'?'reset':'back')}${backLabel}</button>`:''}
    <button type="button" class="btn primary" data-exam="${next}" ${disabled?'disabled':''}>${label}${icon('arrow')}</button></div>`;

  function structure(head,lead,board,body,number=1) {
    root.innerHTML=`<div class="stage-grid ex-layout">
       <div class="ex-head"><div class="eyebrow">${t('Field notes','调查手记')} · 0${number} / 02</div>
         <h1 tabindex="-1">${head}</h1><p class="lead">${lead}</p></div>
       <div class="ex-board">${board}</div>
       <div class="ex-body">${body}</div>
      </div>`;
  }
  const validForecast=()=>s.forecasts.every(n=>[-2,0,2].includes(n));
  function predict() {
    const forecasts=[['A',t('Remove the middle patch on the bottom edge','取走底边正中间的一格')],['B',t('Remove the bottom-left corner patch','取走左下角的一格')]];
    const choices=[[-2,t('Less','变短')],[0,t('The same','不变')],[2,t('More','变长')]];
    structure(t('Two ways to cut.','两种剪法'),t('Start with the full field each time. How much fence will each cut need compared with the original?','每次都从完整的草地开始。拿走一格，围栏长度会怎样变化？'),
      fieldBoard(t),
      forecasts.map(([id,label],i)=>`<div class="ex-forecast" role="group" aria-labelledby="cut-${id}">
        <div class="ex-prompt" id="cut-${id}"><span class="ex-badge">${id}</span> ${label}</div>
        <div class="ex-choices">${choices.map(([v,name])=>`<button data-exam="predict" data-cut="${i}" data-val="${v}" aria-pressed="${v===s.forecasts[i]}">${name}</button>`).join('')}</div>
        </div>`).join('')+buttons('edgeA',t('Trace the new edges','标出新增的边'),!validForecast())+
      (s.cutFirst?`<p class="ex-fine">${t('Your first attempt stays on your card.','首次作答会保留在推理卡上。')}</p>`:''));
  }

  function mark(i) {
    const cut=i?'B':'A';
    const markButton=(j)=>{
      const on=!!(s.edges[i]&(1<<j));
      const [l,y]=edgeCoordinates(i,j);
      return `<button type="button" class="ex-stud" data-exam="mark" data-edge="${j}" style="left:${l}%;top:${y}%"
        aria-label="${t(directions[j][0]+' edge of '+cut,cut+' 的'+directions[j][1])}" aria-pressed="${on}">${icon(on?'check':'plus')}</button>`;
    };
    const name=i?t('B · Bottom-left corner','B · 左下角的一格'):t('A · The bottom edge','A · 底边正中的一格');
    const vertical=i?t('The gap is at the bottom left.','空格在左下角。'):t('The gap is halfway along the bottom.','空格在底边的正中。');
    structure(name,vertical+' '+t('Which sides need new fence? Tap the brass pins to add or remove yarn.','缺口的哪几条边需要新围栏？点黄铜钉挂上或取下毛线。'),
      `<div data-canvas>${fieldBoard(t,i,s.edges[i])}</div><div role="group" aria-label="${vertical}">${directions.map((_,j)=>markButton(j)).join('')}</div>`,
      `<div class="ex-key" aria-hidden="true"><span><b class="ex-empty">+</b>${t('No fence','不围')}</span><span><b class="ex-full">${icon('check')}</b>${t('New fence','新增围栏')}</span></div>
      <div class="ex-edge-summary"><div class="ex-count" aria-live="polite"></div>
        <button type="button" data-exam="none" aria-pressed="false">${t('No new edges','没有新增的边')}</button></div>`+
      buttons(i?'submitCuts':'edgeB',i?t('Check both cuts','核对两种剪法'):t('Try the corner','再试角格'),false,i?'edgeA':'predictAgain'));
    markSummary(i);
  }
  function markSummary(i) {
    const marked=directions.filter((_,j)=>s.edges[i]&(1<<j)).map(a=>t(...a));
    root.querySelector('.ex-count').textContent=t('Marked edges','你选的边')+' · '+(marked.join(t(', ','、')) ||
      (s.none[i]?t('None','无'):t('Choose','请点选')));
    root.querySelector('[data-exam=none]').setAttribute('aria-pressed',String(!!s.none[i]));
    root.querySelector('.end-actions .primary').disabled=!marked.length&&!s.none[i];
  }
  function findings() {
    compareOwn=false;
    const [a,b]=scoreCuts(s.cutLast);
    const show=s.shown===1?1:0;
    const note=(v)=>v.correct?t('Prediction and edges match.','预测和标边都吻合。')
      :v.marked?t('Trace matches. Check your prediction.','边找对了，再看预测。')
      :v.predicted?t('Prediction matches. Check the edges.','预测对了，再数一数边。')
      :t('Count what appeared and disappeared.','再数数哪些边露出来，哪些边消失了。');
    const rows=[t('A · One out, three in','A · 少 1 条，多 3 条'),t('B · Two out, two in','B · 少 2 条，多 2 条')];
    structure(t('Same loss. Different fence.','少一块，都一样吗？'),measuredNote,fieldBoard(t,show,0,true),
      `<div class="ex-compare">
        <p class="ex-fine" role="status">${t('Measured boundary','实测边界')} · ${show?'B':'A'}</p>
        <button data-exam="compare" type="button" aria-pressed="false">${icon('eye')}${t('My trace','我的标记')}</button>
       </div>
      <div class="ex-result" role="group" aria-label="${t('Compare both cuts','比较两种剪法')}">${[a,b].map((z,i)=>`
          <button type="button" data-exam="show" data-cut="${i}" aria-pressed="${show===i}">
          <span><b>${rows[i]}</b><small>${note(z)}</small></span>
          <strong>${baseFence+targets[i].delta} m</strong></button>`).join('')}</div>`+
      buttons('multiply',t('Next puzzle','下一题'),false,'redoCuts',t('Retry','再试一次')));
  }
  function multiply(){
    structure(t('The ribbon shop','丝带小铺'),t('“Multiplying by a positive number always makes a positive length longer.” Can you prove Pip wrong?','“一段丝带的长度乘一个正数，一定会变长。”你能举例反驳 Pip 吗？'),ribbonBoard(t),
      `<form class="ex-factor-form" novalidate>
        <label class="ex-prompt" for="factor-input">${t('Find a positive multiplier k that breaks the rule.','找出一个能推翻这句话的正数 k。')}</label>
        <div class="ex-factor"><span aria-hidden="true">4 m × </span>
          <input id="factor-input" aria-describedby="factor-help" type="text" maxlength="40" inputmode="text" placeholder="k" value="${html(s.multiplier)}" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false">
          <span aria-hidden="true">= ?</span>
        </div><div class="ex-fine" id="factor-help">${t('Use a whole number, decimal or fraction.','可以用整数、小数或分数。')}</div>
        <div class="ex-forecast" role="group" aria-labelledby="factor-rule">
          <div class="ex-prompt" id="factor-rule">${t('Which condition on k guarantees a longer ribbon?','给 k 加什么条件，才能保证丝带变长？')}</div>
          <div class="ex-choices">${rules.map(([key,label])=>`<button type="button" data-exam="rule" data-key="${key}" aria-pressed="${s.rule===key}">${label}</button>`).join('')}</div>
        </div>
        <div class="ex-warning" role="alert" hidden></div>
        <div class="actions end-actions"><button type="button" class="btn" data-exam="findings">${icon('back')}${t('Back','上一步')}</button>
        <button type="submit" class="btn primary">${t('Test my rule','检验我的规则')}${icon('arrow')}</button></div>
        ${s.scaleFirst?`<p class="ex-fine">${t('Your first attempt stays on your card.','首次作答会保留在推理卡上。')}</p>`:''}
      </form>`,2);
  }
  function closing(){
    const {measurement,refuted,repaired,correct}=scoreScale(s.scaleLast);
    const calculation=ribbonEquation(measurement);
    const msg=refuted?(measurement.relation==='same'?t('Exactly 4 m. The claim says longer, so equality breaks it.','还是 4 米。原话说“一定变长”，一样长就足以推翻它。')
        :t('Less than 4 m. This one example breaks Pip’s claim.','不到 4 米。这个例子就足以推翻 Pip 的判断。'))
      :t('More than 4 m. Your example supports Pip. What happens if k is 1 or ½?','比 4 米长。这个例子支持 Pip。如果 k 是 1 或 ½ 呢？');
    const fix=repaired?t('You found the condition.','你找对了条件。'):s.scaleLast.rule==='gte'?
      t('k ≥ 1 allows a tie at 1.','k ≥ 1 仍允许两段丝带一样长。'):t('k > 0 includes ½.','k > 0 包括 ½。');
    structure(correct?t('You changed the rule.','你修好了规则。'):t('What does “longer” mean?','怎样才算变长？'),msg,ribbonBoard(t,measurement),
      `${calculation.length>32?`<p class="ex-calculation">${html(calculation)}</p>`:''}
      <div class="ex-proof"><span class="eyebrow">${t('The repair','修正条件')}</span>
         <p><b>${fix}</b> ${t('For a positive length a, the ribbon gets longer exactly when k > 1.','原长 a 大于零。k > 1 时丝带变长，k ≤ 1 时不会变长。')}</p>
         <div class="ex-equation">a × k − a = a(k − 1)</div></div>`+
      buttons('card',t('My reasoning card','看我的推理卡'),false,'redoScale',t('Retry','再试一次')),2);
  }
  function render(focus=false){
    switch(s.phase){
      case 'predict': predict();break;
      case 'edgeA': mark(0);break;
      case 'edgeB': mark(1);break;
      case 'findings': findings();break;
      case 'multiply': multiply();break;
      case 'closing': closing();break;
    }
    if(focus){
      const top=root.getBoundingClientRect().top;
      root.querySelector('h1')?.focus({preventScroll:true});
      if(top<0) root.scrollIntoView({block:'start'});
    }
  }
  function next(phase,sound='tap'){
    s.phase=phase;
    c.sound(sound);
    c.save();
    render(true);
  }
  function submit(event){
    if(!event.target.matches('.ex-factor-form'))return;
    event.preventDefault();
    const input=root.querySelector('#factor-input');
    const alert=root.querySelector('.ex-warning');
    const valid=factor(input.value);
    if(!valid) {
      say(alert,t('Use a positive number such as 2.5 or 3/2, with up to 16 digits on each side.','请填写正数，例如 2.5 或 3/2，每部分最多 16 位。'));
      input.setAttribute('aria-invalid','true');
      input.focus();return;
    }
    if(!s.rule){
      say(alert,t('Choose a condition for k as well.','还要给 k 选一个能保证变长的条件。'));
      root.querySelector('[data-exam=rule]').focus();return;
    }
    s.multiplier=valid.label;
    if(commitScale(s)) next('closing',scoreScale(s.scaleLast).correct?'win':'reveal');
  }
  function click(event){
    const b=event.target.closest('button[data-exam]');
    if(!b || b.disabled || !root.contains(b))return;
    const id=b.dataset.exam;
    if (id==='predict'||id==='rule'){
      if(id==='predict'){
        s.forecasts[Number(b.dataset.cut)]=Number(b.dataset.val);
        root.querySelector('[data-exam=edgeA]').disabled=!validForecast();
      }else{
        s.rule=b.dataset.key;
        say(root.querySelector('.ex-warning'),'');
      }
      for(const btn of b.parentElement.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(b===btn));
      c.save();c.sound('tap');return;
    }
    if(id==='mark'||id==='none'){
      const i=s.phase==='edgeA'?0:1;
      if(id==='none'){
        s.edges[i]=0;
        s.none[i]=!s.none[i];
      }else{
        s.none[i]=false;
        s.edges[i]^=1<<Number(b.dataset.edge);
      }
      for(const target of root.querySelectorAll('[data-edge]')){
        const selected=!!(s.edges[i]&(1<<Number(target.dataset.edge)));
        target.setAttribute('aria-pressed',String(selected));
        target.innerHTML=icon(selected?'check':'plus');
      }
      root.querySelector('[data-canvas]').innerHTML=fieldBoard(t,i,s.edges[i]);
      markSummary(i);
      c.save();c.sound(b.getAttribute('aria-pressed')==='true'?'pick':'undo');return;
    }
    if(id==='show'||id==='compare'){
      if(id==='show'){
        s.shown=Number(b.dataset.cut);
        for(const btn of b.parentElement.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(b===btn));
      }else compareOwn=!compareOwn;
      const i=s.shown===1?1:0;
      root.querySelector('[data-exam=compare]').setAttribute('aria-pressed',String(compareOwn));
      root.querySelector('.ex-head .lead').textContent=compareOwn?
        t('The gap shows your own markings. Tap “My trace” again to compare with the measured boundary.','缺口处保留着你标出的边。再点一下“我的标记”，就能对照实测边界。'):measuredNote;
      root.querySelector('.ex-compare p').textContent=(compareOwn?t('Your trace','你的标记'):t('Measured boundary','实测边界'))+' · '+(i?'B':'A');
      root.querySelector('.ex-board').innerHTML=compareOwn?
        fieldBoard(t,i,s.cutLast.edges[i],false,s.cutLast.forecasts[i]):fieldBoard(t,i,0,true);
      c.save();c.sound('thread');return;
    }
    if(id==='submitCuts'){
      if(commitCut(s)){
        s.shown=0;
        next('findings',scoreCuts(s.cutLast).every(o=>o.correct)?'win':'reveal');
      }
      return;
    }
    if(id==='redoCuts'){
      s.forecasts=[null,null];s.edges=[0,0];s.none=[false,false];next('predict','undo');return;
    }
    if(id==='redoScale'){
      s.multiplier='';s.rule=null;next('multiply','undo');return;
    }
    if(id==='predictAgain'){next('predict','undo');return;}
    if(id==='card'){c.sound('win');c.go('card');return;}
    if(id==='multiply'&&s.scaleLast&&s.multiplier===s.scaleLast.multiplier&&s.rule===s.scaleLast.rule) {next('closing');return;}
    if(phases.includes(id))next(id);
  }
  function write(event){
    if(event.target.id!=='factor-input')return;
    event.target.removeAttribute('aria-invalid');
    say(root.querySelector('.ex-warning'),'');
    // Never store unvalidated pasted text in the notebook.
    s.multiplier=factor(event.target.value)?.label||'';
    c.save();
  }
  root.addEventListener('click',click);
  root.addEventListener('input',write);
  root.addEventListener('submit',submit);
  render();
  return ()=>{
    root.removeEventListener('click',click);
    root.removeEventListener('input',write);
    root.removeEventListener('submit',submit);
  };
}
