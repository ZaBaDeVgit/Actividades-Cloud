// Optional browser regressions for navigation fallbacks and high-frequency input.
// Start the static server, then run with Playwright installed (see README).
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const base = process.env.BASE_URL || 'http://localhost:3000/';
const artifacts = path.resolve(__dirname, '../.cache/browser');
const activities = fs.readdirSync(path.join(__dirname, '..')).filter(name => /^\d\d_/.test(name)).sort();
const launch = {headless:true, args:['--no-sandbox'], ...(process.env.CHROMIUM_EXECUTABLE ? {executablePath:process.env.CHROMIUM_EXECUTABLE} : {})};
(async () => {
  const browser = await chromium.launch(launch);
  try {
    fs.mkdirSync(artifacts, {recursive:true});
    // Navigation must not depend on successful execution/loading of progress.js.
    const noJS = await browser.newContext({javaScriptEnabled:false, viewport:{width:360, height:800}});
    const fallback = await noJS.newPage();
    for (const id of activities) {
      await fallback.goto(`${base}${id}/index.html`);
      const menu = fallback.locator('.lab-nav-links a[href="../index.html"]');
      assert.equal(await menu.isVisible(), true, `${id}: visible static return link`);
      assert.equal(await menu.count(), 1, `${id}: no duplicate navigation`);
    }
    await fallback.goto(`${base}${activities[0]}/index.html`);
    await fallback.locator('.lab-nav-links a[href="../index.html"]').click();
    assert.ok(fallback.url().endsWith('/index.html'));
    await noJS.close();
    const page = await browser.newPage({viewport:{width:1440,height:1100}});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${base}${activities[0]}/index.html`);
    assert.equal(await page.locator('.lab-nav').count(), 1);
    await page.screenshot({path:path.join(artifacts, 'mission-navigation.png'), fullPage:true});
    // pagehide must persist a response even when leaving in the same task.
    await page.evaluate(() => {CloudLab.reset(); CloudLab.record('fast-exit', 1); location.href='../estadisticas.html';});
    await page.waitForURL('**/estadisticas.html');
    assert.equal(await page.evaluate(() => CloudLab.totals().correct), 1);
    // Measure DOM/storage work, not flaky wall-clock or hardware-dependent FPS.
    await page.goto(`${base}${activities[11]}/index.html`);
    const graph = await page.evaluate(async () => {
      let gridChanges = 0, graphChanges = 0;
      const grid = new MutationObserver(changes => gridChanges += changes.length);
      const line = new MutationObserver(changes => graphChanges += changes.length);
      const originalGrid = document.querySelector('#grid line');
      grid.observe(document.getElementById('grid'), {childList:true, subtree:true});
      line.observe(document.getElementById('capLine'), {attributes:true});
      const input = document.querySelector('#blocks input');
      for (let i=0;i<240;i++) {input.value=String(5+(i%22)*5); input.dispatchEvent(new Event('input'));}
      await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
      grid.disconnect(); line.disconnect();
      return {gridChanges, graphChanges, sameGrid:originalGrid===document.querySelector('#grid line'), value:cap[0], output:input.previousElementSibling.querySelector('output').value};
    });
    assert.deepEqual(graph, {gridChanges:0, graphChanges:1, sameGrid:true, value:100, output:'100'});
    // Validating immediately must flush a pending chart update, not score stale text.
    const immediate = await page.evaluate(() => {
      const input = document.querySelector('#blocks input'); input.value='5'; input.dispatchEvent(new Event('input'));
      document.getElementById('lock').click();
      let waste=0,fail=0;
      demand.forEach((d,h)=>{const c=cap[Math.floor(h/4)]; waste+=Math.max(0,c-d);fail+=Math.max(0,d-c);});
      return {actual:CloudLab.attempts.at(-1).metric, expected:((fail<40?1:0)+(waste<350?1:0))*50};
    });
    assert.equal(immediate.actual, immediate.expected);
    await page.goto(`${base}${activities[5]}/index.html`);
    const costSaved = await page.evaluate(() => {
      decision='hybrid'; const reason=document.getElementById('reason'); reason.value='Prueba de actualización inmediata del coste calculado.'; reason.dispatchEvent(new Event('input'));
      const input=document.getElementById('hardware'); input.value='60000'; input.dispatchEvent(new Event('input'));
      const expected=currency(costs(values()).localTotal); document.getElementById('save').click();
      return {expected, actual:records.studio.local};
    });
    assert.equal(costSaved.actual, costSaved.expected);
    await page.goto(`${base}${activities[0]}/index.html`);
    const writes = await page.evaluate(async () => {
      let writes=0; const original=Storage.prototype.setItem;
      Storage.prototype.setItem=function(...args){writes++;return original.apply(this,args);};
      CloudLab.begin();for(let i=0;i<7;i++)CloudLab.record(i,1);CloudLab.finish();
      await new Promise(resolve=>setTimeout(resolve,160));Storage.prototype.setItem=original;return writes;
    });
    assert.equal(writes, 1);
    // Toggling a matrix cell should keep the button and keyboard focus intact.
    await page.goto(`${base}${activities[2]}/index.html`); await page.click('#begin');
    const owner=page.locator('[data-column="0"]'); await owner.focus(); await page.keyboard.press('Space');
    assert.equal(await owner.textContent(),'Cliente'); await page.keyboard.press('Space');
    assert.equal(await owner.textContent(),'Proveedor');
    assert.equal(await owner.evaluate(button=>button===document.activeElement),true);
    // Reuse the control-room dots and stop its clock while the page is hidden.
    await page.goto(`${base}${activities[6]}/index.html`); await page.click('#start');
    assert.equal(await page.evaluate(()=>{const dot=document.querySelector('#users .dot');render();return dot===document.querySelector('#users .dot')}),true);
    await page.click('#play');
    const pausedAt=await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));return hour});
    await page.waitForTimeout(500);
    assert.equal(await page.evaluate(()=>hour),pausedAt);
    assert.equal(await page.evaluate(()=>timer===null),true);
    await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
    await page.waitForFunction(previous=>hour>previous,pausedAt);
    // Cable validation reuses the SVG nodes and animation instead of rebuilding them.
    await page.goto(`${base}${activities[7]}/index.html`);
    await page.selectOption('[data-machine="m1"]', 'mist');
    const reused = await page.evaluate(() => {const node=svg.querySelector('g');draw();draw();return node===svg.querySelector('g');});
    assert.equal(reused, true);
    const from=await page.locator('#m2 .port').boundingBox(), to=await page.locator('[data-to="edge"]').boundingBox();
    await page.mouse.move(from.x+from.width/2,from.y+from.height/2);await page.mouse.down();
    await page.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:20});await page.mouse.up();
    assert.equal(await page.evaluate(()=>links.m2), 'edge');
    // Reduced motion finishes an educational trip without a long animation.
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(`${base}${activities[9]}/index.html`); await page.click('#play');
    await page.waitForFunction(()=>!busy);
    assert.equal(await page.evaluate(()=>done.length), 1);
    // No duplicate navigation, missing menu or document overflow on narrow screens.
    await page.setViewportSize({width:360,height:800});
    for(const id of activities){
      await page.goto(`${base}${id}/index.html`);
      assert.equal(await page.locator('.lab-nav').count(),1);
      assert.equal(await page.locator('.lab-nav-links a[href="../index.html"]').isVisible(),true);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,id);
    }
    await page.goto(`${base}${activities[0]}/index.html`);
    await page.screenshot({path:path.join(artifacts, 'mission-mobile.png'), fullPage:true});
    assert.deepEqual(errors, []);
    console.log('PASS static navigation in 12 activities without JS, fast-exit persistence, 240 inputs -> 1 graph update / 0 grid rebuilds, 9 progress updates -> 1 storage write, immediate validation, SVG reuse, pointer wiring, reduced motion and mobile layouts.');
  } finally {await browser.close();}
})().catch(error => {console.error(error); process.exit(1);});
