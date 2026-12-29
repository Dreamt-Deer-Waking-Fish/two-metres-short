import {icon} from './art.js'
const moth=(id)=>`<svg class="home-moth hm-${id}" aria-hidden="true" width="38" height="32" viewBox="0 0 42 34">
 <path stroke="#5d472a" stroke-width="1.5" fill="none" d="M21 13q-1-7-5-9m5 9q1-7 5-9"/>
 <g fill="${id===1?'#e89b29':'#fff7cd'}" stroke="#9b5e1e" stroke-width="1.3"><path d="M21 19Q10 1 3 6q-5 7 8 13-8 8 2 10 5 0 8-10Z"/><path d="M21 19Q32 1 39 6q5 7-8 13 8 8-2 10-5 0-8-10Z"/></g><path stroke="#554024" stroke-width="3" stroke-linecap="round" d="M21 14v9"/></svg>`
export function mount(root,c){
 const {t,lang}=c
 const resume=c.state.resume
 root.innerHTML=`<div class="home-illustration" aria-hidden="true"></div>
 <div class="home-pollen" aria-hidden="true">${Array.from({length:16},(_,i)=>`<i style="--i:${i};--x:${(i*13+5)%100}%;--y:${51+(i*31)%45}%;--speed:${7+(i%5)*2}s"></i>`).join('')}</div>
 ${moth(1)}${moth(2)}
 <div class="home-inside">
 <div class="home-series"><span></span>${t('A field mystery with Pip','小羊 Pip 的牧场谜案')}<span></span></div>
 <h1 aria-label="${t('Two Metres Short','消失的两米')}">${lang==='zh'?'消失的<br><em>两米</em>':'Two Metres<br><em>Short</em>'}<svg class="home-sew" viewBox="0 0 340 42" aria-hidden="true">
 <path stroke="#8f2a18" stroke-width="8" d="M10 31C56 11 205 0 267 23s70 7 59-6-26-5-18 8"/>
 <path stroke="#e84923" stroke-width="6" d="M10 30C56 10 205-1 267 22s70 7 59-6-26-5-18 8"/>
 <path stroke="#ff9662" stroke-width="2" stroke-dasharray="2 6" d="M10 29C56 9 205-2 267 21s70 7 59-6-26-5-18 8"/></svg></h1>
 <p class="home-hook">${t('One patch is gone.<br>Will Pip’s yarn still fit?','少了一块草皮，<br>Pip 的红线还能围住吗？')}</p>
 <div class="home-start">
 <button class="btn primary" id="play">${icon(resume?'book':'play')}${resume?t('Continue','继续调查'):t('Start the case','开始调查')}${icon('arrow')}</button>
 <button class="btn" id="guide">${icon('compass')}${t('90-sec tour','90 秒导览')}</button></div>
 ${resume?`<button type="button" id="fresh" class="home-fresh">${icon('reset')} ${t('Start again','从头开始')}</button>`:''}
 </div>`
 root.querySelector('#play').onclick=()=>{c.sound('pick');c.go(resume||'field')}
 root.querySelector('#guide').onclick=()=>c.tour('field')
 root.querySelector('#fresh')?.addEventListener('click',()=>c.drawer('reset'))
}
