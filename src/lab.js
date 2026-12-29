import {MAX_SIDE, area, perimeter, rectangles, same} from './math.js';
import {buildPlot} from './rect-builder.js';
import {drawMap, mapArt, rulerX} from './rect-map.js';
import {
  bookmark, checkResult, defaultRule, describe, dims, examine, excluded, remember,
  rotationNote, route, savedPair, settings, sideRange, skipNote, verdict, viewedIndex
} from './rect-rules.js';

export function preview() {
  return {step:'map', ...defaultRule(), follow:{dims:[8,3],solved:true,example:[3,8],attempts:1}};
}

export function demo() {
  const s=preview();
  remember(s);
  for(const edit of [{hi:9},{strict:false},{hi:10}]) {
    Object.assign(s,edit);
    remember(s);
  }
  s.done=true;
  return s;
}

export function record(s,t) {
  if (!s?.history?.length) {
    return {result:s?.follow?.example?t('5 × 5 → 3 × 8. Two extra metres.', '5 × 5 → 3 × 8，又多了两米。'):''};
  }
  const log=s.history, last=log.at(-1);
  const count=s.tests || log.length;
  const prefix=t(count+' map '+(count===1?'test':'tests'),count+' 次检验')+' · ';
  if (last.mode==='fixed' && last.tested) return {result:prefix+t('Shared side held on this map.', '固定一边，范围内成立。')};
  if (last.mode==='similar' && last.tested) return {result:prefix+t('Similar plots held on this map.', '形状相似，范围内成立。')};
  const tiedAtNine=log.some(r=>route(r) && r.hi===9 && r.kind==='equal');
  const fellAtTen=log.some(r=>route(r) && r.hi===10 && !r.strict && r.kind==='down');
  if(route(last) && last.hi===10 && !last.strict && tiedAtNine && fellAtTen) {
    return {result:prefix+t('9 m tie, 10 m decrease.', '9 米持平，10 米减少。')};
  }
  if (last.a && last.b) return {result:prefix+dims(last.a)+' → '+dims(last.b)+
    t(last.kind==='equal'?' tied.':' fell.',last.kind==='equal'?' 持平。':' 减小。')};
  if (!last.tested) return {result:prefix+t('No comparable pairs.', '没有可比的地块对。')};
  if (last.base || last.exclude) return {result:prefix+t('Passed with restrictions.', '附加条件下成立。')};
  return {result:prefix+sideRange(last.lo,last.hi,t)+t(' · all passed',' · 全部通过')};
}

function claim(strict,t) {
  return strict?t('Longer fence → more grass','围栏越长，草地一定更大') :
    t('Longer fence → no less grass','围栏越长，草地至少不会变小');
}

