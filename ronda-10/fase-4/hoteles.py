"""Hoteles de la Fase 4: Booking.com, 9-10 mar 2027, 2 adultos, consultado el 30-12-2026.
[nivel, nombre, zona, estrellas o None, nota, opiniones, precio USD por noche, cargos aparte, slug]
El precio es el de la habitación para dos que aparece en la página con esas fechas.
Si la página muestra un precio Genius, se anota el precio original, sin ese descuento.
Las estrellas solo van si la página abierta las dice."""
H={
'TC':[[0,'Hotel La Vista Azul','Turtle Cove',4,'6,3',71,349,'Sin el impuesto (US$94)','tc/la-vista-azul'],
[1,'The Sands at Grace Bay','Providenciales',None,'7,8',94,625,'Sin el impuesto (US$75); el precio por noche no incluye el servicio ni el cargo del resort','tc/the-sands-at-grace-bay'],
[2,'The Palms Turks and Caicos','Grace Bay',None,'8,6',41,1065,'Sin el impuesto (US$107); el precio por noche no incluye el servicio ni el cargo del resort','tc/the-regent-palms'],
[2,'Grace Bay Club','Providenciales',None,'9,1',66,1900,'Sin el impuesto (US$228); el precio por noche no incluye el servicio ni el cargo del resort','tc/grace-bay-club']],
'KY':[[0,'The Locale Hotel Grand Cayman','George Town',None,'8,8',261,335,'Sin el impuesto (US$44); el precio por noche no incluye el cargo del resort ni el servicio','ky/locale'],
[1,'The Sunshine Hotel and Suites','George Town',None,'8,4',84,459,'Sin el impuesto (US$60); el precio por noche no incluye el cargo del resort ni el servicio','ky/sunshine-suites-resort'],
[1,'Grand Cayman Marriott Beach Resort','Seven Mile Beach',None,'7,8',72,786,'Sin la tasa turística (13 %); el precio por noche no incluye el cargo del resort ni el servicio','ky/grand-cayman-marriott-beach-resort'],
[2,'The Ritz-Carlton, Grand Cayman','Seven Mile Beach',None,'9,5',58,1599,'Sin el impuesto (13 %); el precio por noche no incluye el cargo del resort ni el servicio','ky/the-ritz-carlton-grand-cayman']],
'VC':[[0,'Sunset Shores Beach Hotel','Villa',None,'7,9',349,165,'Sin el impuesto (11 %) ni la tasa ambiental (US$3); el precio por noche no incluye el servicio','vc/sunset-shores-beach'],
[1,'Blue Lagoon Hotel and Marina','Ratho Mill',None,'8,4',218,249,'Sin el impuesto (11 %), la tasa ambiental (US$3) ni la tasa municipal (10 %)','vc/blue-lagoon-and-marina-ltd'],
[2,'Young Island Resort','Young Island',None,'7,2',18,1130,'Sin el impuesto (11 %); el precio por noche no incluye el servicio','vc/young-island-resort']],
'KN':[[0,'Seaview Inn','Basseterre',None,'8,1',212,83,'Sin el impuesto (US$5); el precio por noche no incluye el servicio','kn/sea-view-inn'],
[1,'Timothy Beach Resort','Frigate Bay',None,'7,8',135,160,'Sin el impuesto (12 %); el precio por noche no incluye el servicio','kn/timothy-beach-resort'],
[2,'Park Hyatt St. Kitts','Christophe Harbour',None,'7,4',17,1136,'Sin el impuesto (10 %) ni la tasa municipal (2 %); el precio por noche no incluye el cargo del resort ni el servicio','kn/park-hyatt-st-kitts']],
'MC':[[0,'Hôtel de France','Monte Carlo',None,'8,3',1026,175,'Sin el impuesto (10 %) ni la tasa municipal (€2 por persona)','mc/de-france'],
[1,'Novotel Monte-Carlo','Monte Carlo',None,'8,4',3590,775,'Sin el impuesto (10 %) ni la tasa municipal (€3 por persona)','mc/monte-carlo-3'],
[1,'Fairmont Monte Carlo','Monte Carlo',4,'8,8',4626,842,'Sin el impuesto (11,5 %) ni la tasa municipal (€5 por persona); el precio por noche no incluye el cargo del resort','mc/fairmont-monte-carlo'],
[2,'Port Palace','Monte Carlo',4,'9,0',1683,1508,'Sin el impuesto (10 %) ni la tasa municipal (€5 por persona); esa noche solo quedaban suites','mc/port-palace']],
'SM':[[0,'Grand Hotel San Marino','Ciudad de San Marino',None,'8,3',669,106,'Sin el impuesto (3 %) ni la tasa municipal (€3 por persona); precio público de la página, sin el descuento Genius','sm/grand-san-marino'],
[1,'Hotel Titano','Ciudad de San Marino',None,'8,7',1509,109,'Sin el impuesto (3 %) ni la tasa municipal (€3 por persona); precio público de la página, sin el descuento Genius','sm/titano'],
[2,'Hotel Cesare','Ciudad de San Marino',None,'8,8',1984,116,'Sin el impuesto (3 %) ni la tasa municipal (€3 por persona); precio público de la página, sin el descuento Genius','sm/cesare']],
'SZ':[[0,'Entire Luxury Apartments','Mbabane',None,'7,9',407,47,'Sin el impuesto (14 %) ni la tasa municipal (SZL 9); precio público de la página, sin el descuento Genius','sz/entire-luxury-apartments'],
[1,'Hilton Garden Inn Mbabane','Mbabane',None,'8,9',1706,88,'Sin el impuesto (15 %) ni la tasa municipal (3 %)','sz/hilton-garden-inn-mbabane'],
[2,'Silverstone Lodge','Mbabane',None,'9,4',695,115,'Sin el impuesto (15 %) ni la tasa de destino (3 %); precio público de la página, sin el descuento Genius','sz/silverstone-falls']],
'MZ':[[0,'City Lodge Hotel Maputo','Maputo',None,'8,1',141,100,'Sin el impuesto (17 %) ni la tasa municipal (3 %)','mz/city-lodge-maputo-mozambique'],
[1,'Southern Sun Maputo','Maputo',None,'7,8',775,121,'Sin el impuesto (17 %); precio público de la página, sin el descuento Genius','mz/southern-sun-maputo'],
[1,'Hotel Cardoso','Maputo',None,'8,5',522,147,'Sin el impuesto (16 %); precio público de la página, sin el descuento Genius','mz/cardoso'],
[2,'Polana Serena Hotel','Maputo',None,'8,4',508,242,'Sin el impuesto (16 %); precio público de la página, sin el descuento de la oferta','mz/polana-serena']]}
