import { drawPins, fitMap } from '../mapas/mapa-pais';
import { $, h } from '../nucleo/dom';
import { PL, S, SN } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { card } from '../nucleo/piezas';
import { norm } from '../nucleo/texto';

/* filtros */
export const GRUPOS_ALL=['Lugares','Hidden gems','Islas','Montañas','Termas','Castillos','Música'];

export function buildFilters(){
  $('fGrupo').replaceChildren(h('button',{class:'chip','aria-pressed':!S.grupo,on:{click:()=>{S.grupo='';renderExplore()}}},'Todo'),...GRUPOS_ALL.filter(g=>PL.some(p=>p.g===g)).map(g=>h('button',{class:'chip','aria-pressed':S.grupo===g,on:{click:()=>{S.grupo=S.grupo===g?'':g;renderExplore()}}},g)));
  $('fEst').replaceChildren(h('button',{class:'chip','aria-pressed':!S.est,on:{click:()=>{S.est='';renderExplore()}}},'Cualquier estación'),...Object.entries(SN).map(([k,l])=>h('button',{class:'chip','aria-pressed':S.est===k,on:{click:()=>{S.estT='';S.est=S.est===k?'':k;renderExplore()}}},l)));
}

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarBuildFilters() {
$('q').addEventListener('input',e=>{S.q=e.target.value;renderExplore()});
document.querySelectorAll('#vt .chip').forEach(b=>(b as any).onclick=()=>{S.vista=(b as any).dataset.v;$('split').dataset.v=S.vista;document.querySelectorAll('#vt .chip').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));setTimeout(fitMap,50)});
}

export const filtered=()=>{const q=norm(S.q);return PL.filter(p=>(!S.grupo||p.g===S.grupo)&&(!S.est||(p.est[S.est]||0)>=(S.estT===S.est?3:2))&&(!q||norm([p.n,p.city,p.cat,p.note,p.g,IDM.t(p.cat),IDM.t(p.g),IDM.x(p.n),IDM.x(p.city),IDM.x(p.note)].join(' ')).includes(q)))};

export let renderExplore=function(){
  buildFilters();const L=filtered();$('count').textContent=L.length+(L.length===1?' lugar':' lugares');
  $('cards').replaceChildren(...(L.length?L.map((p,i)=>{const c=card(p),k=i%5;if(k===0||(i===L.length-1&&k%2===1))c.classList.add('gr');return c}):[h('div',{class:'empty'},'Nada coincide. Quita algún filtro.')]));
  drawPins(L);
  $('hero').style.display=S.tab==='explorar'&&!S.q&&!S.grupo&&!S.est?'':'none';
};

export const ponerRenderExplore = (v) => (renderExplore = v);