function nextStep(r,result,t) {
  if (route(r)) {
    if (r.hi===8 && r.strict) return {
      speech:t('“Every side is at least 4 m now. What if we unroll the map just one metre more?”',
        '“现在每条边都至少有 4 米了。再把地图拉开一米试试？”'),
      label:t('Unroll to 9 m','展开到 9 米'), edit:{hi:9}
    };
    if (r.hi===9 && r.strict) return {
      speech:t('“Fine, we’ll allow a tie. What if I say the grass can never shrink?”',
        '“那就允许面积相等。要是我说草地至少不会变小呢？”'),
      label:t('Allow equal areas','允许面积相等'), edit:{strict:false}
    };
    if (r.hi===9 && !r.strict) return {
      speech:t('“My new rule survived the tie. Want to try the next metre?”',
        '“新规律经受住了这次平手。再往外试一米？”'),
      label:t('Unroll to 10 m','展开到 10 米'),edit:{hi:10}
    };
    if (r.hi===10 && !r.strict) return {
      speech:t('“Two more metres of fence, two fewer squares of grass! What could we hold fixed?”',
        '“围栏多两米，草地却少两格！要不，试试固定点什么？”'),
      label:t('Find a proof','寻找证明')
    };
  }
  const label=t('Find a proof','寻找证明');
  if (!result.tested) return {
    speech:t('“We need two different fence lengths. Which condition shall we change?”',
      '“我们需要两圈不同长度的围栏。改哪条条件呢？”'),
    label:t('Change conditions','调整条件'), dialog:true
  };
  if (r.mode==='fixed') return {
    speech:t('“These plots share a side. Can you explain why that makes a difference?”',
      '“两块地有一条边一样长。为什么这个条件这么关键？”'),label
  };
  if (r.mode==='similar') return {
    speech:t('“Same shape, different size. Could we explain why this works at every scale?”',
      '“形状相似，大小不同。能解释为什么放大多少倍都成立吗？”'),label
  };
  if (result.first?.kind==='equal' && r.strict) return {
    speech:t('“Could we mend the rule by allowing the areas to tie?”',
      '“我们能不能把规律改成允许面积相同？”'),
    label:t('Allow equal areas','允许面积相等'),edit:{strict:false}
  };
  if(!result.first && r.hi<MAX_SIDE) return {
    speech:t('“Shall we test one more metre, or try to explain the pattern?”',
      '“再检验一米，还是试试解释它的原理？”'),
    label:t(`Unroll to ${r.hi+1} m`,`展开到 ${r.hi+1} 米`),edit:{hi:r.hi+1}
  };
  return {
    speech:result.first ?
      t('“I wonder what would happen if we pinned one side in place.”',
        '“要是将一条边固定住，结果会怎样呢？”') :
      t('“We reached the edge of our map. Can we make a rule for every size?”',
        '“这张地图已经到头了。能找出适用所有尺寸的规律吗？”'),
    label
  };
}

function editor(r, saved, t, icon) {
  const measures=Array.from({length:MAX_SIDE},(_,i)=>i+1);
  const option=(name,value,sel)=>`<option value="${value}"${sel?' selected':''}>${name}</option>`;
  const sideSelect=(key,name)=>`<label>${name}<select name="${key}">${measures.map(n=>option(n+' m',n,n===r[key])).join('')}</select></label>`;
  const bases=rectangles(1,MAX_SIDE);
  const selectedSaved=excluded(r,saved);
  return `<form class="lm-form">
    <div class="lm-row">
      <h2 id="lm-title">${t('Mend the rule','修正规律')}</h2>
      <button type="button" class="btn icon" data-lm-close aria-label="${t('Close','关闭')}">${icon('close')}</button>
    </div>
    <p class="lm-caption">${t('Use whole metres. ','边长取整米。')}${rotationNote(t)}</p>
    <div class="lm-cols">
      ${sideSelect('lo',t('Minimum side','最短边下限'))}
      ${sideSelect('hi',t('Maximum side','最长边上限'))}
    </div>
    <label>${t('A longer fence means…','围栏更长时，面积……')}
      <select name="strict">
        ${option(t('Always more grass (>)','一定更大（>）'),'yes',r.strict)}
        ${option(t('The same or more grass (≥)','相同或更大（≥）'),'no',!r.strict)}
      </select>
    </label>
    <label>${t('Which pairs count?','比较哪些地块对？')}
      <select name="mode">
        ${option(t('Any two rectangles','任意两个长方形'),'any',r.mode==='any')}
        ${option(t('One side of equal length','有一条边长度相同'),'fixed',r.mode==='fixed')}
        ${option(t('Same proportions','长宽比相同'),'similar',r.mode==='similar')}
      </select>
    </label>
    <label>${t('Require one exact plot','必须包含的地块')}
      <select name="base">
        ${option(t('No required plot','不限定基准地块'),'',!r.base)}
        ${bases.map(b=>option(dims(b)+' m',b.join(':'),r.base && same(r.base,b))).join('')}
      </select>
    </label>
    <label>${t('Leave out one pair','指定排除一对')}
      <select name="exclude">
        ${option(t('Keep all pairs','保留全部'),'',!r.exclude)}
        ${saved?option(t('My pair · ','我的一对 · ')+saved.map(dims).join(' / '),'saved',selectedSaved):''}
        ${r.exclude && !selectedSaved?option(r.exclude.map(dims).join(' / '),'current',true):''}
      </select>
    </label>
    <div class="lm-mini" role="status" aria-live="polite" data-lm-mini></div>
    <div class="lm-row lm-footer">
      <button type="button" class="lm-link" data-lm-default>${icon('reset')}${t('Pip’s map','回到原图')}</button>
      <button type="submit" class="btn primary">${t('Test rule','检验规律')}${icon('arrow')}</button>
    </div>
  </form>`;
}

