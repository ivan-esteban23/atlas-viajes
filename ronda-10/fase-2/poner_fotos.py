#!/usr/bin/env python3
"""Pone en sitio/data las fotos de un JSON {id:{t,a,l,p,f}} (título, autor, licencia, página de Commons e imagen).
Uso: python3 poner_fotos.py fotos.json"""
import json,os,sys
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sitio','data')
F=json.load(open(sys.argv[1],encoding='utf-8'));n=0
for f in sorted(os.listdir(D)):
    if len(f)!=7:continue
    r=os.path.join(D,f);d=json.load(open(r,encoding='utf-8'));c=0
    for p in d['places']:
        x=F.get(p['id'])
        if not x:continue
        d['photos'][p['id']]={'a':x['a'] or 'NASA','l':x['l'],'p':x['p'],'f':x['f']};p['photo']=p['id'];c+=1
    if c:open(r,'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,separators=(',',':')));n+=c
print(n,'fotos de',len(F))
