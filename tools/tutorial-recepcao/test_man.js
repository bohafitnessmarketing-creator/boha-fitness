const { chromium } = require('playwright');const fs=require('fs');
const SP=__dirname+'/fixtures/';const {stub}=require(SP+'hub_stub.js');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const out={},errs=[];
 for(const [name,vp,role] of [['desk',{width:1280,height:900},'recepcao'],['mob',{width:390,height:844},'recepcao'],['marketing',{width:1280,height:900},'marketing']]){
  const c=await b.newContext({viewport:vp,...(name==='mob'?{hasTouch:true,isMobile:true,deviceScaleFactor:2}:{})});
  await c.addInitScript(`window.__unit='cb';window.__units=['cb'];window.__emps=[];window.__shifts=[];window.__routines=[];window.__rchecks=[];window.__mkt=[];window.__mkc=[];window.__acv=[];window.__acf=[];`);
  await c.route('**/supabase-js@2',r=>r.fulfill({contentType:'application/javascript',body:stub('ana@x.com',role)}));
  const p=await c.newPage();p.on('pageerror',e=>errs.push(name+':'+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(name+' console:'+m.text())});
  await p.goto('http://localhost:8811/equipe.html');await p.waitForSelector('#hub:not([hidden])');await p.waitForTimeout(1200);
  console.log('start',name);const card=p.locator('.card[data-key="manuais"]');const r={card:await card.count()};
  if(r.card){r.meta=await p.textContent('[data-meta="manuais"]');r.badge=await card.locator('.stbadge').innerText();
   if(name==='mob')await p.evaluate(()=>{location.hash='manuais'});else{await card.scrollIntoViewIfNeeded();await card.click()}await p.waitForTimeout(800);console.log(name,'hash',await p.evaluate(()=>location.hash),await p.evaluate(()=>document.getElementById('workspace').hidden));await p.waitForSelector('#workspace:not([hidden])',{timeout:8000});await p.waitForTimeout(1500);
   const f=p.frameLocator('#dashboard');r.h1=await f.locator('h1').innerText();
   r.chapters=await f.locator('.ch b').allInnerTexts();r.sub=(await f.locator('.hd .sub').innerText()).slice(0,60);
   r.canH264=await f.locator('video').evaluate(v=>v.canPlayType('video/mp4; codecs="avc1.64001f, mp4a.40.2"'));
   await p.waitForTimeout(1500);r.dur=await f.locator('video').evaluate(v=>v.duration||0);r.err=await f.locator('video').evaluate(v=>v.error&&v.error.code);
   await f.locator('.ch').nth(3).click();await p.waitForTimeout(800);
   r.t=await f.locator('video').evaluate(v=>v.currentTime);r.on=await f.locator('.ch.on b').innerText();r.cur=await f.locator('#cur').innerText();
   await f.locator('video').evaluate(v=>v.pause());
   r.overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
   await p.screenshot({path:'man_'+name+'.png'});
   await f.locator('#bk').click();await p.waitForTimeout(300);r.shelf=await f.locator('.man b').allInnerTexts();
   await f.locator('.man').click();await p.waitForTimeout(300);r.back=await f.locator('video').count();}
  out[name]=r;await c.close()}
 console.log(JSON.stringify(out,null,1));console.log('ERROS',errs);await b.close()})();
