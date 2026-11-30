/* Tutorial interativo da Boha: destaca uma área da tela e explica, passo a passo.
   Roda na tela inicial (equipe.html) e dentro de cada módulo (iframe). Os passos ficam em tour-steps.js.
   Quem já viu cada tutorial fica guardado no banco (boha_tour_seen) e, se falhar, no navegador. */
(function(){
'use strict';
var TOP=window.parent===window;
var HUBWIN=null;try{HUBWIN=TOP?window:(window.parent.BohaTour?window.parent:null)}catch(e){HUBWIN=null}
var LSK='boha_tour:';

/* ---------- memória de quem já viu ---------- */
var Store={map:{},uid:null,client:null,ready:Promise.resolve(),
 load:function(client,uid){
  this.client=client;this.uid=uid;this.map={};
  try{var raw=localStorage.getItem(LSK+uid);if(raw)this.map=JSON.parse(raw)||{}}catch(e){}
  var self=this;
  this.ready=(async function(){
   try{var r=await client.from('boha_tour_seen').select('tour,version');
    if(r&&!r.error&&Array.isArray(r.data)){r.data.forEach(function(x){self.map[x.tour]=Math.max(self.map[x.tour]||0,x.version||1)});self.save()}
   }catch(e){}
  })();
  return this.ready;
 },
 save:function(){try{localStorage.setItem(LSK+this.uid,JSON.stringify(this.map))}catch(e){}},
 has:function(id,v){return (this.map[id]||0)>=v},
 mark:async function(id,v){
  this.map[id]=v;this.save();
  try{if(this.client)await this.client.from('boha_tour_seen').upsert({user_id:this.uid,tour:id,version:v,seen_at:new Date().toISOString()},{onConflict:'user_id,tour'})}catch(e){}
 }};
function store(){try{return TOP?Store:(window.parent.BohaTour&&window.parent.BohaTour.Store)||Store}catch(e){return Store}}
function ctx(){try{return (window.parent!==window&&window.parent.bohaCtx)||window.bohaCtx||null}catch(e){return null}}
function role(){var c=ctx();return c&&c.profile?c.profile.role:null}

/* ---------- visual ---------- */
var CSS=''
+'#bt-root{position:fixed;inset:0;z-index:2147483000;pointer-events:none;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;-webkit-font-smoothing:antialiased}'
+'#bt-root *{box-sizing:border-box}'
+'.bt-b{position:fixed;background:transparent;pointer-events:auto}'
+'.bt-spot{position:fixed;border-radius:14px;pointer-events:none;box-shadow:0 0 0 9999px rgba(4,4,4,.78);outline:3px solid #fff000;outline-offset:3px;transition:left .28s ease,top .28s ease,width .28s ease,height .28s ease,opacity .2s}'
+'.bt-spot.pulse::after{content:"";position:absolute;inset:-9px;border-radius:18px;border:2px solid rgba(255,240,0,.55);animation:btp 1.4s ease-out infinite}'
+'@keyframes btp{0%{transform:scale(.97);opacity:.9}100%{transform:scale(1.06);opacity:0}}'
+'.bt-dim{position:fixed;inset:0;background:rgba(4,4,4,.78)}'
+'.bt-card{pointer-events:auto;position:fixed;width:340px;max-width:calc(100vw - 24px);background:#141414;color:#f2f2f2;border:1px solid #3a3a3a;border-radius:16px;padding:16px 18px 14px;box-shadow:0 24px 70px rgba(0,0,0,.65);transition:left .28s ease,top .28s ease,opacity .2s}'
+'.bt-eyebrow{display:flex;align-items:center;gap:10px;margin:0 0 6px;color:#fff000;font-size:11.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase}'
+'.bt-eyebrow::before{content:"";width:18px;height:2px;background:#fff000}'
+'.bt-title{margin:0 0 6px;font-family:Anton,Impact,sans-serif;font-weight:400;font-size:25px;line-height:1.05;text-transform:uppercase;letter-spacing:.3px}'
+'.bt-text{margin:0;color:#c9c9c9;font-size:14.5px;line-height:1.5}'
+'.bt-hint{margin:10px 0 0;padding:8px 10px;border-radius:10px;background:rgba(255,240,0,.08);border:1px solid rgba(255,240,0,.35);color:#fff000;font-size:13px;font-weight:700}'
+'.bt-dots{display:flex;gap:5px;margin:12px 0 0}.bt-dots i{height:5px;flex:1;border-radius:3px;background:#2d2d2d}.bt-dots i.on{background:#fff000}.bt-dots i.done{background:#7a7500}'
+'.bt-act{display:flex;align-items:center;gap:8px;margin-top:12px}.bt-act .sp{flex:1}'
+'.bt-btn{font:inherit;font-size:14px;font-weight:800;border-radius:10px;padding:9px 16px;border:1px solid #3a3a3a;background:transparent;color:#f2f2f2;cursor:pointer;white-space:nowrap}'
+'.bt-btn:hover{border-color:#fff000;color:#fff000}'
+'.bt-btn.y{background:#fff000;border-color:#fff000;color:#111}.bt-btn.y:hover{color:#111;filter:brightness(1.06)}'
+'.bt-btn.bt-skip{border-color:transparent;color:#9b9b9b;font-weight:600;padding:9px 6px}.bt-btn.bt-skip:hover{color:#f2f2f2;border-color:transparent}'
+'.bt-btn:focus-visible{outline:2px solid #fff000;outline-offset:2px}'
+'@media (max-width:520px){.bt-card{left:12px!important;right:12px;width:auto;top:auto!important;bottom:12px}.bt-title{font-size:22px}}'
+'@media (prefers-reduced-motion:reduce){.bt-spot,.bt-card{transition:none}.bt-spot.pulse::after{animation:none}}';

function addCss(){if(document.getElementById('bt-css'))return;var s=document.createElement('style');s.id='bt-css';s.textContent=CSS;document.head.appendChild(s)}
function visible(el){if(!el||!el.getBoundingClientRect)return false;var r=el.getBoundingClientRect();if(r.width<2||r.height<2)return false;var cs=getComputedStyle(el);return cs.visibility!=='hidden'&&cs.display!=='none'}
function resolve(sel){try{var e=typeof sel==='function'?sel():(sel?document.querySelector(sel):null);return e&&visible(e)?e:null}catch(err){return null}}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
async function waitFor(sel,ms){var t0=Date.now();for(;;){var e=resolve(sel);if(e)return e;if(Date.now()-t0>ms)return null;await sleep(150)}}

/* ---------- execução ---------- */
var RUN=null;
function stop(){
 if(!RUN)return;var Rn=RUN;
 if(!Rn.finished&&Rn.i>=Rn.steps.length-1&&Rn.i>=0){Rn.finished=true;try{store().mark(Rn.id,Rn.def.version||1)}catch(e){}}
 try{Rn.steps.forEach(function(s){if(s._shown&&s.cleanup){try{s.cleanup()}catch(e){}}})}catch(e){}
 RUN.dead=true;cancelAnimationFrame(RUN.raf);document.removeEventListener('keydown',RUN.key,true);window.removeEventListener('resize',RUN.onResize);
 if(RUN.clickOff)RUN.clickOff();var r=document.getElementById('bt-root');if(r)r.remove();RUN=null;
}
async function run(id,opts){
 opts=opts||{};var defs=window.BOHA_TOURS||{};var def=defs[id];if(!def)return false;
 if(RUN)stop();
 var me=role();
 var raw=typeof def.steps==='function'?def.steps(me):(def.steps||[]);var steps=raw.filter(function(s){return !s.roles||s.roles.indexOf(me)>=0}).filter(function(s){return !s.skipRoles||s.skipRoles.indexOf(me)<0});
 if(opts.touch===false)steps=steps.filter(function(s){return !s.desktopOnly});
 var coarse=false;try{coarse=window.matchMedia('(hover:none) and (pointer:coarse)').matches}catch(e){}
 if(coarse)steps=steps.filter(function(s){return !s.desktopOnly});
 if(!steps.length)return false;
 addCss();
 var root=document.createElement('div');root.id='bt-root';root.setAttribute('role','presentation');
 root.innerHTML='<div class="bt-dim" hidden></div><div class="bt-b" data-s="t"></div><div class="bt-b" data-s="b"></div><div class="bt-b" data-s="l"></div><div class="bt-b" data-s="r"></div><div class="bt-b" data-s="c"></div><div class="bt-spot"></div>'
  +'<div class="bt-card" role="dialog" aria-modal="true" aria-live="polite"><p class="bt-eyebrow"></p><h3 class="bt-title"></h3><p class="bt-text"></p><p class="bt-hint" hidden></p><div class="bt-dots"></div><div class="bt-act"><button type="button" class="bt-btn bt-skip">Pular tutorial</button><span class="sp"></span><button type="button" class="bt-btn bt-prev">Voltar</button><button type="button" class="bt-btn y bt-next">Próximo</button></div></div>';
 root.style.visibility='hidden';document.body.appendChild(root);
 var R={dead:false,i:-1,el:null,steps:steps,id:id,def:def,raf:0,finished:false,history:[]};RUN=R;
 var q=function(s){return root.querySelector(s)};
 var spot=q('.bt-spot'),dim=q('.bt-dim'),card=q('.bt-card'),bl={t:q('[data-s=t]'),b:q('[data-s=b]'),l:q('[data-s=l]'),r:q('[data-s=r]'),c:q('[data-s=c]')};
 var done=async function(){if(R.finished)return;R.finished=true;await store().mark(id,def.version||1);stop();if(opts.onEnd)opts.onEnd()};
 R.key=function(e){
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();done()}
  else if(e.key==='ArrowRight'||e.key==='Enter'){if(e.key==='Enter'&&document.activeElement&&document.activeElement.tagName==='BUTTON')return;e.preventDefault();e.stopPropagation();nextStep()}
  else if(e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();go(-1)}
 };
 document.addEventListener('keydown',R.key,true);
 R.onResize=function(){place()};window.addEventListener('resize',R.onResize);
 q('.bt-skip').onclick=function(){done()};
 q('.bt-prev').onclick=function(){go(-1)};
 function nextStep(){var s=steps[R.i];if(s&&s.wait==='click'&&R.el){R.el.click();return}go(1)}
 q('.bt-next').onclick=nextStep;

 function place(){
  if(R.dead)return;var el=R.el,vw=window.innerWidth,vh=window.innerHeight,s=steps[R.i];if(!s)return;
  var cw=card.offsetWidth,ch=card.offsetHeight;
  if(!el){ // passo sem alvo: tela escurecida e cartão no centro
   spot.style.opacity=0;dim.hidden=false;Object.keys(bl).forEach(function(k){var b=bl[k];b.style.cssText='left:0;top:0;width:'+(k==='c'?'100vw':'0')+';height:'+(k==='c'?'100vh':'0')});
   card.style.left=Math.max(12,(vw-cw)/2)+'px';card.style.top=Math.max(12,(vh-ch)/2)+'px';return;
  }
  dim.hidden=true;spot.style.opacity=1;
  var r=el.getBoundingClientRect(),pad=s.pad==null?6:s.pad;
  var x=Math.max(0,r.left-pad),y=Math.max(0,r.top-pad),x2=Math.min(vw,r.right+pad),y2=Math.min(vh,r.bottom+pad);
  var w=Math.max(0,x2-x),h=Math.max(0,y2-y);
  spot.style.left=x+'px';spot.style.top=y+'px';spot.style.width=w+'px';spot.style.height=h+'px';
  var click=s.wait==='click';
  bl.t.style.cssText='left:0;top:0;width:100vw;height:'+y+'px';
  bl.b.style.cssText='left:0;top:'+y2+'px;width:100vw;height:'+Math.max(0,vh-y2)+'px';
  bl.l.style.cssText='left:0;top:'+y+'px;width:'+x+'px;height:'+h+'px';
  bl.r.style.cssText='left:'+x2+'px;top:'+y+'px;width:'+Math.max(0,vw-x2)+'px;height:'+h+'px';
  bl.c.style.cssText=click?'left:0;top:0;width:0;height:0':'left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';
  spot.classList.toggle('pulse',click);
  // posição do cartão
  var gap=14,pos=s.pos||'auto',cand=[],fitsB=y2+gap+ch<=vh-8,fitsT=y-gap-ch>=8,fitsR=x2+gap+cw<=vw-8,fitsL=x-gap-cw>=8;
  var tall=h>vh*.62;
  var cx=Math.min(Math.max(12,x+w/2-cw/2),vw-cw-12),cy=Math.min(Math.max(12,y+h/2-ch/2),vh-ch-12);
  var pp=null;
  var tryP=function(p){if(pp)return;if(p==='bottom'&&fitsB)pp=[cx,y2+gap];else if(p==='top'&&fitsT)pp=[cx,y-gap-ch];else if(p==='right'&&fitsR)pp=[x2+gap,cy];else if(p==='left'&&fitsL)pp=[x-gap-cw,cy]};
  if(!tall){if(pos!=='auto')tryP(pos);['bottom','top','right','left'].forEach(tryP)}
  if(!pp)pp=[Math.max(12,(vw-cw)/2),vh-ch-14]; // alvo muito grande: cartão fixo embaixo
  card.style.left=pp[0]+'px';card.style.top=pp[1]+'px';
 }
 function loop(){if(R.dead)return;if(R.el){if(!visible(R.el)){R.el=null;}place()}R.raf=requestAnimationFrame(loop)}
 async function show(i,dir){
  var s=steps[i];R.i=i;R.el=null;if(R.clickOff){R.clickOff();R.clickOff=null}
  var el=null;
  if(s.sel){el=await waitFor(s.sel,s.waitMs||(i===0?7000:(s.late?1600:3200)));if(R.dead)return;
   if(!el){ // alvo não existe nesta tela: pula o passo
    var ni=i+dir;if(ni<0||ni>=steps.length){if(dir>0)return done();return show(0,1)}
    return show(ni,dir)}
   try{var rr=el.getBoundingClientRect();if(rr.top<60||rr.bottom>window.innerHeight-60){el.scrollIntoView({block:'center',behavior:'smooth'});await sleep(380)}}catch(e){}
  }
  if(R.dead)return;R.el=el;s._shown=true;
  try{var host=(el&&el.closest&&el.closest('dialog'))||document.body;if(root.parentNode!==host)host.appendChild(root)}catch(e){}
  var vis=steps.map(function(_,k){return k});
  q('.bt-eyebrow').textContent=(s.eyebrow||('Passo '+(i+1)+' de '+steps.length));
  q('.bt-title').textContent=s.title||'';
  q('.bt-text').textContent=typeof s.text==='function'?s.text():(s.text||'');
  var hint=q('.bt-hint');if(s.wait==='click'){hint.hidden=false;hint.textContent=s.hint||'Clique no item destacado para continuar.'}else hint.hidden=true;
  q('.bt-dots').innerHTML=vis.map(function(k){return '<i class="'+(k===i?'on':k<i?'done':'')+'"></i>'}).join('');
  q('.bt-prev').hidden=i===0;
  var last=i===steps.length-1;q('.bt-next').textContent=last?(s.last||'Concluir'):'Próximo';
  q('.bt-skip').hidden=last;
  root.style.visibility='visible';place();
  if(s.wait==='click'&&el){
   var h=function(){R.clickOff&&R.clickOff();R.clickOff=null;setTimeout(function(){if(!R.dead&&R.i===i)go(1)},450)};
   el.addEventListener('click',h,true);R.clickOff=function(){el.removeEventListener('click',h,true)};
  }
  try{q('.bt-next').focus({preventScroll:true})}catch(e){}
 }
 async function go(d){
  if(R.dead)return;var n=R.i+d;
  if(n>=steps.length)return done();
  if(n<0)n=0;
  await show(n,d||1);
 }
 R.raf=requestAnimationFrame(loop);
 // espera o primeiro alvo e tira os passos cujo alvo não existe nesta tela (a contagem fica certa)
 if(steps[0].sel){var f0=await waitFor(steps[0].sel,steps[0].waitMs||7000);if(R.dead)return false;if(!f0){stop();return false}}
 R.steps=steps=steps.filter(function(s,k){return k===0||!s.sel||s.late||resolve(s.sel)});
 await show(0,1);
 return true;
}

/* ---------- início automático e manual ---------- */
function moduleId(){var m=location.pathname.match(/\/sistema\/([a-z0-9-]+)\.html/i);return m?m[1].toLowerCase():null}
function previewing(){var c=ctx();try{return !!(c&&c.previewing&&c.previewing())}catch(e){return false}}
async function autoStart(id){
 try{
  var defs=window.BOHA_TOURS||{},def=defs[id];if(!def)return;
  var st=store();await st.ready;
  if(previewing())return;
  if(st.has(id,def.version||1))return;
  // não atropela um aviso ou janela aberta: espera o primeiro alvo aparecer
  await sleep(500);
  await run(id);
 }catch(e){}
}
var API={Store:Store,run:run,stop:stop,autoStart:autoStart,
 has:function(id){return !!(window.BOHA_TOURS&&window.BOHA_TOURS[id])},
 startHere:function(){var id=moduleId();if(!id||!API.has(id))return false;run(id);return true},
 active:function(){return !!RUN}};
window.BohaTour=API;

if(!TOP){
 var id=moduleId();
 if(id&&window.BOHA_TOURS&&window.BOHA_TOURS[id]){
  var go=function(){autoStart(id)};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
 }
}
})();
