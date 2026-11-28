const { chromium } = require('playwright');const fs=require('fs');
const SP=__dirname+'/fixtures/';const {stub}=require(SP+'hub_stub.js');
const T=n=>fs.readFileSync(SP+`thumb${n}.b64`,'utf8');
const HIER=fs.readFileSync(SP+'hier-live.html','utf8');
const now=Date.now(),iso=ms=>new Date(now-ms).toISOString(),TD=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo'}).format(new Date());
const add=(d,n)=>new Date(new Date(d+'T12:00:00Z').getTime()+n*864e5).toISOString().slice(0,10);
const dow=new Date(TD+'T12:00:00Z').getUTCDay();const monday=add(TD,-((dow+6)%7));
let n=0;const E=(name,unit,title)=>({id:'00000000-0000-0000-0000-'+String(++n).padStart(12,'0'),name,unit,title,photo_path:null,status:'active'});
const emps=[E('ANA SOUZA','cb','RECEPCIONISTA'),E('BIA LIMA','cb','RECEPCIONISTA'),E('CAIO DIAS','cb','ESTAGIÁRIO'),E('DANI ROCHA','cb','PROFESSOR DE SALA'),E('EDU MARTINS','cb','PROFESSOR DE SALA'),E('FABI NUNES','cb','PROFESSOR DE AULAS COLETIVAS'),E('GABI COSTA','cb','AUXILIAR DE LIMPEZA'),E('HUGO ALVES','cb','GERENTE'),E('IVAN MARKETING','rede','MARKETING'),E('JORGE MANUT','rede','MANUTENÇÃO')];
emps[5].modalities=['Zumba','Funcional'];
const kinds=['manha','tarde','noite','manha','tarde','folga','manha'];
const shifts=[];emps.slice(0,8).forEach((e,i)=>{for(let d=0;d<7;d++){const k=(d===6||(d+i)%7===5)?'folga':['manha','tarde','noite'][(i+d)%3];shifts.push({id:'s'+i+'_'+d,employee_id:e.id,work_date:add(monday,d),kind:k,start_time:null,end_time:null,note:null})}});
const R=(id,block,title,sort,o={})=>({id,unit:'cb',role_name:'Recepção',block,title,hint:o.hint||null,sort,active:true,weekdays:null,ask:o.ask||null});
const routines=[R('r1','abertura','Verificar se o ambiente está limpo e organizado',1),R('r2','abertura','Ligar ar-condicionado e conferir a recepção',2),R('r3','atendimento','Responder mensagens do WhatsApp em até 10 minutos',3),R('r4','administrativo','Conferir pagamentos e situações de inadimplência',10,{ask:'Há aluno com pagamento pendente ou inadimplência?'}),R('r5','administrativo','Registrar solicitações de cancelamento e transferência',11,{ask:'Houve solicitação de cancelamento ou transferência?'}),R('r6','fechamento','Conferir o caixa e organizar a recepção',20)];
const ck=(i,r,who,nm,ago)=>({id:'k'+i,routine_id:r,unit:'cb',check_date:TD,done_by:who,done_by_name:nm,done_at:iso(ago)});
const rchecks=[ck(1,'r1','ana@x.com','Ana Souza',7200e3),ck(2,'r2','ana@x.com','Ana Souza',6800e3),ck(3,'r3','ana@x.com','Ana Souza',3600e3),ck(4,'r1','bia@x.com','Bia Lima',5400e3),ck(5,'r2','bia@x.com','Bia Lima',5000e3)];
const team=[{email:'ana@x.com',name:'Ana Souza',unit:'cb'},{email:'bia@x.com',name:'Bia Lima',unit:'cb'},{email:'caio@x.com',name:'Caio Dias',unit:'cb'}];
const rnotes=[{id:'n1',unit:'cb',person_email:'ana@x.com',note_date:TD,kind:'recepcao',body:'Impressora sem papel. Avisei a manutenção.',author_email:'ana@x.com',author_name:'Ana Souza',created_at:iso(3000e3),routine_id:'r3'}];
const posts=[{id:'p1',unit:'cb',student_id:'48213',plan:'vip_anual',action:'Aluno quer trancar por viagem. Orientei e pedi retorno na quinta.',status:'aberto',created_by:'bia@x.com',created_by_name:'Bia Lima',created_at:iso(3600e3)},{id:'p2',unit:'cb',student_id:'30577',plan:'basico',action:'Cobrança em atraso. Avisei por WhatsApp e ele vai pagar na sexta.',status:'aberto',created_by:'caio@x.com',created_by_name:'Caio Dias',created_at:iso(20*3600e3)},{id:'p3',unit:'cb',student_id:'21990',plan:'boha_fit',action:'Pediu 2ª via do boleto. Enviei por e-mail.',status:'resolvido',created_by:'ana@x.com',created_by_name:'Ana Souza',created_at:iso(30*3600e3),resolved_by_name:'Bia Lima',resolved_at:iso(10*3600e3)}];
const base={q5:2,q6:0,q7:0,q8:0,q9:3,q10:2,q11:0,q12:1,q13:[0,1,5,6],q14:[0,1,2],q15:1,q16:2,q17:2,q18:0,q19:2,q20:0,q21:'Quero aprender e crescer profissionalmente na Boha Fitness.',q22:'Responsável, atenta e educada',q23:'Preciso melhorar a timidez',q24:'Ouço com atenção e procuro melhorar',q25:'Cumprir o combinado e avisar quando não der',q26:'Pergunto e aprendo com calma',q27:'Na escola organizei um trabalho em grupo.',q28:'Tenho vontade de aprender e sou comprometida',q29:'Atender bem e organizar o cadastro',q30:0,q31:0,q32:0};
const OK={q15:true,q16:true,q17:true,q18:true,q19:true,q20:true};
const mt=(id,name,age,sc,o={})=>({id,created_at:iso(o.age||3*36e5),unit:'cb',vaga:'recepcao',name,age,phone:'11988887777',place:'Casa Branca, Embu',answers:base,consent_bank:true,status:o.st||'novo',essay_score:o.essay??null,notes:null,reviewed_by:null,reviewed_at:null,keep_until:iso(-180*864e5),score:sc});
const TAL=[mt('t1','Maria da Silva Souza',17,{com:18,pra:25,res:20,dis:10,auto:73,ok:OK}),mt('t2','João Pedro Lima',19,{com:15,pra:17,res:16,dis:8,auto:56,ok:OK},{st:'entrevista',essay:20,age:2*864e5}),mt('t3','Ana Clara Pereira',18,{com:17,pra:21,res:18,dis:9,auto:65,ok:OK},{st:'banco',essay:22,age:5*864e5})];
const ago=d=>new Date(now-d*864e5).toISOString();
const AREAS=[];['cb','te','ma'].forEach(u=>['Musculação','Cardio','Vestiários','Recepção','Som e TV','Limpeza e estoque'].forEach((nm,i)=>AREAS.push({id:u+i,unit:u,name:nm,sort:i*10})));
const RQ=(o)=>({id:'q'+Math.random().toString(36).slice(2,7),notes:'',qty:1,price:null,link:null,photo:false,area:'',kind:'compra',status:'pendente',updated_at:ago(1),done_at:null,...o});
const REQS=[RQ({unit:'cb',area:'Cardio',kind:'manutencao',title:'Esteira 3 parando durante o uso',priority:'urgente',created_at:ago(6)}),RQ({unit:'cb',area:'Musculação',title:'Anilhas emborrachadas 10 kg (par)',priority:'alta',qty:6,price:389.9,created_at:ago(9)}),RQ({unit:'cb',area:'Limpeza e estoque',title:'Papel toalha e sabonete líquido',priority:'baixa',qty:20,price:24.5,created_at:ago(1)}),RQ({unit:'cb',area:'Vestiários',kind:'manutencao',title:'Chuveiro 2 sem pressão',priority:'media',status:'andamento',created_at:ago(4)})];
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const errs=[];
 const c=await b.newContext({viewport:{width:1280,height:1500},deviceScaleFactor:2});
 await c.addInitScript(`window.__unit='cb';window.__units=['cb'];window.__emps=${JSON.stringify(emps)};window.__shifts=${JSON.stringify(shifts)};window.__routines=${JSON.stringify(routines)};window.__rchecks=${JSON.stringify(rchecks)};window.__team=${JSON.stringify(team)};window.__rnotes=${JSON.stringify(rnotes)};window.__cenP=${JSON.stringify(posts)};window.__cenR=[];window.__tal=${JSON.stringify(TAL)};window.__areas=${JSON.stringify(AREAS)};window.__reqs=${JSON.stringify(REQS)};window.__hier=${JSON.stringify(HIER)};window.__mkt=[];window.__mkc=[];window.__acv=[];window.__acf=[];window.__myname='Hugo Alves';`);
 await c.route('**/supabase-js@2',r=>r.fulfill({contentType:'application/javascript',body:stub('hugo@x.com','gerente').replace("title:'Professor'","title:e.title||'Professor'")}));
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
 const W=ms=>p.waitForTimeout(ms);
 const ANON=()=>{const w0=document.querySelectorAll('.card[data-key="mural"],.card[data-key="campanhas"],.card[data-key="instagram"]');w0.forEach(e=>e.remove());document.querySelectorAll('*').forEach(e=>{if(e.children.length===0&&/DE\s*\d+\s*DISPON/i.test(e.textContent)){}});const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(/Matheus/i.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/MATHEUS/g,'HUGO').replace(/Matheus/g,'Hugo')}};
 const BOX={};const S=async(nm,marks={})=>{for(const fr of p.frames()){try{await fr.evaluate(ANON)}catch(e){}}await p.screenshot({path:'shotsg/'+nm+'.png'});BOX[nm]={};for(const [k,loc] of Object.entries(marks)){try{const bb=await loc.first().boundingBox({timeout:1500});if(bb)BOX[nm][k]=[Math.round(bb.x),Math.round(bb.y),Math.round(bb.width),Math.round(bb.height)];else errs.push('nobox '+nm+'.'+k)}catch(e){errs.push('box '+nm+'.'+k)}}};

 await p.setViewportSize({width:1280,height:2420});await p.goto('http://localhost:8811/equipe.html');await p.waitForSelector('#hub:not([hidden])');await W(1800);
 await p.evaluate(()=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(/^\s*\d+\s*$/.test(n.nodeValue)&&n.parentElement&&/DE \d+ DISPON/i.test(n.parentElement.textContent)){n.nodeValue='13'}if(/DE 16 DISPON/i.test(n.nodeValue))n.nodeValue=n.nodeValue.replace('16','13')}document.querySelectorAll('*').forEach(e=>{if(e.children.length===0&&/^\s*16\s*$/.test(e.textContent)&&/DISPON/i.test(e.parentElement.textContent))e.textContent='13'})});
 const card=k=>p.locator('.card[data-key="'+k+'"]');
 await S('g-hub',{bell:p.locator('#bell, [aria-label*="viso"], .bell').first(),...Object.fromEntries(['checklist','hierarquia','rotina','central','escalas','compras','resultados','artes','solicitacoes','acervo','talentos','funcionarios','manuais'].map(k=>[k,card(k)]))});
 await p.setViewportSize({width:1280,height:1500});
 const open=async(k)=>{await p.click('.card[data-key="'+k+'"]');await p.waitForSelector('#workspace:not([hidden])');await W(2400);return p.frameLocator('#dashboard')};
 const home=async()=>{await p.getByRole('button',{name:/Início/}).first().click();await p.waitForSelector('#hub:not([hidden])');await W(700)};
 const bell=p.locator('#workspace .bell, #workspace [aria-label*="viso"]').first();
 // ROTINA
 await p.setViewportSize({width:1280,height:1800});
 let f=await open('rotina');
 const rm={stats:f.locator('.kpis'),k1:f.locator('.kpi').first(),k3:f.locator('.kpi').nth(2),pcard:f.locator('.pcard').first(),ver:f.locator('text=Ver tarefas de hoje').first(),notes:f.locator('textarea').first(),del:f.locator('text=Excluir recepcionista').first(),dnav:f.locator('input[type=date]').first(),tabs:f.locator('[role=tab]').first().locator('xpath=..'),tab2:f.getByRole('tab',{name:/Checklists por função/}),bell};
 await S('g-rotina-1',rm);
 await f.locator('text=Ver tarefas de hoje').first().click();await W(600);
 await S('g-rotina-2',{...rm,pcard:f.locator('.pcard').first(),det:f.locator('.pcard .mom').first()});
 await f.getByRole('tab',{name:/Checklists por função/}).click();await W(900);
 await S('g-rotina-3',{newtask:f.locator('text=Nova tarefa').first(),edit:f.locator('text=Editar').first(),tabs:f.locator('[role=tab]').first().locator('xpath=..'),tab2:f.getByRole('tab',{name:/Checklists por função/}),list:f.locator('.mom').first()});
 await home();await p.setViewportSize({width:1280,height:1500});
 // CENTRAL
 f=await open('central');
 await S('g-central',{post1:f.locator('.post').first(),reply:f.locator('[data-reply]').first(),resolve:f.locator('[data-status]').first(),del:f.locator('[data-del]').first(),search:f.locator('#q'),btns:f.locator('.btns').first(),tabs:f.locator('.seg').first()});
 await home();
 // ESCALAS
 f=await open('escalas');
 await S('g-esc-1',{funcs:f.locator('text=FUNÇÃO').first().locator('xpath=..'),quem:f.locator('.panel').first(),tabs:f.locator('.seg').first(),bell});
 await f.getByRole('tab',{name:/Escala da semana/}).click().catch(()=>{});await W(900);
 await S('g-esc-2',{panel:f.locator('.panel').first(),copy:f.locator('[data-copyprev]').first(),exp:f.locator('[data-export]').first(),tabs:f.locator('.seg').first(),nav:f.locator('.nav').first()});
 await f.getByRole('tab',{name:/Escala do mês/}).click().catch(()=>{});await W(900);
 await S('g-esc-3',{panel:f.locator('.panel').first(),exp:f.locator('[data-export]').first(),tabs:f.locator('.seg').first()});
 await home();
 // FUNCIONARIOS
 f=await open('funcionarios');
 await S('g-func-1',{stats:f.locator('text=Funcionários ativos').first().locator('xpath=../..'),add:f.locator('text=Adicionar pessoa').first(),dup:f.locator('[data-dup]').first(),cards:f.locator('.card').first().locator('xpath=..'),fabi:f.locator('.card',{hasText:'FABI'}),tabs:f.locator('text=Ex-funcionários').first(),func:f.locator('select').last(),unitTabs:f.locator('text=Todas as unidades').first()});
 await f.locator('text=Adicionar pessoa').first().click();await W(700);
 await S('g-func-2',{form:f.locator('dialog[open], #formDlg, form').first(),name:f.locator('#fName'),title:f.locator('#fTitle'),unit:f.locator('#fUnit'),photo:f.locator('#photoPreview')});
 await p.keyboard.press('Escape');await W(300);await home();
 // HIERARQUIA
 f=await open('hierarquia');await W(1800);
 const hf=p.frames().find(x=>x!==p.mainFrame());
 await S('g-hier',{banner:hf.locator('text=Modo edição ligado').first().locator('xpath=..'),org:hf.locator('text=QUEM FAZ A CASA BRANCA').first(),search:hf.locator('input[type=search], input[placeholder*="Buscar"]').first()});
 await home();
 // TALENTOS
 f=await open('talentos');
 await S('g-tal',{stats:f.locator('.kpis, .stats').first(),link:f.locator('[data-links]'),card:f.locator('#grid > *').first(),tabs:f.locator('.seg').first(),grid:f.locator('#grid')});
 await home();
 // COMPRAS
 f=await open('compras');
 await S('g-compras',{stats:f.locator('.kpis').first(),newb:f.locator('text=Nova solicitação').first(),exp:f.locator('text=Exportar lista').first(),areas:f.locator('text=CHECKLIST POR ÁREA').first().locator('xpath=../..'),unit:f.locator('text=Unidade selecionada').first()});
 await home();
 // MANUAIS (prateleira com os dois manuais)
 f=await open('manuais');await S('g-manuais-2',{shelf:f.locator('.shelf'),m1:f.locator('.man').first(),m2:f.locator('.man').nth(1)});
 await home();
 // HUB com mais de uma unidade
 await c.close();
 const c2=await b.newContext({viewport:{width:1280,height:900},deviceScaleFactor:2});
 await c2.addInitScript(`window.__unit='cb';window.__units=['cb','te','ma'];window.__emps=[];window.__shifts=[];window.__routines=[];window.__rchecks=[];window.__mkt=[];window.__mkc=[];window.__acv=[];window.__acf=[];`);
 await c2.route('**/supabase-js@2',r=>r.fulfill({contentType:'application/javascript',body:stub('hugo@x.com','gerente')}));
 const q=await c2.newPage();await q.goto('http://localhost:8811/equipe.html');await q.waitForSelector('#hub:not([hidden])');await q.waitForTimeout(1800);
 await q.evaluate(()=>{document.querySelectorAll('.card[data-key="mural"],.card[data-key="campanhas"],.card[data-key="instagram"]').forEach(e=>e.remove());const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(/Matheus/i.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/MATHEUS/g,'HUGO').replace(/Matheus/g,'Hugo')}});
 await q.screenshot({path:'shotsg/g-hub-multi.png'});
 const up=await q.locator('#unitPick').boundingBox().catch(()=>null);BOX['g-hub-multi']={unit:up?[Math.round(up.x),Math.round(up.y),Math.round(up.width),Math.round(up.height)]:null};console.log('unitPick',up);
 fs.writeFileSync('boxes_g.json',JSON.stringify(BOX,null,1));
 console.log(errs);await b.close()})();
