import { MAN, REGS, regOf } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { RCOL, contOf } from '../nucleo/apariencia';
import { IDX, getG, openCountry, openPlace, ponerIDX, setCountry } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { CACHE, LVN, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MC } from '../nucleo/meses';
import { TABS, go, renderAll } from '../nucleo/navegacion';
import { favsOf } from '../nucleo/plan';
import { norm, plain } from '../nucleo/texto';
import { renderComer } from './comer';
import { CTY, getC, openConf, pendItems } from './confirmar';
import { LLN } from './cuando';
import { renderExplore } from './explorar';
import { RK, RKT } from './rankings';
import { BAN } from '../viaje/banderas';
import { ENC } from '../viaje/encontrar-funciones';
import { R10T } from '../viaje/lugares-por-tipo';
import { LUG } from '../viaje/lugares-propios';
import { R10K } from '../viaje/rankings-nuevos';

/* buscador global */
export let gp,gpq;

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarGp() {
{gp=$('gp');gpq=$('gpq')}
}

export let gpOpen=function(){gp.hidden=false;document.body.style.overflow='hidden';gpq.value='';gpRender();setTimeout(()=>gpq.focus(),40);loadIdx()};

export let gpClose=function(){gp.hidden=true;document.body.style.overflow=''};

export async function loadIdx(){if(IDX!==null)return;ponerIDX(false);try{const r=await fetch('data/I.json');ponerIDX(r.ok?await r.json():{})}catch(e){ponerIDX({})}if(!gp.hidden)gpRender()}

export const idxSrc=()=>LUG.idx(IDX&&Object.keys(IDX).length?IDX:Object.fromEntries(Object.keys(CACHE).map(c=>[c,CACHE[c].places.map(p=>[p.id,p.n,p.city,p.cat,p.g])])));

export const TABKW={mundo:'mundo mapa mundial mapamundi',explorar:'explorar lugares mapa pines',ruta:'ruta itinerario dias plan',comer:'comer restaurantes comida platos',dormir:'dormir alojamiento hoteles hostales',cuando:'cuando estaciones clima antes de viajar guia de llegada visa enchufe sim salud seguro',costos:'costo costos precios presupuesto dinero cambio clp',confirmar:'por confirmar pendientes no oficial sin confirmar',rankings:'rankings top islas montanas castillos termas musica antartida',viaje:'mi viaje plan guardados favoritos estrellas multipais calendario equipaje maleta gastos diario visitados clima pronostico tiempo frases idioma conversor monedas cambio cuenta regresiva horas agenda'};

export let SIDX=null,gpTok=0;

export async function loadS(){if(SIDX!==null)return;SIDX=false;try{const r=await fetch('data/S.json');SIDX=r.ok?await r.json():{}}catch(e){SIDX={}}}

export function flash(root,txt){setTimeout(()=>{const q=norm(txt);const el=[...document.querySelectorAll(root+' h3, '+root+' .card, '+root+' b, '+root+' .day')].find(x=>norm(x.textContent).includes(q));if(!el)return;const b: any=el.closest('.box,.card,.day')||el;b.scrollIntoView({block:'center',behavior:'smooth'});if(b.tagName==='DETAILS')b.open=true;b.classList.add('flash');setTimeout(()=>b.classList.remove('flash'),2600)},350)}

export async function jump(c,tab,root,txt,pre?){if(c!==S.c)await setCountry(c);if(pre)pre();go(tab);if(root)flash(root,txt)}

export const MAXG=6;

