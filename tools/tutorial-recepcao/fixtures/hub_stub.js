const {raw}=require('./evo_stub.js');
const dbRows=raw.rows.map(r=>{const {u,p,d:dd,q,...data}=r;return {unit:u,period:p,ref_date:dd,status:q,data}});
exports.stub=(me,role,tasks=[])=>`window.supabase={createClient(){
 const db=window.__db={members:window.__members||[],org:window.__org||[],reqs:window.__reqs||[],areas:window.__areas||[],files:{},mural:window.__mural||[],ig:window.__ig||[],ideas:window.__ideas||[],ed:window.__ed||[],emps:window.__emps||[],efiles:window.__efiles||[],camps:window.__camps||[],shifts:window.__shifts||[],routines:window.__routines||[],rchecks:window.__rchecks||[],rrecs:window.__rrecs||[],ctasks:window.__ctasks||[],fun:window.__fun||[],cideas:window.__cideas||[],notices:window.__notices||[],seen:window.__seen||null,evo:${JSON.stringify(dbRows)},tasks:${JSON.stringify(tasks)},up:[],calls:[]};
window.__cenRpc=function(fn,a){a=a||{};db.cenP=db.cenP||(window.__cenP||[]);db.cenR=db.cenR||(window.__cenR||[]);const me=ME.toLowerCase();(db.cenCalls=db.cenCalls||[]).push([fn,a]);
 if(!['recepcao','gerente','admin'].includes(ROLE))return{error:{message:'Acesso negado.'}};
 if(fn==='boha_central_post'){if(!String(a.p_student||'').trim())return{error:{message:'Informe o ID do aluno.'}};if(!['boha_fit','vip_anual','basico'].includes(a.p_plan))return{error:{message:'Escolha o plano do aluno.'}};if(!String(a.p_action||'').trim())return{error:{message:'Escreva a tratativa (até 1500 caracteres).'}};
  const p={id:'cp'+(++seq),unit:a.p_unit,student_id:String(a.p_student).trim(),plan:a.p_plan,action:String(a.p_action).trim(),status:'aberto',created_by:me,created_by_name:window.__myname||'Matheus Silva',created_at:new Date().toISOString(),resolved_by_name:null,resolved_at:null};db.cenP.push(p);return{data:p.id,error:null}}
 if(fn==='boha_central_reply'){const p=db.cenP.find(x=>x.id===a.p_post);if(!p)return{error:{message:'Registro não encontrado.'}};if(!String(a.p_body||'').trim())return{error:{message:'Escreva a resposta (até 800 caracteres).'}};db.cenR.push({id:'cr'+(++seq),post_id:a.p_post,unit:p.unit,body:String(a.p_body).trim(),created_by:me,created_by_name:window.__myname||'Matheus Silva',created_at:new Date().toISOString()});return{data:'x',error:null}}
 if(fn==='boha_central_status'){const p=db.cenP.find(x=>x.id===a.p_post);if(!p)return{error:{message:'Registro não encontrado.'}};p.status=a.p_status;p.resolved_by_name=a.p_status==='resolvido'?(window.__myname||'Matheus Silva'):null;p.resolved_at=a.p_status==='resolvido'?new Date().toISOString():null;return{error:null}}
 if(fn==='boha_central_delete'){const p=db.cenP.find(x=>x.id===a.p_post);if(!p)return{error:null};if(p.created_by!==me&&!['gerente','admin'].includes(ROLE))return{error:{message:'Você só pode apagar os seus registros.'}};db.cenP=db.cenP.filter(x=>x.id!==a.p_post);db.cenR=db.cenR.filter(x=>x.post_id!==a.p_post);return{error:null}}
 if(fn==='boha_central_reply_delete'){const r=db.cenR.find(x=>x.id===a.p_reply);if(!r)return{error:null};if(r.created_by!==me&&!['gerente','admin'].includes(ROLE))return{error:{message:'Você só pode apagar as suas respostas.'}};db.cenR=db.cenR.filter(x=>x.id!==a.p_reply);return{error:null}}
 return{error:{message:'?'}}};
window.__rotRpc=function(fn,a){a=a||{};db.rnotes=db.rnotes||(window.__rnotes||[]);const me=ME.toLowerCase();(db.rotCalls=db.rotCalls||[]).push([fn,a]);
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo'}).format(new Date());
 if(fn==='boha_rnote_add'){const body=String(a.p_body||'').trim();if(!body||body.length>1000)return{error:{message:'Escreva a anotação (até 1000 caracteres).'}};if(a.p_date>today)return{error:{message:'Data inválida.'}};
  if(ROLE==='recepcao'){if(a.p_date!==today)return{error:{message:'A recepção anota apenas o dia de hoje.'}};const n={id:'rn'+(++seq),unit:window.__unit,person_email:me,note_date:a.p_date,kind:'recepcao',body,author_email:me,author_name:'Matheus',created_at:new Date().toISOString()};db.rnotes.push(n);return{data:n.id,error:null}}
  if(['gerente','admin'].includes(ROLE)){const n={id:'rn'+(++seq),unit:window.__unit||'cb',person_email:String(a.p_person).toLowerCase(),note_date:a.p_date,kind:'gestor',body,author_email:me,author_name:'Matheus',created_at:new Date().toISOString()};db.rnotes.push(n);return{data:n.id,error:null}}
  return{error:{message:'Acesso negado.'}}}
 if(fn==='boha_rnote_task_add'){const body=String(a.p_body||'').trim();if(!body)return{error:{message:'Escreva a anotação (até 1000 caracteres).'}};const n={id:'rn'+(++seq),unit:a.p_unit,person_email:me,note_date:today,kind:'recepcao',body,author_email:me,author_name:'Matheus',created_at:new Date().toISOString(),routine_id:a.p_routine};db.rnotes.push(n);return{data:n.id,error:null}}
 if(fn==='boha_routine_answer'){db.rrecs=db.rrecs||[];const rt=db.routines.find(x=>x.id===a.p_routine);if(!rt||!rt.ask)return{error:{message:'Tarefa não encontrada.'}};
  let c=db.rchecks.find(k=>k.routine_id===a.p_routine&&k.check_date===today&&k.unit===a.p_unit);
  if(a.p_answer==='nao'){if(c&&db.rrecs.some(r=>r.check_id===c.id))return{error:{message:'Já existem registros de Sim. Apague-os antes de responder Não.'}};if(c)c.answer='nao';else{c={id:'x'+(++seq),routine_id:a.p_routine,unit:a.p_unit,check_date:today,done_by:me,done_by_name:'Matheus',done_at:new Date().toISOString(),answer:'nao'};db.rchecks.push(c)}return{data:c.id,error:null}}
  if(!String(a.p_student||'').trim())return{error:{message:'Informe o ID do aluno.'}};if(!String(a.p_note||'').trim())return{error:{message:'Escreva a anotação (até 1000 caracteres).'}};
  if(!c){c={id:'x'+(++seq),routine_id:a.p_routine,unit:a.p_unit,check_date:today,done_by:me,done_by_name:'Matheus',done_at:new Date().toISOString(),answer:'sim'};db.rchecks.push(c)}else c.answer='sim';
  db.rrecs.push({id:'rr'+(++seq),check_id:c.id,routine_id:a.p_routine,unit:a.p_unit,check_date:today,student_id:String(a.p_student).trim(),note:String(a.p_note).trim(),done_by:me,done_by_name:'Matheus',created_at:new Date().toISOString()});return{data:c.id,error:null}}
 if(fn==='boha_routine_record_delete'){db.rrecs=db.rrecs||[];const r=db.rrecs.find(x=>x.id===a.p_id);if(!r)return{error:null};db.rrecs=db.rrecs.filter(x=>x.id!==a.p_id);if(!db.rrecs.some(x=>x.check_id===r.check_id))db.rchecks=db.rchecks.filter(c=>c.id!==r.check_id);return{error:null}}
 if(fn==='boha_rnote_delete'){const n=db.rnotes.find(x=>x.id===a.p_id);if(!n)return{error:null};if(n.author_email!==me&&ROLE!=='admin')return{error:{message:'Você só pode excluir as suas anotações.'}};db.rnotes=db.rnotes.filter(x=>x.id!==a.p_id);return{error:null}}
 if(fn==='boha_reception_remove'){if(!['gerente','admin'].includes(ROLE))return{error:{message:'Acesso negado.'}};window.__team=(window.__team||[]).filter(p=>p.email!==String(a.p_email).toLowerCase());return{error:null}}
 return{error:null}};
window.__mmRpc=function(fn,a){a=a||{};db.mm=db.mm||(window.__mm||[]);db.mmv=db.mmv||(window.__mmv||[]);(db.mmCalls=db.mmCalls||[]).push([fn,a.p_id||'',a.p_note||'']);
 if(!['marketing','admin'].includes(ROLE))return{error:{message:'Acesso negado.'}};
 const stamp=()=>new Date(Date.now()+(++seq)).toISOString();
 if(fn==='boha_mm_create'){const id='m'+(++seq);const t=stamp();db.mm.push({id,title:a.p_title,data:a.p_data,node_count:a.p_count,thumb:a.p_thumb,created_by:ME.toLowerCase(),updated_by:ME.toLowerCase(),deleted_at:null,created_at:t,updated_at:t});return{data:[{id,updated_at:t}],error:null}}
 const m=db.mm.find(x=>x.id===a.p_id);if(!m)return{error:{message:'MAPA_NAO_ENCONTRADO'}};
 if(fn==='boha_mm_save'){if(a.p_expected&&a.p_expected!==m.updated_at)return{error:{message:'CONFLITO'}};m.title=a.p_title;m.data=a.p_data;m.node_count=a.p_count;m.thumb=a.p_thumb;m.updated_by=ME.toLowerCase();m.updated_at=stamp();return{data:m.updated_at,error:null}}
 if(fn==='boha_mm_snapshot'){db.mmv.push({id:'v'+(++seq),map_id:m.id,title:m.title,data:JSON.parse(JSON.stringify(m.data)),node_count:m.node_count,note:a.p_note||null,created_by:ME.toLowerCase(),created_at:stamp()});return{error:null}}
 if(fn==='boha_mm_trash'){m.deleted_at=a.p_on?new Date().toISOString():null;return{error:null}}
 if(fn==='boha_mm_rename'){m.title=a.p_title;return{error:null}}
 return{error:null}};
window.__talRpc=function(fn,a){a=a||{};db.tal=db.tal||(window.__tal||[]);(db.talCalls=db.talCalls||[]).push([fn,a]);
 if(!['gerente','admin'].includes(ROLE))return{error:{message:'Acesso negado.'}};
 if(fn==='boha_talent_list'){const vis=db.tal.filter(r=>ROLE==='admin'||!window.__unit||r.unit===window.__unit);return{data:JSON.parse(JSON.stringify(vis)),error:null}}
 const r=db.tal.find(x=>x.id===a.p_id);if(!r)return{error:{message:'Acesso negado.'}};
 if(fn==='boha_talent_update'){const p=a.p_patch||{};if(p.status==='banco'&&!r.consent_bank)return{error:{message:'Este candidato não autorizou guardar os dados no banco de talentos.'}};if('status' in p)r.status=p.status;if('essay_score' in p)r.essay_score=p.essay_score===''?null:+p.essay_score;if('notes' in p)r.notes=p.notes||null;r.reviewed_by=ME;return{error:null}}
 if(fn==='boha_talent_delete'){db.tal=db.tal.filter(x=>x.id!==a.p_id);return{error:null}}
 return{error:null}};
window.__acvRpc=function(fn,a){a=a||{};db.acv=db.acv||(window.__acv||[]);db.acf=db.acf||(window.__acf||[]);db.dls=db.dls||[];(db.acvCalls=db.acvCalls||[]).push([fn,a]);
 if(fn==='boha_acervo_publish'){const i=db.acv.find(x=>x.id===a.p_id);if(!db.acf.some(f=>f.item_id===a.p_id))return{error:{message:'Anexe pelo menos um arquivo antes de publicar.'}};const was=i.published;i.published=true;i.published_at=i.published_at||new Date().toISOString();if(a.p_notify&&!was)db.notices.unshift({id:'n'+(++seq),title:'Novo no Acervo: '+i.title,body:'Material pronto.',module:'acervo',audience:['gerente','recepcao'],created_at:new Date().toISOString()});return{error:null}}
 if(fn==='boha_acervo_dl'){db.dls.push({file:a.p_file,unit:window.__unit||null,me:ME});return{error:null}}
 if(fn==='boha_acervo_stats'){const m={};db.dls.forEach(d=>{const f=db.acf.find(x=>x.id===d.file);if(!f)return;const o=m[f.item_id]=m[f.item_id]||{item_id:f.item_id,n:0,cb:0,te:0,ma:0};o.n++;if(d.unit)o[d.unit]++});return{data:Object.values(m),error:null}}
 return{error:null}};
window.__mktRpc=function(fn,a){a=a||{};
 const me=ME.toLowerCase(),role=ROLE,nm='Matheus',team=['marketing','admin'].includes(role);
 db.mkt=db.mkt||(window.__mkt||[]);db.mkc=db.mkc||(window.__mkc||[]);db.mkf=db.mkf||(window.__mkf||[]);
 const now=()=>new Date().toISOString(),find=id=>db.mkt.find(r=>r.id===id);
 const sys=(id,body)=>db.mkc.push({id:'c'+(++seq),request_id:id,author_email:me,author_name:nm,author_role:role,kind:'sistema',body,link:null,created_at:now()});
 const TL=window.__teamList||[{email:'m@x.com',name:'Marketing Teste'},{email:me,name:nm}];
 if(fn==='boha_mkt_create'){const id='r'+(++seq);db.mkt.unshift({id,num:100+seq,kind:a.p_kind,title:a.p_title,description:a.p_description,deadline:a.p_deadline,urgent:a.p_urgent,link:a.p_link,unit:window.__unit||a.p_unit||null,requester_email:me,requester_name:nm,requester_role:role,assignee_email:null,assignee_name:null,status:'nova',created_at:now(),updated_at:now(),completed_at:null,last_activity_at:now(),last_actor:'requester',requester_seen_at:now(),marketing_seen_at:null});(window.__mktCalls=window.__mktCalls||[]).push(['create',a]);return{data:id,error:null}}
 if(fn==='boha_mkt_default_get')return{data:window.__defAss===undefined?'victoria.atns@gmail.com':window.__defAss,error:null};
 if(fn==='boha_mkt_default_set'){window.__defAss=a.p_email||null;(db.defCalls=db.defCalls||[]).push(a.p_email);return{error:null}}
 const r=find(a.p_id);
 if(fn==='boha_mkt_comment'){const id='c'+(++seq);db.mkc.push({id,request_id:a.p_id,author_email:me,author_name:nm,author_role:role,kind:team&&a.p_kind==='entrega'?'entrega':'msg',body:a.p_body,link:a.p_link,created_at:now()});r.last_activity_at=now();r.last_actor=team?'marketing':'requester';if(team)r.marketing_seen_at=now();else{r.requester_seen_at=now();if(['aguardando','concluida'].includes(r.status)){r.status='andamento';r.completed_at=null}}(window.__mktCalls=window.__mktCalls||[]).push(['comment',a]);return{data:id,error:null}}
 if(fn==='boha_mkt_set_status'){if(!team&&a.p_status!=='cancelada')return{error:{message:'Você só pode cancelar a própria solicitação.'}};r.status=a.p_status;r.completed_at=a.p_status==='concluida'?now():null;r.last_activity_at=now();r.last_actor=team?'marketing':'requester';if(team)r.marketing_seen_at=now();sys(a.p_id,'Status: '+a.p_status);(window.__mktCalls=window.__mktCalls||[]).push(['status',a]);return{error:null}}
 if(fn==='boha_mkt_assign'){const p=TL.find(x=>x.email===a.p_email);r.assignee_email=a.p_email||null;r.assignee_name=p?p.name:null;if(a.p_email&&r.status==='nova')r.status='andamento';r.last_activity_at=now();r.marketing_seen_at=now();(window.__tasks=window.__tasks||[]).push({owner:a.p_email,source_ref:'mkt:'+r.id,title:'Marketing #'+r.num});sys(a.p_id,a.p_email?'Responsável: '+r.assignee_name:'Responsável removido.');(window.__mktCalls=window.__mktCalls||[]).push(['assign',a]);return{error:null}}
 if(fn==='boha_mkt_seen'){if(r){if(team)r.marketing_seen_at=now();else r.requester_seen_at=now()}return{error:null}}
 if(fn==='boha_mkt_team')return{data:TL,error:null};
};
 const ME='${me}',ROLE='${role}';let seq=100;
 function q(t){const st={t,op:'select',f:[],single:false};
  const run=()=>{db.calls.push(st.t+':'+st.op);
   if(t==='boha_members'){if(st.op==='upsert'){const i=db.members.findIndex(m=>m.id===st.rows.id);if(i>=0)db.members[i]=st.rows;else db.members.push(st.rows);return{error:null}}return{count:db.members.length,data:JSON.parse(JSON.stringify(db.members)),error:null}}
   if(t==='boha_org_nodes'){if(st.op==='insert'){if(db.org.some(r=>r.id===st.row.id))return{error:{message:'dup'}};db.org.push({created_at:new Date().toISOString(),...st.row});return{error:null}}if(st.op==='delete'){db.org=db.org.filter(r=>!st.f.every(([k,v])=>r[k]===v));return{error:null}}return{data:JSON.parse(JSON.stringify(db.org)),error:null}}
   if(t==='boha_content')return{data:{data:{html:window.__hier||'<body>x</body>'}},error:null};
   if(t==='boha_evo'){if(ROLE!=='admin')return{data:[],error:null};if(st.op==='upsert'){db.up.push(st.rows);return{error:null}}return{data:db.evo,error:null}}
   if(t==='boha_areas'){if(st.op==='insert'){const r={id:'a'+(++seq),...st.row};db.areas.push(r);return{data:r,error:null}}return{data:db.areas,error:null}}
   if(t==='boha_requests'){
    if(st.op==='insert'){const r={id:'r'+(++seq),status:'pendente',notes:'',qty:1,photo:false,area:'',created_at:new Date().toISOString(),updated_at:new Date().toISOString(),done_at:null,...st.row};db.reqs.push(r);return{data:r,error:null}}
    const mt=r=>st.f.every(([k,v])=>r[k]===v);
    if(st.op==='update'){db.reqs.filter(mt).forEach(r=>Object.assign(r,st.patch,{updated_at:new Date().toISOString()},st.patch.status==='concluido'?{done_at:new Date().toISOString()}:{}));return{data:null,error:null}}
    if(st.op==='delete'){db.reqs=db.reqs.filter(r=>!mt(r));return{error:null}}
    let rows=db.reqs;(st.neq||[]).forEach(([k,v])=>rows=rows.filter(r=>r[k]!==v));return{data:JSON.parse(JSON.stringify(rows)),error:null}}
   if(t==='boha_notices'){if(st.op==='insert'){const r={id:'n'+(++seq),created_at:new Date().toISOString(),...st.row};db.notices.unshift(r);return{data:null,error:null}}const vis=db.notices.filter(n=>!n.audience||n.audience.includes(ROLE));return{data:vis,error:null}}
   if(t==='boha_notice_seen'){if(st.op==='upsert'){db.seen=st.rows.seen_at;return{error:null}}return{data:db.seen?{seen_at:db.seen}:null,error:null}}
   if(t==='boha_tasks'){
    const match=r=>st.f.every(([k,v,kind])=>kind==='is'?r[k]==null:r[k]===v);
    if(st.op==='insert'){const r={id:'t'+(++seq),owner:ME,notes:'',repeat:'none',due_date:null,due_time:null,done_at:null,notified_at:null,created_at:new Date().toISOString(),...st.row};db.tasks.push(r);return{data:r,error:null}}
    if(st.op==='update'){db.tasks.filter(match).forEach(r=>Object.assign(r,st.patch));return{data:null,error:null}}
    if(st.op==='delete'){db.tasks=db.tasks.filter(r=>!match(r));return{error:null}}
    return{data:JSON.parse(JSON.stringify(db.tasks.filter(match))),error:null}}
   if(t==='boha_ig_weekly'){
    if(st.op==='upsert'){const r=st.rows,i=db.ig.findIndex(x=>x.unit===r.unit&&x.ref_date===r.ref_date);const row={views:null,reach:null,interactions:null,profile_visits:null,link_clicks:null,posts:null,stories:null,note:'',...r};if(i>=0)Object.assign(db.ig[i],row);else db.ig.push({id:'g'+(++seq),...row});return{error:null}}
    if(st.op==='delete'){db.ig=db.ig.filter(r=>!st.f.every(([k,v])=>r[k]===v));return{error:null}}
    return{data:JSON.parse(JSON.stringify(db.ig.slice().sort((a,b)=>a.ref_date.localeCompare(b.ref_date)))),error:null}}
   if(t==='boha_campaigns'){
    const mt=r=>st.f.every(([k,v])=>r[k]===v);
    if(st.op==='insert'){if(db.camps.some(r=>r.month===st.row.month))return{error:{message:'dup'}};const r={id:'c'+(++seq),status:'planning',channels:[],...st.row};db.camps.push(r);return{data:r,error:null}}
    if(st.op==='update'){db.camps.filter(mt).forEach(r=>Object.assign(r,st.patch));return{data:db.camps.find(mt),error:null}}
    if(st.op==='delete'){const g=db.camps.filter(mt).map(r=>r.id);db.camps=db.camps.filter(r=>!mt(r));db.ctasks=db.ctasks.filter(r=>!g.includes(r.campaign_id));return{error:null}}
    return{data:JSON.parse(JSON.stringify(db.camps.filter(mt))),error:null}}
   if(t==='boha_campaign_tasks'){
    const mt=r=>st.f.every(([k,v])=>r[k]===v);
    if(st.op==='insert'){const r={id:'t'+(++seq),done:false,owner_id:null,due_date:null,...st.row};db.ctasks.push(r);return{data:r,error:null}}
    if(st.op==='update'){db.ctasks.filter(mt).forEach(r=>Object.assign(r,st.patch));return{error:null}}
    if(st.op==='delete'){db.ctasks=db.ctasks.filter(r=>!mt(r));return{error:null}}
    return{data:JSON.parse(JSON.stringify(db.ctasks.filter(mt))),error:null}}
   if(t==='boha_funnel_entries'){
    if(st.op==='upsert'){const r=st.rows,i=db.fun.findIndex(x=>x.unit===r.unit&&x.ref_date===r.ref_date);const row={spend:null,note:'',...r};if(i>=0){Object.assign(db.fun[i],row);return{data:db.fun[i],error:null}}const n={id:'u'+(++seq),...row};db.fun.push(n);return{data:n,error:null}}
    if(st.op==='delete'){db.fun=db.fun.filter(r=>!st.f.every(([k,v])=>r[k]===v));return{error:null}}
    return{data:JSON.parse(JSON.stringify(db.fun)),error:null}}
   if(t==='boha_campaign_ideas'){
    const mt=r=>st.f.every(([k,v])=>r[k]===v);
    if(st.op==='insert'){const r={id:'k'+(++seq),status:'open',note:'',month_hint:null,link:null,campaign_id:null,created_at:new Date().toISOString(),...st.row};db.cideas.unshift(r);return{data:r,error:null}}
    if(st.op==='update'){db.cideas.filter(mt).forEach(r=>Object.assign(r,st.patch));return{data:db.cideas.find(mt),error:null}}
    if(st.op==='delete'){db.cideas=db.cideas.filter(r=>!mt(r));return{error:null}}
    return{data:JSON.parse(JSON.stringify(db.cideas)),error:null}}
   if(t==='boha_role_modules'){return{data:[{role:'marketing',modules:['calendario','checklist','clima','funcionarios','hierarquia','manuais','marketing','mural','nps','qualidade','instagram','campanhas','compras','escalas','rotina','solicitacoes','acervo','mapas']}],error:null}}
   if(t==='boha_professor_ratings'){return{data:window.__prof||[],error:null}}
   if(t==='boha_nps_responses'){return{data:window.__nps||[],error:null}}
   if(t==='boha_shifts'){
    if(st.op==='upsert'){const rs=Array.isArray(st.rows)?st.rows:[st.rows],out=rs.map(r=>{const i=db.shifts.findIndex(x=>x.employee_id===r.employee_id&&x.work_date===r.work_date);const row={start_time:null,end_time:null,note:'',...r};if(i>=0){Object.assign(db.shifts[i],row);return db.shifts[i]}const n={id:'h'+(++seq),...row};db.shifts.push(n);return n});return{data:JSON.parse(JSON.stringify(out)),error:null}}
    if(st.op==='insert'){const rs=(Array.isArray(st.row)?st.row:[st.row]).map(r=>({id:'h'+(++seq),start_time:null,end_time:null,note:'',...r}));db.shifts.push(...rs);return{data:rs,error:null}}
    if(st.op==='delete'){db.shifts=db.shifts.filter(r=>!(st.f.every(([k,v])=>r[k]===v)&&(!st.inf||st.inf[1].includes(r[st.inf[0]]))));return{error:null}}
    let rows=db.shifts;if(st.gte)rows=rows.filter(r=>r[st.gte[0]]>=st.gte[1]);if(st.f.length)rows=rows.filter(r=>st.f.every(([k,v])=>r[k]===v));return{data:JSON.parse(JSON.stringify(rows)),error:null}}
   if(t==='boha_routines'){
    const mt=r=>st.f.every(([k,v])=>r[k]===v);
    if(st.op==='insert'){const rs=(Array.isArray(st.row)?st.row:[st.row]).map(r=>({id:'o'+(++seq),active:true,weekdays:null,unit:null,sort:0,...r}));db.routines.push(...rs);return{data:Array.isArray(st.row)?rs:rs[0],error:null}}
    if(st.op==='update'){db.routines.filter(mt).forEach(r=>Object.assign(r,st.patch));return{data:db.routines.find(mt),error:null}}
    if(st.op==='delete'){const g=db.routines.filter(mt).map(r=>r.id);db.routines=db.routines.filter(r=>!mt(r));db.rchecks=db.rchecks.filter(c=>!g.includes(c.routine_id));return{error:null}}
    return{data:JSON.parse(JSON.stringify(db.routines)),error:null}}
   if(t==='boha_mkt_requests'){db.mkt=db.mkt||(window.__mkt||[]);let rows=db.mkt.filter(r=>['marketing','admin'].includes(ROLE)||r.requester_email===ME.toLowerCase());return{data:JSON.parse(JSON.stringify(rows)),error:null}}
   if(t==='boha_mkt_comments'){db.mkc=db.mkc||(window.__mkc||[]);let rows=db.mkc.filter(c=>st.f.every(([k,v])=>c[k]===v));return{data:JSON.parse(JSON.stringify(rows)),error:null}}
   if(t==='boha_mkt_files'){db.mkf=db.mkf||(window.__mkf||[]);if(st.op==='insert'){const r={id:'f'+(++seq),created_at:new Date().toISOString(),...st.row};db.mkf.push(r);return{data:r,error:null}}let rows=db.mkf.filter(c=>st.f.every(([k,v])=>c[k]===v));return{data:JSON.parse(JSON.stringify(rows)),error:null}}
   if(t==='boha_acervo_items'){db.acv=db.acv||(window.__acv||[]);const mt=r=>st.f.every(([k,v])=>r[k]===v);
    if(st.op==='insert'){const r={id:'i'+(++seq),published:false,published_at:null,pinned:false,created_at:new Date().toISOString(),created_by:ME,...st.row};db.acv.push(r);return{data:r,error:null}}
    if(st.op==='update'){db.acv.filter(mt).forEach(r=>Object.assign(r,st.patch));return{error:null}}
    if(st.op==='delete'){const g=db.acv.filter(mt).map(r=>r.id);db.acv=db.acv.filter(r=>!mt(r));db.acf=(db.acf||[]).filter(f=>!g.includes(f.item_id));return{error:null}}
    const rows=db.acv.filter(r=>['marketing','admin'].includes(ROLE)||(r.published&&(!r.unit||!window.__unit||r.unit===window.__unit)));return{data:JSON.parse(JSON.stringify(rows)),error:null}}
   if(t==='boha_acervo_files'){db.acf=db.acf||(window.__acf||[]);db.acv=db.acv||(window.__acv||[]);const mt=r=>st.f.every(([k,v])=>r[k]===v);
    if(st.op==='insert'){const r={id:'f'+(++seq),created_at:new Date().toISOString(),...st.row};db.acf.push(r);return{data:r,error:null}}
    if(st.op==='update'){db.acf.filter(mt).forEach(r=>Object.assign(r,st.patch));return{error:null}}
    if(st.op==='delete'){db.acf=db.acf.filter(r=>!mt(r));return{error:null}}
    const ok=new Set(db.acv.filter(r=>['marketing','admin'].includes(ROLE)||(r.published&&(!r.unit||!window.__unit||r.unit===window.__unit))).map(r=>r.id));return{data:JSON.parse(JSON.stringify(db.acf.filter(f=>ok.has(f.item_id)))),error:null}}
   if(t==='boha_talent_apps'){db.tal=db.tal||(window.__tal||[]);const vis=['gerente','admin'].includes(ROLE)?db.tal.filter(r=>ROLE==='admin'||!window.__unit||r.unit===window.__unit):[];return{data:JSON.parse(JSON.stringify(vis.map(r=>({status:r.status,unit:r.unit})))),error:null}}
   if(t==='boha_mindmaps'||t==='boha_mindmap_versions'){const isV=t==='boha_mindmap_versions';db.mm=db.mm||(window.__mm||[]);db.mmv=db.mmv||(window.__mmv||[]);const arr=isV?db.mmv:db.mm;
    if(!['marketing','admin'].includes(ROLE))return{data:st.single?null:[],error:null};
    const mt=r=>st.f.every(([k,v])=>r[k]===v);
    if(st.op==='delete'){const g=arr.filter(mt).map(r=>r.id);if(isV)db.mmv=db.mmv.filter(r=>!g.includes(r.id));else{db.mm=db.mm.filter(r=>!g.includes(r.id));db.mmv=db.mmv.filter(r=>!g.includes(r.map_id))}return{error:null}}
    let rows=arr.filter(mt).map(r=>JSON.parse(JSON.stringify(r)));if(isV)rows.sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));else rows.sort((a,b)=>String(b.updated_at).localeCompare(String(a.updated_at)));
    if(st.single)return rows[0]?{data:rows[0],error:null}:{data:null,error:{message:'não encontrado'}};
    return{data:rows,error:null}}
   if(t==='boha_routine_records'){db.rrecs=db.rrecs||[];let rows=db.rrecs;if(ROLE==='recepcao')rows=rows.filter(r=>r.done_by===ME.toLowerCase());if(st.gte)rows=rows.filter(r=>r[st.gte[0]]>=st.gte[1]);return{data:JSON.parse(JSON.stringify(rows)),error:null}}
   if(t==='boha_central_posts'||t==='boha_central_replies'){db.cenP=db.cenP||(window.__cenP||[]);db.cenR=db.cenR||(window.__cenR||[]);if(!['recepcao','gerente','admin'].includes(ROLE))return{data:[],error:null};const arr=t==='boha_central_posts'?db.cenP:db.cenR,u=window.__unit;return{data:JSON.parse(JSON.stringify(arr.filter(r=>ROLE==='admin'||!u||r.unit===u))),error:null}}
   if(t==='boha_routine_notes'){db.rnotes=db.rnotes||(window.__rnotes||[]);const me=ME.toLowerCase();
    const rows=db.rnotes.filter(n=>['gerente','admin'].includes(ROLE)?(ROLE==='admin'||!window.__unit||n.unit===window.__unit):(ROLE==='recepcao'&&n.kind==='recepcao'&&n.person_email===me));return{data:JSON.parse(JSON.stringify(rows)),error:null}}
   if(t==='boha_campaign_plan'){db.plans=db.plans||(window.__plans||[]);
    if(st.op==='upsert'){const r={...st.rows};const i=db.plans.findIndex(x=>x.year===r.year);if(i>=0)db.plans[i]=r;else db.plans.push(r);return{data:r,error:null}}
    return{data:JSON.parse(JSON.stringify(db.plans)),error:null}}
   if(t==='boha_art_history'){db.art=db.art||(window.__artHist||[]);
    if(st.op==='delete'){db.art=db.art.filter(r=>!st.f.every(([k,v])=>r[k]===v));return{error:null}}
    return{data:JSON.parse(JSON.stringify(db.art)),error:null}}
   if(t==='boha_handoffs'){db.ho=db.ho||(window.__ho||[]);
    if(st.op==='upsert'){const r={id:'h'+(++seq),updated_at:new Date().toISOString(),...st.rows};const i=db.ho.findIndex(x=>x.author_email===r.author_email&&x.handoff_date===r.handoff_date);if(i>=0)db.ho[i]={...db.ho[i],...r};else db.ho.push(r);return{data:r,error:null}}
    let rows=db.ho;if(st.gte)rows=rows.filter(r=>r[st.gte[0]]>=st.gte[1]);return{data:JSON.parse(JSON.stringify(rows)),error:null}}
   if(t==='boha_routine_checks'){
    const mt=r=>st.f.every(([k,v])=>r[k]===v);
    if(st.op==='insert'){const who=ME.toLowerCase();if(db.rchecks.some(c=>c.routine_id===st.row.routine_id&&c.check_date===st.row.check_date&&c.done_by===who))return{error:{message:'duplicate'}};const r={id:'x'+(++seq),done_at:new Date().toISOString(),done_by:who,...st.row};db.rchecks.push(r);return{data:r,error:null}}
    if(st.op==='delete'){db.rchecks=db.rchecks.filter(r=>!mt(r));return{error:null}}
    let rows=db.rchecks;if(ROLE==='recepcao')rows=rows.filter(r=>r.done_by===ME.toLowerCase());if(st.gte)rows=rows.filter(r=>r[st.gte[0]]>=st.gte[1]);if(st.f.length)rows=rows.filter(mt);return{data:JSON.parse(JSON.stringify(rows)),error:null}}
   if(t==='boha_editorial_files'){
    if(st.op==='insert'){const rs=(Array.isArray(st.row)?st.row:[st.row]).map(r=>({id:'f'+(++seq),created_at:new Date().toISOString(),item_id:null,idea_id:null,...r}));db.efiles.push(...rs);return{data:rs,error:null}}
    if(st.op==='delete'){const ids=st.inf&&st.inf[0]==='id'?st.inf[1]:null;db.efiles=db.efiles.filter(r=>ids?!ids.includes(r.id):!st.f.every(([k,v])=>r[k]===v));return{error:null}}
    let rows=db.efiles;if(st.inf)rows=rows.filter(r=>st.inf[1].includes(r[st.inf[0]]));return{data:JSON.parse(JSON.stringify(rows)),error:null}}
   if(t==='boha_editorial_items'){
    if(st.op==='insert'){const r={id:'e'+(++seq),...st.row};db.ed.push(r);return{data:r,error:null}}
    if(st.op==='update'){db.ed.filter(r=>st.f.every(([k,v])=>r[k]===v)).forEach(r=>Object.assign(r,st.patch));return{data:db.ed.find(r=>st.f.every(([k,v])=>r[k]===v)),error:null}}
    if(st.op==='delete'){const gone=db.ed.filter(r=>st.f.every(([k,v])=>r[k]===v)).map(r=>r.id);db.ed=db.ed.filter(r=>!gone.includes(r.id));db.efiles=db.efiles.filter(r=>!gone.includes(r.item_id));return{error:null}}
    return{data:JSON.parse(JSON.stringify(db.ed)),error:null}}
   if(t==='boha_editorial_ideas'){
    if(st.op==='insert'){const r={id:'i'+(++seq),note:'',sent_by:'',status:'open',item_id:null,recorder_id:null,unit:null,link:null,created_at:new Date().toISOString(),...st.row};db.ideas.unshift(r);return{data:r,error:null}}
    const mt=r=>st.f.every(([k,v])=>r[k]===v);
    if(st.op==='update'){db.ideas.filter(mt).forEach(r=>Object.assign(r,st.patch));return{data:db.ideas.find(mt),error:null}}
    if(st.op==='delete'){const gone=db.ideas.filter(mt).map(r=>r.id);db.ideas=db.ideas.filter(r=>!mt(r));db.efiles=db.efiles.filter(r=>!gone.includes(r.idea_id));return{error:null}}
    return{data:JSON.parse(JSON.stringify(db.ideas)),error:null}}
   if(t==='boha_mural_slots'){
    if(st.op==='upsert'){(Array.isArray(st.rows)?st.rows:[st.rows]).forEach(r=>{const i=db.mural.findIndex(x=>x.unit===r.unit&&x.month===r.month&&x.slot===r.slot);if(i>=0)Object.assign(db.mural[i],r);else db.mural.push({id:'m'+(++seq),...r})});return{error:null}}
    return{data:JSON.parse(JSON.stringify(db.mural.filter(r=>st.f.every(([k,v])=>r[k]===v)))),error:null}}
   return{data:[],error:null}};
  const c={gte(k,v){st.gte=[k,v];return c},in(k,v){st.inf=[k,v];return c},neq(k,v){(st.neq=st.neq||[]).push([k,v]);return c},limit(){return c},maybeSingle(){return c},select(){return c},order(){return c},range(){return c},or(){return c},not(){return c},lte(){return c},eq(k,v){st.f.push([k,v]);return c},is(k,v){st.f.push([k,v,'is']);return c},single(){st.single=true;return c},
   insert(row){st.op='insert';st.row=row;return c},update(p){st.op='update';st.patch=p;return c},delete(){st.op='delete';return c},upsert(rows){st.op='upsert';st.rows=rows;return c},
   then(r,j){return Promise.resolve(run()).then(r,j)}};return c}
 return{auth:{getSession:()=>Promise.resolve({data:{session:{user:{id:'u1',email:ME}}}}),onAuthStateChange(){},signOut:()=>Promise.resolve()},
  rpc:async function(fn){return (()=>fn==='boha_employee_list'?{data:db.emps.map(e=>({...e,title:'Professor',permission_note:'',collaborators_note:'',status:'active',photo_path:null,hub_access:false})),error:null}:fn==='boha_employee_options'?{data:db.emps,error:null}:fn==='boha_me'?{data:[{name:'Matheus',role:ROLE,unit:window.__unit||null,units:window.__units||(window.__unit?[window.__unit]:[])}],error:null}:fn==='boha_access_list'?(ROLE==='admin'?{data:[{email:ME,name:'Matheus',role:'admin',unit:null,has_account:true,confirmed:true},{email:'g@x.com',name:'Vanessa',role:'gerente',unit:'ma',has_account:true,confirmed:true},{email:'r@x.com',name:'Rita',role:'recepcao',unit:null,has_account:true,confirmed:true}],error:null}:{data:null,error:{message:'x'}}):fn.startsWith('boha_mkt_')?window.__mktRpc(fn,arguments[1]):fn.startsWith('boha_central_')?window.__cenRpc(fn,arguments[1]):fn.startsWith('boha_acervo_')?window.__acvRpc(fn,arguments[1]):fn.startsWith('boha_talent_')?window.__talRpc(fn,arguments[1]):fn.startsWith('boha_mm_')?window.__mmRpc(fn,arguments[1]):(fn==='boha_rnote_add'||fn==='boha_rnote_delete'||fn==='boha_reception_remove'||fn==='boha_routine_answer'||fn==='boha_routine_record_delete'||fn==='boha_rnote_task_add')?window.__rotRpc(fn,arguments[1]):fn==='boha_art_quota'?{data:[{used:window.__artUsed||0,lim:5}],error:null}:fn==='boha_art_finish'?(()=>{const r=(db.art||[]).find(x=>x.id===arguments[1].p_id);if(r){r.final_path='uid1/'+r.id+'.png';r.status='ok'}return{error:r?null:{message:'x'}}})():fn==='boha_reception_team'?{data:window.__team||[],error:null}:fn==='boha_routine_people'?{data:(window.__team||[]).map(p=>({role:'recepcao',fns:['recepcao'],...p})),error:null}:fn==='boha_my_functions'?{data:window.__myfns||[],error:null}:fn==='boha_reception_template_apply'?(window.__tpl=(window.__tpl||0)+1,{data:0,error:null}):fn==='boha_access_set_units'?(db.calls.push(['set_units',arguments[1]]),{data:null,error:null}):fn==='boha_access_set_unit'?(window.__setunit=window.__setunit||[],window.__setunit.push(arguments[1]),{error:null}):fn==='boha_access_save'?(window.__saves=window.__saves||[],window.__saves.push(arguments[1]),{error:null}):{error:null})()},
  storage:{from(){return{upload:async(p,b)=>{db.files[p]=b.size;(db.upl=db.upl||[]).push([p,b.size,b.type]);return{error:null}},download:async(p)=>{(db.dl=db.dl||[]).push(p);const bin=atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return{data:new Blob([u],{type:'image/png'}),error:null}},remove:async(ps)=>{ps.forEach(p=>delete db.files[p]);return{error:null}},list:async(f)=>({data:Object.keys(db.files).filter(k=>k.startsWith(f+'/')).map(k=>({name:k.slice(f.length+1)})),error:null}),createSignedUrl:async(p,sec,o)=>({data:{signedUrl:(window.__img||'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')+(o&&o.download?'#dl='+encodeURIComponent(o.download):'')},error:null}),createSignedUrls:async(ps)=>({data:ps.map(p=>({path:p,signedUrl:(window.__imgmap&&window.__imgmap[p])||window.__img||'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='}))})}}},
  functions:{invoke:async(name,{body})=>{
    if(window.__artFail)return{data:null,error:{context:{json:async()=>window.__artFail}}};
    window.__artUsed=(window.__artUsed||0)+1;
    if(window.__artUsed>5){window.__artUsed=5;return{data:null,error:{context:{json:async()=>({error:'Você já usou as 5 artes de hoje. O limite volta amanhã.',quota:{used:5,lim:5}})}}}}
    const land=body.format!=='9x16',W=land?1536:1024,H=land?1024:1536,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#2a2a2a');g.addColorStop(.5,'#161616');g.addColorStop(1,'#0c0c0c');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.strokeStyle='#fff000';x.lineWidth=14;x.beginPath();x.moveTo(W*.1,H*.75);x.lineTo(W*.9,H*.3);x.stroke();x.fillStyle='#555';x.beginPath();x.arc(W*.62,H*.36,Math.min(W,H)*.2,0,7);x.fill();
    const b64=window.__artReal||c.toDataURL('image/jpeg',.8).split(',')[1];
    const parts=body.text.match(/[^.!?]+[.!?]?/g).map(t=>t.trim()).filter(Boolean);
    const layout=window.__artLayout||{headline:parts[0],support:parts.slice(1).join(' '),cta:'',highlight:(parts[0].split(' ')[0]||''),zone:'bottom',family:2,with_person:body.person==='no'?false:true,person_reason:body.person==='auto'?'Oferta de matrículas: uma pessoa treinando reforça energia.':'Conforme a sua escolha.'};
    const id='art'+(++seq);(db.art=db.art||[]).unshift({id,format:body.format,objective:body.objective,input_text:body.text,unit:body.unit||null,final_path:null,status:'pending',created_at:new Date().toISOString(),expires_at:new Date(Date.now()+30*864e5).toISOString(),created_by_name:'Matheus'});
    (window.__artCalls=window.__artCalls||[]).push(body);
    return{data:{id,image_b64:b64,mime:'image/jpeg',layout,quota:{used:window.__artUsed,lim:5}},error:null}}},
  from:q}}};`;
