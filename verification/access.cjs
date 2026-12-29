// Automated accessibility spot checks. This is not a WCAG certification.
const {AxeBuilder}=require('@axe-core/playwright')
const pw=require('playwright'),path=require('node:path'),fs=require('node:fs')
const base=process.env.GAME_URL||'http://127.0.0.1:41833/'
const out=process.env.GAME_QA||''
const engine=process.argv.includes('--edge')?'edge':'chromium'
const layouts=process.argv.includes('--quick')?[[1280,720,'en']]:[[1280,720,'en'],[390,844,'zh']]
async function run(){
 const browser=await pw.chromium.launch(engine==='edge'?{channel:'msedge'}:{})
 const errors=[],tests=[]
 for(const [width,height,lang] of layouts){
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'})
  const page=await ctx.newPage()
  page.setDefaultTimeout(15000)
  page.setDefaultNavigationTimeout(40000)
  page.on('pageerror',e=>errors.push(String(e)))
  const click=s=>page.locator(s).first().click()
  const proof=s=>click('[data-proof='+s+']')
  const open=async (hash,tour=false)=>{
   const u=new URL(base)
   u.searchParams.set('lang',lang)
   if(tour)u.searchParams.set('judge','1')
   u.hash=hash
   await page.goto(u.href)
   await page.locator('.scene h1').first().waitFor()
   await page.evaluate(()=>document.fonts.ready)
  }
  async function check(id){
   const label=lang+'-'+id
   await page.waitForTimeout(70)
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
   const {violations,incomplete}=await new AxeBuilder({page}).analyze()
   tests.push({label,width,height,overflow,violations:violations.map(v=>v.id),incomplete:incomplete.map(v=>v.id)})
   if(overflow)errors.push({label,overflow})
   for(const v of violations){
    const report={label,id:v.id,impact:v.impact,count:v.nodes.length,examples:v.nodes.slice(0,4).map(n=>[n.target,n.failureSummary])}
    errors.push(report);console.log(JSON.stringify(report))
   }
  }
  try{
   await open('');await check('cover')
   await click('[data-act=options]');await check('options')
   await click('#drawer [data-act=map]');await check('notebook')
   await page.keyboard.press('Escape')
   await click('#play');await check('field')
   await open('field',true);await check('tour-field')
   await click('[data-tour=rect]');await check('rect')
   await click('[data-tour=wall]');await check('wall')
   await click('[data-wall=toggle]');await check('archive')
   await click('[data-tour=lab]');await check('map')
   await click('[data-lm-edit]');await check('edit')
   await page.keyboard.press('Escape')
   await click('[data-tour=proof]');await check('outcomes')
   await proof('next');await check('strip')
   await proof('similar');await proof('letters');await check('similar')
   await proof('infinite');await check('limit')
   await click('[data-tour=card]');await check('card')
   await click('[data-rc=expand]');await check('card-full')
   await click('[data-rc=continue]');await check('maker')
   await open('exam');await check('transfer')
   await open('wall');await check('question')
   await click('[data-option=yes]');await check('reasons')
   await click('[data-option=most]');await check('confidence')
  }finally{await ctx.close()}
 }
 await browser.close()
 if(out){fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'axe-'+engine+'.json'),JSON.stringify({tests,errors},null,2))}
 console.log(tests.length+' states, '+errors.length+' issues')
 if(errors.length)process.exitCode=1
}
run().catch(e=>{console.error(e);process.exit(1)})
