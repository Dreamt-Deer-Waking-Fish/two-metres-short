// Short, non-musical physical cues. The game never requests microphone access.
let ctx=null, buffer=null, last=0;
export function unlock(){
 try {
  if(!ctx){
   ctx=new (window.AudioContext||window.webkitAudioContext)()
   buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.32),ctx.sampleRate)
   const data=buffer.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }catch{}
}
function brush(when,f0,f1,duration,gain,q){
 const src=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), vol=ctx.createGain()
 src.buffer=buffer;filter.type='bandpass';filter.Q.value=q
 filter.frequency.setValueAtTime(f0,when);filter.frequency.exponentialRampToValueAtTime(f1,when+duration)
 vol.gain.setValueAtTime(.0001,when);vol.gain.exponentialRampToValueAtTime(gain,when+.004);vol.gain.exponentialRampToValueAtTime(.0001,when+duration)
 src.connect(filter);filter.connect(vol);vol.connect(ctx.destination);src.start(when);src.stop(when+duration)
}
export function foley(name='tap'){
 if(!ctx||ctx.state!=='running')return
 const now=ctx.currentTime
 if(now-last<.034&&name==='tap')return
 last=now
 if(name==='thread'){for(let i=0;i<6;i++)brush(now+i*.035,1700-i*110,280,.11,.084,1.6)}
 else if(name==='reveal'||name==='win'){brush(now,240,1400,.24,.31,2);brush(now+.08,1120,500,.18,.15,3);if(name==='win')brush(now+.21,2100,1350,.19,.19,5)}
 else if(name==='pick'||name==='undo'){brush(now,390,1810,.12,.22,1.7)}
 else if(name==='drop'){brush(now,430,105,.18,.65,1.5);brush(now,2200,430,.08,.22,3)}
 else{brush(now,960,460,.09,.32,4);brush(now,350,130,.1,.29,3)}
}
