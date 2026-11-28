// Renderiza o vídeo quadro a quadro (determinístico) em N navegadores em paralelo.
const { chromium } = require('playwright');const fs=require('fs');
const FPS=30,W=+process.env.W||4;const M=process.env.M||'';const TL=require('./timeline'+M+'.json');const FD='frames'+M;
const N=Math.ceil(TL.total*FPS);fs.mkdirSync(FD,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});let done=0;
 const work=async k=>{const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('http://localhost:8812/player.html?m='+M);await p.evaluate(()=>window.boot());
  for(let i=k;i<N;i+=W){const f=`${FD}/${String(i).padStart(6,'0')}.jpg`;if(fs.existsSync(f))continue;
   await p.evaluate(t=>window.seek(t),i/FPS);await p.screenshot({path:f,type:'jpeg',quality:90});done++;
   if(done%300===0)fs.writeFileSync('progress'+M+'.txt',`${done}/${N}`)}};
 await Promise.all(Array.from({length:W},(_,k)=>work(k)));fs.writeFileSync('progress'+M+'.txt',`FIM ${N}`);await b.close()})();
