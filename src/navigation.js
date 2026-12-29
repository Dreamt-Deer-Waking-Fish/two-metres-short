import {threadMark,icon} from './art.js'
export const names={
 home:['Two Metres Short','消失的两米'],field:['The missing fence','消失的围栏'],rect:['A fair test','长方形的挑战'],wall:['The evidence wall','证据墙'],lab:['Beyond the map','地图之外'],proof:['A rule that holds','不会断的规律'],exam:['On your own','独立调查'],card:['Your notebook','推理手记'],workshop:['Make a mystery','出题工坊']}
export const chapters=Object.keys(names).slice(1,-1)
const tourOrder=['field','rect','wall','lab','proof']
function control(action,shape,label,word=''){
 return `<button type="button" data-act="${action}" aria-label="${label}" title="${label}" class="tool-button">${icon(shape)}${word?`<span>${word}</span>`:''}</button>`
}
export function renderNav({prefs,state,current,t,chapterName,judge,collapsed}){
 const off=current==='home',name=chapterName('home'),idx=chapters.indexOf(current)
 const returnLabel=t('Back to title','回到封面')
 const book=`<button data-act="map" class="bar-map">${icon('book')}<span>${t('Notebook','手记')}</span></button>`
 return `<div class="mast">
 ${off?`<button class="home-library" data-act="map">${threadMark()}<span>${t('Field notebook','牧场手记')}</span></button>`:`<button data-act="home" class="wordmark" aria-label="${name} · ${returnLabel}" title="${returnLabel}">${threadMark()}<span>${name}</span></button>`}
 ${!off&&!judge?`<button class="chapters-button" data-act="map" title="${t('Open notebook','翻开手记')}">
 <span class="section-nr">${idx<0?icon('star'):String(idx+1).padStart(2,'0')}</span>${chapterName(current)}
 <span class="chapter-stitch" aria-hidden="true">${chapters.map((k,i)=>`<i class="${i===idx?'here':state[k].done?'finished':''}"></i>`).join('')}</span>${icon('down')}</button>`:judge?`<button data-act="leave" class="bar-tag">${icon('compass')} <span>${t('Tour · Sample progress','导览 · 示例进度')}</span> ${icon('close')}</button>`:''}
 <nav class="actions tools" aria-label="${t('Game controls','游戏设置')}">
 ${judge?book:''}
 ${control('language','globe',t('中文 · 切换到中文','EN · Switch to English'),t('中文','EN'))}
 ${control('audio',prefs.audio?'volume':'muted',prefs.audio?t('Mute effects','关闭音效'):t('Enable effects','开启音效'))}
 ${control('options','settings',t('Settings & help','设置与帮助'))}</nav></div>
 ${judge?`<nav class="tour-row ${collapsed?'compact':''}" aria-label="${t('Tour shortcuts','导览书签')}">
 <button class="tour-toggle" data-act="fold" aria-expanded="${!collapsed}">${t('90-sec tour','90 秒导览')} ${icon('down')}</button>
 ${!collapsed?tourOrder.map((id,i)=>`<button data-tour="${id}" ${id===current?'aria-current="step"':''}><em>${i+1}</em> ${[t('The yarn','红线'),t('Build','反例'),t('572 cases','证据'),t('Unroll','越界'),t('Proof','证明')][i]}</button>`).join('')+`<button data-tour="card" ${current==='card'?'aria-current="step"':''}>${icon('book')} ${t('Record','记录')}</button>`:''}</nav>`:''}`
}
export function drawerContent(type,{t,state,current,chapterName,judge,prefs,motion,reduced,storageOK}){
 const h={map:t('Field notebook','牧场手记'),options:t('Settings & help','设置与帮助'),reset:t('Start a fresh case?','重新开始调查？')}
 let body=''
 if(type==='map'){
  body=`<p class="drawer-text">${judge?t('These are sample answers. Your own notebook is separate.','导览使用示例作答，不影响你的个人手记。'):t('Open any chapter. The book keeps your place on this device.','可以翻到任意章节。进度保存在这台设备上。')}</p>
  <div class="index-list">${[...chapters,'workshop'].map((id,i)=>`<button data-${judge&&id!=='workshop'?'tour':'go'}="${id}" ${id===current?'aria-current="page"':''}><small>${i===7?icon('star'):'0'+(i+1)}</small><span>${chapterName(id)}</span>${state[id].done?icon('check'):icon('next')}</button>`).join('')}</div>
  <div class="actions"><button class="btn green" data-act="${judge?'leave':'quick'}">${icon(judge?'back':'compass')}${judge?t('Leave tour','结束导览'):t('90-sec tour','90 秒导览')}</button>${!judge&&state.resume?`<button class="btn" data-act="reset">${icon('reset')}${t('Start again','重新开始')}</button>`:''}</div>`
 }else if(type==='options'){
  body=`<div class="index-list">
    <button data-act="language">${icon('globe')}<span>${t('Language','语言')}</span>${t('中文','English')}</button>
    <button data-act="audio">${icon(prefs.audio?'volume':'muted')}<span>${t('Sound effects','音效')}</span>${prefs.audio?t('On','开'):t('Off','关')}</button>
    <button data-act="motion" ${motion.matches?'disabled':''}>${icon('motion')}<span>${t('Reduce motion','减少动效')}</span>${motion.matches?t('System','跟随系统'):reduced()?t('On','开'):t('Off','关')}</button>
    ${document.fullscreenEnabled?`<button data-act="fullscreen">${icon(document.fullscreenElement?'shrink':'expand')}<span>${document.fullscreenElement?t('Exit full screen','退出全屏'):t('Full screen','全屏')}</span>${icon('next')}</button>`:''}
    <button data-act="map">${icon('book')}<span>${t('Chapters & notebook','章节与手记')}</span>${icon('next')}</button>
  </div>
  <h3>${t('How to play','操作说明')}</h3><p class="drawer-text">${t('Tap or click to choose. Use Tab to move and Enter or Space to select. Arrow keys adjust sliders. Open the notebook to revisit a chapter.','轻点或点击选择。按 Tab 移动焦点，回车或空格确认。方向键调整滑块。通过手记重访任一章节。')}</p>
  <p class="drawer-text">${storageOK?t('Your notes stay in this browser. No account or tracking. Start again to clear your story.','手记仅保存在当前浏览器。无需登录，没有行为追踪。重新开始将清空故事进度。'):t('This browser is blocking local saves. Keep this tab open while you play.','浏览器未允许保存进度，游玩时请保留此标签页。')}</p>`
 }else{
  body=`<p class="drawer-text">${t('This clears your answers and chapter progress on this device. It won’t change printed or saved copies.','这将清空本设备上的答题记录与章节进度。已打印或导出的记录不受影响。')}</p><div class="actions"><button class="btn" data-act="close">${t('Keep my place','保留进度')}</button><button class="btn primary" data-act="clear">${t('Start again','重新开始')}</button></div>`
 }
 return `<div class="drawer-inner"><div class="drawer-head"><h2 id="drawer-heading">${h[type]}</h2>${control('close','close',t('Close','关闭'))}</div>${body}</div>`
}
