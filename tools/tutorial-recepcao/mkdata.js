// Gera sistema/manuais-data.js (lista de manuais + capítulos) a partir da linha do tempo.
const fs=require('fs');
const REPO=process.argv[2]||'/home/user/boha-fitness';
const CFG=[
 {suffix:'',id:'sistema-recepcao',title:'Sistema Boha · Tutorial da recepção',desc:'Mini tutorial em vídeo de como usar cada área do sistema no dia a dia: Rotina, Central Recepção, Criação de artes, Acervo, Solicitações ao marketing e Manuais.',audience:'Recepção',roles:['recepcao'],visibleTo:['recepcao','editor','viewer','gerente','dono','marketing','admin'],file:'tutorial-recepcao'},
 {suffix:'-gerente',id:'sistema-gerente',title:'Sistema Boha · Tutorial do gerente',desc:'Como o gerente acompanha a unidade: Rotina e Central, Escalas, Banco de funcionários, Hierarquia, Banco de talentos, Compras, Resultados e pedidos ao marketing.',audience:'Gerente',roles:['gerente','dono'],visibleTo:['gerente','dono','marketing','admin'],file:'tutorial-gerente'}
 ,{suffix:'-marketing',id:'sistema-marketing',title:'Sistema Boha · Tutorial do marketing',desc:'Como o marketing atende os pedidos das unidades e mantém o conteúdo: Solicitações, Acervo, Mural do mês, Calendário editorial, Instagram, Mapas mentais, pesquisas e equipe.',audience:'Marketing',roles:['marketing'],visibleTo:['marketing','admin'],file:'tutorial-marketing'}
];
const M=CFG.map(c=>{const TL=require('./timeline'+c.suffix+'.json');return {id:c.id,title:c.title,desc:c.desc,audience:c.audience,roles:c.roles,visibleTo:c.visibleTo,src:'../videos/'+c.file+'.mp4',poster:'../videos/'+c.file+'.jpg',duration:Math.round(TL.total),chapters:TL.chapters.map(x=>({t:Math.ceil(x.t),title:x.title,short:x.short,text:x.text}))}});
fs.writeFileSync(REPO+'/sistema/manuais-data.js','// Gerado por tools/tutorial-recepcao (não editar à mão). Para adicionar outro manual, acrescente um item neste array.\nwindow.MANUAIS='+JSON.stringify(M,null,1)+';\n');
console.log('ok',M.map(m=>m.id+' '+m.duration+'s '+m.chapters.length+' cap').join(' | '));
