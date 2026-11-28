const { chromium } = require('playwright');const TL=require('./timeline'+(process.env.M||'')+'.json');
const picks=process.argv.slice(2).map(a=>{const [id,bi,f]=a.split(':');const sc=TL.scenes.find(s=>s.id===id);const b=sc.beats[+bi];return {n:a.replace(/:/g,'_'),t:b.start+b.dur*(+f)}});
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
 const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://localhost:8812/player.html?m='+(process.env.M||''));await p.evaluate(()=>window.boot());
 for(const k of picks){await p.evaluate(t=>window.seek(t),k.t);await p.screenshot({path:`st_${k.n}.jpg`,type:'jpeg',quality:88})}
 await b.close()})();
