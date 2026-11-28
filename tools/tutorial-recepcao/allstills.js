const { chromium } = require('playwright');const M=process.env.M||'';const TL=require('./timeline'+M+'.json');const fs=require('fs');fs.mkdirSync('as'+M,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
 const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('C',m.text())});
 await p.goto('http://localhost:8812/player.html?m='+M);await p.evaluate(()=>window.boot());let n=0;
 for(const sc of TL.scenes)for(const bt of sc.beats){await p.evaluate(t=>window.seek(t),bt.start+bt.dur*.78);await p.screenshot({path:`as${M}/${String(n++).padStart(2,'0')}.jpg`,type:'jpeg',quality:80})}
 console.log('beats',n);await b.close()})();