export async function gpRender(){
  const tok=++gpTok,q=norm(gpq.value.trim()),box=$('gpr');
  if(!q){box.replaceChildren(h('p',{class:'m',style:'color:var(--mut);margin:10px 4px'},'Busca países, lugares, restaurantes, hoteles, platos, rankings, la guía de llegada o lo que falta confirmar. O ve directo a una sección:'),h('div',{class:'chips',style:'margin:8px 4px 14px'},...TABS.map(t=>h('button',{class:'chip',on:{click:()=>{gpClose();go(t[0])}}},t[1]))),...REGS.map(r=>h('div',{class:'rl'},h('h3',null,h('span',{class:'regd',style:'--l:'+RCOL[contOf(r)][0]+';--d:'+RCOL[contOf(r)][1]}),r),h('div',{class:'chips'},...MAN.filter(m=>regOf(m)===r).sort((a,b)=>IDM.ord(a,b)).map(m=>h('button',{class:'chip','aria-pressed':String(m.code===S.c),on:{click:()=>{gpClose();openCountry(m.code)}}},BAN.n(m.code)))))));return}
  await loadS();const [G,C]=await Promise.all([getG(),getC(),IDM.rk()]);if(tok!==gpTok)return;
  const ws=q.split(/\s+/).filter(Boolean),M=t=>{const s=norm(t);return ws.every(w=>(' '+s).includes(' '+w)||/[^\u0000-\u024f]/.test(w)&&s.includes(w))?(s.startsWith(ws[0])?0:1):-1};
  const S2=SIDX||{},nm=c=>IDM.nom(c),groups=[],push=(t,arr,fn)=>{if(arr.length)groups.push([t,arr,fn])};
  const col=(src,txt)=>{const o=[];for(const x of src){const m=M(txt(x)+' '+IDM.x(x[0]));if(m>=0)o.push([m,x])}return o.sort((a,b)=>a[0]-b[0]).map(x=>x[1])};
  push('Pestañas',TABS.filter(t=>M(IDM.t(t[1])+' '+t[1]+' '+(TABKW[t[0]]||''))>=0),t=>h('button',{class:'gpi',on:{click:()=>{gpClose();go(t[0])}}},h('b',null,t[1]),h('small',null,'Ir a la sección')));
  push('Países',MAN.filter(m=>M([IDM.nom(m.code),IDM.nb(m.code),m.native,regOf(m),IDM.t(regOf(m)),m.code].join(' '))>=0),m=>h('button',{class:'gpi',on:{click:()=>{gpClose();openCountry(m.code)}}},h('b',{'data-nt':true},BAN.e(m.code),IDM.nom(m.code)+(m.native===IDM.nom(m.code)?'':' · '+m.native)),h('small',null,regOf(m)+' · '+m.n+' lugares')));
  if(typeof R10T!=='undefined')push('Viajar por tipo de lugar',R10T.T.filter(x=>M(x[1]+' '+R10T.en(x[1])+' '+x[0])>=0),x=>h('button',{class:'gpi',on:{click:()=>{gpClose();R10T.abre(x[0])}}},h('b',{class:'r10t'},x[1]),h('small',null,'Lugares de todos los países')));
  if(typeof ENC!=='undefined')push('Funciones de Mi viaje',ENC.general(q),x=>h('button',{class:'gpi',on:{click:()=>{gpClose();ENC.ir(x)}}},h('b',null,x[1]),h('small',null,x[2])));
  const src=idxSrc(),pl=[];for(const c in src)for(const r of src[c]){const m=M(r[1]+' '+(R10K.al[r[1]]||'')+' '+IDM.x(r[1])+' '+r[2]+' '+IDM.x(r[2])+' '+r[3]+' '+IDM.t(r[3])+' '+IDM.nb(c));if(m>=0)pl.push([m,c,r])}pl.sort((a,b)=>a[0]-b[0]);
  const isMk=r=>/mercad|market|bazar|bazaar|souk|zoco|pazari|mercato|markt|marche/i.test(r[1]+' '+r[3]);push('Mercados',pl.filter(([,,r])=>isMk(r)),([,c,r])=>h('button',{class:'gpi',on:{click:()=>{gpClose();openPlace(c,r[0])}}},h('b',null,r[1]),h('small',null,r[2]+' · '+nm(c))));
  push('Ciudades',col(S2.y||[],x=>x[0]+' '+IDM.nb(x[1])),x=>h('button',{class:'gpi',on:{click:()=>{gpClose();jump(x[1],'explorar',null,'',()=>{S.q=x[0];S.grupo='';S.est='';$('q').value=x[0];renderExplore()})}}},h('b',null,x[0]),h('small',null,nm(x[1])+' · ver sus lugares')));
  push('Lugares',pl.filter(([,,r])=>!isMk(r)),([,c,r])=>h('button',{class:'gpi',on:{click:()=>{gpClose();openPlace(c,r[0])}}},h('b',null,r[1]),h('small',null,r[2]+' · '+r[3]+' · '+nm(c))));
  push('Itinerario',col(S2.i||[],x=>x[0]+' '+x[1]+' '+IDM.nb(x[2])),x=>h('button',{class:'gpi',on:{click:()=>{gpClose();jump(x[2],'ruta','#tl',x[1])}}},h('b',null,'Día '+x[3]+' · '+x[0]),h('small',null,x[1]+' · '+nm(x[2]))));
  push('Estaciones',col(S2.e||[],x=>IDM.est(x[0],x[3])+' '+x[0]+' '+x[1]+' '+x[2]+' '+IDM.nb(x[3])),x=>h('button',{class:'gpi',on:{click:()=>{gpClose();jump(x[3],'cuando','#estOut',x[0])}}},h('b',{'data-nt':true},IDM.est(x[0],x[3])+' · '+nm(x[3])),h('small',null,x[1]+' · '+x[2])));
  push('Restaurantes',col(S2.r||[],x=>x[0]+' '+x[1]+' '+IDM.nb(x[2])),x=>h('button',{class:'gpi',on:{click:()=>{gpClose();jump(x[2],'comer','#restOut',x[0],()=>{S.cLv=x[3];renderComer()})}}},h('b',null,x[0]),h('small',null,x[1]+' · '+nm(x[2])+' · '+LVN[x[3]])));
  push('Alojamientos',col(S2.a||[],x=>x[0]+' '+x[1]+' '+IDM.nb(x[2])),x=>h('button',{class:'gpi',on:{click:()=>{gpClose();jump(x[2],'dormir','#dormOut',x[0],()=>{S.dTipo=x[3];S.lv=x[4];$('lvSel').value=x[4];store.set('lv',x[4]);renderAll()})}},},h('b',null,x[0]),h('small',null,x[1]+' · '+nm(x[2])+' · '+LVN[x[4]])));
  push('Comida y platos',[...col(S2.f||[],x=>x[0]+' '+x[1]+' '+IDM.nb(x[2])).map(x=>[x[0],x[1],x[2],'#platos']),...col(S2.c||[],x=>x[0]+' '+x[1]+' '+IDM.nb(x[2])).map(x=>[x[0],x[1],x[2],'#porCiudad'])],x=>h('button',{class:'gpi',on:{click:()=>{gpClose();jump(x[2],'comer',x[3],x[0])}}},h('b',null,x[0]),h('small',null,x[1]+' · '+nm(x[2]))));
  push('Rankings',col(S2.k||[],x=>x[0]+' '+x[1]+' '+(R10K.al[x[0]]||'')+(IDM.l==='es'?'':' '+IDM.rt(MC(x[0])))),x=>h('button',{class:'gpi',on:{click:()=>{gpClose();RK.t=x[1];RK.s=x[2]||null;RK.r=RK.e=RK.m='';RK.g=false;RK.q=x[0];go('rankings')}}},IDM.l==='es'?h('b',null,x[0]):h('b',{'data-nt':true},document.createTextNode(IDM.rt(MC(x[0])))),h('small',null,'Ranking · '+(RKT.find(t=>t[0]===x[1])||[0,x[1]])[1])));
  const gl=[];for(const c in G)for(const [k,l] of LLN){const s=G[c][k];if(s&&s.t&&M(l+' '+plain(s.t)+' '+IDM.nb(c))>=0)gl.push([c,k,l,s])}
  push('Guía de llegada',gl,([c,k,l,s])=>h('button',{class:'gpi',on:{click:()=>{gpClose();jump(c,'cuando','#llegOut',l)}}},h('b',null,l+' · '+nm(c)),h('small',null,plain(s.t).slice(0,90)+'…')));
  const pv=(await pendItems()).filter(i=>M(i.n+' '+i.why+' '+IDM.nb(i.c)+' '+(CTY.find(t=>t[0]===i.t)||[0,''])[1])>=0);if(tok!==gpTok)return;
  push('Por confirmar',pv,i=>h('button',{class:'gpi',on:{click:()=>{gpClose();openConf(i.c,i.t)}}},h('b',null,i.n+' · '+nm(i.c)),h('small',null,(i.s==='sin'?'Sin dato · ':'Sin confirmar · ')+i.why.slice(0,80))));
  const fv=[];for(const m of MAN){for(const id of favsOf(m.code)){const r=(src[m.code]||[]).find(x=>x[0]===id);if(r&&M(r[1]+' '+IDM.x(r[1])+' '+r[2]+' '+IDM.x(r[2])+' '+IDM.nb(m.code))>=0)fv.push([m.code,r])}}
  for(const f of (RK.f||[]))if(M(f.n)>=0)fv.push([null,f]);
  push('Mi viaje (lo que guardaste)',fv,([c,r])=>c?h('button',{class:'gpi',on:{click:()=>{gpClose();go('viaje')}}},h('b',null,'★ '+r[1]),h('small',null,r[2]+' · '+nm(c))):h('button',{class:'gpi',on:{click:()=>{gpClose();go('viaje')}}},h('b',null,'★ '+r.n),h('small',null,'Guardado desde Rankings')));
  if(!groups.length){box.replaceChildren(h('div',{class:'empty',style:'margin-top:14px'},SIDX===false?'Buscando…':'Nada coincide con «'+gpq.value+'».'));return}
  box.replaceChildren(...groups.flatMap(([t,arr,fn])=>{const wrap=h('div',null);let all=false;const draw=()=>{wrap.replaceChildren(...(all?arr:arr.slice(0,MAXG)).map(fn),...(arr.length>MAXG&&!all?[h('button',{class:'btn ghost sm',style:'margin:6px 4px',on:{click:()=>{all=true;draw()}}},'Ver los '+arr.length)]:[]))};draw();return[h('h3',null,t+' · '+arr.length),wrap]}));
}

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarGpRender() {
$('cBtn').onclick=gpOpen;
$('lupa').onclick=gpOpen;
$('gpx').onclick=gpClose;
gpq.addEventListener('input',gpRender);
gp.addEventListener('click',e=>{if(e.target===gp)gpClose()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!gp.hidden)gpClose();if((e.key==='/'&&!/INPUT|SELECT|TEXTAREA/.test((document.activeElement||{}).tagName))||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){e.preventDefault();gpOpen()}});
(document.querySelector('.logo') as any).onclick=()=>go('mundo');
}

export const ponerGpOpen = (v) => (gpOpen = v);

export const ponerGpClose = (v) => (gpClose = v);
