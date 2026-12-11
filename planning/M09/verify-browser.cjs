'use strict';
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {createServer}=require('./server.cjs');
async function verify(){
 const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`,url=origin+'/planning/M09/';
 const output=path.join(__dirname,'evidence');fs.mkdirSync(output,{recursive:true});let browser;
 const report={browser:'Microsoft Edge via Playwright; isolated profile, local HTTP server',checks:[],errors:[],screenshots:[],visualAcceptance:'HOLD — owner approval pending'};
 const check=(name,pass,details)=>{report.checks.push({name,pass,details});if(!pass)console.log('CHECK FAILED: '+name)};
 try{
 browser=await chromium.launch({channel:'msedge',headless:true,chromiumSandbox:true});const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1});const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));let capturePreviewRequests=true;const remotePreviewRequests=[];page.on('request',request=>{if(capturePreviewRequests&&!request.url().startsWith(origin))remotePreviewRequests.push(request.url())});
 const shot=async(name,fullPage=false)=>{await page.screenshot({path:path.join(output,name),fullPage});report.screenshots.push(name)};
 await page.goto(url,{waitUntil:'networkidle'});await page.waitForSelector('.calendar .cell');
 check('Actual dataset rendered',await page.locator('.metric-value').first().textContent()==='2,043');
 for(const theme of ['dark','light']){
  await page.selectOption('#theme',theme);
  for(const width of [1920,1440,1024,768,390]){
   await page.setViewportSize({width,height:1000});await page.evaluate(()=>new Promise(requestAnimationFrame));
   const geometry=await page.evaluate(()=>({viewport:innerWidth,page:document.documentElement.scrollWidth,heat:[...document.querySelectorAll('.cell')].every(c=>{const r=c.getBoundingClientRect();return r.width===12&&r.height===12}),heatGap:getComputedStyle(document.querySelector('.calendar')).gap,chart:document.querySelector('.chart').getBoundingClientRect().width}));
   check(`${theme} ${width}: no page overflow`,geometry.page<=geometry.viewport,geometry);
   check(`${theme} ${width}: square fixed heatmap`,geometry.heat&&geometry.heatGap==='4px');
   await shot(`preview-${theme}-${width}.png`);
  }
 }
 await page.setViewportSize({width:1440,height:1000});await page.selectOption('#theme','dark');
 await page.selectOption('#range','7');check('Date filter updates chart coverage',await page.locator('.calendar .cell').count()===7);await page.selectOption('#range','30');
 await page.selectOption('#project','maintenance-goblin');check('Project scope updates totals',await page.locator('.metric-value').first().textContent()==='23');
 await page.selectOption('#project','404cache');check('Unresolved identity stays unassigned',await page.getByRole('heading',{name:'Identity waiting for verification'}).isVisible());await page.selectOption('#project','all');
 await page.locator('[data-mode="total"]').click();check('Total chart toggle',await page.locator('[data-mode="total"]').getAttribute('aria-pressed')==='true');await page.locator('[data-mode="daily"]').click();
 await page.locator('#main-chart').focus();await page.keyboard.press('Home');await page.keyboard.press('ArrowRight');check('Keyboard chart inspection',await page.locator('#chart-inspection').textContent().then(t=>t.includes('Nov')));
 await page.locator('.cell').last().focus();await page.keyboard.press('ArrowLeft');check('Keyboard heatmap inspection',await page.locator('#selected-day').textContent().then(t=>t.includes('2026-')));
 await page.locator('#collapse').click();check('Sidebar collapses',await page.locator('#app').evaluate(e=>e.classList.contains('collapsed')));await page.locator('#collapse').click();
 await page.locator('#settings-shortcut').click();await page.selectOption('#density','comfortable');await page.selectOption('#concept','a');await page.reload();check('Density and concept persist',await page.locator('html').getAttribute('data-density')==='comfortable'&&await page.locator('#brand-mark').getAttribute('src').then(s=>s.includes('/a/')));
 await page.locator('[data-view="overview"]').first().click();check('Comfortable density keeps heat cells square',await page.locator('.cell').evaluateAll(cells=>cells.every(c=>{const r=c.getBoundingClientRect();return r.width===12&&r.height===12})));await shot('preview-comfortable-1440.png');await page.locator('#settings-shortcut').click();await page.selectOption('#density','compact');await page.selectOption('#concept','c');await page.locator('[data-view="projects"]').first().click();const pin=page.locator('[data-pin="font-size-tweak"]');await pin.click();check('Pin controls work',await page.locator('[data-pin="font-size-tweak"]').getAttribute('aria-pressed')==='false');await page.locator('[data-pin="font-size-tweak"]').click();
 await page.locator('[data-view="overview"]').first().click();await page.selectOption('#theme','system');await page.emulateMedia({colorScheme:'light',reducedMotion:'reduce'});check('System theme follows light',await page.locator('html').getAttribute('data-theme')==='light');
 check('Reduced motion removes transitions',await page.locator('#collapse').evaluate(e=>getComputedStyle(e).transitionDuration)==='0s');
 await page.selectOption('#theme','dark');await page.emulateMedia({colorScheme:'dark'});
 await page.locator('[data-view="discovery"]').first().click();await shot('discovery-1440.png');await page.locator('[data-traffic="github.repo.clones"]').click();check('Clone chart toggles correctly',await page.locator('[data-traffic="github.repo.clones"]').getAttribute('aria-pressed')==='true');await page.locator('[data-view="youtube"]').first().click();check('YouTube chart renders real period history',await page.locator('#main-chart').count()===1);await shot('youtube-1440.png');await page.locator('[data-view="overview"]').first().click();
 const before=await page.evaluate(()=>({width:innerWidth,dpr:devicePixelRatio}));await page.locator('body').click({position:{x:900,y:15}});for(let i=0;i<5;i++)await page.keyboard.press('Control+=');const after=await page.evaluate(()=>({width:innerWidth,dpr:devicePixelRatio}));
 const zoomed=Math.abs(after.dpr/before.dpr-2)<.05&&Math.abs(after.width-before.width/2)<10;
 check('True browser zoom 200%',zoomed,{before,after});
 if(zoomed){await shot('preview-browser-zoom-200.png');await page.keyboard.press('Control+0')}
 else{const zoomContext=await browser.newContext({viewport:{width:720,height:500},deviceScaleFactor:2});const zoomPage=await zoomContext.newPage();await zoomPage.goto(url,{waitUntil:'networkidle'});check('200% equivalent reflow: 720 CSS px at DPR 2, no overflow',await zoomPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await zoomPage.screenshot({path:path.join(output,'preview-zoom-equivalent-200.png')});report.screenshots.push('preview-zoom-equivalent-200.png');await zoomContext.close();report.zoomLimitation='Headless browser did not apply native zoom shortcuts. Verified 720 CSS px at DPR 2 as supplemental 200% equivalent reflow; native browser zoom remains unverified.';const obsolete=path.join(output,'preview-css-zoom-200.png');if(fs.existsSync(obsolete))fs.unlinkSync(obsolete)}
 await page.goto(url+'brand.html',{waitUntil:'networkidle'});await shot('brand-dark.png',true);await page.selectOption('#board-theme','light');await shot('brand-light.png',true);check('All candidate small icons load',await page.locator('.brand-sizes img').evaluateAll(imgs=>imgs.length===9&&imgs.every(i=>i.complete&&i.naturalWidth>0)));
 check('Preview needs no external network requests',remotePreviewRequests.length===0,remotePreviewRequests);capturePreviewRequests=false;
 await page.goto(origin+'/automated/',{waitUntil:'networkidle'});await page.waitForTimeout(1800);const legacy=await page.evaluate(()=>({chartLoaded:typeof Chart!=='undefined',canvases:document.querySelectorAll('canvas').length,title:document.title,unavailable:document.body.textContent.includes('temporarily unavailable'),downloadCanvasTop:document.querySelector('#githubDownloadsChart').getBoundingClientRect().top+scrollY}));report.currentDashboard=legacy;await shot('current-dark-1440.png');await shot('current-full-dark-1440.png',true);await page.locator('#githubDownloadHeatmap').scrollIntoViewIfNeeded();await shot('current-calendar-1440.png');await page.evaluate(()=>scrollTo(0,0));const theme=page.locator('#themeToggle');if(await theme.count()){await theme.click();await shot('current-light-1440.png')}
 await page.goto(url,{waitUntil:'networkidle'});await page.selectOption('#theme','dark');await page.locator('[data-view="overview"]').first().click();await page.evaluate(()=>{document.activeElement.blur();scrollTo(0,0)});report.proposedDownloadChartTop=await page.locator('#main-chart').evaluate(e=>e.getBoundingClientRect().top+scrollY);await shot('proposed-dark-1440.png');await shot('proposed-full-dark-1440.png',true);
 report.browserVerification=report.checks.every(c=>c.pass)&&report.errors.length===0?'PASS':'HOLD — see failed or limited checks';
 await context.close();
 }catch(e){report.errors.push(e.message);report.browserVerification='HOLD — browser execution blocked or incomplete';console.error(e.message)}
 finally{if(browser)await browser.close();await new Promise(r=>server.close(r));fs.writeFileSync(path.join(output,'browser-report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({checks:report.checks.length,passed:report.checks.filter(c=>c.pass).length,errors:report.errors,status:report.browserVerification}));}
}
verify().catch(e=>{console.error(e);process.exitCode=1});
