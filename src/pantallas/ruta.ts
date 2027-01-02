import { setLv } from '../nucleo/apariencia';
import { NEAR, ph } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { D, LVN, PL, S } from '../nucleo/estado';
import { clp, usd } from '../nucleo/moneda';
import { ic } from '../nucleo/piezas';
import { norm } from '../nucleo/texto';
import { openSheet } from './ficha';

/* foto de cada día de la ruta: un lugar nombrado ese día o, si no, uno de la misma ciudad */
export const FR_NO=['US|Nueva York|Barrio Francés','UZ|Tashkent|Gur-e-Amir','MY|Ipoh|George Town','CN|Yangshuo|Terrazas de Yuanyang','PT|Óbidos|Oporto','CH|Interlaken|Tren panorámico Bernina','NO|Oslo|Fiordo de Geiranger','DK|Odense|Legoland','RU|Moscú|Kremlin de Kazán','CA|Montreal|Vieux-Québec','CA|Montreal|Stanley Park','RU|San Petersburgo|Kremlin de Kazán','MX|Monte Albán|Ruinas y playas de Tulum','PF|Moorea|Monte Otemanu','ZA|Kruger|Cabo de Buena','TO|Fafa|Archipiélago de Vava','AG|Interior|Betty','GL|Nuuk|Fiordo helado','BS|Nassau|Pink Sands','TN|Sur|Oasis de montaña'].map(x=>x.split('|'));

