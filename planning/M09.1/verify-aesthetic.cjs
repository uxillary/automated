/* Focused M09.1B browser regression. Local snapshot only; no collectors. */
const {chromium}=require('playwright'),{createServer}=require('./server.cjs'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port,out=path.join(__dirname,'evidence');
 const report={milestone:'M09.1B',checks:[],errors:[],remote:[],screenshots:[]};let browser;
 const check=(name,pass)=>{report.checks.push({name,pass:!!pass});console.log((pass?'PASS ':'FAIL ')+name)};
 try{
  browser=await chromium.launch({channel:'msedge',headless:true,chromiumSandbox:true});const page=await browser.newPage({viewport:{width:1600,height:1000}});
  page.on('pageerror',e=>report.errors.push(e.message));page.on('response',r=>{if(r.status()>=400)report.errors.push(r.url()+': '+r.status())});page.on('requestfailed',r=>report.errors.push(r.url()+': '+r.failure()?.errorText));page.on('request',r=>{if(!r.url().startsWith(origin))report.remote.push(r.url())});
  const nav=async v=>page.evaluate(v=>M091Preview.navigate(v),v),capture=async name=>{await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(out,name),fullPage:true});report.screenshots.push(name)};
  const openChannels=async()=>{if(await page.locator('.channel-settings').getAttribute('open')===null)await page.click('.channel-settings>summary')};
  await page.goto(origin+'/planning/M09.1/',{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  check('Seven destinations and one active item',await page.locator('#nav [data-view]').count()===7&&await page.locator('#nav [aria-current=page]').count()===1);
  check('Actual overview totals retained',await page.locator('.metric-value').allTextContents().then(v=>v.join('|')==='2,043|824|938,867|41'));
  check('Coverage warning visible; no unconfigured tracker panels',await page.locator('.overview-quality').textContent().then(t=>t.includes('29/30')&&t.includes('health unknown'))&&await page.locator('.tracker-card').count()===0);
  check('Return comparison progressively disclosed',await page.locator('.visit-details').getAttribute('open')===null);
  check('Milestone has accessible progress',await page.locator('.milestone-orbit').getAttribute('aria-valuenow')==='2043');
  await capture('m091b-overview-desktop.png');report.overviewHeight=await page.evaluate(()=>document.documentElement.scrollHeight);
  await nav('github');for(const mode of ['total','avg','daily']){await page.click('[data-mode='+mode+']');check('GitHub chart mode '+mode,await page.locator('[data-mode='+mode+']').getAttribute('aria-pressed')==='true')}
  await capture('m091b-github-desktop.png');await page.click('[data-view=discovery]');await page.click('[data-traffic="github.repo.clones"]');check('Repository discovery reachable',await page.locator('[data-traffic="github.repo.clones"]').getAttribute('aria-pressed')==='true');
  await nav('youtube');check('Source mismatch warning visible',await page.locator('.notice').textContent().then(t=>t.includes('938,867')&&t.includes('938,845')));
  check('Channel controls disclosed by default',await page.locator('.channel-settings').getAttribute('open')===null);
  await openChannels();await page.selectOption('#yt-source','published');check('Published source stays distinct',await page.locator('.metric-value').allTextContents().then(v=>v.includes('938,845')));
  await openChannels();await page.selectOption('#yt-source','raw');await openChannels();await page.click('[data-channel-set=none]');check('Empty cohort remains unavailable',await page.locator('.metric-value').allTextContents().then(v=>v.every(x=>x==='—')));
  await openChannels();await page.click('[data-channel-set=all]');await page.selectOption('#yt-metric','subscribers');await page.click('[data-yt-mode=growth]');await page.check('#yt-average30');check('Metric, daily mode and overlays retained',await page.locator('[data-yt-mode=growth]').getAttribute('aria-pressed')==='true'&&await page.locator('#yt-average30').isChecked());
  await page.click('[data-yt-mode=cumulative]');await page.selectOption('#yt-metric','views');await capture('m091b-youtube-desktop.png');
  await nav('websites');check('Website catalogue retained',await page.locator('.website-card').count()>0);await capture('m091b-websites-desktop.png');await page.click('[data-view=publishing]');check('Publishing history reachable',await page.locator('svg[data-chart=publishing-total]').count()===1);
  await nav('projects');check('Pending identities disclosed',await page.locator('.pending-directory').getAttribute('open')===null&&await page.locator('.pending-project-grid .project-card').count()===9);await capture('m091b-projects-desktop.png');
  await page.fill('#project-search','Goblin');await page.waitForTimeout(180);check('Project search works',await page.locator('.tracked-project-grid>.project-card').count()===1);await page.fill('#project-search','');await page.waitForTimeout(180);
  await nav('activity');check('Real activity retained',await page.locator('.compact-feed>.feed-list>.feed-row').count()===5&&await page.locator('.feed-history').count()===1);await page.selectOption('#range','7');check('Calendar period retained',await page.locator('.calendar .cell').count()===7);await page.selectOption('#range','30');
  await nav('settings');await page.click('[data-view=trackers]');await page.fill('#tracker-search','revenue');await page.waitForTimeout(180);check('Private trackers stay inactive',await page.locator('.tracker-card').count()===1&&await page.locator('[data-tracker-toggle=stripe]').count()===0);
  await page.fill('#tracker-search','');await page.waitForTimeout(180);await page.click('[data-tracker-toggle=github-releases]');await nav('overview');check('Local visibility controls retained',await page.locator('.metric[hidden]').count()===1);
  await nav('trackers');await page.click('[data-tracker-toggle=github-releases]');await page.click('[data-tracker-toggle=market-watch]');await nav('market');check('Optional market history retained',await page.locator('svg[data-chart=market]').count()===1);await nav('trackers');await page.click('[data-tracker-toggle=market-watch]');
  for(const width of [1440,1024,768,390,320]){await page.setViewportSize({width,height:900});for(const view of ['overview','github','youtube','websites','projects','activity','settings']){await nav(view);check('No page overflow: '+width+' '+view,await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}}
  await page.setViewportSize({width:390,height:844});await nav('overview');await capture('m091b-overview-mobile.png');
  await page.click('#mobile-menu');check('Mobile menu opens',await page.locator('#nav [data-view=github]').isVisible());await page.keyboard.press('Escape');check('Escape returns focus',await page.locator('#mobile-menu').getAttribute('aria-expanded')==='false'&&await page.locator('#mobile-menu').evaluate(e=>e===document.activeElement));
  await page.click('#mobile-menu');await page.click('#nav [data-view=projects]');check('Mobile navigation closes on selection',await page.locator('#title').textContent()==='Projects'&&await page.locator('#mobile-menu').getAttribute('aria-expanded')==='false');
  await page.setViewportSize({width:1440,height:1000});await nav('overview');await page.selectOption('#theme','light');await capture('m091b-overview-light.png');check('Light theme works',await page.locator('html').getAttribute('data-theme')==='light');await page.selectOption('#theme','dark');
  await page.emulateMedia({reducedMotion:'reduce'});await page.locator('.metric').first().hover();check('Reduced motion respected',await page.locator('.metric').first().evaluate(e=>getComputedStyle(e).transform==='none'&&getComputedStyle(e).transitionDuration==='0s'));
  check('No runtime or HTTP errors',report.errors.length===0);check('No remote requests',report.remote.length===0);
 }catch(e){report.errors.push(e.stack);console.error(e.stack)}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));fs.writeFileSync(path.join(out,'aesthetic-report.json'),JSON.stringify(report,null,2)+'\n')}
 if(report.errors.length||report.checks.some(c=>!c.pass))process.exitCode=1;
})();
