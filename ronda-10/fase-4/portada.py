"""Portada en teléfonos: el recuadro de distancia no tapa el nombre del país. Uso: python3 portada.py (después de armar.py)."""
import os
f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sitio','index.html')
s=open(f,encoding='utf-8',newline='').read()
def pon(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
pon("if(c&&s>c)e.style.fontSize=Math.floor(parseFloat(getComputedStyle(e).fontSize)*c/s*.98)+'px'};",
"""if(c&&s>c)e.style.fontSize=Math.floor(parseFloat(getComputedStyle(e).fontSize)*c/s*.98)+'px';
    /* en teléfonos, el nombre empieza debajo de la píldora de distancia */
    if(innerWidth<=480)for(let i=0;i<20&&VUE.alto()<VUE.pie;i++){const f=parseFloat(getComputedStyle(e).fontSize);if(f<=26)break;e.style.fontSize=Math.floor(f*.95)+'px'}};""")
pon("}}).observe($('hName').parentNode);\n","}}).observe($('hName').parentNode);\n  let ah=0;new ResizeObserver(()=>{const k=innerWidth+'-'+innerHeight+'-'+$('hName').closest('.wrap').offsetHeight;if(k!==ah){cabe();ah=innerWidth+'-'+innerHeight+'-'+$('hName').closest('.wrap').offsetHeight}}).observe($('hName').closest('.wrap'));addEventListener('resize',cabe);\n")
pon("const VUE={\n  c:null,g:null,ya:new Set(),","""const VUE={
  c:null,g:null,ya:new Set(),pie:144,
  /* distancia entre el borde de la portada y el nombre, sin contar lo que se mueve al bajar */
  alto(){let y=0;for(let e=$('hName');e&&e.id!=='hero';e=e.offsetParent)y+=e.offsetTop;return y},
  /* en teléfonos, el globo del vuelo usa solo el espacio libre sobre el nombre; si no alcanza, vuela en la píldora */
  mide(){const e=VUE.e;if(innerWidth>480){e.style.removeProperty('--vg');return true}const v=Math.min(132,VUE.alto()-84-94);if(v<64)return false;e.style.setProperty('--vg',v+'px');return true},""")
pon("g.pon(SCL[0],SCL[1],1);e.classList.remove('pil2');","g.pon(SCL[0],SCL[1],1);if(VUE.mide())e.classList.remove('pil2');")
pon(".vch{top:84px;right:16px}.vgl{width:132px;height:132px}",".vch{top:84px;right:16px}.vgl{width:var(--vg,132px);height:var(--vg,132px)}")
pon("@media(max-height:559px){.escn{","@media(max-width:480px) and (max-height:800px){.hero .acts{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-inline:-20px;padding-inline:20px;overscroll-behavior-x:contain}.hero .acts::-webkit-scrollbar{display:none}.hero .acts>*{flex:none}}\n@media(max-height:559px){.escn{")
open(f,'w',encoding='utf-8',newline='').write(s)