export function fotosRuta(){const used=new Set(),W=/^(de|del|la|las|los|el|parque|nacional|castillo|museo|isla|islas|lago|valle|templo|centro|casco|antiguo|playa|monte|barrio|ciudad|mercado|plaza|palacio|vieja|viejo|bahia|laguna|santa|san|gran|puerto|jardin|jardines|catedral|torre|puente)$/;
  const P=PL.filter(ph).map(p=>({p,w:norm(p.n).split(/[^a-z0-9ʻ']+/).filter(x=>x.length>3&&!W.test(x)),c:norm(p.city)}));
  const F=D.itin.map(d=>{const no=x=>FR_NO.some(q=>q[0]===S.c&&d.c.startsWith(q[1])&&x.p.n.startsWith(q[2])),t=norm(d.c+' '+d.t+' '+(d.q||[]).join(' ')),c=norm(d.c).split(/\s*[\/,(]\s*|\s+y\s+/)[0],libre=x=>!used.has(x.p.id)&&!no(x);
    const has=w=>new RegExp('(^|[^a-z0-9])'+w.replace(/[^a-z0-9ʻ']/g,'')+'($|[^a-z0-9])').test(t);
    const r=P.filter(libre).map(x=>[x,x.w.filter(has).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])[0];
    if(r)used.add(r[0].p.id);return{p:r&&r[0].p,c,libre}});
  return F.map(o=>{if(o.p)return o.p;const m=P.find(x=>o.libre(x)&&o.c.length>3&&x.c.includes(o.c));if(m)used.add(m.p.id);return m?m.p:null})}

export function ciudades(){const o=[];D.itin.forEach((d,i)=>{const l=o[o.length-1];if(l&&l.c===d.c)l.d.push(i);else o.push({c:d.c,d:[i]})});return o}

/* ruta */
export function nivelCards(fn){return h('div',{class:'nv3',role:'group','aria-label':'Nivel de presupuesto'},...LVN.map((l,i)=>h('button',{'aria-pressed':S.lv===i,on:{click:()=>setLv(i)}},h('span',{class:'nl'},l),h('strong',null,clp(D.dia[i])),h('small',null,'por persona al día, '+usd(D.dia[i])),...(fn?fn(i):[]))))}

export function renderRuta(){
  const per=D.dia[S.lv],n=D.itin.length,G=ciudades(),FT=fotosRuta();
  $('rutaRes').replaceChildren(nivelCards(i=>[h('span',{class:'nd'},ic('dormir'),D.hotel[i]),h('span',{class:'nd'},ic('comer'),D.comer[i])]),
    h('p',{class:'nota'},'En pareja, los '+n+' días suman '+clp(per*n*2)+' entre los dos. Viajando solo, '+clp((per+D.solo[S.lv])*n)+'. No incluye vuelos largos. Son estimaciones.'),
    ...G.length>1?[h('div',{class:'tira','aria-label':'Paradas de la ruta'},...G.map((g,i)=>h('button',{style:'flex-grow:'+g.d.length,on:{click:()=>$('par'+i).scrollIntoView({behavior:'smooth',block:'start'})}},h('b',null,g.c),h('small',null,g.d.length+(g.d.length===1?' día':' días')))))]:[]);
  $('tl').replaceChildren(...G.map((g,i)=>h('section',{class:'par',id:'par'+i},h('div',{class:'pt'},h('h3',null,g.c),h('p',null,g.d.length===1?'Día '+(g.d[0]+1):'Días '+(g.d[0]+1)+' a '+(g.d[g.d.length-1]+1))),
    h('div',{class:'pd'},...g.d.map(j=>{const d=D.itin[j],f=FT[j];return h('article',{class:'day'+(f?' f':'')},h('div',{class:'n','aria-hidden':'true'},String(j+1)),h('div',{class:'b'},h('p',null,d.t),h('div',{class:'pl'},...d.q.map(s=>h('a',{href:maps(s),target:'_blank',rel:'noopener'},(D.places.find(p=>p.q===s)||{n:s}).n)))),f?h('button',{class:'dph','aria-label':'Abrir '+f.n,style:'background-image:url("'+ph(f).f+'")',on:{click:()=>openSheet(f.id)}},h('span',null,f.n)):null)})))));
}

/* paradas del itinerario con coordenadas: ciudad de N.json o, si falta, un lugar guardado de esa ciudad */
/* ciudades del itinerario que no son lugar guardado ni zona de hotel (centro de la ciudad, aproximado) */
export const PEXT={CN:{guilin:[25.274,110.290]},MY:{'cameron highlands':[4.470,101.380]},PH:{vigan:[17.575,120.387],baguio:[16.412,120.593],'puerto princesa':[9.742,118.735]},SG:{'sentosa o pulau ubin':[1.249,103.830]},VN:{mekong:[10.034,105.780]},CO:{zipaquira:[5.022,-74.005],guatape:[6.232,-75.158]},DE:{dresde:[51.050,13.737],fussen:[47.570,10.700]},EG:{edfu:[24.978,32.873]},ES:{toledo:[39.857,-4.024]},FR:{ruan:[49.443,1.099]},GT:{chichicastenango:[14.943,-91.111]},HR:{'zadar o sibenik':[44.119,15.231]},IS:{'circulo dorado':[64.313,-20.300]},LI:{triesenberg:[47.118,9.542],schellenberg:[47.231,9.547]},ME:{'lago skadar':[42.246,19.092],podgorica:[42.441,19.263]},MT:{'hagar qim':[35.828,14.442]},NA:{sesriem:[-24.487,15.800]},NZ:{wanaka:[-44.700,169.150]},PE:{'aguas calientes':[-13.155,-72.525]},PL:{'wieliczka o zakopane':[49.987,20.065]},PY:{encarnacion:[-27.331,-55.867],'misiones jesuiticas':[-27.132,-55.702]},RE:{'sainte-rose':[-21.127,55.794]}};

export const VAGO=/^(norte|sur|este|oeste|centro|interior|costa( \w+)?|(norte|sur|este|oeste) de .*)$/;

export function paradas(){
  const N=Object.values((NEAR||{})[S.c]||{}),o=[];
  ciudades().forEach((g,i)=>{const q=norm(g.c).split(/\s*[\/,(]\s*|\s+y\s+/)[0].trim();if(q.length<3||VAGO.test(q))return;const e=(PEXT[S.c]||{})[q];
    const n=N.find(x=>norm(x[0])===q)||(e&&[g.c,...e]),L=PL.filter(p=>p.lat!=null),p=n?null:L.find(p=>norm(p.n).includes(q))||L.find(p=>norm(p.city).includes(q)),f=PL.find(p=>ph(p)&&norm(p.city+' '+p.n).includes(q));
    if(n||p)o.push({i,c:g.c,d:g.d,lat:n?n[1]:p.lat,lng:n?n[2]:p.lng,f:f&&ph(f)})});
  return o}