function history(s,t,icon,judge) {
  const entries=s.history.map(saved=>checkResult(saved || {})).map((record,i)=>`
    <li><button data-lm-restore="${i}" class="lm-past">
      <span><b>${describe(record,t)}</b><small>${claim(record.strict,t)}</small></span>
      <span>${record.tested ?
        t(record.breaks+' of '+record.tested+' broke the rule',record.tested+' 对中有 '+record.breaks+' 对反例') :
        t('No comparison','无可比项')}
        ${record.a ? `<small>${dims(record.a)} → ${dims(record.b)}</small>` : ''}
      </span>
      ${icon('reset')}
    </button></li>`);
  return `<div class="lm-form">
    <div class="lm-row">
      <h2 id="lm-title">${t('Field notes','测量手记')}</h2>
      <button type="button" class="btn icon" data-lm-close aria-label="${t('Close','关闭')}">${icon('close')}</button>
    </div>
    <div class="lm-revisit">
      <button data-lm-revisit="1" class="btn">${t('Wall','证据墙')} · 1–8 m</button>
      <button data-lm-revisit="3" class="btn">${t('Tighter','收紧')} · 3–8 m</button>
      <button data-lm-rebuild class="lm-link">${icon('reset')}${t('Retry 5 × 5','再试 5 × 5')}</button>
    </div>
    <p class="lm-caption">${judge ? t('Select a test to replay it. This tour leaves your notebook untouched.',
      '点击记录即可重现检验。导览不会改动你的学习记录。') :
      t('Select a test to replay it. The last 40 tests stay on this device.',
      '点击记录即可重现当时的检验。本机保留最近 40 条记录。')}</p>
    <ol class="lm-log">${entries.reverse().join('')}</ol>
  </div>`;
}

function details(r,result,t,icon) {
  const {sample,first,tested,total,counts,failures,skipped}=result;
  const conclusion=first ?
    t('One exception is enough to disprove this rule.','有一对反例就能推翻这条规律。') : verdict(result,t);
  const note=first || !sample ? skipNote(skipped,t) : '';
  const archive=failures.length ? `<div>
    <h3>${t('Exceptions','反例')} · ${failures.length}</h3>
    <p class="lm-caption">${t('Smallest map first. If two pairs fit the same map, compare fence gaps, then area gaps.',
      '按反例首次出现的边长上限排序。同上限时先选周长差较小的，再选面积差较小的。')}</p>
    <ol class="lm-log lm-breaks">${failures.map(({a,b},i)=>
      `<li><button class="lm-past" data-lm-pair="${i}">
        <span><b>${dims(a)} → ${dims(b)}</b>
        <small>${perimeter(a)} → ${perimeter(b)} m · ${area(a)} → ${area(b)} m²</small></span>
        <span>${t('View','查看')} ${icon('arrow')}</span></button></li>`).join('')}
    </ol>
  </div>`:'';
  return `<div class="lm-form">
    <div class="lm-row"><h2 id="lm-title">${t('Inside this map','地图内的全部地块')}</h2>
      <button type="button" class="btn icon" data-lm-close aria-label="${t('Close','关闭')}">${icon('close')}</button>
    </div>
    <p>${describe(r,t)}<br><strong>${claim(r.strict,t)}</strong></p>
    <p class="lm-caption">${rotationNote(t)}</p>
    <div class="lm-ledger">
      <span>${t('Pairs in scope','范围内的地块对')}</span><b>${total}</b>
      <span>${t('Same fence length · set aside','同周长 · 不参与比较')}</span><b>${counts.tie}</b>
      <span>${t('Pairs compared','周长不同的地块对')}</span><b>${tested}</b>
      <span>${t('More grass','面积更大')}</span><b>${counts.up}</b>
      <span>${t('Same grass','面积相同')}</span><b>${counts.equal}</b>
      <span>${t('Less grass','面积更小')}</span><b>${counts.down}</b>
    </div>
    <p class="lm-caption">${conclusion}${note?' '+note:''}</p>
    ${archive}
  </div>`;
}

