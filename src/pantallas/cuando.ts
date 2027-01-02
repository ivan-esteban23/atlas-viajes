import { AMB } from '../animaciones/ambiente';
import { MAN } from '../datos/paises';
import { RNOM } from '../nucleo/apariencia';
import { getG, ph } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { D, PL, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MCH, MES, mesesDe } from '../nucleo/meses';
import { go } from '../nucleo/navegacion';
import { acord, guiaFila, ic, lk } from '../nucleo/piezas';
import { clean, norm } from '../nucleo/texto';
import { openConf } from './confirmar';
import { renderExplore } from './explorar';
import { openSheet } from './ficha';

/* guía de llegada en los otros idiomas: sirve con cualquier pasaporte (la versión en español está hecha para el chileno) */
export const LLO={
  p:(...a)=>h('p',null,...a),
  enchufe(t){const m=/^Tipo ([A-Z/]+)( · [^.]*)/.exec(t);return[m&&LLO.p(h('b',null,'Tipo '+m[1]),h('span',{'data-nt':true},m[2])),LLO.p('Revisa que tu cargador diga 100–240 V y lleva un adaptador si tu enchufe es distinto.')]},
  sim(t){const L=[...t.matchAll(/(\d+ días ilimitado|[\d,]+ GB, \d+ días): ([^(]+?) \(≈/g)].map(m=>h('li',null,m[1]+': '+m[2].replace(/(\d),(\d)$/,'$1.$20').replace(/(\d),(\d\d)$/,'$1.$2'))),r=/Red: ([^.]+)\./.exec(t);
    return[L.length&&LLO.p(h('b',null,'eSIM, precio referencial')),L.length&&h('ul',null,...L),L.length&&r&&LLO.p('Red: '+r[1]),LLO.p('Con las apps Airalo o Saily compras el plan del país y se activa al llegar. Revisa antes que tu celular admita eSIM y esté liberado. Los precios cambian: confirma en la app.')]},
  salud(t,c){const k='salud:'+c;if(IDM.x(k))return[LLO.p(document.createTextNode(IDM.x(k)))];const d=h('div');d.innerHTML=MCH(clean(t.replace(/; Chile no figura/g,'')));return[d]},
  llegada(g){
    const c=S.c,N={enchufe:LLO.enchufe,sim:LLO.sim,salud:LLO.salud};
    $('llegOut').replaceChildren(...LLN.filter(([k])=>k==='visa'||N[k]&&g[k]&&g[k].t).map(([k,l])=>{
      const s=g[k]||{},A=k==='visa'?[LLO.p('Depende de tu pasaporte: confirma la visa y los formularios de entrada en el sitio oficial de inmigración o en la embajada del destino antes de comprar pasajes.')]:N[k](s.t,c);
      const F=k==='visa'?[]:(s.f||[]).filter(f=>f.c!==false).concat(s.rev||[]).filter(f=>f.u&&/^https:/.test(f.u));
      return h('article',{class:'box lleg'},h('div',{class:'lh'},ic(k),h('h3',null,l)),h('div',{class:'lt lto'},...A.filter(Boolean)),F.length?h('details',null,h('summary',null,'Fuentes'),h('ul',null,...F.map(f=>h('li',null,lk(f.u,f.n.replace(/ de ([A-Z]{2}) \(/,(m,x)=>' de '+(IDM.es[x]||x)+' ('),),f.d?' ('+f.d+')':'')))):null)}))},
  async antes(s){
    const c=S.c,t=IDM.x('tips:'+c);$('antesT').style.display=t?'':'none';
    if(t){$('antesT').textContent='Antes de viajar a '+D.meta.name;$('antesOut').replaceChildren(acord('Consejos para la llegada',h('ul',null,...t.split('¶').map(x=>h('li',{'data-nt':true},document.createTextNode(x))/* ya traducido: sin cambiar los meses */)),1))}
    let G=D.req&&D.guias;if(!G){try{if(!RCACHE[s]){const r=await fetch('data/R-'+s+'.json');if(!r.ok)throw 0;RCACHE[s]=await r.json()}G=RCACHE[s].guias}catch(e){G=[]}}
    if(S.c===c)$('guiaOut').replaceChildren(...(G||[]).map(guiaFila))}
};

/* ruta */

/* comer */

/* dormir */

/* cuando */
export const RCACHE={},RSLUG=r=>({'Asia':'asia','Norteamérica':'norteamerica','Oceanía':'oceania','África':'africa','Centroamérica':'centroamerica','Caribe':'caribe','Sudamérica':'sudamerica'})[r]||'europa';

export function verEst(k){S.est=S.estT=k;S.grupo='';S.q='';$('q').value='';renderExplore();go('explorar')}

export async function renderAntes(){
  const m=MAN.find(x=>x.code===S.c),s=RSLUG(m&&m.reg),c0=S.c;
  $('antesT').textContent='Antes de viajar por '+RNOM[s];$('antesOut').replaceChildren();$('guiaOut').replaceChildren();$('antesT').style.display='';if(IDM.l!=='es')return LLO.antes(s);
  if(D.req){$('antesT').textContent='Antes de viajar a '+D.meta.name;$('antesOut').replaceChildren(acord(D.req.t,h('ul',null,...D.req.l.map(x=>h('li',null,x))),1));$('guiaOut').replaceChildren(...(D.guias||[]).map(guiaFila));return}
  try{if(!RCACHE[s]){const r=await fetch('data/R-'+s+'.json');if(!r.ok)throw 0;RCACHE[s]=await r.json()}}catch(e){$('antesOut').replaceChildren(h('div',{class:'empty'},'No se pudo cargar esta parte.'));return}
  if(S.c!==c0)return;
  const nm=norm(D.meta.name),mio=t=>norm(t).includes(nm),otro=t=>!mio(t)&&MAN.some(x=>x.name.length>3&&norm(t).includes(norm(x.name)));
  const A=RCACHE[s].antes.map(([t,b])=>[t,b,mio(t)?0:otro(t)?2:1]).sort((a,b)=>a[2]-b[2]);
  $('antesOut').replaceChildren(...A.map(([t,b,o])=>{const x=h('div');x.innerHTML=MCH(b);return acord(t,x,o===0)}));
  $('guiaOut').replaceChildren(...RCACHE[s].guias.map(guiaFila));
}

export let renderCuando=function(){
  renderAntes();renderLlegada();
  const vis=PL,mes=Array(12).fill(null);D.est.forEach(e=>{const n=vis.filter(p=>p.est[e.k]>=3).length;mesesDe(e.m).forEach(i=>mes[i]={n,e})});
  AMB.mes=mes;const mx=Math.max(1,...mes.map(x=>x?x.n:0)),used=new Set();
  $('anio').replaceChildren(...mes.map((x,i)=>h('button',{class:x&&x.n>=mx*.85?'top':'','aria-label':MES[i]+': '+(x?x.n:0)+' lugares en su mejor época',on:{click:()=>AMB.pon(i)}},h('b',null,x?String(x.n):''),h('i',{style:'height:'+Math.round((x?x.n/mx:0)*110+6)+'px;--p:'+Math.round((x?x.n/mx:0)*100)+'%'}),h('span',null,MES[i]))));
  $('estOut').replaceChildren(...D.est.map(s=>{const best=vis.filter(p=>p.est[s.k]>=3).sort((a,b)=>Object.values(a.est).filter(v=>(v as any)>=(3 as any)).length-Object.values(b.est).filter(v=>(v as any)>=(3 as any)).length),f=best.find(p=>ph(p)&&!used.has(p.id))||vis.find(p=>ph(p)&&!used.has(p.id));if(f)used.add(f.id);
    return h('article',{class:'box est'},f?h('button',{class:'ef',style:`background-image:url("${ph(f).f}")`,'aria-label':'Abrir '+f.n,on:{click:()=>openSheet(f.id)}},h('span',null,f.n)):null,h('div',{class:'eb'},h('h3',null,s.n),h('div',{class:'m'},s.m),h('p',null,s.j[1]),best.length?h('button',{class:'lnk',on:{click:()=>verEst(s.k)}},best.length===1?'Ver 1 lugar en su mejor época':'Ver '+best.length+' lugares en su mejor época'):null))}));
  const r=D.rank;['rankT','rankN','rankOut'].forEach(i=>$(i).style.display=r?'':'none');
  if(r){const v=x=>parseFloat(String(x).replace(/\./g,'').replace(',','.'))||0,M=Math.max(...r[3].map(x=>v(x[1])));$('rankT').textContent='Los destinos más visitados';$('rankN').replaceChildren(r[1]+' ',lk(r[2],'Fuente'));
    $('rankOut').replaceChildren(...r[3].map((x,i)=>h('div',{class:'box rb'},h('span',{class:'rn'},String(i+1)),h('div',null,h('h3',null,x[0]),h('p',null,x[2])),h('div',{class:'bar'},h('i',{style:'width:'+Math.max(2,v(x[1])/M*100)+'%'})),h('b',null,x[1]),lk(maps(x[3]+' Japan'),'Google Maps'))))}
};

export let renderLlegada=async function(){
  const out=$('llegOut'),t=$('llegT'),c0=S.c;out.replaceChildren();t.style.display=$('llegN').style.display='none';
  const GG=await getG();if(S.c!==c0)return;const g=GG[S.c];if(!g)return;
  t.style.display=$('llegN').style.display='';if(IDM.l!=='es')return LLO.llegada(g);
  out.replaceChildren(...LLN.filter(([k])=>g[k]&&g[k].t).map(([k,l])=>{const s=g[k],x=h('div',{class:'lt'});x.innerHTML=MCH(clean(s.t));const ok=(s.f||[]).filter(f=>f.u&&/^https:/.test(f.u)&&f.c!==false),rv=(s.rev||[]).filter(f=>f.u&&/^https:/.test(f.u)),li=(f,d)=>h('li',null,lk(f.u,f.n),d&&f.d?' ('+f.d.split('-').reverse().join('-')+')':'');
    return h('article',{class:'box lleg'},h('div',{class:'lh'},ic(k),h('h3',null,l),s.ok===false?h('button',{class:'ok0',title:'Ver en «Por confirmar»',on:{click:()=>openConf(S.c,k)}},'Sin confirmar'):null),x,(ok.length||rv.length)?h('details',null,h('summary',null,'Fuentes'),ok.length?h('ul',null,...ok.map(f=>li(f,1))):null,rv.length?h('p',{class:'m'},'Para revisar, sin abrir:'):null,rv.length?h('ul',null,...rv.map(f=>li(f,0))):null):null)}));
};

/* guía de llegada desde Chile */
export const LLN=[['visa','Visa y entrada'],['enchufe','Enchufe y voltaje'],['sim','SIM y datos'],['salud','Salud y vacunas'],['seguro','Seguro de viaje']];

export const ponerRenderCuando = (v) => (renderCuando = v);

export const ponerRenderLlegada = (v) => (renderLlegada = v);
