import { MAN, byCode } from '../datos/paises';
import { getG, openCountry } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { go } from '../nucleo/navegacion';
import { ic, lk } from '../nucleo/piezas';
import { plain } from '../nucleo/texto';
import { gpOpen } from './buscador';
import { LLN } from './cuando';

/* por confirmar: filas agrupadas por país */
export async function renderConf(){
  const all=await pendItems(),f=all.filter(i=>(!CF.t||i.t===CF.t)&&(!CF.c||i.c===CF.c)&&(!CF.s||i.s===CF.s)),F=n=>n.toLocaleString(IDM.loc);
  const cnt=t=>all.filter(i=>(!t||i.t===t)&&(!CF.c||i.c===CF.c)&&(!CF.s||i.s===CF.s)).length,re=()=>{CLIM=60;renderConf()};
  $('cfSum').replaceChildren(...[['','Todo'],...CTY].map(([k,l])=>h('button',{class:'cfk','aria-pressed':String(CF.t===k),on:{click:()=>{CF.t=k;re()}}},h('b',null,F(cnt(k))),l)));
  const sel=$('cfC');if(!sel.options.length){sel.replaceChildren(h('option',{value:''},'Todos los países'),...MAN.slice().sort((a,b)=>IDM.ord(a,b)).map(m=>h('option',{value:m.code},m.name)));sel.onchange=()=>{CF.c=sel.value;re()}}
  sel.value=CF.c;
  $('cfS').replaceChildren(...[['','Todos'],['conf','Sin confirmar'],['sin','Sin dato']].map(([v,l])=>h('button',{class:'chip','aria-pressed':String(CF.s===v),on:{click:()=>{CF.s=v;re()}}},l)));
  const tl=Object.fromEntries(CTY),G=[];f.slice(0,CLIM).forEach(i=>{const g=G[G.length-1];g&&g.c===i.c?g.l.push(i):G.push({c:i.c,l:[i]})});
  const guia=t=>LLN.some(x=>x[0]===t),cut=s=>{s=s[0]&&!/^e(SIM|Visa)/.test(s)?s[0].toUpperCase()+s.slice(1):s;return s.length>=259?s.slice(0,s.lastIndexOf(' '))+'…':s};
  $('cfOut').replaceChildren(...(f.length?G.map(g=>h('section',{class:'cfg'},h('div',{class:'cft'},h('h3',null,byCode[g.c].name),h('button',{class:'lnk',on:{click:()=>openCountry(g.c,'explorar')}},'Abrir país')),h('div',null,...g.l.map(i=>h('article',{class:'cfr'},h('div',{class:'ck'},tl[i.t],i.s==='sin'?h('span',null,'Sin dato'):null),h('div',null,h('h4',null,i.n),h('p',null,cut(i.why)),i.ln.length||guia(i.t)?h('div',{class:'src'},...i.ln.map(l=>lk(l.u,l.n.replace(/^(Airalo: eSIM de )([A-Z]{2})\b/,(_,a,b)=>a+(byCode[b]?byCode[b].name:b)))),guia(i.t)?h('button',{class:'lnk',on:{click:()=>openCountry(i.c,'cuando')}},'Ver en la guía'):null):null)))))):[h('div',{class:'empty'},'Nada pendiente con estos filtros.')]),...(f.length>CLIM?[h('button',{class:'btn ghost',on:{click:()=>{CLIM+=100;renderConf()}}},'Mostrar 100 más de '+F(f.length-CLIM))]:[]));
  $('cfN').textContent=F(f.length)+' de '+F(all.length)+' datos'}

export async function cfBadge(){
  const c=S.c,B=[['cfBadge',''],['cfComer','restaurante'],['cfDormir','alojamiento']];B.forEach(([k])=>$(k).hidden=true);
  const all=await pendItems();if(S.c!==c)return;
  B.forEach(([k,t])=>{const b=$(k),n=all.filter(i=>i.c===c&&(t?i.t===t:i.t!=='ubic')).length;if(!n)return;
    b.replaceChildren(ic('confirmar'),n+' por confirmar');b.hidden=false;b.onclick=()=>openConf(c,t)});
  $('cfPie').textContent='Ver los '+all.length.toLocaleString(IDM.loc)+' datos por confirmar'}

/* por confirmar: se arma solo desde G.json (guía) y C.json (generado por build_confirmar.py) */
export let CJ=null;

export const CF={t:'',c:'',s:''};

export let CLIM=60;

export const CTY=[['visa','Visa'],['enchufe','Enchufe'],['sim','eSIM'],['salud','Salud'],['seguro','Seguro'],['restaurante','Restaurantes'],['alojamiento','Alojamientos'],['lugar','Lugares'],['ubic','Ubicación']];

export async function getC(){try{if(CJ===null){const r=await fetch('data/C.json');CJ=r.ok?await r.json():{}}}catch(e){CJ={}}return CJ}

export async function pendItems(){
  const G=await getG(),C=await getC(),out=[];
  for(const c of Object.keys(byCode)){
    const g=G[c]||{};
    for(const [k,l] of LLN){const s=g[k];
      if(!s||!s.t){if(G[c])out.push({c,t:k,s:'sin',n:l,why:'Sin dato: no hay una fuente leída para este país.',ln:[]});continue}
      if(s.ok===false)out.push({c,t:k,s:'conf',n:l,why:k==='sim'&&IDM.l!=='es'&&/precio referencial/.test(s.t)?'Precio referencial: puede haber cambiado. Revisa el detalle en la guía del país.':plain(s.t).replace(/ +([,.;:])(?=\s|$)/g,'$1').slice(0,260),ln:[...(s.f||[]).filter(f=>f.c!==false),...(s.rev||[])].filter(f=>f.u&&/^https:/.test(f.u)).slice(0,4)})}
    const x=C[c];if(!x)continue;
    (x.r||[]).forEach(i=>out.push({c,t:'restaurante',s:'conf',n:i[0]+(i[1]?' · '+i[1]:''),why:i[2],ln:[]}));
    (x.a||[]).forEach(i=>out.push({c,t:'alojamiento',s:'conf',n:i[0]+(i[1]?' · '+i[1]:''),why:i[2],ln:[]}));
    (x.l||[]).forEach(i=>out.push({c,t:'lugar',s:'conf',n:i[0],why:i[1],ln:[]}));
    if(x.x)out.push({c,t:'ubic',s:'conf',n:x.x+(x.x===1?' lugar':' lugares'),why:'Ubicación aproximada o punto representativo de un área o ruta: el pin y la ruta de Maps pueden quedar lejos del sitio exacto. Confírmalo en Google Maps antes de ir.',ln:[]})}
  return out}

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarPendItems() {
$('cfPie').onclick=()=>openConf('','');
}

export function openConf(c,t){CF.c=c||'';CF.t=t||'';CF.s='';CLIM=60;go('confirmar')}

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarOpenConf() {
$('hExp').onclick=e=>{e.preventDefault();$('s-explorar').scrollIntoView({block:'start'})};
$('mBuscar').onclick=gpOpen;
}
