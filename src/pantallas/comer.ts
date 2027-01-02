import { $, h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { D, LVN, S } from '../nucleo/estado';
import { lk } from '../nucleo/piezas';

export let renderComer=function(){
  if(S.cLv==null)S.cLv=S.lv;
  $('comerLv').replaceChildren(...LVN.map((l,i)=>h('button',{class:'chip','aria-pressed':S.cLv===i,on:{click:()=>{S.cLv=i;renderComer()}}},l)));
  const R=D.rest.filter(r=>r.lv===S.cLv);
  $('restOut').replaceChildren(...(R.length?R.map(r=>h('article',{class:'box plato'},h('div',{class:'pl1'},h('h3',null,r.n),r.p?h('span',{class:'pr'},r.p.replace(/ por persona/,'')):null),h('div',{class:'m'},r.z),h('p',null,r.d),lk(maps(r.q),'Google Maps'))):[h('div',{class:'empty'},'No hay restaurantes de este nivel.')]));
  const F=D.food,con=F[2].some(x=>x[1]);
  $('platos').className='platos'+(con?'':' solo');$('platos').replaceChildren(...F[2].map(x=>h('div',{class:'box'},h('h3',null,x[0]),x[1]?h('p',null,x[1]):null)));
  $('porCiudad').previousElementSibling.style.display=F[3].length?'':'none';
  $('porCiudad').replaceChildren(...F[3].map(x=>h('div',{class:'box'},h('div',{class:'cy'},x[0]),h('div',null,h('h3',null,x[1]),h('p',null,x[2])),lk(maps(x[1]+' '+x[0]),'Google Maps'))));
  $('nocheB').style.display=F[4].length?'':'none';
  $('noche').replaceChildren(...F[4].map(x=>h('div',{class:'box'},h('div',{class:'m'},x[1]),h('h3',null,x[0]),h('p',null,x[2]),lk(maps(x[0]+' '+x[1]),'Google Maps'))));
};

export const ponerRenderComer = (v) => (renderComer = v);
