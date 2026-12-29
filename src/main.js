import {icon,pip} from './art.js'
import {guardChoices} from './activation.js'
import {unlock,foley} from './foley.js'
import {renderNav,drawerContent,names,chapters} from './navigation.js'
import * as home from './home.js'
import * as field from './field.js'
import * as rect from './rect.js'
import * as wall from './wall.js'
import * as lab from './lab.js'
import * as proof from './proof.js'
import * as exam from './exam.js'
import * as card from './card.js'
import * as workshop from './workshop.js'

const modules={home,field,rect,wall,lab,proof,exam,card,workshop}
const root=document.querySelector('.scene'),bar=document.getElementById('bar'),dlg=document.getElementById('drawer'),toast=document.getElementById('notice')
const prefsKey='tms.settings.1',storyKey='tms.notebook.1'
const isRecord=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
const read=key=>{
 try{const v=JSON.parse(localStorage.getItem(key));return isRecord(v)?v:{}}
 catch{return {}}
}
const settings=read(prefsKey)
const prefs={
 audio:settings.audio!==false,
 reduce:settings.reduce===true,
 lang:['en','zh'].includes(settings.lang)?settings.lang:(document.documentElement.lang.startsWith('zh')?'zh':'en')
}
const params=new URLSearchParams(location.search)
if(['zh','en'].includes(params.get('lang')))prefs.lang=params.get('lang')
const t=(en,zh)=>prefs.lang==='zh'?zh:en
const chapterName=k=>t(...names[k])
const fresh=()=>({field:{},rect:{},wall:{},lab:{},proof:{},exam:{},card:{},workshop:{},hints:{}})
// A missing or damaged chapter should not make the other chapters unreadable.
function restore(){
 const src=read(storyKey),book=fresh()
 for(const k of Object.keys(book))if(isRecord(src[k]))book[k]=src[k]
 if(chapters.includes(src.resume))book.resume=src.resume
 return book
}
let story=restore(),state=story
let stop,abort,current='home',timer,collapsed=false,storageOK=true
let puzzle=params.get('puzzle'),judge=!puzzle&&params.get('judge')==='1'
const sound=name=>{if(prefs.audio)foley(name)}
function save(){
 try{localStorage.setItem(prefsKey,JSON.stringify(prefs));if(!judge)localStorage.setItem(storyKey,JSON.stringify(story))}
 catch{storageOK=false}
}
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const reduced=()=>!!prefs.reduce||motion.matches
function note(s){
 toast.textContent=s;toast.classList.add('show')
 clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('show'),3300)
}
function syncURL(){
 const u=new URL(location.href)
 u.searchParams.delete('puzzle');u.searchParams.delete('judge')
 if(judge)u.searchParams.set('judge','1')
 if(puzzle&&current==='workshop')u.searchParams.set('puzzle',puzzle)
 if(u.searchParams.has('lang'))u.searchParams.set('lang',prefs.lang)
 u.hash=current==='home'||puzzle?'':current
 try{history.replaceState({page:current},'',u.href)}catch{}
}
function go(id,refresh=false){
 if(!Object.hasOwn(modules,id))id='home'
 if(dlg.open)dlg.close()
 stop?.();abort?.abort()
 abort=new AbortController();stop=null
 if(id==='home'){state=story;judge=false}
 if(id!=='workshop')puzzle=null
 current=id
 if(!judge&&chapters.includes(id))story.resume=id
 syncURL();save()
 document.documentElement.lang=prefs.lang==='zh'?'zh-CN':'en'
 document.documentElement.classList.toggle('reduce',reduced())
 document.body.dataset.page=id
 document.body.classList.toggle('in-tour',judge)
 document.querySelector('.skip-main').textContent=t('Skip to the puzzle','跳到游戏')
 document.title=(id==='home'?'':chapterName(id)+' · ')+chapterName('home')
 root.className='scene'
 root.removeAttribute('style')
 root.replaceChildren()
 root.dataset.scene=id
 root.setAttribute('aria-label',chapterName(id))
 renderBar()
 const speaker=(line,pose)=>pip(line,pose||(['rect','wall','lab','proof'].includes(id)?'investigator':'pip'))
 const forward=dest=>judge&&['rect','wall','lab','proof'].includes(dest)&&chapters.indexOf(dest)===chapters.indexOf(current)+1?tour(dest):go(dest)
 const c={state,t,lang:prefs.lang,go:forward,save,reduced,refresh:()=>go(current,true),sound,icon,pip:speaker,judge,puzzle,signal:abort.signal,drawer,tour,note}
 const clean=modules[id].mount(root,c)
 if(typeof clean==='function')stop=clean
 if(!refresh){
  window.scrollTo({top:0,left:0,behavior:'instant'})
  if(id!=='home')root.focus({preventScroll:true})
  if(!reduced())root.animate([{opacity:.12,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:270,easing:'ease-out'})
 }
}
function tour(id){
 // Only fill missing stops. In particular, keep a guest's own counterexample.
 if(state===story)state=fresh()
 judge=true;puzzle=null
 let index=chapters.indexOf(id)
 if(index<0){id='field';index=0}
 for(let i=0;i<index;i++){
  const k=chapters[i]
  if(!state[k].done){
   const sample=modules[k].demo?.()||{done:true}
   if(k==='lab'&&state.lab.history?.length)state.lab.done=true
   else state[k]=sample
  }
 }
 const last=state[id],data=modules[id].preview?.()||{}
 if(id==='rect'&&last.example){
  Object.assign(data,{example:[...last.example],dims:[...last.example].reverse(),done:true})
 }
 if(id==='wall'&&last.done)Object.assign(data,last,{all:false,step:3})
 if(id==='field'&&last.done)Object.assign(data,{...last,step:'wind'})
 // A new map bookmark always begins at eight metres, before the tie.
 if(id==='exam'&&last.cutFirst)Object.assign(data,last)
 state[id]=data
 sound('pick');go(id)
}
const data=()=>({prefs,state,current,t,chapterName,judge,collapsed,storageOK,motion,reduced})
function renderBar(){bar.innerHTML=renderNav(data())}
function drawer(type){
 dlg.innerHTML=drawerContent(type,data())
 if(!dlg.open)dlg.showModal()
}
const handle=e=>{
 const btn=e.target.closest('button')
 if(!btn){if(e.target===dlg)dlg.close();return}
 const {act,go:dest,tour:step}=btn.dataset
 if(dest){go(dest);return}
 if(step){tour(step);return}
 const inside=dlg.open
 if(['options','map','reset'].includes(act)){drawer(act);return}
 if(act==='audio'){prefs.audio=!prefs.audio;if(prefs.audio){unlock();sound('tap')}save();renderBar();if(inside)drawer('options');(inside?dlg:bar).querySelector('[data-act="audio"]')?.focus();return}
 if(act==='motion'){prefs.reduce=!prefs.reduce;go(current,true);drawer('options');dlg.querySelector('[data-act="motion"]')?.focus();return}
 if(act==='language'){prefs.lang=t('zh','en');go(current,true);if(inside)drawer('options');return}
 if(act==='fullscreen'){dlg.close();const op=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();op.catch(()=>note(t('Full screen unavailable','全屏不可用')));return}
 if(act==='home'||act==='leave'){go('home');return}
 if(act==='fold'){collapsed=!collapsed;renderBar();bar.querySelector('.tour-toggle').focus();return}
 if(act==='quick'){tour('field');return}
 if(act==='clear'){judge=false;story=state=fresh();go('field');return}
 if(act==='close')dlg.close()
}
guardChoices(root)
bar.onclick=handle;dlg.onclick=handle
document.addEventListener('pointerdown',()=>{if(prefs.audio)unlock()},{passive:true})
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&prefs.audio)unlock()})
motion.addEventListener('change',()=>go(current,true))
window.addEventListener('pagehide',save)
const hash=location.hash.slice(1)
if(judge)tour(chapters.includes(hash)?hash:'field')
else go(puzzle?'workshop':Object.hasOwn(modules,hash)?hash:'home')

// A second bookmark may be opened in the very same tab.
window.addEventListener('hashchange',()=>{
 const next=location.hash.slice(1)||'home'
 if(!Object.hasOwn(modules,next)||next===current)return
 if(judge&&chapters.includes(next))tour(next)
 else go(next)
})
document.querySelector('.skip-main').addEventListener('click',e=>{
 e.preventDefault()
 root.focus({preventScroll:true})
 root.scrollIntoView({block:'start'})
})
