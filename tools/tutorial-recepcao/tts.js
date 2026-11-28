// Gera a narração (OpenAI TTS) de cada trecho e calcula a linha do tempo do vídeo.
const fs=require('fs'),cp=require('child_process'),crypto=require('crypto'),path=require('path');
const M=process.env.M||'';const S=require('./scenes'+M+'.js');
const AUD=path.join(__dirname,'audio');fs.mkdirSync(AUD,{recursive:true});
const dur=f=>parseFloat(cp.execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${f}"`).toString());
const model=process.env.TTS_MODEL||'gpt-4o-mini-tts';
async function tts(text,file){
  const body=JSON.stringify({model,voice:S.voice,input:text,instructions:S.instructions,response_format:'mp3'});
  for(let k=0;k<4;k++){
    const r=cp.spawnSync('curl',['-sS','-m','120','-X','POST','https://api.openai.com/v1/audio/speech','-H','Authorization: Bearer x','-H','Content-Type: application/json','-d',body,'-o',file,'-w','%{http_code}']);
    if(r.stdout.toString().trim()==='200'&&fs.statSync(file).size>2000){const tmp=file+'.t.mp3';cp.execSync(`ffmpeg -loglevel error -y -i "${file}" -filter:a atempo=1.07 -b:a 128k "${tmp}" && mv "${tmp}" "${file}"`);return}
    console.error('tts retry',k,r.stdout.toString(),fs.existsSync(file)?fs.readFileSync(file).toString().slice(0,200):'');await new Promise(r=>setTimeout(r,1500*(k+1)));
  }
  throw new Error('TTS falhou: '+text);
}
(async()=>{
  const jobs=[];
  S.scenes.forEach(sc=>sc.beats.forEach((b,i)=>{b.file=path.join(AUD,crypto.createHash('sha1').update(model+S.voice+S.instructions+b.say).digest('hex').slice(0,16)+'.mp3');jobs.push(b)}));
  let n=0;const q=jobs.filter(b=>!fs.existsSync(b.file));console.log('trechos novos:',q.length,'de',jobs.length);
  const worker=async()=>{while(q.length){const b=q.shift();await tts(b.say,b.file);n++;process.stdout.write('.')}};
  await Promise.all([worker(),worker(),worker(),worker()]);console.log();
  // linha do tempo
  const GAP=.45;let t=0;const TL={scenes:[],chapters:[]};
  S.scenes.forEach(sc=>{
    const card=sc.type==='card';const lead=card?(sc.kind==='intro'?1.2:.8):2.1;
    const o={id:sc.id,type:sc.type,kind:sc.kind,start:t,chapter:sc.chapter,beats:[]};t+=lead;
    sc.beats.forEach(b=>{const d=dur(b.file);o.beats.push({start:+t.toFixed(3),end:+(t+d).toFixed(3),dur:+d.toFixed(3),file:b.file});t+=d+GAP});
    t+=card&&sc.kind==='outro'?2.6:.5;o.end=+t.toFixed(3);TL.scenes.push(o);
    TL.chapters.push({t:+o.start.toFixed(2),title:sc.chapter,short:sc.short,text:sc.text});
  });
  TL.total=+t.toFixed(3);fs.writeFileSync('timeline'+M+'.json',JSON.stringify(TL,null,1));console.log('duração total',TL.total.toFixed(1),'s');
})();
