const { chromium } = require('playwright');const fs=require('fs');
const SP=__dirname+'/fixtures/';const {stub}=require(SP+'hub_stub.js');
const T=n=>fs.readFileSync(SP+`thumb${n}.b64`,'utf8');
const now=Date.now(),iso=ms=>new Date(now-ms).toISOString(),TD=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo'}).format(new Date());
const add=(d,n)=>new Date(new Date(d+'T12:00:00Z').getTime()+n*864e5).toISOString().slice(0,10);
const R=(id,block,title,sort,o={})=>({id,unit:'cb',role_name:'Recepção',block,title,hint:o.hint||null,sort,active:true,weekdays:null,ask:o.ask||null});
const routines=[R('r1','abertura','Verificar se o ambiente está limpo e organizado',1),R('r2','abertura','Ligar ar-condicionado e conferir a recepção',2),R('r3','atendimento','Responder mensagens do WhatsApp em até 10 minutos',3,{hint:'Nenhum contato fica sem resposta'}),
 R('r4','administrativo','Conferir pagamentos e situações de inadimplência',10,{ask:'Há aluno com pagamento pendente ou inadimplência?'}),R('r5','administrativo','Registrar solicitações de cancelamento e transferência',11,{ask:'Houve solicitação de cancelamento ou transferência?',hint:'Nada fica só em conversa verbal'}),R('r6','fechamento','Conferir o caixa e organizar a recepção',20)];
const rchecks=[{id:'k1',routine_id:'r1',unit:'cb',check_date:TD,done_by:'ana@x.com',done_by_name:'Ana Souza',done_at:iso(5400e3)},{id:'k2',routine_id:'r2',unit:'cb',check_date:TD,done_by:'ana@x.com',done_by_name:'Ana Souza',done_at:iso(5000e3)}];
const posts=[{id:'p1',unit:'cb',student_id:'48213',plan:'vip_anual',action:'Aluno quer trancar por viagem. Orientei e pedi retorno na quinta.',status:'aberto',created_by:'bia@x.com',created_by_name:'Bia Lima',created_at:iso(3600e3)},
 {id:'p2',unit:'cb',student_id:'30577',plan:'basico',action:'Cobrança em atraso. Avisei por WhatsApp e ele vai pagar na sexta.',status:'aberto',created_by:'caio@x.com',created_by_name:'Caio Dias',created_at:iso(20*3600e3)},
 {id:'p3',unit:'cb',student_id:'21990',plan:'boha_fit',action:'Pediu 2ª via do boleto. Enviei por e-mail.',status:'resolvido',created_by:'ana@x.com',created_by_name:'Ana Souza',created_at:iso(30*3600e3),resolved_by_name:'Bia Lima',resolved_at:iso(10*3600e3)}];
