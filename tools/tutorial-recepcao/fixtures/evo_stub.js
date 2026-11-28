const fs=require('fs');
const d=JSON.parse(fs.readFileSync('/tmp/claude-0/-home-user-boha-fitness/697b5815-2f08-5d51-b1b5-a7cf0d737bf6/scratchpad/evo-zip/boha_evo_dados.json','utf8'));
const dbRows=d.rows.map(r=>{const {u,p,d:dd,q,...data}=r;return {unit:u,period:p,ref_date:dd,status:q,data}});
exports.raw=d;
exports.init=`window.__evo=${JSON.stringify(dbRows)};window.__up=[];window.__tasks=window.__tasks||[];
window.bohaCtx={profile:{email:'matheuss0075535@gmail.com',name:'Matheus',role:'admin'},toast(){},client:{from(t){
 const st={t,op:'select',filters:[]};
 const run=()=>{ if(t==='boha_evo'){ if(st.op==='upsert'){st.rows.forEach(r=>{const i=window.__evo.findIndex(x=>x.unit===r.unit&&x.period===r.period);if(i>=0)window.__evo[i]=r;else window.__evo.push(r)});window.__up.push(st.rows);return{data:null,error:null}} return{data:[...window.__evo].sort((a,b)=>a.period<b.period?-1:1),error:null}}
  return{data:[],error:null}};
 const c={select(){return c},order(){return c},eq(a,b){st.filters.push([a,b]);return c},upsert(rows){st.op='upsert';st.rows=rows;return c},then(r,j){return Promise.resolve(run()).then(r,j)}};return c}}};`;
