// Optional end-to-end regression test. Start the static server first.
const {chromium}=require('playwright');
const path=require("node:path");
const fs=require("node:fs");
const artifacts=path.resolve(__dirname,"../.cache/browser");
fs.mkdirSync(artifacts,{recursive:true});
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({headless:true,args:["--no-sandbox"],...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const base=process.env.BASE_URL||'http://localhost:3000/';
await page.goto(base);await page.evaluate(()=>CloudLab.reset());
const cat=await page.evaluate(()=>CloudLab.catalog);
async function go(n){await page.goto(base+cat[n-1].id+'/index.html')}
async function check(n){const attempts=await page.evaluate(()=>CloudLab.attempts.filter(a=>a.completed));assert.equal(attempts.length,n);console.log('PASS activity',n,'completed, total',attempts.length)}
await go(1);await page.click('#startButton');
for(let i=0;i<7;i++){const k=await page.evaluate(()=>rounds[current].options.findIndex(o=>o.correct));await page.click(`[data-choice="${k}"]`);await page.click('#nextButton');}await check(1);
await go(2);await page.click('#begin');
const c2=await page.evaluate(()=>cases.length);for(let i=0;i<c2;i++){const id=await page.evaluate(()=>cases[index].answer);await page.click(`[data-id="${id}"]`);await page.click('#next');}await check(2);
await go(3);await page.click('#begin');
for(let i=0;i<8;i++){const owners=await page.evaluate(()=>rows[rowIndex].owners);for(let j=0;j<3;j++){await page.click(`[data-column="${j}"]`);if(owners[j]==='Proveedor')await page.click(`[data-column="${j}"]`)}await page.click('#check');await page.click('#continue')}await check(3);
await go(4);await page.click('#begin');for(let i=0;i<8;i++){const id=await page.evaluate(()=>missions[index].answer);await page.click(`[data-id="${id}"]`);await page.click('#next')}await check(4);
await go(5);await page.click('#begin');for(let i=0;i<12;i++){const id=await page.evaluate(()=>tickets[index].answer);await page.click(`[data-id="${id}"]`);await page.click('#next')}await check(5);
await go(6);for(let i=0;i<3;i++){await page.click('[data-choice="hybrid"]');await page.fill('#reason','El pico de carga requiere elasticidad y los datos sensibles requieren control local.');await page.click('#save')}await check(6);
await go(7);await page.click('#start');await page.click('#play');await page.waitForSelector('#report:not(.hidden)',{timeout:15000});await check(7);
await go(8);await page.click('#check');assert.equal(await page.evaluate(()=>CloudLab.attempts.filter(a=>a.completed).length),7);
const machines=await page.evaluate(()=>machines.map(m=>({id:m.id,answer:m.answer})));for(const m of machines)await page.selectOption(`[data-machine="${m.id}"]`,m.answer);await page.click('#check');await page.click('#check');await check(8);
await go(9);await page.click('#check');assert.equal(await page.evaluate(()=>CloudLab.attempts.filter(a=>a.completed).length),8);
const rooms=await page.evaluate(()=>rooms.map(r=>({id:r.id,answer:r.accept})));for(const r of rooms)await page.selectOption(`#accessible-rooms [data-room="${r.id}"]`,r.answer);await page.click('#check');await page.click('#check');await check(9);
await page.screenshot({path:path.join(artifacts,'plano.png'),fullPage:true});
await go(10);for(let i=0;i<4;i++){const id=await page.evaluate(()=>signals[sig].best);await page.click(`.ly[data-id="${id}"]`);await page.click('#play');await page.waitForFunction(()=>!busy);if(i<3)await page.click('#next')}await check(10);
await page.click('.ly[data-id="mist"]');await page.click('#play');await page.waitForFunction(()=>!busy);await check(10);
await go(11);for(let i=0;i<6;i++){const team=await page.evaluate(()=>buildings[order[current]].need);await page.selectOption('#response-team',team);await page.click('#send-team')}await check(11);
await go(12);await page.click('[data-p="fit"]');await page.click('#lock');await page.click('#lock');await check(12);
const t=await page.evaluate(()=>CloudLab.totals());assert.equal(t.correct,t.total);assert.equal(t.total,85);
await page.goto(base+'estadisticas.html');await page.screenshot({path:path.join(artifacts,'stats.png'),fullPage:true});assert.match(await page.locator('#overview').innerText(),/12/);assert.equal(await page.locator('.activity-result').count(),12);
await page.click('#reset-progress');await page.click('button[value="cancel"]');assert.equal(await page.evaluate(()=>CloudLab.attempts.length),12);
await page.click('#reset-progress');await page.click('button[value="confirm"]');await page.waitForFunction(()=>CloudLab.attempts.length===0);assert.match(await page.locator('#history').innerText(),/Todavía no/);
await page.goto(base);await page.click('[data-filter="done"]');assert.equal(await page.locator('.activity-card').count(),1);
await page.setViewportSize({width:360,height:800});await page.click('[data-filter="all"]');await page.screenshot({path:path.join(artifacts,'mobile.png'),fullPage:true});
for(const path of ['index.html','estadisticas.html']){await page.goto(base+path);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)}
assert.deepEqual(errors,[]);console.log('PASS all flows, scoring, empty validations, duplicate results, confirmation, filters, mobile and no JS errors');await browser.close();
})().catch(error=>{console.error(error);process.exit(1)});
