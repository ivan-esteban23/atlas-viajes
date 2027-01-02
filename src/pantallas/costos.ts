import { CTA } from '../animaciones/contador';
import { store } from '../nucleo/almacen';
import { setLv } from '../nucleo/apariencia';
import { $, h } from '../nucleo/dom';
import { D, LVN, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MON, clp, usd } from '../nucleo/moneda';
import { barra } from '../nucleo/piezas';
import { renderBanda } from './banda';

/* costos */
export function renderCostos(){
  const c=S.cost,f=(id,l,v,ex)=>h('label',{class:'field'},l,h('input',{id,type:'number',min:'0',step:'any',value:v,inputmode:'decimal',on:{input:e=>{ex(+e.target.value||0);store.set('cost',S.cost);store.set('rates',S.rates);calcCostos()}}}));
  const paso=(id,l,v,mn,ex)=>{const i=h('input',{id,type:'number',min:String(mn),step:'1',value:v,inputmode:'numeric',on:{input:()=>set(+i.value||mn,1)}}),set=(n,t?)=>{n=Math.max(mn,Math.round(n));if(!t)i.value=n;ex(n);store.set('cost',S.cost);calcCostos()};return h('div',{class:'field'},h('label',{for:id},l),h('div',{class:'paso'},h('button',{type:'button','aria-label':'Menos '+l.toLowerCase(),on:{click:()=>set((+i.value||mn)-1)}},'−'),i,h('button',{type:'button','aria-label':'Más '+l.toLowerCase(),on:{click:()=>set((+i.value||mn)+1)}},'+')))};
  $('costForm').replaceChildren(h('h3',null,'Tu viaje'),paso('cDias','Días',c.dias,1,v=>c.dias=v),paso('cPers','Personas',c.pers,1,v=>c.pers=v),f('cVuelo','Vuelo por persona (US$)',c.vuelo,v=>c.vuelo=v),f('cImp','Imprevistos (%)',c.imp,v=>c.imp=v),h('h3',null,'Tipo de cambio'),h('label',{class:'field'},'Moneda',MON.sel({id:'cMon',class:'monS'})),...MON.c!=='CLP'?[MON.campo(f)]:[f('cUSD','Pesos por 1 USD',S.rates.USD,v=>S.rates.USD=v),...D.meta.cur[0]==='USD'?[]:[f('cLoc','Pesos por 1 '+D.meta.cur[0],S.rates[D.meta.cur[0]],v=>S.rates[D.meta.cur[0]]=v)]]);
  calcCostos();
}

export let calcCostos=function(){
  const c=S.cost,p=Math.max(1,c.pers),q=l=>{const per=D.dia[l]+(p===1?D.solo[l]:0),a=per*c.dias*p,b=c.vuelo*p,i=(a+b)*c.imp/100;return{per,a,b,i,t:a+b+i}},x=q(S.lv);
  const rows=[['Gasto diario: '+c.dias+(c.dias===1?' día':' días')+' por '+p+(p===1?' persona':' personas'),x.a],['Vuelos',x.b],['Imprevistos',x.i]];
  CTA('costos',$('cTot'),x.t);$('cUsd').textContent=usd(x.t)+(D.meta.cur[0]==='USD'||D.meta.cur[0]===MON.c?'':', o '+D.meta.cur[1]+Math.round(x.t*S.rates.USD/S.rates[D.meta.cur[0]]).toLocaleString(IDM.loc))+'. Nivel '+LVN[S.lv]+(p>1?', '+clp(x.t/p)+' por persona.':'.');
  $('cBar').replaceChildren(barra(rows));
  $('cTab').replaceChildren(...rows.map((r,i)=>h('tr',null,h('td',null,h('i',{class:'pt'+i}),r[0]),h('td',null,clp(r[1])))));
  const Q=[0,1,2].map(q),M=Math.max(...Q.map(z=>z.t))||1;
  $('cNv').replaceChildren(...Q.map((z,i)=>h('button',{'aria-pressed':S.lv===i,on:{click:()=>setLv(i)}},h('span',null,LVN[i]),h('div',{class:'bar'},h('i',{style:'width:'+z.t/M*100+'%'})),h('b',null,clp(z.t)))));
  if(S.tab==='costos')renderBanda();
};

export const ponerCalcCostos = (v) => (calcCostos = v);