function mapSheet(t,icon) {
  return `<div class="stage-grid lm-stage">
    <div class="lm-intro">
      <h1>${t('Beyond the map','地图之外')}</h1>
      <div data-lm-speech></div>
      <button class="lm-rule" data-lm-edit>
        <span><span class="lm-claim" data-lm-claim></span><small data-lm-summary></small></span>
        <span class="lm-pencil">${icon('edit')}${t('Edit','修改')}</span>
      </button>
    </div>
    <div class="lm-canvas">
      <div class="lm-map">
        ${mapArt(t)}
        <input type="range" class="lm-range" min="1" max="${MAX_SIDE}" step="1" aria-label="${t('Maximum side length','最长边上限')}" aria-describedby="lm-pull">
      </div>
      <div class="lm-bottom">
        <button class="btn icon" data-lm-move="-1" aria-label="${t('Decrease map limit by one metre','地图上限减少一米')}">${icon('minus')}</button>
        <p id="lm-pull">${t('Drag the roller to set the side limit. ','拖动木轴调整边长上限。')}${rotationNote(t)}</p>
        <button class="btn icon" data-lm-move="1" aria-label="${t('Increase map limit by one metre','地图上限增加一米')}">${icon('plus')}</button>
      </div>
    </div>
    <div class="lm-results">
      <button class="lm-numbers" data-lm-details>
        <span><b data-lm-total></b> ${t('compared','对已检验')}</span>
        <span><b data-lm-broken></b> <span data-lm-breakword></span></span>
        <span class="lm-all">${t('See all','明细')}${icon('right')}</span>
      </button>
      <div role="status" aria-live="polite" aria-atomic="true" class="lm-assessment">
        <span class="sr" data-lm-alt></span><p data-lm-verdict></p>
      </div>
      <div class="actions lm-main">
        <button class="btn primary" data-lm-next></button>
        <button class="btn" data-lm-skip>${t('Find a proof','寻找证明')}${icon('arrow')}</button>
      </div>
      <div class="actions lm-extra">
        <button class="lm-link" data-lm-history>${icon('book')}${t('Notes','手记')}</button>
        <button class="lm-link" data-lm-omit></button>
        <button class="lm-link" data-lm-origin>${icon('reset')}${t('Reset map','重置地图')}</button>
      </div>
    </div>
    <dialog class="lm-dialog" aria-labelledby="lm-title"></dialog>
  </div>`;
}

function turnPage(root,c) {
  c.save();
  c.refresh();
  root.focus({preventScroll:true});
  window.scrollTo({top:0,left:0,behavior:'instant'});
}

