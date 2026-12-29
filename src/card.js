import {artURL} from './assets.js'
import {collect, reasoningSheet, sheetStyle, standalone} from './end-sheet.js';
import {say} from './end-art.js';

function reflection(o,t){
  if(o.next)return [
    t('Room for a clue.','还差一条线索'),
    t('This page fills in as you investigate. Return to the first unfinished puzzle whenever you’re ready.','每完成一步调查，这一页就会多一条线索。可以回到尚未完成的谜题。')
  ];
  if(!o.cutMatch)return [
    t('Follow the yarn.','沿着红线再走一次'),
    t('Each cut takes one patch. Trace the new edges and compare them with those that disappeared.','两种剪法都拿走一格。沿着新增的边走一走，再和消失的边比一比。')
  ];
  if(!o.scaleMatch)return [
    t('One last thread.','还有一根线'),
    t('Pip is still thinking about the ribbon. Does a multiplier of exactly one make a length grow?','Pip 还在想丝带的问题。乘数正好等于 1，丝带会变长吗？')
  ];
  return [
    t('Keep the 572.','留下这 572 个例子'),
    t('“My examples can stay. It’s the word ‘always’ I need to cross out. Now, can you make a puzzle for me?”','“我的例子都能留下来，要划掉的是‘一定’两个字。现在换你给我出道题吧！”')
  ];
}

export function mount(root,c){
  const {t,icon}=c;
  const o=collect(c.state,t,c.judge);
  const [heading,lead]=reflection(o,t);
  const sheet=reasoningSheet(o,t);
  const finish=o.next||!o.cutMatch||!o.scaleMatch;
  c.state.card.done=!o.next;
  const primary=finish?t(o.next?'Continue the story':'Review my answer',o.next?'继续调查':'回看我的答案'):t('Make a mystery','我来出题');
  const expand=x=>icon(x?'minus':'plus')+(x?t('Show summary','收起推理卡'):t('Show details','查看详细记录'));
  root.innerHTML=`<style>${sheetStyle}</style>
    <div class="stage-grid rc-layout">
      <div class="rc-intro"><div class="rc-pip" aria-hidden="true">
         <svg viewBox="0 0 300 200" fill="none" stroke-linecap="round">
          <g stroke="#dc9324" stroke-width="6"><path d="M49 53l-10-20m23 15-3-17m-22 38L18 59m226-11 14-23m0 36 19-9"/></g>
          <g fill="#efb33b"><path d="M33 98q1 15 13 16-12 1-13 16-1-15-13-16 12-1 13-16M261 84q1 17 15 18-14 2-15 18-1-16-15-18 14-1 15-18"/></g>
         </svg>
         <img src="${artURL(o.next?'pip':'cheer')}" alt="" width="230" height="230">
        </div>
        <p class="eyebrow">${o.sample?t('Tour · Sample answers','导览 · 模拟作答'):t('Pip’s field notebook','Pip 的牧场手记')}</p>
        <h1>${heading}</h1><p class="lead">${lead}</p>
      </div>
      <div class="rc-folio"><div class="rc-slip" id="rc-report">${sheet}</div>
        <button type="button" class="rc-expand" data-rc="expand" aria-controls="rc-report" aria-expanded="false">${expand(false)}</button>
      </div>
      <div class="rc-choices">
        <div class="actions">
         <button type="button" class="btn green" data-rc="save">${icon('csv')}${t('Save card','保存推理卡')}</button>
         <button type="button" class="btn" data-rc="print">${icon('print')}${t('Print','打印')}</button>
        </div>
        <p class="rc-fine">${t('The full card saves as an offline HTML file. Only you decide who gets a copy.','完整推理卡可保存为离线网页，由你决定是否交给老师。')}</p>
        <p class="rc-feedback" role="status" hidden></p>
        <div class="actions rc-end">
          <button type="button" class="btn primary" data-rc="continue">${primary}${icon('arrow')}</button>
          <button type="button" class="rc-back" data-rc="${finish?'workshop':'home'}">${icon(finish?'star':'book')}${finish?t('Make a mystery','我来出题'):t('Back to cover','返回封面')}</button>
        </div>
      </div>
    </div>`;
  c.save();
  function save(){
    const feedback=root.querySelector('.rc-feedback');
    try{
      const page=standalone(sheet,c.lang);
      const url=URL.createObjectURL(new Blob([page],{type:'text/html;charset=utf-8'}));
      const link=document.createElement('a');
      link.download='two-metres-short-'+(o.sample?'sample-':'')+'card-'+(c.lang==='zh'?'zh':'en')+'.html';
      link.href=url;
      document.body.appendChild(link);
      try{link.click();}finally{
        link.remove();
        // Some browsers start reading a download after the click handler exits.
        const revoke=()=>{
          window.clearTimeout(timer);
          URL.revokeObjectURL(url);
          c.signal.removeEventListener('abort',revoke);
        };
        const timer=window.setTimeout(revoke,15000);
        c.signal.addEventListener('abort',revoke,{once:true});
      }
      say(feedback,t('Look in Downloads for your card.','可在浏览器的下载列表里查看推理卡。'));
      c.sound('pick');
    }catch{
      say(feedback,t('Try Print and choose Save as PDF instead.','请尝试打印并选择另存为 PDF。'));
    }
  }
  root.addEventListener('click',e=>{
    const button=e.target.closest('button[data-rc]');
    if(!button)return;
    const command=button.dataset.rc;
    if(command==='print'){window.print();return;}
    if(command==='save'){save();return;}
    if(command==='expand'){
      const opened=root.querySelector('.rc-folio').classList.toggle('rc-unfold');
      button.setAttribute('aria-expanded',String(opened));
      button.innerHTML=expand(opened);
      c.sound(opened?'thread':'tap');
      if(opened)root.querySelector('.rc-sheet').scrollIntoView({block:'nearest',behavior:c.reduced()?'instant':'smooth'});
      return;
    }
    c.sound('pick');
    if(command==='continue'){
      if(o.next){c.go(o.next);return;}
      if(!o.cutMatch||!o.scaleMatch){
        c.state.exam.phase=o.cutMatch?'closing':'findings';
        c.go('exam');
        return;
      }
      c.go('workshop');
    }else if(command==='workshop'||command==='home')c.go(command);
  },{signal:c.signal});
}
