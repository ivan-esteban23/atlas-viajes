#!/usr/bin/env python3
"""Ubicaciones aproximadas confirmadas con Wikipedia el 29-12-2026. Correr después de aplicar_lugares.py; se puede repetir.
CONFIRMADAS: lugares de un solo punto; toman la coordenada del artículo y pierden la marca de aproximada.
CORREGIDAS: zonas extensas que estaban lejos; cambian de punto y siguen marcadas como aproximadas."""
import json,os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sitio','data')
lee=lambda n:json.load(open(os.path.join(D,n+'.json'),encoding='utf-8'))
def pon(n,d):open(os.path.join(D,n+'.json'),'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,separators=(',',':')))
CONFIRMADAS='''
ar-r10-bariloche -41.15 -71.3 Bariloche
bo-r10-sucre -19.0475 -65.26 Sucre
br-foz -25.54 -54.5875 Foz do Iguaçu
br-r10-ipanema -22.98361 -43.20444 Ipanema
au-r10-darling -33.8723 151.19896 Darling Harbour
cu-hab 23.13594 -82.35833 Old Havana
cu-var 23.13944 -81.28611 Varadero
eg-gem 29.995 31.1193 Grand Egyptian Museum
es-r10-prado 40.4139 -3.6922 Museo del Prado
ke-dia -4.32222 39.575 Diani Beach
ke-r10-watamu -3.35 40.01667 Watamu
g-py-2 -25.29528 -57.41472 Areguá
za-r10-hermanus -34.41667 19.25 Hermanus
nr 34.685 135.85 Nara Park
bz-hol 17.869 -88.003 Hol Chan Marine Reserve
bz-atm 17.13 -88.86583 Actun Tunichil Muknal
bs-pig 24.18361 -76.45639 Pig Beach
cr-mon 10.3025 -84.79556 Monteverde Cloud Forest Reserve
ch-la 46.595 7.90745 Lauterbrunnen
hu-pa 47.50694 19.04556 Hungarian Parliament Building
g-ma-2 31.03808 -6.57894 Skoura
fc 39.91583 116.39083 Forbidden City
tc 34.385 109.27306 Terracotta Army
mv-ukh 4.21389 72.86444 Ukulhas
g-sag 17.08417 120.90083 Sagada
g-kan 14.01944 99.53111 Kanchanaburi
gb-bm 51.5194 -0.1269 British Museum
gb-ba 51.3809 -2.3595 Roman Baths (Bath)
nz-aor -43.595 170.14194 Aoraki / Mount Cook
g-nz-4 -40.506 172.67 Wharariki Beach
zw-gre -20.26667 30.93333 Great Zimbabwe
zw-chi -17.35 30.125 Chinhoyi Caves
nl-an 52.37525 4.88432 Anne Frank House
g-kh-1 13.74992 104.54727 Koh Ker
wa-po 52.91306 -4.09917 Portmeirion
ro-pa 44.4275 26.0875 Palace of the Parliament
ro-sa 46.58771 23.7874 Salina Turda
ws-alo -13.8022 -172.5197 Alofaaga Blowholes
lt-cr 56.01528 23.41667 Hill of Crosses
g-lt-3 54.876 24.022 Monasterio de Pažaislis
g-sy-2 -4.29496 55.68093 Anse Georgette
pl-wi 49.97917 20.06389 Wieliczka Salt Mine
pl-vs 52.2497 21.0122 Old Town, Warsaw
uz-ark 39.77778 64.41028 Ark of Bukhara
uz-shs 39.05 66.83333 Shahrisabz
g-uz-2 40.565 65.685 Nurota
g-fo-3 62.29672 -7.0132 Slættaratindur
mx-mon 17.04389 -96.76778 Monte Albán
mx-cab 22.87515 -109.89417 Arch of Cabo San Lucas
g-bo-1 -18.13389 -65.76278 Toro Toro
tr-ep 37.94111 27.34194 Ephesus
tr-ne 37.98056 38.74083 Mount Nemrut
am-eh 40.16186 44.291 Etchmiadzin Cathedral
am-ta 39.37937 46.25003 Tatev Monastery
g-am-2 39.47917 46.35889 Karahunj
sg-bg 1.3151 103.8162 Singapore Botanic Gardens
ee-na 59.37583 28.20139 Hermann Castle
g-ee-3 59.60306 25.91944 Käsmu
it-po 40.75 14.48611 Pompeii
bg-rl 42.13438 23.33955 Monasterio de Rila
in-jod 26.29806 73.01889 Mehrangarh
my-kin 6.075 116.55861 Mount Kinabalu
my-sem 5.86501 117.94939 Sepilok Orangutan Rehabilitation Centre
cy-ku 34.6642 32.8877 Kourion
g-cy-3 34.81583 32.87528 Lofou
g-sk-4 48.9559 18.51673 Čičmany
tn-eld 35.29639 10.70694 Anfiteatro de El Djem
lk-sig 7.95694 80.75972 Sigiriya
mk-sv 40.91389 20.7405 Monasterio de San Naum
g-mk-2 41.3616 21.53847 Markovi Kuli
g-me-1 42.675 19.02917 Ostrog Monastery
us-nol 29.95861 -90.065 French Quarter
g-us-3 32.05083 -81.10389 Savannah
rs-be 44.82333 20.45028 Belgrade Fortress
rs-ns 45.2525 19.8625 Petrovaradin Fortress
rs-gl 44.66119 21.67848 Golubac Fortress
rs-sd 43.48611 20.53667 Studenica Monastery
si-pi 45.52833 13.56833 Piran
g-si-3 46.29551 14.65352 Big Pasture Plateau
jo-amm 31.9547 35.9343 Ciudadela de Amán
jo-nbo 31.76667 35.725 Mount Nebo
la-jar 19.4311 103.1525 Plain of Jars
g-la-3 21.11667 102.51667 Muang Khua
g-ge-4 41.44754 45.37636 Monasterio de David Gareja
mq-bal 14.69028 -61.01583 Balata Garden
g-ba-3 43.63333 18.18333 Lukomir
g-ba-4 44.65776 16.00467 Štrbački buk
tw-kao 22.615 120.2975 Kaohsiung
hr-sp 43.50806 16.43833 Palacio de Diocleciano
hr-pu 44.873 13.85 Pula Arena
gr-de 38.4823 22.5013 Delphi
gr-ol 37.63833 21.63 Olympia, Greece
ca-que 46.81194 -71.205 Château Frontenac
au-r10-therocks -33.85985 151.20901 The Rocks, New South Wales
py-asu -25.27764 -57.63757 Palacio de los López
co-r10-zipaquira 5.01876 -74.0093 Salt Cathedral of Zipaquirá
uy-r10-carmelo -34.0 -58.28333 Carmelo, Uruguay
za-r10-drakensberg -28.76667 28.9 Amphitheatre (Drakensberg)
rw-hue -2.5887 29.7451 Ethnographic Museum (Rwanda)
to-hoo -21.13667 -175.04806 Haʻamonga ʻa Maui
hu-ag 48.46667 20.5 Baradla Cave
be-wa 50.67833 4.40472 Lion's Mound
gw 40.43802 116.5619 Mutianyu
mv-dig 3.52639 72.92389 Dhigurah (Alif Dhaalu Atoll)
mt-fansipan 22.30333 103.775 Fansipan
kh-tap 13.435 103.88917 Ta Prohm
gl-hva 60.82866 -45.78166 Hvalsey Church
mn-bay 44.13852 103.72778 Flaming Cliffs
mn-ter2 47.31992 101.6485 Tsenkher Hot Spring
mt-va 35.89833 14.5125 Valletta
mt-3c 35.87694 14.52194 Three Cities (Malta)
pg-mt -5.86 144.24 Mount Hagen
uz-reg 39.65472 66.97556 Registan
gd-gou 12.16639 -61.73 Gouyave
mk-vd 41.9651 21.39455 Millennium Cross
re-sai -21.04889 55.26917 Saint-Gilles, Réunion
cv-boa 15.97778 -22.83194 Praia de Santa Mónica
om-mis 23.1375 57.30861 Misfat al Abriyeen
lu-ci 49.61167 6.13694 Bock (Luxembourg)
ge-ms 43.04556 42.72972 Mestia
al-be 40.70222 19.95833 Berat
al-sa 39.92361 20.19278 Blue Eye, Albania
mq-spi 14.7417 -61.1758 Saint-Pierre, Martinique
dm-bot 15.30124 -61.38191 Dominica Botanical Gardens
tn-car 36.8543 10.3351 Baths of Antoninus
'''
CORREGIDAS='''
mn-alt 49.14583 87.81917 Tavan Bogd
g-ar-2 -28.6 -57.817 Iberá Wetlands
g-ke-2 0.0 37.0 Ol Pejeta Conservancy
g-cr-1 8.64498 -83.68624 Bahía Drake
'''
fila=lambda t:{a[0]:(float(a[1]),float(a[2])) for a in (x.split(' ',3) for x in t.strip().split('\n'))}
CO,C=lee('COORDS'),lee('C');A,B=fila(CONFIRMADAS),fila(CORREGIDAS);vistos=set();lej=[]
import math
def km(a,b):
    r=math.radians;x=math.sin(r(b[0]-a[0])/2)**2+math.cos(r(a[0]))*math.cos(r(b[0]))*math.sin(r(b[1]-a[1])/2)**2
    return 12742*math.asin(math.sqrt(x))
for c,v in CO.items():
    T=[i for i in v if i in A or i in B]
    if not T:continue
    d=lee(c)
    for i in T:
        p=next(x for x in d['places'] if x['id']==i);n=A.get(i) or B[i];vistos.add(i)
        k=km(v[i],n)
        if k>1.5:lej.append((round(k,1),i,p['n']))
        p['lat'],p['lng']=n
        if i in A:
            if len(v[i])>2 and C.get(c,{}).get('x'):
                C[c]['x']-=1
                if not C[c]['x']:del C[c]['x']
            p['approx']=False;v[i]=[*n]
        else:v[i]=[*n,1]
    pon(c,d)
assert vistos==set(A)|set(B),(set(A)|set(B))-vistos
pon('COORDS',CO);pon('C',C)
print(len(A),'confirmadas,',len(B),'corregidas; quedan',sum(len(x)>2 for v in CO.values() for x in v.values()),'aproximadas');print(sorted(lej))