function rollMap(root,c) {
  const {t,icon}=c;
  const s=c.state.lab, saved=savedPair(c.state.rect);
  let r=settings(s);
  let result=examine(r), step;
  let index=viewedIndex(r,result,s.inspection);
  if(!index) delete s.inspection;
  Object.assign(s,r);
  remember(s);
  c.save();
  root.innerHTML=mapSheet(t,icon);
  const stage=root.querySelector('.lm-stage');
  const q=sel=>stage.querySelector(sel);
  const dialog=q('dialog'), range=q('.lm-range'), svg=q('.lm-drawing');
  const primary=q('[data-lm-next]'), skip=q('[data-lm-skip]');
  const minus=q('[data-lm-move="-1"]'),plus=q('[data-lm-move="1"]');
  const omit=q('[data-lm-omit]');
  let current;
  const draw=(glide=false)=>{
    stage.classList.toggle('lm-glide',glide && !c.reduced());
    current=index===0 ? result : {...result,sample:result.failures[index],first:result.failures[index]};
    drawMap(svg,t,r,current);
    const item=current.sample;
    if(index!==0) svg.querySelector('[data-lm-compares] text').textContent=t('Exception ','反例 ')+(index+1)+' / '+result.failures.length;
    range.min=r.lo;range.value=r.hi;
    const start=rulerX(r.lo);
    range.style.setProperty('--lm-start',start/584*100+'%');
    range.style.setProperty('--lm-span',(rulerX(MAX_SIDE)-start)/584*100+'%');
    range.disabled=r.lo===MAX_SIDE;
    range.setAttribute('aria-valuetext',t('Maximum '+r.hi+' metres','上限 '+r.hi+' 米'));
    minus.disabled=r.hi===r.lo;
    plus.disabled=r.hi===MAX_SIDE;
    q('[data-lm-claim]').textContent=claim(r.strict,t);
    const summary=q('[data-lm-summary]');
    summary.replaceChildren();
    for(const part of describe(r,t).split(' · ')) {
      const label=document.createElement('span');
      label.textContent=part.replaceAll(' × ','\u00a0×\u00a0');
      if(summary.childElementCount) summary.append(' · ');
      summary.append(label);
    }
    q('[data-lm-total]').textContent=result.tested.toLocaleString(c.lang);
    q('[data-lm-broken]').textContent=result.failures.length.toLocaleString(c.lang);
    q('[data-lm-breakword]').textContent=t(result.failures.length===1?'exception':'exceptions','对反例');
    q('[data-lm-broken]').classList.toggle('is-red',!!result.first);
    q('[data-lm-verdict]').textContent=verdict(current,t);
    const format=plot=>t(`${dims(plot)} m, fence ${perimeter(plot)} m, area ${area(plot)} m².`,
      `${dims(plot)} 米，周长 ${perimeter(plot)} 米，面积 ${area(plot)} 平方米。`);
    q('[data-lm-alt]').textContent=describe(r,t)+' · '+
      (item ? format(item.a)+' '+format(item.b) : '');
    step=nextStep(r,current,t);
    q('[data-lm-speech]').innerHTML=c.pip(step.speech);
    primary.innerHTML=step.label+icon(step.dialog?'edit':'arrow');
    skip.hidden=!step.edit && !step.dialog;
    omit.innerHTML=r.exclude ? icon('plus')+t('Restore pair','恢复这一对') :
      icon('scissors')+t('Skip this pair','排除这一对');
    omit.hidden=!r.exclude && !item;
  };
  const change=(update,{record=true,sound=true}={})=>{
    r=settings({...r,...update});
    result=examine(r);
    index=viewedIndex(r,result,s.inspection);
    if(!index) delete s.inspection;
    Object.assign(s,r);
    if(record) remember(s);
    draw(record);
    if(record) c.save();
    if(sound) c.sound(result.first?'thread':'reveal');
  };
  const advance=()=>{
    s.done=true;
    c.go('proof');
  };
  const reset=()=>change(defaultRule());
  const openDialog=(content)=>{
    dialog.innerHTML=content;
    dialog.showModal();
    dialog.scrollTop=0;
    dialog.querySelector('[data-lm-close]').onclick=()=>dialog.close();
  };
  function edit() {
    openDialog(editor(r,saved,t,icon));
    const form=dialog.querySelector('form');
    const data=()=>{
      const f=new FormData(form);
      const base=f.get('base');
      return {
        lo:Number(f.get('lo')),hi:Number(f.get('hi')), mode:f.get('mode'), strict:f.get('strict')==='yes',
        base:base ? base.split(':').map(Number) : null,
        exclude:f.get('exclude')==='saved'?saved:f.get('exclude')==='current'?r.exclude:null
      };
    };
    const mini=()=>{
      const values=data();
      const area=dialog.querySelector('[data-lm-mini]');
      const valid=values.lo<=values.hi;
      form.querySelector('[type="submit"]').disabled=!valid;
      if(!valid) {
        area.textContent=t('The minimum cannot exceed the maximum.','下限不能超过上限。');
        return;
      }
      const trial=examine(values);
      const baseOutside=values.base?.some(n=>n<values.lo || n>values.hi);
      area.textContent=baseOutside ?
        t('Your required plot falls outside this range.','指定的基准地块在当前范围外。') :
        !trial.tested ? t('No comparable pairs. Try changing a condition.','没有可比较的地块对，可以调整条件。') :
        t(`${trial.tested} ${trial.tested===1?'pair':'pairs'} to compare · ${trial.failures.length} ${trial.failures.length===1?'exception':'exceptions'}`,
          `共 ${trial.tested} 对可比较，${trial.failures.length} 对反例`);
      if(trial.tested && trial.skipped==='outside') {
        area.textContent+=t('. ','。')+skipNote(trial.skipped,t);
      }
    };
    form.addEventListener('change',mini);
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const values=data();
      if(values.lo>values.hi) return;
      dialog.close(); change(values);
    });
    dialog.querySelector('[data-lm-default]').onclick=()=>{dialog.close();reset();};
    mini();
  }
  q('[data-lm-edit]').onclick=edit;
  q('[data-lm-origin]').onclick=reset;
  q('[data-lm-details]').onclick=()=>{
    openDialog(details(r,result,t,icon));
    for(const button of dialog.querySelectorAll('[data-lm-pair]')) button.onclick=()=>{
      index=Number(button.dataset.lmPair);
      if(index) s.inspection=bookmark(r,result.failures[index]);
      else delete s.inspection;
      dialog.close();
      draw(true);
      c.save();
    };
  };
  q('[data-lm-history]').onclick=()=>{
    openDialog(history(s,t,icon,c.judge));
    dialog.querySelector('[data-lm-rebuild]').onclick=()=>{
      dialog.close();
      s.step='follow';
      s.follow={attempts:s.follow?.attempts||0, example:s.follow?.example};
      turnPage(root,c);
    };
    for(const button of dialog.querySelectorAll('[data-lm-revisit]')) button.onclick=()=>{
      dialog.close();
      change({...defaultRule(),lo:Number(button.dataset.lmRevisit)});
    };
    for(const button of dialog.querySelectorAll('[data-lm-restore]')) button.onclick=()=>{
      const restored=s.history[Number(button.dataset.lmRestore)];
      dialog.close();
      change(settings(restored));
    };
  };
  dialog.onclick=e=>{
    if(e.target!==dialog) return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) dialog.close();
  };
  primary.onclick=()=>{
    if(step.edit) change(step.edit);
    else if(step.dialog) edit();
    else advance();
  };
  skip.onclick=advance;
  omit.onclick=()=>{
    const pair=current.sample;
    if(r.exclude || pair) change({exclude:r.exclude ? null : [pair.a,pair.b]});
  };
  minus.onclick=()=>change({hi:r.hi-1});
  plus.onclick=()=>change({hi:r.hi+1});
  range.addEventListener('input',()=>{
    change({hi:Number(range.value)},{record:false,sound:false});
  });
  range.addEventListener('change',()=>{
    remember(s);
    c.save();
    c.sound('drop');
  });
  draw();
  return ()=>{if(dialog.open) dialog.close();};
}

export function mount(root,c) {
  const state=c.state.lab;
  if(state.step==='map') return rollMap(root,c);
  const sheet=state.follow ||= {};
  return buildPlot(root,c,{
    sheet,side:5,lo:3,
    onSolve(example){sheet.example=example;},
    onNext(){
      Object.assign(state,defaultRule(),{step:'map'});
      c.sound('reveal');
      turnPage(root,c);
    }
  });
}
