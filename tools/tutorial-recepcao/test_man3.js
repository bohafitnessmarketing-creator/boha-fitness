const { chromium } = require('playwright');const fs=require('fs');
const SP=__dirname+'/fixtures/';const {stub}=require(SP+'hub_stub.js');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const out={},errs=[];
 for(const [role,vp] of [['gerente',{width:1280,height:900}],['recepcao',{width:390,height:844}],['marketing',{width:1280,height:900}],['dono',{width:1280,height:900}],['admin',{width:1280,height:900}]]){
  const c=await b.newContext({viewport:vp,...(vp.width<500?{hasTouch:true,isMobile:true}:{})});
  await c.addInitScript(`window.__unit='cb';window.__units=['cb'];window.__emps=[];window.__shifts=[];window.__routines=[];window.__rchecks=[];window.__mkt=[];window.__mkc=[];window.__acv=[];window.__acf=[];`);
  await c.route('**/supabase-js@2',r=>r.fulfill({contentType:'application/javascript',body:stub('x@x.com',role)}));
  const p=await c.newPage();p.on('pageerror',e=>errs.push(role+':'+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(role+' console:'+m.text())});
  await p.goto('http://localhost:8813/equipe.html#manuais');await p.waitForSelector('#workspace:not([hidden])',{timeout:15000});await p.waitForTimeout(1800);
  const f=p.frameLocator('#dashboard');const r={};
  r.card=await p.locator('.card[data-key="manuais"]').count();
  r.shelf=await f.locator('.man b').allInnerTexts();r.tags=await f.locator('.man').first().locator('.tag').allInnerTexts();
  await f.locator('.man').nth(r.shelf.findIndex(x=>/gerente/i.test(x))).click();await p.waitForTimeout(1200);
  r.h1=await f.locator('h1').innerText();r.ch=await f.locator('.ch').count();r.dur=await f.locator('video').evaluate(v=>v.duration);
  await f.locator('.ch').nth(5).click();await p.waitForTimeout(900);r.on=await f.locator('.ch.on b').innerText();r.t=Math.round(await f.locator('video').evaluate(v=>v.currentTime));
  await f.locator('video').evaluate(v=>v.pause());r.overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  out[role]=r;await c.close()}
 console.log(JSON.stringify(out,null,1));console.log('ERROS',errs);await b.close()})();
