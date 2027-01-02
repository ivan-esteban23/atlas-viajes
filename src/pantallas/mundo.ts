import { MAN, byCode, regOf } from '../datos/paises';
import { WREG, worldMap } from '../mapas/mapa-mundo';
import { RCOL, contOf } from '../nucleo/apariencia';
import { toast } from '../nucleo/aviso';
import { openCountry } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { clp } from '../nucleo/moneda';
import { mini, miniL } from '../nucleo/piezas';
import { PLAN, favsOf, markSet, savePlan } from '../nucleo/plan';

/* mundo */
export let WIO=null;

export let renderMundo=function(){
  const mk=markSet();
  if(!WMAIN){WMAIN=worldMap($('wm'),{mark:mk,onPick:showW});
    $('wReg').replaceChildren(...Object.keys(WREG).map(k=>h('button',{class:'chip','data-r':k,on:{click:()=>WMAIN.region(k)}},k)))}
  else WMAIN.set('mark',mk);
  if(WIO)WIO.disconnect();WIO=new IntersectionObserver(es=>es.forEach(async e=>{if(!e.isIntersecting)return;WIO.unobserve(e.target);const j=await miniL((e.target as any).dataset.r);e.target.querySelectorAll('[data-c]').forEach(b=>{const x=j[(b as any).dataset.c];if(x){(b as any).style.backgroundImage=`linear-gradient(#0000 38%,#000000d9),url("${x.f}")`;b.querySelector('small').textContent=clp(x.d[S.lv])+' al día'}})}),{rootMargin:'500px'});
  const CC=[['Asia y Medio Oriente','asia'],['Europa','europa'],['África','africa'],['Norteamérica','norteamerica'],['Centroamérica','centroamerica'],['Caribe','caribe'],['Sudamérica','sudamerica'],['Oceanía','oceania']];
  $('wList').replaceChildren(...CC.map(([n,k])=>{const L=MAN.filter(m=>contOf(m.reg)===k).sort((a,b)=>IDM.ord(a,b));if(!L.length)return'';const s=h('section',{class:'cont','data-r':k,style:'--l:'+RCOL[k][0]+';--d:'+RCOL[k][1]},h('div',{class:'ch'},h('h3',null,n),h('span',null,L.length+' destinos')),h('div',{class:'cg'},...L.map(m=>h('button',{'data-c':m.code,class:mk.has(m.code)?'plan1':'',on:{click:()=>openCountry(m.code,'explorar')}},h('b',null,m.name),h('small',null,m.n+' lugares')))));WIO.observe(s);return s}));
};

export let showW=function(c){const m=byCode[c],fv=favsOf(c).length,inP=PLAN.order.includes(c);
  $('wInfo').replaceChildren(h('div',{class:'box winfo'},mini(c,h('div',{class:'wf'})),h('div',{class:'wt'},h('div',{class:'m'},regOf(m)),h('h3',null,m.name),h('div',{class:'m'},m.n+' lugares'+(fv?', '+fv+(fv===1?' guardado':' guardados'):'')),
    h('div',{class:'links'},h('button',{class:'btn sm',on:{click:()=>openCountry(c,'explorar')}},'Abrir '+m.name),h('button',{class:'btn ghost sm',on:{click:e=>{if(!PLAN.order.includes(c)){PLAN.order.push(c);savePlan();e.target.textContent='En tu plan';renderMundo();toast('Agregado a Mi viaje')}}}},inP?'En tu plan':'Agregar a Mi viaje')))))};

export let WMAIN=null;

export const ponerRenderMundo = (v) => (renderMundo = v);

export const ponerShowW = (v) => (showW = v);
