// Boundary tests for two near-identical clicks, in-place navigation and pinning.
const assert=require('node:assert/strict')
const pw=require('playwright')
const base=process.env.GAME_URL||'http://127.0.0.1:41833/'
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function run(engine){
 const browser=await pw[engine==='edge'?'chromium':engine].launch(engine==='edge'?{channel:'msedge'}:{})
 try{
  for(const reducedMotion of ['reduce','no-preference']){
   const ctx=await browser.newContext({viewport:{width:1366,height:768},reducedMotion})
   const pg=await ctx.newPage()
   pg.setDefaultTimeout(15000)
   pg.setDefaultNavigationTimeout(40000)
   const q=s=>pg.locator(s)
   const click=s=>q(s).first().click()
   const state=()=>pg.evaluate(()=>JSON.parse(localStorage.getItem('tms.notebook.1')))
   const double=async (sel,slow=false)=>{
    await q(sel).scrollIntoViewIfNeeded()
    const {x,y,width,height}=await q(sel).boundingBox()
    const px=x+width/2,py=y+height/2
    if(slow){
     await pg.mouse.click(px,py)
     await delay(370)
     await pg.mouse.down({clickCount:2})
     await pg.mouse.up({clickCount:2})
    }else await pg.mouse.dblclick(px,py,{delay:44})
   }
   for(const [i,v] of ['less','same','more'].entries()){
    if(!i){await pg.goto(base);await click('#play')}
    else{await click('.wordmark');await click('#fresh');await click('[data-act=clear]')}
    await delay(365)
    await double('[data-answer='+v+']',i===1)
    assert.equal((await state()).field.step,'reason')
    assert.equal((await state()).field.answer,v)
    assert.ok(!(await state()).field.reason)
   }
   await pg.goto(base+'#wall')
   await q('[data-option=yes]').waitFor()
   await delay(325)
   await double('[data-option=yes]')
   assert.equal((await state()).wall.step,1)
   assert.ok(!(await state()).wall.reason)
   await click('.wordmark')
   const before=await state()
   await click('#guide')
   await click('[data-tour=rect]')
   await click('[data-axis="0"][data-add="1"]')
   await click('[data-rx=check]')
   await click('[data-tour=wall]')
   assert.match(await q('.ew-info').innerText(),/2 × 8/)
   const hidden=q('.ew-knot.ew-equal:not(.ew-mine)').first()
   const pos=await hidden.evaluate(e=>{
    const matrix=e.parentElement.getScreenCTM()
    return [matrix.e,matrix.f]
   })
   await delay(345)
   await pg.mouse.click(...pos)
   assert.equal(await q('.ew-frame').getAttribute('data-show'),'all')
   const pin=await q('.ew-grid').getAttribute('aria-valuenow')
   await click('[data-act=language]')
   assert.equal(await q('.ew-grid').getAttribute('aria-valuenow'),pin)
   await click('[data-act=language]')
   await click('[data-tour=card]')
   assert.match(await q('#rc-report').innerText(),/2 × 8/)
   await click('[data-tour=lab]')
   await delay(455)
   await double('[data-lm-next]',reducedMotion==='reduce')
   assert.equal(await q('[data-lm-total]').innerText(),'197')
   assert.equal(await q('[data-lm-broken]').innerText(),'1')
   await delay(300)
   await q('[data-lm-next]').press('Enter')
   await q('[data-lm-next]').press('Enter')
   assert.equal(await q('[data-lm-total]').innerText(),'356')
   await click('[data-act=leave]')
   assert.deepEqual(await state(),before)
   console.log(engine,reducedMotion,'OK')
   await ctx.close()
  }
 }finally{await browser.close()}
}
;(async()=>{for(const engine of process.argv.slice(2).length?process.argv.slice(2):['chromium'])await run(engine)})().catch(e=>{console.error(e);process.exitCode=1})