const cenR=[{id:'cr1',post_id:'p1',body:'Ele voltou hoje e já resolvi o trancamento.',created_by:'bia@x.com',created_by_name:'Bia Lima',created_at:iso(1800e3)}];
const it=(id,title,month,unit,o={})=>({id,month,title,kind:o.kind||'arte',unit,campaign:o.camp||'Black November',caption:o.cap||null,pinned:!!o.pin,published:true,published_at:iso(o.age||2*864e5),created_by:'m@x.com',created_at:iso(3*864e5)});
const fl=(id,item,label,w,h,pos)=>({id,item_id:item,path:item+'/'+id+'-aaaaaaaa.webp',thumb_path:item+'/t-'+id+'-bbbbbbbb.jpg',name:label.replace(/\W+/g,'_')+'.webp',label,mime:'image/webp',size:300000,width:w,height:h,position:pos});
const ITEMS=[it('i1','Black November — Casa Branca','2026-11-01','cb',{pin:true,age:864e5,cap:'🔥 BLACK NOVEMBER NA BOHA!\n1º mês grátis no Plano VIP.\n#vemprabora #boha'}),it('i2','Black November — Rede','2026-11-01',null,{age:3*864e5}),it('i3','Grade de aulas — Novembro','2026-11-01',null,{kind:'impresso',camp:'Grade',age:6*864e5})];
const FILES=[fl('f1','i1','Feed 1:1',1080,1080,0),fl('f2','i1','Story 9:16',1080,1920,1),fl('f3','i2','Feed 1:1',1080,1080,0),fl('f4','i2','Story 9:16',1080,1920,1),fl('f5','i3','Feed 1:1',1080,1080,0)];
const MAP={};FILES.forEach(f=>{const n={f1:10,f2:11,f3:12,f4:13,f5:14}[f.id];MAP[f.path]=T(n);MAP[f.thumb_path]=T(n)});
const row=(o)=>({id:o.id,num:o.num,kind:o.kind||'arte',title:o.title,description:o.desc||'Texto da arte: Matrículas abertas',deadline:o.deadline||null,urgent:!!o.urgent,link:null,unit:'cb',requester_email:'ana@x.com',requester_name:'Ana Souza',requester_role:'recepcao',assignee_email:'victoria.atns@gmail.com',assignee_name:'Victoria',status:o.st||'nova',created_at:iso(o.age||3600e3),updated_at:iso(1000),completed_at:o.st==='concluida'?iso(86400e3):null,last_activity_at:iso(o.act||o.age||3600e3),last_actor:o.la||'marketing',requester_seen_at:iso(0),marketing_seen_at:iso(1000)});
const mkt=[row({id:'m1',num:12,title:'Cartaz do horário de feriado',st:'andamento',deadline:add(TD,2),age:20*3600e3}),row({id:'m2',num:11,kind:'video',title:'Vídeo de boas-vindas aos novos alunos',st:'nova',urgent:true,deadline:add(TD,5),age:4*3600e3}),row({id:'m3',num:9,kind:'flyer',title:'Flyer de indicação de amigos',st:'concluida',age:4*864e5,act:864e5})];
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const errs=[];


 const c=await b.newContext({viewport:{width:1280,height:1500},deviceScaleFactor:2});
 const BG=fs.readFileSync(SP+'bg_gpt-image-2.6-flare.jpg').toString('base64');
 await c.addInitScript(`window.__unit='cb';window.__units=['cb'];window.__emps=[];window.__shifts=[];window.__routines=${JSON.stringify(routines)};window.__rchecks=${JSON.stringify(rchecks)};window.__team=[{email:'ana@x.com',name:'Ana Souza',unit:'cb'}];window.__cenP=${JSON.stringify(posts)};window.__cenR=${JSON.stringify(cenR)};window.__acv=${JSON.stringify(ITEMS)};window.__acf=${JSON.stringify(FILES)};window.__imgmap=${JSON.stringify(MAP)};window.__mkt=${JSON.stringify(mkt)};window.__mkc=[];window.__myname='Ana Souza';window.__artReal=${JSON.stringify(BG)};`);
 await c.route('**/supabase-js@2',r=>r.fulfill({contentType:'application/javascript',body:stub('ana@x.com','recepcao')}));
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
 const BOX={};const W=ms=>p.waitForTimeout(ms);
 const ANON=()=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(/Matheus/i.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/MATHEUS/g,'ANA').replace(/Matheus/g,'Ana')}};
 const S=async(n,marks={})=>{for(const fr of p.frames()){try{await fr.evaluate(ANON)}catch(e){}}await p.screenshot({path:'shots/'+n+'.png'});BOX[n]={};for(const [k,loc] of Object.entries(marks)){try{const bb=await loc.first().boundingBox({timeout:1500});if(bb)BOX[n][k]=[Math.round(bb.x),Math.round(bb.y),Math.round(bb.width),Math.round(bb.height)]}catch(e){errs.push('box '+n+'.'+k)}}};
 await p.goto('http://localhost:8811/equipe.html');await p.waitForSelector('#hub:not([hidden])');await W(1800);
 // trocar o nome do perfil de teste por um nome genérico
 await p.evaluate(()=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(/Matheus/i.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/MATHEUS/g,'ANA').replace(/Matheus/g,'Ana');if(n.nodeValue.trim()==='M'&&n.parentElement.className.includes('av'))n.nodeValue='A'}});
 const card=k=>p.locator('.card[data-key="'+k+'"]');
 await S('hub',{cards:p.locator('.grid, #cards, .cards').first(),bell:p.locator('#bell, [aria-label*="viso"], .bell').first(),...Object.fromEntries(['checklist','hierarquia','rotina','central','artes','solicitacoes','acervo','manuais'].map(k=>[k,card(k)]))});
 const open=async(k)=>{await p.click('.card[data-key="'+k+'"]');await p.waitForSelector('#workspace:not([hidden])');await W(1800);return p.frameLocator('#dashboard')};
 const home=async()=>{await p.getByRole('button',{name:/Início/}).first().click();await p.waitForSelector('#hub:not([hidden])');await W(700)};
 // ROTINA
 let f=await open('rotina');
 const rm={chkOpen:f.locator('[data-chk]:not(:checked)').first(),tab:p.locator('#workspace .wtitle, header'),progress:f.locator('.prog').first(),hoje:f.locator('.prog').first().locator('xpath=..'),b1:f.locator('.mom, section').first(),chk:f.locator('[data-chk]').first(),yn:f.locator('.yn').first(),yn2:f.locator('.yn').nth(1),simA:f.locator('[data-ask="sim"]').first(),naoB:f.locator('[data-ask="nao"]').nth(1),note:f.locator('.tnotes, .lnk:has-text("Anotação")').first(),inicio:p.getByRole('button',{name:/Início/}).first()};
 await S('rotina-1',rm);
 await f.locator('[data-chk]:not(:checked)').first().click();await W(900);
 await S('rotina-chk',{progress:f.locator('.prog').first(),hoje:f.locator('.prog').first().locator('xpath=..'),chk:f.locator('[data-chk]:checked').nth(2)});
 await f.locator('[data-ask="sim"]').first().click();await W(500);
 const dlg=f.locator('#adlg');const dm={dlg:dlg,id:dlg.locator('input:visible').first(),obs:dlg.locator('textarea:visible').first(),save:dlg.locator('button.btn-y')};
 await S('rotina-2',dm);
 const ins=dlg.locator('input:visible,textarea:visible');await ins.nth(0).fill('48213');await ins.nth(1).fill('Aluno com 2 mensalidades em aberto. Combinei o pagamento até sexta.');await S('rotina-3',dm);
 await dlg.locator('button.btn-y').first().click();await W(800);
 await f.locator('[data-ask="nao"]').first().click();await W(3000);
 await S('rotina-4',{rec:f.locator('.rec').first(),answers:f.locator('.item.ask.done')});
 // anotação
 await f.locator('.lnk:has-text("Anotação")').nth(2).click().catch(()=>{});await W(400);
 await f.locator('[data-tn-in]').first().fill('Impressora da recepção está sem papel. Já avisei a manutenção.').catch(()=>{});
 await S('rotina-5',{tin:f.locator('[data-tn-in]').first(),tsave:f.locator('[data-tn-save]').first()});
 await home();
 // CENTRAL
 f=await open('central');
 const cm={foot:f.locator('.foot').first(),form:f.locator('.panel').first(),id:f.locator('#n_id'),plan:f.locator('#n_plan'),act:f.locator('#n_act'),reg:f.locator('#n_save'),tabs:f.locator('.seg').first(),feed:f.locator('.feed'),post1:f.locator('.post').first(),reply:f.locator('[data-reply]').first(),resolve:f.locator('[data-status]').first(),unit:f.locator('.bar').first()};
 await S('central-1',cm);
 await f.locator('#n_id').fill('52107');await f.locator('#n_plan').selectOption('vip_anual');await f.locator('#n_act').fill('Aluno pediu para trocar o horário da aula. Já ajustei no sistema e avisei o professor.');await S('central-2',cm);
 await f.locator('#n_save').click();await W(3000);await S('central-3',{post1:f.locator('.post').first(),feed:f.locator('.feed'),tabs:f.locator('.seg').first()});
 await f.locator('.post',{hasText:'48213'}).locator('[data-reply]').click();await f.locator('[data-rin]').fill('Ele voltou hoje e já resolvi o trancamento.');await S('central-4',{rf:f.locator('.rform').first(),post:f.locator('.post',{hasText:'48213'})});
 await home();
 // ARTES
 await p.setViewportSize({width:1280,height:1950});f=await open('artes');
 const am={text:f.locator('#f_text'),obj:f.locator('#f_obj'),unit:f.locator('.chip').first(),fmts:f.locator('.fmts'),go:f.locator('#go'),quota:f.locator('.quota, .left, [class*=quota]').first(),form:f.locator('section').first(),prev:f.locator('#prev, .prev, [class*=preview]').first()};
 await f.locator('#f_text').fill('Black November na Boha! Primeiro mês grátis no Plano VIP. Fale com a nossa equipe.');await W(300);await S('artes-1',am);
 await f.locator('#go').click();await W(3000);await S('artes-2',{...am,dl:f.locator('#dl'),prev:f.locator('canvas, #cv').first()});
 await home();await p.setViewportSize({width:1280,height:1500});
 // ACERVO
 f=await open('acervo');
 await S('acervo-1',{months:f.locator('.mb').first().locator('xpath=..'),grid:f.locator('.grid'),card1:f.locator('.card').first(),dl1:f.locator('[data-dl]').first(),filters:f.locator('.mb').first().locator('xpath=../..')});
 await f.locator('.card .th').first().click();await W(1000);
 await S('acervo-2',{modal:f.locator('dialog[open], .modal').first(),files:f.locator('.sec').first(),cap:f.locator('text=Copiar legenda').first(),dlall:f.locator('.dl.all').first()});
 await p.keyboard.press('Escape');await W(300);await home();
 // SOLICITACOES
 f=await open('solicitacoes');
 await S('sol-1',{newbtn:f.locator('[data-new]').first(),list:f.locator('.mygrid'),card1:f.locator('.mygrid > *').first(),stat:f.locator('.mygrid').first()});
 await f.locator('[data-new]').first().click();await W(600);
 const nm={dlg:f.locator('dialog[open]'),kinds:f.locator('dialog[open] .kinds, dialog[open] [data-kind]').first(),title:f.locator('#n_title'),desc:f.locator('#n_desc'),date:f.locator('#n_date'),urg:f.locator('#n_urg'),send:f.locator('dialog[open] .btn-y').last()};
 await S('sol-2',nm);
 await f.locator('#n_title').fill('Cartaz do horário de feriado');await f.locator('#n_desc').fill('Cartaz A3 com o horário especial de 24 a 26 de dezembro. Logo da Boha e telefone da unidade.');
 await S('sol-3',nm);
 await p.keyboard.press('Escape');await W(300);await home();
 // MANUAIS
 f=await open('manuais');await W(1200);await S('manuais-1',{video:f.locator('video'),chap:f.locator('.chap'),first:f.locator('.ch').first()}).catch(()=>{});
 await home();
 // SITE
 await p.goto('http://localhost:8811/index.html');await W(1800);
 await S('site-1',{header:p.locator('header').first(),mais:p.locator('.nav-dropdown-toggle')});
 await p.locator('.nav-dropdown-toggle').click();await W(700);
 await S('site-2',{header:p.locator('header').first(),mais:p.locator('.nav-dropdown-toggle'),link:p.locator('a[href="equipe.html"]'),menu:p.locator('.nav-dropdown-menu')});
 await p.goto('http://localhost:8811/equipe.html');await p.waitForSelector('#hub:not([hidden])');await W(1200);
 // LOGIN
 await p.evaluate(()=>{document.getElementById('hub').hidden=true;const w=document.getElementById('workspace');if(w)w.hidden=true;const l=document.getElementById('login');l.hidden=false;l.style.display='';document.getElementById('email').value='ana@email.com';document.getElementById('password').value='senhasegura'});await W(500);
 await S('login',{form:p.locator('#form'),email:p.locator('#email'),pass:p.locator('#password'),logo:p.locator('.logo-img'),enter:p.locator('#enter'),first:p.locator('#register')});
 fs.writeFileSync('boxes.json',JSON.stringify(BOX,null,1));
 console.log(errs);await b.close()})();
