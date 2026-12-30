// Silueta de cada país (misma simplificación que los demás). Uso: node silueta.js <carpeta con countries-10m.json, 50m y node_modules>
const fs=require('fs'),B=process.argv[2],topo=require(B+'/node_modules/topojson-client');
const feats=r=>{const w=JSON.parse(fs.readFileSync(B+'/countries-'+r+'.json'));return topo.feature(w,w.objects.countries).features};
const F10=feats('10m'),F50=feats('50m');
function path(name,hi){const f=(hi?F10:F50).find(x=>x.properties.name===name);if(!f)throw name;
 const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
 const area=r=>{let a=0;for(let i=0;i<r.length-1;i++)a+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];return Math.abs(a/2)};
 const xs=[],ys=[];polys.forEach(p=>p[0].forEach(q=>{xs.push(q[0]);ys.push(q[1])}));
 const sp=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)),tol=sp/450,minA=hi?0:sp*sp/9000,d=sp<1?4:2;
 const simp=r=>{const o=[r[0]];for(const p of r){const q=o[o.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])>tol)o.push(p)}return o};
 return polys.filter(p=>area(p[0])>minA).map(p=>simp(p[0])).filter(r=>r.length>3).map(r=>'M'+r.map(p=>p[0].toFixed(d)+','+p[1].toFixed(d)).join('L')+'Z').join('')}
const N={TC:['Turks and Caicos Is.',1],KY:['Cayman Is.',1],VC:['St. Vin. and Gren.',1],KN:['St. Kitts and Nevis',1],MC:['Monaco',1],SM:['San Marino',1],SZ:['eSwatini',0],MZ:['Mozambique',0]};
process.stdout.write(JSON.stringify(Object.fromEntries(Object.entries(N).map(([c,[n,h]])=>[c,path(n,h)]))));
