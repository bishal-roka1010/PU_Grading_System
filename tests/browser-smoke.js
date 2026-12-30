/* Optional real-browser regression suite. Requires Playwright and Chromium.
   No dependency on the live production site or external services. */
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png'};
const server=http.createServer((req,res)=>{
  try{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
    if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile())throw Error('not found');
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(fs.readFileSync(file));
  }catch{res.writeHead(404);res.end('Not found')}
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    browser=await chromium.launch({headless:true});
    const context=await browser.newContext({viewport:{width:1440,height:900}});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(origin);
    await page.getByRole('button',{name:'By programme',exact:true}).click();
    await page.locator('#preset-program').selectOption('BE Computer Engineering');
    await page.getByRole('button',{name:'Load subjects',exact:true}).click();
    assert.equal(await page.locator('.entry-row').count(),6);
    const grades=page.locator('[data-field="grade"]');
    await grades.nth(0).selectOption('B-');
    assert.match(await page.locator('#result-card').innerText(),/Partial/);
    for(const [i,v] of ['B-','C+','C','C+','C+','A'].entries())await grades.nth(i).selectOption(v);
    assert.equal(await page.locator('.result-number strong').innerText(),'2.44');
    assert.equal(await page.getByRole('button',{name:'Copy result'}).isEnabled(),true);
    await page.locator('#theme-button').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    await page.goto(origin+'/cgpa/');
    await page.getByRole('button',{name:'By programme',exact:true}).click();
    assert.equal(await page.locator('#preset-program').inputValue(),'BE Computer Engineering');
    await page.locator('#preset-semester').selectOption('2');
    await page.getByRole('button',{name:'Load semesters',exact:true}).click();
    await page.locator('[data-field="grade"]').nth(0).fill('2.44');
    await page.locator('[data-field="grade"]').nth(1).fill('3.11');
    assert.equal(await page.locator('.result-number strong').innerText(),'2.79');
    await page.getByRole('button',{name:'Target CGPA',exact:true}).click();
    await page.getByRole('button',{name:'Use calculated CGPA',exact:true}).click();
    assert.equal(await page.locator('#target-next').inputValue(),'17');
    await page.locator('#target-goal').fill('3.00');
    await page.locator('#target-next').fill('16');
    assert.equal(await page.locator('.target-value strong').innerText(),'3.45');
    await page.reload();
    assert.equal(await page.locator('.target-value strong').innerText(),'3.45');
    await page.goto(origin+'/cgpa-to-percentage/');
    await page.locator('#percent').fill('2.86');
    assert.equal(await page.locator('.result-number strong').innerText(),'72.68%');
    for(const width of [320,390,768,1024,1440]){
      await page.setViewportSize({width,height:850});
      for(const route of ['/','/cgpa/','/cgpa-to-percentage/']){
        await page.goto(origin+route);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Horizontal overflow: '+route+' at '+width);
      }
    }
    await page.setViewportSize({width:390,height:844});
    await page.goto(origin);
    assert(await page.locator('#quick-result').isVisible());
    await page.getByRole('button',{name:'Toggle navigation'}).click();
    assert.equal(await page.locator('[data-action="menu"]').getAttribute('aria-expanded'),'true');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('[data-action="menu"]').getAttribute('aria-expanded'),'false');
    // Two calculators open at once must keep each other's saved work.
    const tabs=await browser.newContext();tabs.setDefaultTimeout(5000);
    const gpaTab=await tabs.newPage(), cgpaTab=await tabs.newPage(), calcTab=await tabs.newPage();
    for(const tab of [gpaTab,cgpaTab,calcTab])tab.on('pageerror',e=>errors.push(e.message));
    await gpaTab.goto(origin);await cgpaTab.goto(origin+'/cgpa/');await calcTab.goto(origin+'/cgpa/');
    await cgpaTab.locator('[data-field="credits"]').first().fill('16');
    await cgpaTab.locator('[data-field="grade"]').first().fill('3.5');
    await gpaTab.locator('[data-field="grade"]').first().selectOption('A');
    // A second CGPA tab updates live but keeps its own selected view.
    await calcTab.waitForFunction(()=>document.querySelector('[data-field="grade"]').value==='3.5');
    await calcTab.getByRole('button',{name:'Target CGPA',exact:true}).click();
    // Typing is not interrupted by the other tab reacting to it.
    const second=cgpaTab.locator('[data-row="1"] [data-field="credits"]');
    await second.click();await cgpaTab.keyboard.type('17.5',{delay:60});
    assert.equal(await second.inputValue(),'17.5');
    await cgpaTab.reload();
    // The last selected CGPA view is remembered, so return to the calculation.
    await cgpaTab.getByRole('button',{name:'Calculate CGPA',exact:true}).click();
    assert.equal(await cgpaTab.locator('[data-field="grade"]').first().inputValue(),'3.5');
    await gpaTab.reload();
    assert.equal(await gpaTab.locator('[data-field="grade"]').first().inputValue(),'A');
    await tabs.close();
    // Send a completed semester from the GPA page to the CGPA page.
    const fresh=await browser.newContext({viewport:{width:320,height:800}});fresh.setDefaultTimeout(5000);
    const send=await fresh.newPage();send.on('pageerror',e=>errors.push(e.message));
    await send.goto(origin);
    await send.getByRole('button',{name:'By programme',exact:true}).click();
    await send.locator('#preset-program').selectOption('BE Computer Engineering');
    await send.getByRole('button',{name:'Load subjects',exact:true}).click();
    for(const [i,v] of ['B-','C+','C','C+','C+','A'].entries())await send.locator('[data-field="grade"]').nth(i).selectOption(v);
    assert.equal(await send.locator('#add-semester').inputValue(),'1');
    await send.getByRole('button',{name:'Add to CGPA',exact:true}).click();
    assert(await send.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Add to CGPA overflows');
    await send.getByRole('link',{name:'Open CGPA',exact:true}).click();
    await send.waitForURL('**/cgpa/');
    assert.equal(await send.locator('.result-number strong').innerText(),'2.44');
    assert.equal(await send.getByRole('button',{name:'Copy result'}).isEnabled(),true);
    await fresh.close();
    assert.deepEqual(errors,[]);
    console.log('Chromium desktop/mobile, theme, navigation, presets, precision and conversion checks passed.');
  }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
