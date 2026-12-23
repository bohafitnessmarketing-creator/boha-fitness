/* Funções comuns dos módulos Relatório diário, Central de relatórios, Agendamentos e Central de agendamentos */
(function(){
'use strict';
let CTX=null;try{CTX=(window.parent!==window&&window.parent.bohaCtx)||window.bohaCtx||null}catch{CTX=null}
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TZ='America/Sao_Paulo';
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:TZ}).format(new Date());
const addDays=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*864e5).toISOString().slice(0,10);
const dowOf=d=>new Date(d+'T12:00:00Z').getUTCDay();
const dm=d=>d.slice(8,10)+'/'+d.slice(5,7);
const dmy=d=>dm(d)+'/'+d.slice(0,4);
const MNAME=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const WD=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
const WDS=['dom','seg','ter','qua','qui','sex','sáb'];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const UNITS={cb:'Casa Branca',te:'Santa Tereza',ma:'Macedônia'};
const PALETTE=['#3987e5','#d95926','#199e70','#c25bd9','#d9a400','#e0527a','#17a8b8','#8a7ae0','#6fae2f','#e8743b'];
const hash=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const first=n=>String(n||'').trim().split(/\s+/)[0]||'';
function myUnits(){
 const p=CTX&&CTX.profile;if(!p)return [];
 const l=(p.units&&p.units.length?p.units:(p.unit?[p.unit]:[]));
 return l.length?l.filter(u=>UNITS[u]):Object.keys(UNITS);
}
// etiqueta de uma pessoa (a definida por ela, ou o primeiro nome com uma cor fixa)
const tagOf=p=>({label:(p&&p.label)||first(p&&p.name)||'—',color:(p&&p.color)||PALETTE[hash((p&&p.email)||'')%PALETTE.length]});
const tagHTML=(p,dim)=>{const t=tagOf(p);return `<span class="tag${dim?' dim':''}" style="--c:${esc(t.color)}">${esc(t.label)}</span>`};
let toastT;
function toast(t){const e=$('toast');if(!e)return;e.textContent=t;e.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('show'),3200)}
const parseInt0=s=>{s=String(s).replace(/[.\s]/g,'').trim();if(s==='')return null;return /^\d{1,4}$/.test(s)?Number(s):NaN};
const digits=s=>String(s||'').replace(/\D/g,'');
const waLink=ph=>{const d=digits(ph);if(d.length<8)return '';return 'https://wa.me/'+(d.length<=11?'55'+d:d)};
async function team(unit){
 const {data,error}=await CTX.client.rpc('boha_ag_team',{p_unit:unit});if(error)throw error;
 return (data||[]).map(r=>({email:r.email,name:r.name,role:r.role,label:r.label,color:r.color}));
}
// janela de datas: dia, semana (seg a dom) ou mês
function range(kind,d){
 if(kind==='day')return {a:d,b:d};
 if(kind==='week'){const w=(dowOf(d)+6)%7,a=addDays(d,-w);return {a,b:addDays(a,6)}}
 const a=d.slice(0,8)+'01',y=+d.slice(0,4),m=+d.slice(5,7),last=new Date(Date.UTC(y,m,0)).getUTCDate();return {a,b:d.slice(0,8)+String(last).padStart(2,'0')};
}
function shift(kind,d,n){
 if(kind==='day')return addDays(d,n);if(kind==='week')return addDays(d,7*n);
 const y=+d.slice(0,4),m=+d.slice(5,7)-1+n,dt=new Date(Date.UTC(y,m,1));return dt.toISOString().slice(0,8)+'01';
}
function rangeLabel(kind,d){
 const r=range(kind,d);
 if(kind==='day')return cap(WD[dowOf(d)])+', '+dm(d)+(d===today()?' · hoje':'');
 if(kind==='week')return 'Semana '+dm(r.a)+' a '+dm(r.b);
 return cap(MNAME[+d.slice(5,7)-1])+' de '+d.slice(0,4);
}
// tag editor (compartilhado)
function tagDialog(){
 if($('tagDlg'))return;
 const d=document.createElement('dialog');d.id='tagDlg';
 d.innerHTML=`<form class="fm" id="tagForm" novalidate><h2 class="display">Minha etiqueta</h2><p class="help">É o seu nome curto e a sua cor. Aparece nos seus registros e nos seus agendamentos, para todo mundo da unidade saber quem fez.</p>
 <div class="row"><label class="full">Nome na etiqueta<small>Até 20 letras</small><input class="inp" id="tg_label" maxlength="20" autocomplete="off"></label></div>
 <div class="row"><label class="full">Cor<div class="pal" id="tg_pal"></div></label></div>
 <p class="help">Prévia: <span id="tg_prev"></span></p><p class="err" id="tg_err" role="alert"></p>
 <div class="foot"><span></span><span style="display:flex;gap:8px"><button type="button" class="btn-g" id="tg_cancel">Cancelar</button><button type="submit" class="btn-y">Salvar etiqueta</button></span></div></form>`;
 document.body.appendChild(d);
}
function editTag(me,done){
 tagDialog();const d=$('tagDlg'),t=tagOf(me);let color=t.color;
 $('tg_label').value=t.label;$('tg_err').textContent='';
 const paint=()=>{$('tg_pal').innerHTML=PALETTE.map(c=>`<button type="button" style="--c:${c}" data-c="${c}" aria-pressed="${c.toLowerCase()===color.toLowerCase()}" aria-label="Cor ${c}"></button>`).join('');$('tg_prev').innerHTML=`<span class="tag" style="--c:${esc(color)}">${esc($('tg_label').value.trim()||'—')}</span>`};
 paint();
 $('tg_label').oninput=paint;
 $('tg_pal').onclick=e=>{const b=e.target.closest('[data-c]');if(b){color=b.dataset.c;paint()}};
 $('tg_cancel').onclick=()=>d.close();
 $('tagForm').onsubmit=async e=>{e.preventDefault();const l=$('tg_label').value.trim();if(!l)return $('tg_err').textContent='Escreva o nome da etiqueta.';
  const {error}=await CTX.client.rpc('boha_ag_tag_save',{p_label:l,p_color:color});
  if(error)return $('tg_err').textContent='Não foi possível salvar a etiqueta.';
  d.close();toast('Etiqueta salva.');done&&done()};
 d.showModal();setTimeout(()=>$('tg_label').focus(),30);
}
const ORIGINS={whatsapp:'WhatsApp',instagram:'Instagram',facebook:'Facebook',google:'Google',site:'Site',indicacao:'Indicação',passando_na_frente:'Passando na frente',wellhub_totalpass:'Wellhub/TotalPass',outro:'Outro'};
const FUNNEL={novo:['Novo',''],em_contato:['Em contato','y'],agendado:['Agendado','y'],compareceu:['Compareceu','g'],proposta:['Proposta','y'],matriculado:['Matriculado','g'],perdido:['Perdido','r']};
const LOST={preco:'Preço',distancia:'Distância',horario:'Horário',foi_para_concorrente:'Foi para concorrente',sem_resposta:'Sem resposta',outro:'Outro'};
const CHANNELS={whatsapp:'WhatsApp',ligacao:'Ligação',presencial:'Presencial',instagram:'Instagram',email:'E-mail',outro:'Outro'};
const OUTCOMES={respondeu:'Respondeu',sem_resposta:'Sem resposta',pediu_retorno:'Pediu retorno',agendou:'Agendou',compareceu:'Compareceu',proposta_enviada:'Proposta enviada',matriculou:'Matriculou',perdeu_interesse:'Perdeu o interesse'};
const opts=(m,sel,blank)=> (blank?`<option value="">${blank}</option>`:'')+Object.entries(m).map(([k,v])=>`<option value="${k}"${k===sel?' selected':''}>${esc(Array.isArray(v)?v[0]:v)}</option>`).join('');
const fuDay=ts=>ts?new Intl.DateTimeFormat('en-CA',{timeZone:TZ}).format(new Date(ts)):'';
window.RD={CTX,$,esc,TZ,today,addDays,dowOf,dm,dmy,MNAME,WD,WDS,cap,UNITS,PALETTE,first,myUnits,tagOf,tagHTML,toast,parseInt0,digits,waLink,team,range,shift,rangeLabel,editTag,ORIGINS,FUNNEL,LOST,CHANNELS,OUTCOMES,opts,fuDay};
})();
