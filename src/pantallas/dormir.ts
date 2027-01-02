import { setLv } from '../nucleo/apariencia';
import { $, h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { D, LVN, S } from '../nucleo/estado';
import { clp, usd } from '../nucleo/moneda';

/* dormir */
export const DO={c:'',o:'p'};

export function leerA(a){const n=/nota (\d+(?:,\d+)?)/.exec(a.d),o=/\(([\d.]+) opini/.exec(a.d),e=/(\d)(?:[–-]\d)?★/.exec(a.d),t=a.d.split(/ de \d| ?\d★|,|;/)[0];return{n:n&&n[1],o:o&&o[1],e:e?+e[1]:0,t,x:n&&/^[^,;]*,\s*nota [\d,]+ \([\d.]+ opini[oó]n(es)?\)\.?$/.test(a.d)}}

export let renderDormir=function(){
  $('dormTipo').style.display=D.meta.dorm.length>1?'':'none';
  $('dormTipo').replaceChildren(...D.meta.dorm.map(([k,l])=>h('button',{class:'chip','aria-pressed':S.dTipo===k,on:{click:()=>{S.dTipo=k;DO.c='';renderDormir()}}},l)));
  $('dormLv').replaceChildren(...LVN.map((l,i)=>h('button',{class:'chip','aria-pressed':S.lv===i,on:{click:()=>setLv(i)}},l)));
  const R=D.reglas[S.dTipo],A=D.aloj.filter(a=>a.k===S.dTipo&&a.lv===S.lv),Z=[...new Set(A.map(a=>a.z))];if(!Z.includes(DO.c))DO.c='';
  const sel=(l,k,o)=>{const s=h('select',{class:'pillsel','aria-label':l,on:{change:e=>{DO[k]=e.target.value;renderDormir()}}},...o.map(([v,n])=>h('option',{value:v},n)));s.value=DO[k];return s};
  $('dormF').replaceChildren(...(Z.length>2?[sel('Ciudad','c',[['','Todas las ciudades'],...Z.map(z=>[z,z])])]:[]),...(A.length>2?[sel('Orden','o',[['p','Menor precio'],['n','Mejor nota']])]:[]));
  $('dormReglas').replaceChildren(h('summary',null,R.t.replace(/ \(rangos.*/,'')+': cómo reservar y qué esperar'),h('ul',null,...R.l.map(x=>h('li',null,x))));
  const nn=a=>parseFloat((leerA(a).n||'0').replace(',','.')),L=A.filter(a=>!DO.c||a.z===DO.c).sort((a,b)=>DO.o==='n'?nn(b)-nn(a):a.p-b.p);
  $('dormOut').replaceChildren(...(L.length?L.map(a=>{const q=leerA(a),det=[a.b&&['Baño',a.b],['Comidas',a.m],a.s&&['Fuente',a.s]].filter(x=>x&&x[1]);
    return h('article',{class:'box hot'},h('div',{class:'ht'},h('div',null,h('h3',null,a.n),h('div',{class:'m'},a.z)),q.n?h('div',{class:'nota10','aria-label':'Nota '+q.n+' de 10'},h('b',null,q.n.includes(',')||q.n==='10'?q.n:q.n+',0'),q.o?h('small',null,q.o+' opiniones'):null):null),
      h('p',null,q.x?q.t+(q.e?' de '+q.e+(q.e===1?' estrella':' estrellas'):''):a.d.replace(/[;,]?\s*nota [\d,]+ \([\d.]+ opini[oó]n(es)?\)/,'').replace(/(\d)★/g,(m,x)=>x+(x==='1'?' estrella':' estrellas'))),a.nt&&!a.z.toLowerCase().includes(a.nt.toLowerCase())?h('p',{class:'nt'},a.nt):null,
      h('div',{class:'hp2'},h('strong',null,clp(a.p)),h('span',null,usd(a.p)+' la noche, 2 adultos')),
      h('details',null,h('summary',null,'Baño, comidas y fuente'),h('dl',null,...det.flatMap(([x,y])=>[h('dt',null,x),h('dd',null,y)]))),
      h('div',{class:'links'},h('a',{class:'btn sm',target:'_blank',rel:'noopener',href:a.u},/booking\.com/.test(a.u)?'Ver en Booking':'Ver fuente'),h('a',{class:'btn ghost sm',target:'_blank',rel:'noopener',href:maps(a.n+' '+a.z)},'Google Maps')))}):[h('div',{class:'empty'},'No hay alojamientos de este tipo en este nivel.')]));
};

export const ponerRenderDormir = (v) => (renderDormir = v);
