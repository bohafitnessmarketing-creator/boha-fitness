// Monta a trilha de narração alinhada à linha do tempo e junta com o vídeo.
const fs=require('fs'),cp=require('child_process');const M=process.env.M||'';const TL=require('./timeline'+M+'.json');
const beats=TL.scenes.flatMap(s=>s.beats);
const inputs=beats.map(b=>`-i "${b.file}"`).join(' ');
const filt=beats.map((b,i)=>`[${i}:a]adelay=${Math.round(b.start*1000)}|${Math.round(b.start*1000)},volume=1.0[a${i}]`).join(';')+';'+beats.map((_,i)=>`[a${i}]`).join('')+`amix=inputs=${beats.length}:normalize=0:dropout_transition=0,loudnorm=I=-16:TP=-1.5:LRA=11,apad=whole_dur=${TL.total.toFixed(2)}[out]`;
fs.writeFileSync('mix.filter',filt);
cp.execSync(`ffmpeg -loglevel error -y ${inputs} -filter_complex_script mix.filter -map "[out]" -t ${TL.total.toFixed(2)} -c:a aac -b:a 128k narracao${M}.m4a`,{stdio:'inherit'});
console.log('audio ok');
