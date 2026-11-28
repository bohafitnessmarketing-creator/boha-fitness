const { chromium } = require('playwright');const fs=require('fs');
const SP=__dirname+'/fixtures/';const {stub}=require(SP+'hub_stub.js');
const MM=require('/home/user/boha-fitness/sistema/mapas-core.js');
const T=n=>fs.readFileSync(SP+`thumb${n}.b64`,'utf8');
const now=Date.now(),iso=ms=>new Date(now-ms).toISOString(),TD=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo'}).format(new Date());
const add=(d,n)=>new Date(new Date(d+'T12:00:00Z').getTime()+n*864e5).toISOString().slice(0,10);
const nowM=TD.slice(0,7)+'-01';
// solicitações (visão do marketing)
const row=(o)=>({id:o.id,num:o.num,kind:o.kind||'arte',title:o.title,description:o.desc||'Texto da arte: Matrículas abertas',deadline:o.deadline||null,urgent:!!o.urgent,link:null,unit:o.unit||'cb',requester_email:o.req||'r@x.com',requester_name:o.rn||'Ana Souza',requester_role:o.rr||'recepcao',assignee_email:o.as||null,assignee_name:o.an||null,status:o.st||'nova',created_at:iso(o.age||3600e3),updated_at:iso(1000),completed_at:o.st==='concluida'?iso(86400e3):null,last_activity_at:iso(o.act||o.age||3600e3),last_actor:o.la||'requester',requester_seen_at:iso(0),marketing_seen_at:o.ms||null});
const mkt=[row({id:'m1',num:14,title:'Cartaz do horário de feriado',kind:'cartaz',unit:'cb',urgent:true,deadline:add(TD,1),age:3*3600e3,as:'victoria.atns@gmail.com',an:'Victoria'}),row({id:'m2',num:13,kind:'video',title:'Vídeo de boas-vindas aos novos alunos',unit:'te',rn:'Bia Lima',deadline:add(TD,5),age:20*3600e3,as:'victoria.atns@gmail.com',an:'Victoria',st:'andamento',ms:iso(1e6)}),row({id:'m3',num:12,kind:'flyer',title:'Flyer de indicação de amigos',unit:'ma',rn:'Caio Dias',rr:'gerente',age:30*3600e3,as:'victoria.atns@gmail.com',an:'Victoria',st:'aguardando',la:'marketing',ms:iso(1e6)}),row({id:'m4',num:11,kind:'arte',title:'Arte da promoção de matrículas',unit:'cb',age:4*864e5,as:'victoria.atns@gmail.com',an:'Victoria',st:'concluida',la:'marketing',ms:iso(1e6),act:864e5})];
const mkc=[{id:'k1',request_id:'m3',author_email:'victoria.atns@gmail.com',author_name:'Victoria',author_role:'marketing',kind:'msg',body:'Qual é o valor da indicação? Posso usar a foto da fachada?',link:null,created_at:iso(3600e3)}];
// acervo
const it=(id,title,month,unit,o={})=>({id,month,title,kind:o.kind||'arte',unit,campaign:o.camp||'Black November',caption:o.cap||null,pinned:!!o.pin,published:o.pub!==false,published_at:o.pub===false?null:iso(o.age||2*864e5),created_by:'m@x.com',created_at:iso(3*864e5)});
const fl=(id,item,label,w,h,pos)=>({id,item_id:item,path:item+'/'+id+'-aaaaaaaa.webp',thumb_path:item+'/t-'+id+'-bbbbbbbb.jpg',name:label.replace(/\W+/g,'_')+'.webp',label,mime:'image/webp',size:300000,width:w,height:h,position:pos});
const ITEMS=[it('i1','Black November — Casa Branca','2026-11-01','cb',{pin:true,age:864e5,cap:'🔥 BLACK NOVEMBER NA BOHA!\n1º mês grátis no Plano VIP.'}),it('i2','Black November — Rede','2026-11-01',null,{age:3*864e5}),it('i3','Grade de aulas — Novembro','2026-11-01',null,{kind:'impresso',camp:'Grade',age:6*864e5}),it('i5','Rascunho: Natal Boha','2026-12-01',null,{pub:false,camp:'Natal'})];
const FILES=[fl('f1','i1','Feed 1:1',1080,1080,0),fl('f2','i1','Story 9:16',1080,1920,1),fl('f3','i2','Feed 1:1',1080,1080,0),fl('f4','i2','Story 9:16',1080,1920,1),fl('f5','i3','Feed 1:1',1080,1080,0),fl('f8','i5','Feed 1:1',1080,1080,0)];
const MAP={};FILES.forEach(f=>{const n={f1:10,f2:11,f3:12,f4:13,f5:14,f8:10}[f.id];MAP[f.path]=T(n);MAP[f.thumb_path]=T(n)});
// mural
const pre=[1,2,4,5,7].map(n=>({unit:'rede',month:nowM,slot:n,photo_path:'seed'+n+'abcdefgh.jpg',note:n===5?'Campanha de volta às aulas':''})).concat([{unit:'rede',month:nowM,slot:3,photo_path:null,note:'Produzir arte do Dia do Cliente'}]);
// instagram
const ig=[];let id=0;
function addIg(unit,start,weeks,f0,gain,reach0){let d=new Date(start+'T12:00:00Z'),f=f0;for(let i=0;i<weeks;i++){f+=gain(i);ig.push({id:'s'+(++id),unit,ref_date:d.toISOString().slice(0,10),followers:f,views:reach0*3+i*40,reach:reach0+i*30+(i%3)*50,interactions:Math.round((reach0+i*30)*0.06),profile_visits:90+i*3,link_clicks:12+i%5,posts:i%2?4:3,stories:10,note:''});d=new Date(d.getTime()+7*864e5)}}
addIg('cb','2026-01-09',46,4100,i=>i<30?35+(i%4)*10:20,5200);addIg('te','2026-01-09',46,1800,i=>i%5===0?-12:18,2100);addIg('ma','2026-03-06',38,950,i=>8+(i%3),1200);
// calendário editorial
const ed=[];['cb','te','ma'].forEach(u=>{ed.push({id:'a'+u,unit:u,planned_date:add(TD,10),channel:'Instagram',title:'Dia do Cliente: sorteio de brindes',caption:'',status:'idea',link:null,employee_id:null});ed.push({id:'b'+u,unit:u,planned_date:add(TD,3),channel:'Instagram',title:'Reels: aula de zumba',caption:'',status:'scheduled',link:null,employee_id:null})});
// mapas
const d1=MM.fromTemplate('swot','Análise da concorrência'),d2=MM.fromTemplate('campanha','Black November');
const mrow=(id,title,doc,o={})=>({id,title,data:doc,node_count:MM.count(doc),thumb:MM.thumb(doc),created_by:'ana@x.com',updated_by:o.by||'ana@x.com',deleted_at:null,created_at:iso(9e8),updated_at:iso(o.age||3600e3)});
const MMS=[mrow('m1','Análise da concorrência',d1,{age:7200e3}),mrow('m2','Black November',d2,{by:'beto@x.com',age:600e3})];
const emps=[{id:'p1',name:'VITÓRIA SOUZA',unit:'cb',title:'RECEPCIONISTA',status:'active'}];
const prof=[{id:'r1',unit:'cb',professor:'Gabriel',pessimo:0,ruim:1,regular:2,bom:5,otimo:10,photo:false,employee_id:null,survey_month:'2026-11-01'}];
const nps=[{id:'n1',unit:'cb',score:9,feedback:'Ótimo atendimento',created_at:iso(2*864e5)},{id:'n2',unit:'te',score:10,feedback:'Adoro as aulas',created_at:iso(864e5)},{id:'n3',unit:'ma',score:7,feedback:'',created_at:iso(3*864e5)}];
const TASKS=[{id:'t1',owner:'mkt@x.com',title:'Marketing #14 · Cartaz — Cartaz do horário de feriado',notes:'Solicitante: Ana Souza · Casa Branca\nPrazo do pedido: amanhã',repeat:'none',due_date:add(TD,1),due_time:null,done_at:null,notified_at:null,source_ref:'mkt:m1',created_at:iso(3*3600e3)},{id:'t2',owner:'mkt@x.com',title:'Marketing #13 · Vídeo — Vídeo de boas-vindas aos novos alunos',notes:'Solicitante: Bia Lima · Santa Tereza',repeat:'none',due_date:add(TD,5),due_time:null,done_at:null,notified_at:null,source_ref:'mkt:m2',created_at:iso(20*3600e3)}];
const LIVE="['calendario','checklist','clima','funcionarios','hierarquia','manuais','marketing','mural','nps','qualidade','instagram','solicitacoes','acervo','mapas']";
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const errs=[];
 const c=await b.newContext({viewport:{width:1280,height:1500},deviceScaleFactor:2});
 const IMG=fs.readFileSync('/home/user/boha-fitness/imagens/boha-tereza/musculacao-01.png').toString('base64');
 await c.addInitScript(`window.__unit=null;window.__units=[];window.__emps=${JSON.stringify(emps)};window.__shifts=[];window.__routines=[];window.__rchecks=[];window.__mkt=${JSON.stringify(mkt)};window.__mkc=${JSON.stringify(mkc)};window.__acv=${JSON.stringify(ITEMS)};window.__acf=${JSON.stringify(FILES)};window.__imgmap=${JSON.stringify(MAP)};window.__mural=${JSON.stringify(pre)};window.__ig=${JSON.stringify(ig)};window.__ed=${JSON.stringify(ed)};window.__mm=${JSON.stringify(MMS)};window.__mmv=[];window.__prof=${JSON.stringify(prof)};window.__nps=${JSON.stringify(nps)};window.__tal=[];window.__teamList=[{email:'victoria.atns@gmail.com',name:'Victoria'},{email:'m@x.com',name:'Marketing Teste'}];window.__img='http://localhost:8811/imagens/boha-casabranca/musculacao-01.png';window.__myname='Ana Marketing';`);
 await c.route('**/supabase-js@2',r=>r.fulfill({contentType:'application/javascript',body:stub('mkt@x.com','marketing',TASKS).replace("['calendario','checklist','clima','funcionarios','hierarquia','manuais','marketing','mural','nps','qualidade','instagram','campanhas','compras','escalas','rotina','solicitacoes','acervo','mapas']",LIVE)}));
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
 const W=ms=>p.waitForTimeout(ms);
 const ANON=()=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(/Matheus/i.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/MATHEUS/g,'ANA').replace(/Matheus/g,'Ana')}};
 const BOX={};
 const S=async(nm,marks={})=>{for(const fr of p.frames()){try{await fr.evaluate(ANON)}catch(e){}}await p.screenshot({path:'shotsm/'+nm+'.png'});BOX[nm]={};for(const [k,loc] of Object.entries(marks)){try{const bb=await loc.first().boundingBox({timeout:1500});if(bb)BOX[nm][k]=[Math.round(bb.x),Math.round(bb.y),Math.round(bb.width),Math.round(bb.height)];else errs.push('nobox '+nm+'.'+k)}catch(e){errs.push('box '+nm+'.'+k)}}};
 await p.setViewportSize({width:1280,height:2100});
 await p.goto('http://localhost:8811/equipe.html');await p.waitForSelector('#hub:not([hidden])');await W(2000);
 console.log(await p.locator('.card').evaluateAll(a=>a.map(x=>x.dataset.key).join(',')));
 const card=k=>p.locator('.card[data-key="'+k+'"]');
 await S('m-hub',{bell:p.locator('#bell, [aria-label*="viso"], .bell').first(),...Object.fromEntries(['checklist','hierarquia','solicitacoes','acervo','mural','calendario','instagram','marketing','mapas','nps','clima','qualidade','funcionarios','manuais'].map(k=>[k,card(k)]))});
 await p.setViewportSize({width:1280,height:1500});
 const open=async(k)=>{await p.click('.card[data-key="'+k+'"]');await p.waitForSelector('#workspace:not([hidden])');await W(2400);return p.frameLocator('#dashboard')};
 const home=async()=>{await p.getByRole('button',{name:/Início/}).first().click();await p.waitForSelector('#hub:not([hidden])');await W(700)};

 let f;
 // SOLICITAÇÕES
 f=await open('solicitacoes');
 await S('m-sol-1',{stats:f.locator('.kpis').first(),auto:f.locator('text=Pedidos novos vão automaticamente'),board:f.locator('.board'),col1:f.locator('.col').first(),col2:f.locator('.col').nth(1),col3:f.locator('.col').nth(2),col4:f.locator('.col').nth(3),newb:f.locator('text=Nova solicitação').first(),toggle:f.locator('text=Quadro').first().locator('xpath=..'),filt:f.locator('#f_kind').locator('xpath=..'),q:f.locator('#f_q'),unit:f.locator('#f_unit')});
 await f.locator('text=Cartaz do horário de feriado').first().click();await W(900);
 await S('m-sol-2',{dlg:f.locator('#ddlg'),assign:f.locator('#d_assign'),thread:f.locator('#thread'),body:f.locator('#c_body'),deliv:f.locator('#c_deliv'),files:f.locator('#c_files'),send:f.locator('#c_send'),dbody:f.locator('#dbody')});
 await p.keyboard.press('Escape');await W(300);await home();
 // ACERVO
 f=await open('acervo');
 await S('m-acv-1',{newb:f.locator('[data-new]').first(),months:f.locator('.mb').first().locator('xpath=../..'),grid:f.locator('#grid'),card1:f.locator('.card').first(),dls:f.locator('.dl.all').first(),filt:f.locator('#f_q').locator('xpath=..')});
 await f.locator('.mb',{hasText:'Dez'}).click();await W(900);
 await S('m-acv-2',{card1:f.locator('.card').first(),grid:f.locator('#grid')});
 await f.locator('[data-new]').first().click();await W(900);
 await S('m-acv-3',{dlg:f.locator('#edlg'),title:f.locator('#e_title'),kinds:f.locator('#e_kinds'),month:f.locator('#e_month'),unit:f.locator('#e_unit'),camp:f.locator('#e_camp'),dz:f.locator('#e_dz'),cap:f.locator('#e_cap'),pub:f.locator('#e_pub'),draft:f.locator('#e_draft'),notify:f.locator('#e_notify')});
 await p.keyboard.press('Escape');await W(300);await home();
 // MURAL
 f=await open('mural');
 await S('m-mural',{board:f.locator('.board'),s6:f.locator('.slot.s6'),s3:f.locator('.slot.s3'),s5:f.locator('.slot.s5'),nav:f.locator('.nav').first(),navb:f.locator('[data-nav]').first(),cur:f.locator('text=MURAL ATUAL').first(),dnd:f.locator('text=Toque numa folha').first()});
 await home();
 // CALENDÁRIO
 f=await open('calendario');
 await S('m-cal',{newp:f.locator('text=Nova pauta').first(),ideas:f.locator('.ideas'),upc:f.locator('text=PRÓXIMAS PAUTAS').first().locator('xpath=..'),legend:f.locator('text=Datas:').first().locator('xpath=..'),unit:f.locator('select').first()});
 await home();
 // INSTAGRAM
 f=await open('instagram');
 await S('m-ig',{newb:f.locator('text=Registrar semana').first(),kpis:f.locator('.kpis').first(),chart:f.locator('.chartbox').first(),alert:f.locator('text=último registro há').first().locator('xpath=..'),tabs:f.locator('text=Comparar unidades').first().locator('xpath=..'),month:f.locator('text=Ano').first().locator('xpath=..')});
 await home();
 // TERMÔMETRO
 f=await open('marketing');await S('m-term',{});await home();
 // MAPAS
 f=await open('mapas');
 await S('m-mapas',{newb:f.locator('text=Novo mapa').first(),imp:f.locator('text=Importar').first(),tabs:f.locator('text=Lixeira').first().locator('xpath=..'),card1:f.locator('text=Black November').first().locator('xpath=../..'),bk:f.locator('text=Backup').first(),grid:f.locator('text=Black November').first().locator('xpath=../../..')});
 await home();
 // PESQUISAS
 f=await open('nps');
 await S('m-nps',{reg:f.locator('text=Registrar resposta').first(),stats:f.locator('text=NPS').first().locator('xpath=../../..'),dist:f.locator('text=DISTRIBUIÇÃO DAS NOTAS').first().locator('xpath=../..'),comp:f.locator('text=COMPARAR UNIDADES').first().locator('xpath=../..'),comm:f.locator('text=COMENTÁRIOS DA PESQUISA').first().locator('xpath=..')});
 await home();
 f=await open('qualidade');
 await S('m-qual',{reg:f.locator('text=Registrar mês').first(),edit:f.locator('text=Edição: administrador e marketing').first(),fm:f.locator('text=FUNCIONÁRIO DO MÊS').first().locator('xpath=../..'),month:f.locator('text=Pesquisa do mês').first().locator('xpath=..'),dist:f.locator('text=DISTRIBUIÇÃO DAS RESPOSTAS').first().locator('xpath=../..')});
 await home();
 f=await open('clima');
 await S('m-clima',{flt:f.locator('select').first().locator('xpath=..'),kpis:f.locator('text=RESPOSTAS').first().locator('xpath=../..')});
 await home();
 // EQUIPE e A FAZER
 f=await open('funcionarios');await S('m-func',{add:f.locator('text=Adicionar pessoa').first(),stats:f.locator('text=Funcionários ativos').first().locator('xpath=../..')});await home();
 f=await open('checklist');await S('m-todo',{list:f.locator('text=Marketing #14').first().locator('xpath=../..'),t1:f.locator('text=Marketing #14').first().locator('xpath=../..'),all:f.locator('text=SEU DIA, ANA').first()});await home();
 f=await open('manuais');await S('m-manuais',{shelf:f.locator('.shelf')});await home();
 fs.writeFileSync('boxes_m.json',JSON.stringify(BOX,null,1));console.log(errs);await b.close()})();
