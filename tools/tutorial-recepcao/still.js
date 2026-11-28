const { chromium } = require('playwright');
(async()=>{const times=process.argv.slice(2).map(Number);const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
 const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('C',m.text())});
 await p.goto('http://localhost:8812/player.html?m='+(process.env.M||''));const tot=await p.evaluate(()=>window.boot());console.log('total',tot);
 for(const t of times){const t0=Date.now();await p.evaluate(t=>window.seek(t),t);await p.screenshot({path:`still_${t}.jpg`,type:'jpeg',quality:90});console.log(t,Date.now()-t0,'ms')}
 await b.close()})();
