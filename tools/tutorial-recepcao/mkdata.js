// Gera sistema/manuais-data.js (lista de manuais + capítulos) a partir da linha do tempo.
const fs=require('fs');const TL=require('./timeline.json');const S=require('./scenes.js');
const REPO=process.argv[2]||'/home/user/boha-fitness';
const M=[{id:'sistema-recepcao',title:'Sistema Boha · Tutorial da recepção',desc:'Mini tutorial em vídeo de como usar cada área do sistema no dia a dia: Rotina, Central Recepção, Criação de artes, Acervo, Solicitações ao marketing e Manuais.',audience:'Recepção',
 src:'../videos/tutorial-recepcao.mp4',poster:'../videos/tutorial-recepcao.jpg',duration:Math.round(TL.total),chapters:TL.chapters.map(c=>({t:Math.ceil(c.t),title:c.title,short:c.short,text:c.text}))}];
fs.writeFileSync(REPO+'/sistema/manuais-data.js','// Gerado por tools/tutorial-recepcao (não editar à mão). Para adicionar outro manual, acrescente um item neste array.\nwindow.MANUAIS='+JSON.stringify(M,null,1)+';\n');
console.log('ok',M[0].chapters.map(c=>c.t+' '+c.title).join(' | '));
