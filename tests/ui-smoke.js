'use strict';
/* Bedientest wie ein Nutzer: klickt sich durch alle Funktionen der laufenden Seite.
   In die Seite laden (Konsole oder Testwerkzeug):
     await new Promise(r=>{const s=document.createElement('script');s.src='tests/ui-smoke.js?'+Date.now();s.onload=r;document.head.appendChild(s)});
     await runSmoke()
   Downloads werden abgefangen und inhaltlich geprüft; confirm/alert/print sind Attrappen. */
async function runSmoke(opts={}){
  const log=[],fail=[];
  const ok=(cond,msg)=>{(cond?log:fail).push((cond?'ok   ':'FEHL ')+msg)};
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const sel=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new Event('change',{bubbles:true}))};
  const errors=[];window.addEventListener('error',e=>errors.push(e.message));

  // Attrappen
  const downloads=[];const origClick=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){if(this.download){downloads.push({name:this.download,href:this.href});return}return origClick.call(this)};
  const origRevoke=URL.revokeObjectURL;URL.revokeObjectURL=()=>{}; // Downloads bleiben lesbar
  const alerts=[];window.alert=m=>alerts.push(m);window.confirm=()=>true;
  window.print=()=>{window.dispatchEvent(new Event('beforeprint'));window.dispatchEvent(new Event('afterprint'))};
  const blobText=async d=>(await fetch(d.href)).text();
  const blobBytes=async d=>new Uint8Array(await (await fetch(d.href)).arrayBuffer());
  const menuClick=id=>{const b=$(id);b.closest('.menu').querySelector('.menu-btn').click();b.click()};

  // Testmodell als echte Datei über Drag&Drop
  function stlFile(name,boxes){
    const tris=[];for(const [x0,y0,z0,x1,y1,z1] of boxes){const v=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];[[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]].forEach(t=>tris.push(t.map(i=>v[i])))}
    const buf=new ArrayBuffer(84+tris.length*50),dv=new DataView(buf);dv.setUint32(80,tris.length,true);
    tris.forEach((t,i)=>t.flat().forEach((c,j)=>dv.setFloat32(84+i*50+12+j*4,c,true)));
    return new File([buf],name);
  }
  async function dropFile(...files){const dt=new DataTransfer();files.forEach(f=>dt.items.add(f));document.dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}));await wait(150)}

  // Ohne Live-Abfrage beginnen: die Prüfungen bis Abschnitt 13 erwarten die Slots der Vorlage
  const savedHosts=store.settings.printerHosts;store.settings.printerHosts={};slotState={printer:null,live:null,note:''};
  if(typeof prefsOnServer!=='undefined')prefsOnServer=false;   // Standardwerte nicht in den echten Datenordner schreiben

  /* 0) Haftungsausschluss beim ersten Start (Test lädt mit leerem Speicher) */
  ok($('disclaimerDlg').open,'Haftungsausschluss beim ersten Start sichtbar');
  $('disclaimerOk').click();
  ok(!$('disclaimerDlg').open&&localStorage.getItem('druckKonfigurator.disclaimer')===DISCLAIMER_VERSION,'„Verstanden“ schließt und merkt es sich');
  document.querySelector('.footnote [data-action="disclaimer"]').click();
  ok($('disclaimerDlg').open,'Haftungsausschluss über die Fußzeile erreichbar');$('disclaimerDlg').close();

  /* 1) Startzustand */
  ok(document.body.dataset.printer==='kobra_s1','Start: Kobra S1 aktiv');
  ok($('title').textContent.includes('Anycubic PLA High Speed'),'Start: PLA High Speed gewählt');
  ok($('matBadge').textContent==='Getestet','Start: Badge „Getestet“');
  ok($('export3mf').disabled&&$('export3mfNote').textContent.includes('Modell'),'3MF-Menüpunkt ohne Modell gesperrt mit Grund');

  /* 2) Druckerwechsel */
  document.querySelector('.printer-switch [data-printer="snapmaker_u1"]').click();await wait(50);
  ok(document.body.dataset.printer==='snapmaker_u1','Umschalten auf U1 färbt um');
  ok($('bedKindRow').classList.contains('hidden'),'U1: keine Druckbett-Auswahl');
  ok([...$('nozM').options].map(o=>o.value).join()==='steel_stainless,steel_hardened','U1: Düsenmaterialien Edelstahl/gehärtet');
  ok($('matBadge').textContent==='Allgemeiner Startwert','U1: getestetes Profil gilt als allgemein');
  ok($('warning').innerHTML.includes('Snapmaker U1'),'U1: Warnhinweis „nicht gegengetestet“');
  const sw=document.querySelector('.printer-switch');sw.querySelector('[aria-checked="true"]').focus();
  sw.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));await wait(30);
  ok(document.body.dataset.printer==='kobra_s1','Pfeiltaste wechselt Drucker zurück');
  { // Druckbett: nur beim Kobra S1; dickes Alu-Bett +5 °C, im Datenblatt vermerkt, wieder zurück
    const bed=()=>+(lastResult&&lastResult.m.bed);ok(!$('bedKindRow').classList.contains('hidden'),'Druckbett-Auswahl beim Kobra S1 sichtbar');
    const b0=bed();sel('bedKind','alu');
    ok(bed()===b0+5&&lastResult.preheatMin===10&&store.settings.bedKind==='alu'&&/dickes Alu-Bett/.test(JSON.stringify(lastResult.ordered)),'Druckbett Alu: Bett +5 °C, 10 min vorwärmen, Hinweis im Datenblatt');
    sel('bedKind','stock');ok(bed()===b0&&store.settings.bedKind==='stock','Druckbett Werksbett: wie vorher'); }

  /* 3) Alle Auswahloptionen durchspielen */
  let combos=0;
  for(const m of [...$('material').options].map(o=>o.value))for(const o of [...$('object').options].map(o=>o.value)){sel('material',m);sel('object',o);combos++}
  for(const id of ['goal','load','support','supportLevel'])for(const v of [...$(id).options].map(o=>o.value)){sel(id,v);combos++}
  ok(errors.length===0,combos+' Auswahlkombinationen ohne Fehler');
  sel('material','pla_hs');sel('object','general');sel('goal','balanced');sel('load','medium');sel('support','auto');sel('supportLevel','balanced');
  sel('supportLevel','minimal');ok($('thresh').value==='55','Stützreduzierung „Minimal“ setzt Überhangwinkel 55°');sel('supportLevel','balanced');
  sel('material','pla_cf');ok($('danger').textContent==='' ,'PLA-CF mit gehärteter Düse: keine Gefahrenwarnung');
  sel('nozM','brass');ok($('danger').textContent.includes('schleift'),'PLA-CF mit Messing: Gefahrenwarnung');
  sel('nozM','steel_hardened');sel('material','pla_hs');

  /* 4) Düsengrößen */
  for(const d of ['0.25','0.6','0.8']){sel('nozD',d);ok($('warning').innerHTML.includes('Umgerechnet'),'Düse '+d+': Umrechnungshinweis')}
  sel('nozD','0.4');

  /* 5) Modell laden */
  await dropFile(new File(['x'],'test.txt'));ok($('fileinfo').textContent.includes('nur STL, OBJ, 3MF oder ZIP'),'Falsches Format wird abgelehnt');
  await dropFile(new File(['x'],'teil.3mf'));ok($('fileinfo').textContent.includes('konnte nicht gelesen'),'Kaputte 3MF: verständliche Fehlermeldung');
  // Mehrere Teile: zwei STLs plus ZIP mit einer STL mit zwei getrennten Körpern
  const zipBytes=fflate.zipSync({'set/doppel.stl':new Uint8Array(await stlFile('d.stl',[[0,0,0,10,10,10],[30,0,0,40,10,4]]).arrayBuffer())});
  await dropFile(stlFile('a.stl',[[0,0,0,20,20,20]]),stlFile('b.stl',[[0,0,0,5,5,30]]),new File([zipBytes],'paket.zip'));await wait(150);
  const items=[...$('partList').querySelectorAll('[data-part]')];
  ok(!$('partList').classList.contains('hidden')&&items.length===4,'Mehrere Dateien + ZIP: Teileliste mit '+items.length+' Teilen');
  ok(items[2]&&items[2].textContent.includes('doppel.stl · Teil 1'),'Körper einer STL als eigene Teile');
  ok(items[0].getAttribute('aria-current')==='true'&&geom.name==='a.stl','Erstes Teil ist gewählt');
  items[1].click();await wait(50);
  ok(geom.name==='b.stl'&&$('partList').querySelector('[data-part="1"]').getAttribute('aria-current')==='true','Klick wählt Teil 2');
  ok($('summary').textContent.includes('30'),'Datenblatt zeigt Maße von Teil 2');
  // Überhangfarben bleiben sichtbar (10.9.0: leeres modVols übermalte das Teil in der Slotfarbe)
  // Umschalter Farben | Grenzwinkel unter dem Modell (10.9.0: leeres modVols übermalte das Teil auch ohne Wahl)
  if(Viewer.available()&&geom.n){setTab('3d');await wait(100);const side=[...Array(geom.n).keys()].find(i=>!geom.bed[i]&&geom.ang[i]<=0),hex=i=>Viewer.triColor(i).map(v=>v.toFixed(2)).join();
    document.querySelector('[data-vmode="overhang"]').click();await wait(50);
    ok(side!=null&&hex(side)==='0.25,0.66,0.96'&&store.settings.viewMode==='overhang'&&document.querySelector('[data-vmode="overhang"]').getAttribute('aria-pressed')==='true','Grenzwinkel: Seitenwand blau („unkritisch“)');
    document.querySelector('[data-vmode="colours"]').click();await wait(50);
    ok(hex(side)!=='0.25,0.66,0.96'&&$('ohBar').classList.contains('vm-colours'),'Farben: Teil in seiner Slotfarbe, Legende aus');setTab('settings')}
  // Werte je Teil: Teil 2 bekommt PETG, Halterung und Slot 2 – Teil 1 behält seine Auswahl
  ok(!$('partScope').classList.contains('hidden')&&$('partScopeName').textContent==='b.stl','Formular zeigt, für welches Teil es gilt');
  sel('material','petg');sel('object','holder');
  $('partSlot').value='1';$('partSlot').dispatchEvent(new Event('change'));
  $('partList').querySelector('[data-part="0"]').click();await wait(50);
  ok($('material').value==='pla_hs'&&$('object').value==='general','Teil 1 behält eigene Auswahl ('+$('material').value+'/'+$('object').value+')');
  $('partList').querySelector('[data-part="1"]').click();await wait(50);
  ok($('material').value==='petg'&&$('object').value==='holder'&&$('partSlot').value==='1','Teil 2: PETG, Halterung, Slot 2 gemerkt');
  { const c=$('partList').querySelector('[data-part-slot="1"]');ok(c&&c.textContent==='2'&&!c.classList.contains('std'),'Teileliste zeigt Slot von Teil 2 als Chip'); }
  const lastBefore=JSON.parse(JSON.stringify(store.last));
  menuClick('export3mf');await wait(50);
  ok(!$('partPlan').classList.contains('hidden')&&$('partPlanTable').querySelectorAll('tbody tr').length===4,'Export-Dialog: Tabelle mit 4 Teilen');
  ok(/PETG/.test($('partPlanTable').textContent)&&$('slotLegend').textContent.includes('Standard'),'Tabelle zeigt PETG-Teil, Standard-Slot beschriftet');
  $('export3mfSave').click();await wait(100);
  store.last=lastBefore;persist(); // gemerkten Slot nicht verstellen, spätere Prüfungen hängen daran
  const fm=downloads.filter(d=>d.name.endsWith('.3mf')).pop();
  {const z=fflate.unzipSync(await blobBytes(fm));const msx=fflate.strFromU8(z['Metadata/model_settings.config']);
   ok((msx.match(/<object id=/g)||[]).length===4&&Object.keys(z).filter(k=>k.startsWith('3D/Objects/')).length===4,'3MF mit 4 Objekten ('+fm.name+')');
   ok((msx.match(/key="extruder" value="2"/g)||[]).length===1&&/_2Slots\.3mf$/.test(fm.name),'Teil 2 auf Slot 2, Dateiname nennt 2 Slots');
   const ps=JSON.parse(fflate.strFromU8(z['Metadata/project_settings.config']));
   ok(ps.filament_type[1]==='PETG'&&/key="wall_loops"/.test(msx),'Slot 2 = PETG, eigene Werte als Objekt-Einstellung')}
  $('clear').click();await wait(50);
  ok($('partList').classList.contains('hidden')&&!project,'Leeren entfernt die Teileliste');
  /* Makerworld-3MF: zwei Objekte auf zwei Platten, für Bambu eingestellt → S1-Einstellungen, Platten bleiben */
  { const u8=s=>fflate.strToU8(s);
    const cubeXml=(id,s)=>{const b=[[0,0,0],[s,0,0],[s,s,0],[0,s,0],[0,0,s],[s,0,s],[s,s,s],[0,s,s]];const f=[[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]];
      return '<object id="'+id+'" type="model"><mesh><vertices>'+b.map(v=>'<vertex x="'+v[0]+'" y="'+v[1]+'" z="'+v[2]+'"/>').join('')+'</vertices><triangles>'+f.map(t=>'<triangle v1="'+t[0]+'" v2="'+t[1]+'" v3="'+t[2]+'"/>').join('')+'</triangles></mesh></object>'};
    const zipBytes2=fflate.zipSync({'_rels/.rels':u8('<Relationships><Relationship Target="/3D/3dmodel.model" Id="rel-1"/></Relationships>'),
      '3D/3dmodel.model':u8('<?xml version="1.0"?><model unit="millimeter" xmlns:p="x"><resources>'+cubeXml(1,20)+cubeXml(2,10)+'</resources><build><item objectid="1" transform="1 0 0 0 1 0 0 0 1 128 128 0"/><item objectid="2" transform="1 0 0 0 1 0 0 0 1 435.2 128 0"/></build></model>'),
      'Metadata/model_settings.config':u8('<?xml version="1.0"?><config><object id="1"><metadata key="name" value="Gross"/><metadata key="extruder" value="2"/><metadata key="enable_support" value="1"/><part id="1" subtype="normal_part"></part></object><object id="2"><metadata key="name" value="Klein"/><metadata key="extruder" value="1"/><part id="2" subtype="normal_part"></part></object>'+
        '<plate><metadata key="plater_id" value="1"/><model_instance><metadata key="object_id" value="1"/></model_instance></plate><plate><metadata key="plater_id" value="2"/><model_instance><metadata key="object_id" value="2"/></model_instance></plate></config>'),
      'Metadata/project_settings.config':u8('{"printer_settings_id":"Bambu Lab X1 Carbon 0.4 nozzle"}'),'Metadata/plate_1.gcode':u8('; alt')});
    await dropFile(new File([zipBytes2],'makerworld.3mf'));await wait(300);
    ok(project&&project.threemf&&project.parts.length===2&&project.parts[0].slot===1,'Makerworld-3MF geladen: 2 Teile, Slot des Designers übernommen');
    // seit 10.6: auch 3MF-Teile lassen sich drehen (Transformation des Objekts); ohne Zutun bleibt die Lage des Designers
    { const p0=project.parts[0],R0=p0.R;ok(!document.querySelector('.orient-tools [data-orient="x"]').disabled&&R0.every((v,i)=>v===IDENTITY3[i]),'3MF: Lage des Designers bleibt, Drehen möglich');
      document.querySelector('.orient-tools [data-orient="x"]').click();await wait(100);
      const z=fflate.strFromU8(fflate.unzipSync(exportBytes(0).bytes)['3D/3dmodel.model']);
      ok(!p0.R.every((v,i)=>v===IDENTITY3[i])&&/<item [^>]*transform="1 0 0 0 0 1 0 -1 0 /.test(z),'3MF gedreht: Drehung in der Transformation des Objekts');
      document.querySelector('.orient-tools [data-orient="reset"]').click();await wait(100); }
    menuClick('export3mf');await wait(50);
    ok($('exportSub').textContent.includes('Bambu Lab X1 Carbon')&&document.querySelector('#exportDlg fieldset.slots').classList.contains('hidden'),'Dialog: Bambu-Einstellungen werden ersetzt, kein Standard-Slot nötig');
    $('export3mfSave').click();await wait(150);
    const fz=downloads.filter(d=>d.name.endsWith('.3mf')).pop(),z=fflate.unzipSync(await blobBytes(fz));
    const ps=JSON.parse(fflate.strFromU8(z['Metadata/project_settings.config'])),msx=fflate.strFromU8(z['Metadata/model_settings.config']),root=fflate.strFromU8(z['3D/3dmodel.model']);
    ok(ps.printer_settings_id===exportTemplate('kobra_s1','0.4').printerPreset&&!z['Metadata/plate_1.gcode'],'Export: S1-Druckerprofil, alter G-Code entfernt');
    ok(/<object id="1">[\s\S]*?key="extruder" value="2"/.test(msx)&&!/key="enable_support" value="1"/.test(msx),'Export: Slot bleibt, Stützen-Vorgabe des Designers durch eigene Analyse ersetzt');
    ok(/transform="1 0 0 0 1 0 0 0 1 115 115 0"/.test(root)&&/transform="1 0 0 0 1 0 0 0 1 420 120 0"/.test(root),'Export: beide Platten auf die S1-Bettmitte gerückt');
    $('clear').click();await wait(50);}
  /* Bohrlöcher: Platte mit Loch Ø 5 → Vorschlag mit Häkchen, angehakt → Modifikator in der 3MF */
  { const tris=[],h=6,r=2.5,n=32,sq=a=>{const c=Math.cos(a),s=Math.sin(a),k=20/Math.max(Math.abs(c),Math.abs(s));return [20+k*c,20+k*s]},ci=a=>[20+r*Math.cos(a),20+r*Math.sin(a)];
    for(let i=0;i<n;i++){const a=2*Math.PI*i/n,b=2*Math.PI*(i+1)/n,[oa,ob,ia,ib]=[sq(a),sq(b),ci(a),ci(b)];
      tris.push([[...ia,h],[...oa,h],[...ob,h]],[[...ia,h],[...ob,h],[...ib,h]],[[...ia,0],[...ob,0],[...oa,0]],[[...ia,0],[...ib,0],[...ob,0]],[[...oa,0],[...ob,0],[...ob,h]],[[...oa,0],[...ob,h],[...oa,h]],[[...ia,0],[...ib,h],[...ib,0]],[[...ia,0],[...ia,h],[...ib,h]])}
    const buf=new ArrayBuffer(84+tris.length*50),dv=new DataView(buf);dv.setUint32(80,tris.length,true);tris.forEach((t,i)=>t.flat().forEach((c,j)=>dv.setFloat32(84+i*50+12+j*4,c,true)));
    await dropFile(new File([buf],'lochplatte.stl'));await wait(300);
    const cbs=[...$('holeList').querySelectorAll('[data-hole]')];
    ok(!$('holeBox').classList.contains('hidden')&&cbs.length===1&&!cbs[0].checked&&/Ø 5,0 mm/.test($('holeList').textContent),'Bohrloch vorgeschlagen, Häkchen nicht gesetzt ('+$('holeList').textContent.trim().slice(0,40)+')');
    menuClick('export3mf');await wait(50);$('export3mfSave').click();await wait(100);
    let z=fflate.unzipSync(await blobBytes(downloads.filter(d=>d.name.endsWith('.3mf')).pop()));
    ok(!/modifier_part/.test(fflate.strFromU8(z['Metadata/model_settings.config'])),'Ohne Häkchen: kein Modifikator');
    cbs[0].click();await wait(30);
    menuClick('export3mf');await wait(50);$('export3mfSave').click();await wait(100);
    z=fflate.unzipSync(await blobBytes(downloads.filter(d=>d.name.endsWith('.3mf')).pop()));
    const msh=fflate.strFromU8(z['Metadata/model_settings.config']);
    ok(/modifier_part/.test(msh)&&/sparse_infill_density" value="100%"/.test(msh),'Mit Häkchen: Modifikator mit 100 % Füllung');
    // gewähltes Loch bleibt bei Größe und Drehung gewählt (wird im neuen Netz wiedergefunden)
    { const p=project.parts[project.selected];setPartScale(p,[1.5,1.5,1.5]);await wait(80);
      ok(p.holes.length===1&&Math.abs(p.holes[0].r-3.75)<0.1,'Größe 150 %: Bohrloch bleibt gewählt (Ø '+(p.holes[0]?de(2*p.holes[0].r,1):'–')+' mm)');
      document.querySelector('.orient-tools [data-orient="x"]').click();await wait(120);
      ok(p.holes.length===1&&p.holes[0].axis!=='z','Gedreht: Bohrloch bleibt gewählt (jetzt Achse '+(p.holes[0]&&p.holes[0].axis)+')');
      setPartScale(p,[1,1,1]);document.querySelector('.orient-tools [data-orient="reset"]').click();await wait(80); }
    document.querySelector('.orient-tools [data-orient="x"]').click();await wait(80);
    ok(project.parts[0].holes.length===1&&$('holeList').querySelectorAll('[data-hole]:checked').length===1,'Nach Drehung neu erkannt, gewähltes Loch bleibt angehakt');
    $('clear').click();await wait(50);}
  sel('material','pla_hs');sel('object','general'); // Ausgangslage für die folgenden Prüfungen

  /* Ausrichtung: Pilz steht auf dem Stiel → Vorschlag Hut aufs Bett */
  await dropFile(stlFile('pilz.stl',[[15,15,0,25,25,20],[0,0,20,40,40,25]]));await wait(300);
  ok(!$('orientBox').classList.contains('hidden')&&/Stützen/.test($('orientInfo').textContent),'Ausrichtung: aktuelle Lage bewertet ('+$('orientInfo').textContent+')');
  ok(!$('orientSuggest').classList.contains('hidden'),'Ausrichtung: Vorschlag angezeigt');
  { const was=document.body.dataset.tab; setTab('settings'); // die kleine Vorschau steht im Tab „Druckwerte“ (seit der Aufteilung in Arbeitsschritte)
    ok(!$('miniView').classList.contains('hidden')&&$('miniView').querySelector('canvas')&&$('miniView').clientHeight>100,'Kleine 3D-Vorschau im Tab Druckwerte sichtbar');
    setTab(was); }
  $('orientSuggest').querySelector('[data-orient="apply"]').click();await wait(300);
  ok(Math.abs(geom.z-25)<1e-3&&analyze(geom,45).level==='none'&&$('orientSuggest').classList.contains('hidden'),'Vorschlag übernommen: keine Stützen mehr ('+$('orientInfo').textContent+')');
  document.querySelector('.orient-tools [data-orient="x"]').click();await wait(50);
  ok(Math.abs(geom.z-40)<1e-3,'↻ X: 90° gedreht (Höhe '+de(geom.z,1)+')');
  document.querySelector('.orient-tools [data-orient="reset"]').click();await wait(50);
  ok(Math.abs(geom.z-25)<1e-3&&Math.abs(geom.bedArea-100)<1,'Original: Lage aus der Datei');
  { let cb=null;const orig=Viewer.setPick;Viewer.setPick=(on,f)=>{cb=f};
    document.querySelector('.orient-tools [data-orient="pick"]').click();await wait(30);
    ok(document.body.dataset.tab==='3d'&&typeof cb==='function','Fläche aufs Bett: 3D-Ansicht mit Auswahlmodus');
    // oberste Fläche des Huts (z = 25, Normale nach oben) anklicken
    const top=[...Array(geom.n).keys()].find(i=>geom.ang[i]<-80&&geom.pos[i*9+2]>24.9);cb(top);await wait(50);
    Viewer.setPick=orig;
    ok(Math.abs(geom.bedArea-1600)<1,'Angeklickte Fläche liegt auf dem Bett (Auflage '+de(geom.bedArea,0)+' mm²)');
    setTab('settings');}
  $('clear').click();await wait(50);
  await dropFile(stlFile('pilz.stl',[[15,15,0,25,25,20],[0,0,20,40,40,25]]));
  ok($('fileinfo').textContent.includes('pilz.stl')&&$('modelCard').classList.contains('loaded'),'STL per Drag&Drop geladen');
  ok(!$('modelBadge').classList.contains('hidden'),'Tab-Badge „Modell“ sichtbar');
  ok($('supportGuide').textContent.includes('Baumstützen'),'Überhang erkannt → Baumstützen');
  ok(!$('export3mf').disabled,'3MF-Menüpunkt mit Modell und 0,4-mm-Düse frei');
  sel('nozD','0.6');ok($('export3mf').disabled&&$('export3mfNote').textContent.includes('0,4'),'3MF bei 0,6-mm-Düse gesperrt mit Grund');sel('nozD','0.4');

  /* 6) 3D-Ansicht */
  $('tab3d').click();await wait(80);
  ok(!$('view3d').hidden&&$('viewSettings').hidden,'Tab 3D-Ansicht zeigt Viewer');
  ok($('info').textContent.includes('pilz.stl')&&$('sx').textContent==='40,0 mm'&&$('sz').textContent==='25,0 mm','Untere Leiste: Name und Maße');
  ['btnWireframe','btnAxes','btnClip','btnMeasure'].forEach(id=>$(id).click());
  ok(!$('clipPanel').classList.contains('hidden'),'Schnitt-Panel sichtbar');
  $('clipAxisZ').click();$('clipSlider').value=40;$('clipSlider').dispatchEvent(new Event('input'));
  ok($('measureLabel').textContent.includes('Punkt'),'Messen aktiv mit Anleitung');
  $('thresh').value=60;$('thresh').dispatchEvent(new Event('input'));ok($('threshVal').textContent==='60°','Überhangwinkel-Regler');
  $('thresh').value=45;$('thresh').dispatchEvent(new Event('input'));
  ['btnWireframe','btnAxes','btnClip','btnMeasure'].forEach(id=>$(id).click());
  $('tabSettings').click();

  /* 7) Hilfe und Erklärungen */
  const help=document.querySelector('#ovPanel .ov-row:not([hidden]) .help');help.click();
  ok(!$('tip').hidden&&$('tip').textContent.length>20,'Erklärung per Klick');
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));ok($('tip').hidden,'Escape schließt Erklärung');
  document.querySelector('[data-action="help"]').click();ok($('helpDlg').open,'Hilfe-Dialog');$('helpDlg').close();

  /* 8) Profile: Werte anpassen */
  menuClick('editMat');ok($('editor').open,'Editor „Werte anpassen“ öffnet');
  $('ed_nozzle_1').value='219';$('edSave').click();
  ok($('matBadge').textContent==='Eigene Werte'&&$('material').selectedOptions[0].textContent.startsWith('★'),'Eigene Werte gespeichert (★, Badge)');
  ok(document.querySelector('#settings .ks .ks-v').textContent==='219 °C','Kennwert zeigt 219 °C');
  menuClick('editMat');$('ed_maxVol').value='abc';$('edSave').click();
  ok(/Volumengeschwindigkeit/.test(($('edFoot').previousElementSibling||{}).textContent||'')&&$('editor').open&&!alerts.length,'Ungültige Eingabe wird abgelehnt – Hinweis im Dialog, kein Browser-Fenster');
  $('edCancel').click();
  document.querySelector('[data-action="profiles"]').click();
  ok($('profilesDlg').open&&$('myList').textContent.includes('Anycubic PLA High Speed'),'Meine Profile listet Überschreibung');$('profilesDlg').close();

  /* 9) Neues Filament */
  menuClick('newMat');$('ed_kind').value='petg';$('ed_kind').dispatchEvent(new Event('change'));
  ok($('ed_bed').value==='75','Neues Filament übernimmt PETG-Vorlage');
  $('ed_name').value='Test-PETG Blau';$('edSave').click();
  ok($('title').textContent.includes('Test-PETG Blau'),'Neues Filament angelegt und gewählt');
  const newId=$('material').value;

  /* 10) Profile exportieren / importieren */
  menuClick('exportBtn');await wait(50);
  const prof=downloads.find(d=>d.name.includes('meine-profile'));
  const profJson=prof&&JSON.parse(await blobText(prof));
  ok(profJson&&profJson.profiles[newId]&&profJson.profiles.pla_hs.nozzle[1]===219,'Profil-Export enthält beide eigenen Profile');
  ok($('toast').textContent.includes('Profile'),'Toast nach Export');
  $('editMat').click();$('edDelete').click();
  ok(!$('material').querySelector('option[value="'+newId+'"]'),'Eigenes Filament gelöscht');
  const dt=new DataTransfer();dt.items.add(new File([JSON.stringify(profJson)],'p.json',{type:'application/json'}));
  const nAlerts=alerts.length;
  $('importFile').files=dt.files;$('importFile').dispatchEvent(new Event('change'));
  for(let i=0;i<30&&!$('material').querySelector('option[value="'+newId+'"]');i++)await wait(100); // Datei lesen dauert auf langsamen Rechnern länger
  ok(!!$('material').querySelector('option[value="'+newId+'"]'),'Import stellt gelöschtes Filament wieder her'+(alerts.length>nAlerts?' ('+alerts.slice(nAlerts).join(' | ')+')':''));
  sel('material','pla_hs');$('editMat').click();$('edReset').click();
  ok($('matBadge').textContent==='Getestet','Zurücksetzen auf Standard');

  /* 11) Düsen-Umrechnung */
  menuClick('settingsBtn');$('st_off').value='99';$('edSave').click();
  ok(/gültige Werte/.test(($('edFoot').previousElementSibling||{}).textContent||'')&&$('st_off').classList.contains('bad-input')&&!alerts.length,'Düsen-Umrechnung: ungültiger Wert abgelehnt, Feld markiert');
  $('st_off').value='6';$('edSave').click();sel('nozM','brass');
  ok($('warning').innerHTML.includes('6 °C'),'Düsen-Umrechnung wirkt (−6 °C bei Messing)');
  menuClick('settingsBtn');$('stReset').click();$('edSave').click();sel('nozM','steel_hardened');

  /* 12) Export-Menü: JSON, Text, Drucken */
  menuClick('orcaFilBtn');menuClick('orcaProcBtn');await wait(50);
  const fil=downloads.find(d=>d.name.endsWith('filament.json')),proc=downloads.find(d=>d.name.endsWith('process.json'));
  const filJ=fil&&JSON.parse(await blobText(fil)),procJ=proc&&JSON.parse(await blobText(proc));
  ok(filJ&&filJ.nozzle_temperature[0]==='215','Filament-JSON: 215 °C');
  ok(procJ&&procJ.inherits.includes('Kobra S1'),'Process-JSON erbt vom Kobra-S1-Preset');
  menuClick('copyBtn');await wait(300);ok(/Kopier/.test($('toast').textContent),'Als Text kopieren meldet Ergebnis ('+$('toast').textContent+')');
  document.querySelectorAll('details.fold').forEach(d=>{d.open=false});
  let openDuringPrint=0;window.addEventListener('beforeprint',()=>{setTimeout(()=>{},0)},{once:true});
  const origPrint=window.print;window.print=()=>{window.dispatchEvent(new Event('beforeprint'));openDuringPrint=[...document.querySelectorAll('details.fold')].filter(d=>d.open).length;window.dispatchEvent(new Event('afterprint'))};
  menuClick('printBtn');
  ok(openDuringPrint===document.querySelectorAll('details.fold').length,'Drucken öffnet alle Bereiche');
  ok([...document.querySelectorAll('details.fold')].every(d=>!d.open),'… und stellt sie danach wieder her');
  window.print=origPrint;

  /* 13) 3MF-Export */
  menuClick('export3mf');ok($('exportDlg').open,'3MF-Dialog öffnet');
  ok(document.querySelectorAll('input[name="slot"]').length===4,'4 Slots aus der Vorlage');
  ok(/Slot, in dem dein PLA steckt/.test($('slotHint').textContent),'Hinweis nennt das gewählte Filament ('+$('slotHint').textContent.slice(0,45)+')');
  document.querySelector('input[name="slot"][value="2"]').click();await wait(30);
  ok($('changesTitle').textContent.match(/\d+ Werte/),'Änderungsliste: '+$('changesTitle').textContent);
  ok($('slotWarn').classList.contains('hidden'),'Slot 3 (PLA) passt zu PLA: kein Hinweis');
  $('export3mfSave').click();await wait(100);
  const f3=downloads.filter(d=>d.name.endsWith('.3mf')).pop();
  ok(f3&&f3.name==='pilz_KobraS1_Slot3.3mf','Dateiname '+(f3&&f3.name));
  if(f3){const z=fflate.unzipSync(await blobBytes(f3));const ps=JSON.parse(fflate.strFromU8(z['Metadata/project_settings.config']));
    ok(ps.nozzle_temperature[2]==='215'&&ps.nozzle_temperature[0]==='205','3MF: Temperatur nur in Slot 3');
    ok(fflate.strFromU8(z['Metadata/model_settings.config']).includes('key="extruder" value="3"'),'3MF: Modell auf Slot 3');
    ok(ps.enable_support==='1','3MF: Stützen aktiviert (Pilz)')}
  ok($('toast').textContent.includes('3MF gespeichert'),'Toast nach 3MF-Export');
  document.querySelector('.printer-switch [data-printer="snapmaker_u1"]').click();sel('material','pla_hs');
  menuClick('export3mf');document.querySelector('input[name="slot"][value="3"]').click();await wait(30);
  // Die Vorlage sagt nichts über die echte Belegung → kein Hinweis und kein Filamenttyp in der Liste
  ok($('slotWarn').classList.contains('hidden')&&!/PLA|PETG/.test($('slotList').textContent),'U1 ohne bekannte Belegung: kein Vorlagen-Typ, kein Hinweis');
  $('exportDlg').close();
  menuClick('export3mf');ok(document.querySelector('input[name="slot"]:checked').value==='0','U1: zuletzt gespeicherter Slot noch nicht gesetzt → Slot 1');$('exportDlg').close();

  /* 13b) Drucker-Verbindung und Live-Belegung (nur lesende Abfragen); Hosts via runSmoke({hosts}) */
  /* Belegung von Hand eintragen (Originalfirmware): Slot 2 = PETG schwarz → Dialog, 3MF, Teileliste */
  { if(!geom)await dropFile(stlFile('pilz.stl',[[15,15,0,25,25,20],[0,0,20,40,40,25]]));
    menuClick('export3mf');await wait(50);
    $('slotEditBtn').click();
    ok($('slotDlg').open&&document.querySelectorAll('[data-slot-type]').length===4,'Eintragen: 4 Slots zum Ausfüllen');
    const t=document.querySelector('[data-slot-type="1"]');t.value='PETG';document.querySelector('[data-slot-colour="1"]').value='#101010';
    document.querySelector('[data-slot-type="3"]').value='';
    $('slotEditSave').click();await wait(50);
    ok(/Von Hand eingetragen/.test($('slotSource').textContent)&&/Slot 2 · PETG/.test($('slotList').textContent)&&/Slot 4 · leer/.test($('slotList').textContent),'Eintragen: Dialog zeigt die eigene Belegung');
    document.querySelector('input[name="slot"][value="0"]').click();await wait(30);
    $('export3mfSave').click();await wait(100);
    const zz=fflate.unzipSync(await blobBytes(downloads.filter(d=>d.name.endsWith('.3mf')).pop()));
    const pz=JSON.parse(fflate.strFromU8(zz['Metadata/project_settings.config']));
    ok(pz.filament_type[1]==='PETG'&&pz.filament_colour[1]==='#101010'&&/PETG/.test(pz.filament_settings_id[1]),'Eintragen: 3MF hat Slot 2 = PETG schwarz mit PETG-Preset');
    loadStore();ok(store.settings.manualSlots&&store.settings.manualSlots[$('printer').value][1].type==='PETG','Eintragen: bleibt gespeichert');
    menuClick('export3mf');await wait(50);$('slotEditBtn').click();$('slotEditReset').click();await wait(50);
    ok(/unbekannt/.test($('slotSource').textContent)&&!(store.settings.manualSlots||{})[$('printer').value]&&!/PLA|PETG/.test($('slotList').textContent),'Eingabe löschen: Belegung wieder unbekannt, keine Typen aus der Vorlage');
    /* Zweite ACE von Hand (Kobra S1): 8 Slots, Slot 6 = PETG → 3MF mit 8 Filamenten; der S1 bietet höchstens 2 Einheiten an */
    const prevPrinter=document.body.dataset.printer;
    $('exportDlg').close();document.querySelector('.printer-switch [data-printer="kobra_s1"]').click();await wait(120);
    menuClick('export3mf');await wait(50);
    $('slotEditBtn').click();
    ok(!$('slotAceRow').classList.contains('hidden')&&$('slotAceCount').options.length===2,'Zwei ACE: Auswahl 1–2 Einheiten beim S1');
    $('slotAceCount').value='2';$('slotAceCount').dispatchEvent(new Event('change'));await wait(50);
    ok(document.querySelectorAll('[data-slot-type]').length===8&&/Slot 5 · ACE 2/.test($('slotEditRows').textContent),'Zwei ACE: 8 Slots, Slot 5 = ACE 2');
    if(document.querySelectorAll('[data-slot-type]').length===8){
    document.querySelector('[data-slot-type="5"]').value='PETG';document.querySelector('[data-slot-colour="5"]').value='#00aa00';
    $('slotEditSave').click();await wait(50);
    ok(document.querySelectorAll('#slotList input[name="slot"]').length===8&&/Slot 6 · ACE 2 · PETG/.test($('slotList').textContent),'Zwei ACE: Export-Dialog zeigt 8 Slots');
    document.querySelector('input[name="slot"][value="5"]').click();await wait(30);
    $('export3mfSave').click();await wait(100);
    { const z2=fflate.unzipSync(await blobBytes(downloads.filter(d=>d.name.endsWith('.3mf')).pop()));
      const p2=JSON.parse(fflate.strFromU8(z2['Metadata/project_settings.config'])),m2=fflate.strFromU8(z2['Metadata/model_settings.config']);
      ok(p2.filament_settings_id.length===8&&p2.filament_colour[5]==='#00AA00'&&/key="extruder" value="6"/.test(m2),'Zwei ACE: 3MF mit 8 Filamenten, Teil druckt aus Slot 6 (Farbe aus der Belegung)'); }
    menuClick('export3mf');await wait(50);$('slotEditBtn').click();
    $('slotAceCount').value='1';$('slotAceCount').dispatchEvent(new Event('change'));await wait(30);
    ok(document.querySelectorAll('[data-slot-type]').length===4,'Zurück auf eine ACE: 4 Slots');
    $('slotEditReset').click();await wait(50);}
    /* Werkstatt mit zwei Einheiten: Reiter je ACE, Slot-Nummern laufen weiter */
    { const saved=wb.st,box=(id,t)=>({id,auto_feed:0,loaded_slot:-1,temp:24,drying:{status:id,target_temp:45,duration:240,remain_time:100},slots:[0,1,2,3].map(i=>({index:i,type:t,colour:'#336699',present:true,loaded:false,rfid:false}))});
      try{ wb.st={connected:true,state:'free',printing:false,temps:{},fans:{},lights:[],ace:[box(0,'PLA'),box(1,'PETG')],has_ace:1};wb.box=0;wbRender();
        ok($('wbAceTabs').querySelectorAll('button').length===2&&/trocknet/.test($('wbAceTabs').textContent),'Werkstatt: Reiter ACE 1/ACE 2, ACE 2 trocknet');
        $('wbAceTabs').querySelectorAll('button')[1].click();
        ok([...$('wbAceSlots').querySelectorAll('.wb-swatch span')].map(x=>x.textContent).join()==='5,6,7,8'&&/PETG/.test($('wbAceSlots').textContent),'Werkstatt: ACE 2 zeigt Slot 5–8');
        /* Farbwechsel (ace_activity): Zeile mit Farben und Text, neuer Slot pulsiert */
        wb.st=Object.assign({},wb.st,{ace_activity:{phase:'load',from:0,to:5,since:Date.now()/1000-12,busy:true}});wbRender();
        ok(!$('wbAceAct').classList.contains('hidden')&&/Slot 6/.test($('wbAceAct').textContent)&&$('wbAceAct').querySelectorAll('i').length===2&&/0:1[0-9]/.test($('wbAceAct').textContent),'Werkstatt: Farbwechsel-Zeile (Slot 1 → Slot 6, Zeit)');
        ok($('wbAceSlots').querySelectorAll('li.feeding').length===1&&$('wbAceSlots').querySelector('li.feeding .wb-swatch span').textContent==='6','Werkstatt: geladener Slot pulsiert');
        wb.st=Object.assign({},wb.st,{ace_activity:{phase:'unload',from:5,to:-1,since:Date.now()/1000}});wbRender();
        ok(/zurückgezogen|retracting/.test($('wbAceAct').textContent)&&$('wbAceSlots').querySelectorAll('li.outgoing').length===1,'Werkstatt: Zurückziehen markiert den alten Slot');
        wb.st=Object.assign({},wb.st,{ace_activity:null});wbRender();
        ok($('wbAceAct').classList.contains('hidden'),'Werkstatt: ohne ACE-Tätigkeit keine Zeile');
      }catch(e){ok(false,'Werkstatt mit zwei ACE: '+e.message)}
      finally{wb.st=saved;wb.box=0;if(saved)wbRender()} }
    /* Designer-3MF ohne Stützen: Vorschlag aus (2026-12-05 Cube Tetris – Baumstützen kollidierten, Orca 155); eigene Wahl gewinnt */
    { try{ const I={...currentInput(),object:'overhang',support:'auto',overrides:null},c0={getMat,settings:store.settings};
        ok(compute(I,null,c0).supOn===true,'Stützen ohne Designer-Angabe: an (Überhang-Objekt)');
        const r1=compute(I,null,{...c0,designerSupport:false});
        ok(r1.supOn===false&&r1.sup==='Aus – wie vom Designer','Designer ohne Stützen: aus ('+r1.sup+')');
        ok(compute({...I,overrides:{support:'on'}},null,{...c0,designerSupport:false}).supOn===true,'Designer ohne Stützen, selbst eingeschaltet: an');
        const keep=project;project={threemf:{settings:{enable_support:'0'}},parts:[]};
        ok(designerSupport({dSupport:'1'})===true&&designerSupport({})===false&&designerSupport(null)===false,'designerSupport: Objekt vor Projekt');
        project=null;ok(designerSupport({dSupport:'0'})===null,'designerSupport: ohne 3MF keine Angabe');project=keep;
      }catch(e){ok(false,'Designer-Stützen: '+e.message)} }
    /* Designer-Werte aus der 3MF (2026-12-06): nur bewusst geänderte, Modellwerte; Rang Anpassung > Designer > Standard */
    { try{ const keep=project;
        project={threemf:{settings:{different_settings_to_system:['wall_loops;sparse_infill_density;sparse_infill_pattern;brim_type;nozzle_temperature;outer_wall_speed;support_style;seam_position','',''],
          wall_loops:'1',sparse_infill_density:'10%',sparse_infill_pattern:'grid',brim_type:'no_brim',brim_width:'5',nozzle_temperature:['230'],outer_wall_speed:'300',support_style:'tree_strong',seam_position:'back',top_shell_layers:'9'}},parts:[]};
        const d=designerValues({dSettings:{wall_loops:'4',layer_height:'0.12',ironing_type:'top',sparse_infill_pattern:'adaptivecubic'}});
        ok(d.w===4&&d.inf===10&&d.pattern==='Gitter'&&d.brim==='Nicht nötig'&&d['x:support_style']==='tree_strong'&&d.seam==='Hinten'&&d['x:ironing_type']==='top','Designer-Werte übernommen: '+JSON.stringify(d));
        ok(d.t===undefined&&d.nozzle===undefined&&d.sp_outer===undefined&&d.layer===undefined,'Designer: nur bewusste Modellwerte (kein Tempo/Temperatur, Schichthöhe nicht aus Objekt)');
        { const bb=designerValues({dSettings:{brim_type:'outer_only',brim_width:'7'}}); ok(bb.brim==='8 mm'&&bb.brim_kind==='outer','Designer-Brim außen 7 mm → 8 mm: '+JSON.stringify(bb)); }
        project=null;ok(designerValues({})===null,'ohne 3MF keine Designer-Werte');project=keep;
        const I={...currentInput(),overrides:null},c0={getMat,settings:store.settings};
        const r1=compute(I,null,{...c0,designer:{w:7}});
        ok(r1.w===7&&r1.ordered.flatMap(x=>x[1]).some(x=>x&&/esigner/.test(x[2]||'')),'Designer-Wert im Datenblatt markiert (Wände '+r1.w+')');
        ok(compute({...I,overrides:{w:2}},null,{...c0,designer:{w:7}}).w===2,'eigene Anpassung schlägt Designer');
      }catch(e){ok(false,'Designer-Werte: '+e.message)} }
    /* Tempo Kobra S1 (2026-12-06): Schnell = Anycubic-Profil, Ausgewogen = Mitte, Qualität wie bisher, Maximal = Druckergrenzen */
    { try{ const c0={getMat,settings:store.settings},run=g=>compute({...currentInput(),printer:'kobra_s1',material:'pla_hs',object:'general',goal:g,load:'medium',overrides:null},null,c0);
        const q=run('quality'),b=run('balanced'),f=run('fast'),x=run('max');
        ok(f.sp_outer===200&&f.sp_inner===300&&f.top===200&&f.sp_first===50&&f.w===2&&f.inf===15,'S1 Schnell = Anycubic-Profil: '+[f.sp_outer,f.sp_inner,f.top,f.sp_first,f.w,f.inf]);
        ok(b.sp_outer===150&&b.sp_outer>q.sp_outer&&b.w===3,'S1 Ausgewogen dazwischen: '+[q.sp_outer,b.sp_outer,f.sp_outer]);
        ok(q.sp_outer===80,'S1 Qualität unverändert: '+q.sp_outer);
        ok(x.sp_outer===600&&x.sp_fill===600&&x.accel===20000&&x.sp_first===50&&x.warn.some(w=>/Maximal/.test(w)),'S1 Maximal: '+[x.sp_outer,x.sp_fill,x.accel,x.sp_first]);
        const tp=compute({...currentInput(),printer:'kobra_s1',material:'tpu',object:'general',goal:'max',load:'medium',overrides:null},null,c0);
        ok(tp.sp_outer<200,'TPU bleibt langsam auch bei Maximal: '+tp.sp_outer);
        ok(compute({...currentInput(),printer:'kobra_s1',material:'pla_hs',goal:'fast',overrides:{sp_outer:90}},null,c0).sp_outer===90,'eigene Anpassung schlägt Schnell');
      }catch(e){ok(false,'Tempo S1: '+e.message)} }
    /* Lüfter-Schwellen aus dem Orca-Profil: ABS-Slot bekommt die ABS-Werte (nicht die der PLA-Vorlage), Datenblatt zeigt sie */
    { try{ const c=orcaCooling('kobra_s1','0.4','abs');
        ok(c&&c.fullLayer===100&&c.coolTime===30&&c.overhangSpeed===80&&c.overhangThr==='25%'&&c.slowTime===3,'Orca-Kühlung ABS (Kobra S1): '+JSON.stringify(c));
        const tpl=exportTemplate('kobra_s1','0.4'),r=lastResult;
        if(r){ const fake=Object.assign({},r,{fans2:null,m:Object.assign({},r.m,{kind:'abs',pa:null})});
          const set=buildProjectSettings(tpl,fake,0,null).settings;
          ok(set.additional_cooling_fan_speed[0]==='0'&&set.full_fan_speed_layer[0]==='100'&&set.overhang_fan_speed[0]==='80'&&set.pressure_advance[0]==='0.04','3MF: ABS-Slot mit Werten des ABS-Profils (Hilfslüfter '+set.additional_cooling_fan_speed[0]+', Rampe '+set.full_fan_speed_layer[0]+', Überhang '+set.overhang_fan_speed[0]+', PA '+set.pressure_advance[0]+')'); }
        const rows=(lastResult&&lastResult.ordered||[]).flatMap(sec=>sec[1]).map(x=>x[0]);
        ok(rows.includes('Lüfter-Anlauf')&&rows.includes('Überhänge / Brücken')&&rows.includes('Kurze Schichten'),'Datenblatt: Lüfter-Schwellen aus dem Orca-Profil');
      }catch(e){ok(false,'Orca-Kühlung: '+e.message)} }
    /* Druckkopf-Grafik (js/head-ui.js): Werte aus Drucker-Stand und Vorschau, Leistung von der HA-Karte */
    { const saved=wb.st,keep={data:lv.data,name:lv.name,at:lv.at,hs:lv.hs,pos:lv.pos},val=k=>document.querySelector('[data-hd-k="'+k+'"] .hd-val').textContent;
      try{ wb.st={connected:true,state:'busy',printing:true,temps:{curr_nozzle_temp:204.6,target_nozzle_temp:205,curr_hotbed_temp:60,target_hotbed_temp:60},fans:{fan_speed_pct:100,aux_fan_speed_pct:40,box_fan_level:0},lights:[],
          ace:[{id:0,slots:[{index:0,type:'PLA',colour:'#ff0000',present:true,loaded:false},{index:1,type:'PETG',colour:'#00ff00',present:true,loaded:true}]}],has_ace:1,job:{name:'hd.gcode',layer:5,layers:10,progress:50}};
        lv.name='hd.gcode';lv.hs=null;lv.at={li:1,frac:0.5};lv.pos=new Float32Array([0,0,0,10,0,0.2,0,0,0,10,0,0.4]);
        lv.data={count:2,layers:[[0.2,0],[0.4,1]],v:new Uint8Array([25,50]),speed_unit:2,changes:[0,3],layer_xs:[0.08,0.1]};
        hdRender(wb.st);
        ok(val('speed')==='100 mm/s'&&/^10[,.]0 mm³\/s$/.test(val('flow'))&&val('changes')==='1 / 3'&&val('layer')==='5 / 10'&&val('nozzle')==='205°','Druckkopf: Speed, Fluss, Farbwechsel, Schicht, Düse ('+['speed','flow','changes','layer','nozzle'].map(val).join(' | ')+')');
        ok(document.querySelector('[data-hd="slot"]').textContent==='2'&&document.querySelector('[data-hd="mat"]').textContent==='PETG'&&document.querySelectorAll('.hd-row.done').length===4,'Druckkopf: geladener Slot 2 (PETG), Schichten halb');
        ok(document.querySelector('[data-hd-k="power"]').classList.contains('hidden'),'Druckkopf: ohne Home Assistant keine Energie');
        window.postMessage({druckwerkstatt:'leistung',w:112},location.origin);await wait(50);
        ok(val('power')==='112 W','Druckkopf: Leistung von der HA-Karte');
        { const sd=typeof spoolData!=='undefined'?spoolData:undefined;
          try{ spoolData={spools:[],maintenance:{total_h:194.13,items:[{key:'nozzle',hours:12.5},{key:'axes',hours:100}]}};hdRender(wb.st);
            const sub=document.querySelectorAll('[data-hd-k="hours"] text')[2].textContent;
            ok(val('hours')==='12 h 30 min'&&/194 h 8 min/.test(sub),'Druckkopf: Druckzeit Düse, darunter gesamt ('+val('hours')+' | '+sub+')'); }
          finally{spoolData=sd} }
      }catch(e){ok(false,'Druckkopf-Grafik: '+e.message)}
      finally{Object.assign(lv,keep);hd.powerW=null;wb.st=saved;if(saved)wbRender()} }
    $('exportDlg').close();
    if(prevPrinter!=='kobra_s1'){document.querySelector('.printer-switch [data-printer="'+prevPrinter+'"]').click();await wait(120);}}

  /* Anderer Drucker aus den Orca-Profilen: Auswahl, Datenblatt, Export mit dessen Profil, zurück zum S1 */
  { document.querySelector('.printer-switch [data-printer="orca"]').click();
    ok($('pickerDlg').open&&$('pickVendor').options.length>50,'Druckerauswahl öffnet ('+$('pickVendor').options.length+' Hersteller)');
    $('pickVendor').value='Creality';$('pickVendor').dispatchEvent(new Event('change'));
    $('pickSearch').value='Ender-3 V3 SE';$('pickSearch').dispatchEvent(new Event('input'));
    const pick=$('pickList').querySelector('[data-pick="Creality Ender-3 V3 SE 0.4 nozzle"]');
    ok(!!pick,'Suche findet den Ender-3 V3 SE mit 0,4-mm-Düse');
    pick.click();for(let i=0;i<50&&document.body.dataset.printer!=='orca';i++)await wait(100);
    ok(document.body.dataset.printer==='orca'&&$('printerOrcaLabel').textContent.includes('Ender-3 V3 SE')&&!$('pickerDlg').open,'Ender-3 V3 SE aktiv, Kopfzeile zeigt ihn');
    ok(/allgemeine Startwerte/.test($('warning').textContent)&&lastResult.sp_outer<=60,'Datenblatt: Hinweis + Außenwand auf Orca-Profil begrenzt ('+lastResult.sp_outer+' mm/s)');
    if(!geom)await dropFile(stlFile('pilz.stl',[[15,15,0,25,25,20],[0,0,20,40,40,25]]));
    menuClick('export3mf');await wait(60);$('export3mfSave').click();await wait(150);
    const fo=downloads.filter(d=>d.name.endsWith('.3mf')).pop(),zo=fflate.unzipSync(await blobBytes(fo)),po=JSON.parse(fflate.strFromU8(zo['Metadata/project_settings.config']));
    ok(po.printer_settings_id==='Creality Ender-3 V3 SE 0.4 nozzle'&&/Ender3V3SE/.test(po.print_settings_id)&&JSON.stringify(po.printable_area).includes('220x220'),'3MF mit Ender-Druckerprofil, Prozessprofil und 220er Bett ('+fo.name+')');
    // Anderer Anycubic mit LAN-Modus (experimentell): Kobra 3 – Druckersteuerung frei, ohne Hilfs-/Gehäuselüfter, Abzeichen in der Auswahl
    await activateOrcaPrinter('Anycubic','Anycubic Kobra 3 0.4 nozzle');await wait(150);
    ok(isLanPrinter(lastResult.printer)&&lanModelOf(lastResult.printer).key==='kobra_3'&&linkId('orca')==='kobra_s1','Kobra 3: LAN-Drucker, nutzt die Druckerverbindung');
    ok(!$('ovRows').querySelector('[data-ov="fan_aux"]')&&!lastResult.fans2,'Kobra 3: keine Hilfs-/Gehäuselüfter-Werte');
    fillPickerVendors();$('pickSearch').value='';$('pickVendor').value='Anycubic';renderPickerList();
    ok(/LAN · experimentell/.test($('pickList').textContent),'Druckerauswahl: Abzeichen „LAN · experimentell“');
    document.querySelector('.printer-switch [data-printer="kobra_s1"]').click();await wait(80);
    ok(document.body.dataset.printer==='kobra_s1','Zurück zum Kobra S1');}

  if(opts.hosts){
    sel('material','petg');
    document.querySelector('[data-action="link"]').click();ok($('linkDlg').open,'Dialog Drucker-Verbindung');
    $('host_kobra_s1').value='kein host!';$('linkSave').click();ok($('linkDlg').open&&$('linkRes_kobra_s1').textContent.includes('Ungültig'),'Ungültige Adresse abgelehnt');
    $('host_kobra_s1').value=opts.hosts.kobra_s1;$('host_snapmaker_u1').value=opts.hosts.snapmaker_u1;
    await testLink('kobra_s1');await testLink('snapmaker_u1');
    ok($('linkRes_kobra_s1').classList.contains('good'),'Test S1: '+$('linkRes_kobra_s1').textContent);
    ok($('linkRes_snapmaker_u1').classList.contains('good'),'Test U1: '+$('linkRes_snapmaker_u1').textContent);
    $('linkSave').click();ok(store.settings.printerHosts.kobra_s1===opts.hosts.kobra_s1,'IPs gespeichert');
    for(const pid of ['kobra_s1','snapmaker_u1']){
      document.querySelector('.printer-switch [data-printer="'+pid+'"]').click();
      if(!geom)await dropFile(stlFile('pilz.stl',[[15,15,0,25,25,20],[0,0,20,40,40,25]]));
      menuClick('export3mf');for(let i=0;i<180&&!document.querySelector('.slot-source.live, .slot-source.fallback');i++)await wait(100);
      ok(document.querySelector('.slot-source.live'),pid+': '+$('slotSource').textContent);
      const checked=document.querySelector('input[name="slot"]:checked').closest('.slot').textContent;
      ok(/PETG/.test(checked),pid+': PETG-Slot vorausgewählt ('+checked.replace(/\s+/g,' ').trim()+')');
      $('export3mfSave').click();await wait(100);
      const f=downloads.filter(d=>d.name.endsWith('.3mf')).pop();
      const z=fflate.unzipSync(await blobBytes(f)),ps=JSON.parse(fflate.strFromU8(z['Metadata/project_settings.config']));
      ok(ps.filament_type.some(t=>t!=='PLA'),pid+': echte Slot-Typen in der 3MF ('+ps.filament_type.join(',')+')');
    }
    document.querySelector('.printer-switch [data-printer="kobra_s1"]').click(); // S1 bekommt eine Adresse, die nie antwortet
    store.settings.printerHosts={kobra_s1:'10.255.255.1',snapmaker_u1:''};slotState={printer:null,live:null,note:''};
    menuClick('export3mf');for(let i=0;i<180&&!document.querySelector('.slot-source.fallback');i++)await wait(100);
    ok(document.querySelector('.slot-source.fallback')&&/antwortet nicht|nicht erreichbar/.test($('slotSource').textContent),'Drucker nicht erreichbar → Vorlage mit Hinweis ('+$('slotSource').textContent+')');
    $('exportDlg').close();store.settings.printerHosts=opts.hosts;persist();
  }

  /* 13a) Anordnen nach Grundfläche (js/nest.js, Web Worker): zwei Dreiecke 220 mm passen ineinander auf eine Platte */
  { const L=220,tri=[[0,0],[L,0],[0,L]],h=5,T=[];
    T.push([[0,0,0],[0,L,0],[L,0,0]],[[0,0,h],[L,0,h],[0,L,h]]);
    tri.forEach((a,k)=>{const b=tri[(k+1)%3];T.push([[...a,0],[...b,0],[...b,h]],[[...a,0],[...b,h],[...a,h]])});
    const triFile=n=>{const buf=new ArrayBuffer(84+T.length*50),dv=new DataView(buf);dv.setUint32(80,T.length,true);T.forEach((t,i)=>t.flat().forEach((c,j)=>dv.setFloat32(84+i*50+12+j*4,c,true)));return new File([buf],n)};
    await dropFile(triFile('dreieck-a.stl'),triFile('dreieck-b.stl'));await wait(200);
    const busy=nestBusy();
    for(let i=0;i<150&&nestBusy();i++)await wait(100);
    ok(!nestBusy()&&projectLayout(plTpl()).count===1,'Zwei Dreiecke 220 mm: im Hintergrund ineinander gelegt, eine Platte'+(busy?' (Worker)':' (sofort)'));
    const lay=projectLayout(plTpl());ok(Math.abs(lay.places[0].ang-lay.places[1].ang)===180,'gegeneinander gedreht');
    renderPlates();ok(document.querySelectorAll('#plateList .plate-svg path[data-pick]').length===2&&!$('plateNestBusy').textContent,'Draufsicht mit Umrissen, kein „ordne an“ mehr');
    // Warteschlange desselben Projekts mit mehr Platten: Hinweis, neu anlegen nur solange nichts gedruckt ist
    queueRelayoutHint({name:project.name,items:[{plate:1,state:'wait'},{plate:2,state:'wait'}]},null);
    ok(!$('queueRelayout').classList.contains('hidden')&&/1 statt 2 Platten/.test($('queueRelayout').textContent)&&!!$('queueRelayoutGo'),'Warteschlange: „1 statt 2 Platten“ mit „neu anlegen“');
    queueRelayoutHint({name:project.name,items:[{plate:1,state:'done'},{plate:2,state:'wait'}]},null);
    ok(!$('queueRelayoutGo')&&/Gedruckte Teile/.test($('queueRelayout').textContent),'nach gedruckter Platte: nur Hinweis, gedruckte Teile entfernen');
    queueRelayoutHint({name:'anderes.stl',items:[{plate:1,state:'wait'},{plate:2,state:'wait'}]},null);
    ok($('queueRelayout').classList.contains('hidden'),'andere Warteschlange: kein Hinweis'); }
  /* 13b) Seit 8.3/9.x: Platten, Kopien, Modell hinzufügen, Slot-Wahl, Werte je Auftrag, Spulen, Sprache/Darstellung */
  {
    const mk=(n,x,y,z)=>stlFile(n,[[0,0,0,x,y,z]]);
    await dropFile(mk('gross.stl',150,120,20),mk('klein.stl',60,60,30));await wait(300);
    ok(project.parts.length===2&&!$('plateBox').classList.contains('hidden'),'Platten-Übersicht bei zwei Teilen');
    ok(projectLayout(plTpl()).count===1&&document.querySelectorAll('#plateList .plate-svg [data-pick]').length===2,'beide Teile auf einer Platte mit Draufsicht');
    selectPart(1);{const po=$('partList').querySelector('[data-pcount-open]');ok(!!po&&!$('partList').querySelector('[data-copies="1"]'),'Gleiche Anzahl im Modell: eigene Anzahl erst über „Anzahl nur für dieses Teil …“');po.click();await wait(50)}
    $('partList').querySelector('[data-copies="1"]').click();await wait(100);
    ok(project.parts.length===3&&samePlacements(project.parts[1]).length===2,'Anzahl + legt eine Kopie an (gleiche Einstellungen)');
    selectPart(0);await wait(50);const mv=document.querySelector('#partList [data-part-move="0"]');mv.value=String(projectLayout(plTpl()).count+1);mv.dispatchEvent(new Event('change',{bubbles:true}));await wait(100);
    ok(projectLayout(plTpl()).count===2&&!$('plateAuto').classList.contains('hidden'),'Teil auf neue Platte verschoben, „Platzsparend anordnen“ erscheint');
    $('plateAuto').click();await wait(100);
    ok(projectLayout(plTpl()).count===1,'Platzsparend anordnen: wieder eine Platte');
    { // Kopien ziehen mit: erst Anzahl erhöhen, dann „Neue Platte“ – alle Kopien landen dort (vorher nur das gewählte Teil)
      const k=project.parts.findIndex(p=>p.copyGroup&&copyGroupOf(p).length===2);selectPart(k);await wait(50);
      const mv=document.querySelector('#partList [data-part-move="'+k+'"]');mv.value=String(projectLayout(plTpl()).count+1);mv.dispatchEvent(new Event('change',{bubbles:true}));await wait(100);
      const lay=projectLayout(plTpl()),pl=copyGroupOf(project.parts[k]).map(p=>lay.plateOf[project.parts.indexOf(p)]);
      ok(lay.count===2&&pl.length===2&&pl.every(n=>n===2),'Neue Platte: beide Kopien wandern mit ('+pl.join(',')+')');
      $('plateAuto').click();await wait(100);
    }
    // Größe (① Modell → Größe / Werkzeugleiste) und Werkzeugleiste
    { selectPart(0);await wait(50);const x0=project.parts[0].geom.x;
      document.querySelector('[data-sz="50"]').click();await wait(80);
      ok(Math.abs(project.parts[0].geom.x-x0/2)<0.01&&/50 %/.test(document.querySelector('[data-sec-tab="size"] .sec-sum').textContent),'Größe 50 %: Teil halb so breit');
      $('szX').value=String(x0*1.5);$('szX').dispatchEvent(new Event('change'));await wait(80);
      ok(Math.abs(project.parts[0].geom.x-x0*1.5)<0.05&&Math.abs(project.parts[0].scale[1]-1.5)<1e-3,'Zielmaß X: gleichmäßig auf 150 %');
      $('szReset').click();await wait(80);ok(!project.parts[0].scale&&Math.abs(project.parts[0].geom.x-x0)<0.01,'Original stellt die Größe wieder her');
      const n=project.parts.length;await wait(450);$('tbCopyPlus').click();await wait(450);ok(project.parts.length===n+1&&!$('tbCopyMinus').disabled,'Werkzeugleiste: Kopie +');
      $('tbCopyMinus').click();await wait(450);ok(project.parts.length===n,'Werkzeugleiste: Kopie −');
      // Rückgängig/Wiederholen (Strg+Z / Knöpfe): Kopie − zurücknehmen und wiederholen
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,bubbles:true}));await wait(500);
      ok(project.parts.length===n+1,'Strg+Z nimmt „Kopie −“ zurück');
      $('tbRedo').click();await wait(500);ok(project.parts.length===n&&!$('tbUndo').disabled,'Wiederholen stellt es wieder her'); }
    // Projekt übersteht Neuladen (js/project-store.js): Slot, Größe, Drehung speichern, Projekt im Speicher verwerfen, wiederherstellen
    { const p=project.parts[0];setPartSlot(p,2);setPartScale(p,[1.25,1.25,1.25]);setPartRotation(p,rotateAxis('x',90));update();await wait(1600);
      const want=JSON.stringify(project.parts.map(q=>[q.name,q.slot,q.scale,q.R,+q.geom.x.toFixed(2),+q.geom.z.toFixed(2)]));
      project=null;const okR=await restoreProject();await wait(200);
      const got=project&&JSON.stringify(project.parts.map(q=>[q.name,q.slot,q.scale,q.R,+q.geom.x.toFixed(2),+q.geom.z.toFixed(2)]));
      ok(okR&&got===want,'Projekt wiederhergestellt: Teile, Slot, Größe, Drehung wie vorher',got);
      setPartScale(project.parts[0],[1,1,1]);setPartRotation(project.parts[0],IDENTITY3);update();await wait(100); }
    // Filamente der Hersteller (Tab ②): Gruppen je Marke, Farben, Klick trägt die Farbe für den Slot ein
    { const groups=[...$('material').querySelectorAll('optgroup')].map(g=>g.label);
      ok(groups.some(g=>/^Anycubic/.test(g))&&groups.some(g=>/^SUNLU/.test(g)),'Filament: Gruppen Anycubic und SUNLU');
      const before=$('material').value;$('material').value='sl_pla_plus2';$('material').dispatchEvent(new Event('change',{bubbles:true}));await wait(200);
      ok(/Herstellerwerte/.test($('matBadge').textContent)&&$('matColours').querySelectorAll('[data-mat-colour]').length>20,'SUNLU PLA+ 2.0: Herstellerwerte und Farben');
      const saved=JSON.stringify(store.settings.manualSlots||null);
      $('matColours').querySelector('[data-mat-colour="5"]').click();await wait(200);
      const tpl=exportTemplate(lastResult.printer.id,lastResult.dSel),sl=dialogSlots(tpl)[project.parts[project.selected].slot??defaultSlot()];
      ok(sl&&sl.colour==='#1729AB'&&sl.type==='PLA','Farbe angeklickt: Slot bekommt PLA Klein Blue (Code von sunlu.com)');
      store.settings.manualSlots=JSON.parse(saved)||undefined;if(!store.settings.manualSlots)delete store.settings.manualSlots;persist();
      // Spule per RFID erkannt (Drucker-Verbindung nachgestellt): statt der Farbauswahl nur ein Hinweis; ohne RFID wieder die Farben
      { const s0=project.parts[project.selected].slot??defaultSlot(),n=exportTemplate(lastResult.printer.id,lastResult.dSel).slots.length,old=slotState;
        const mk=rfid=>Array.from({length:n},(_,i)=>({type:'PLA',colour:'#3366CC',name:'PLA',present:true,rfid:rfid&&i===s0}));
        slotState={printer:lastResult.printer.id,live:{slots:mk(true),via:'lan',time:new Date()},note:''};update();await wait(150);
        ok(/RFID/.test($('matColours').textContent)&&!$('matColours').querySelector('[data-mat-colour]'),'RFID-Spule im Slot: keine Farbauswahl, nur Hinweis');
        slotState={printer:lastResult.printer.id,live:{slots:mk(false),via:'lan',time:new Date()},note:''};update();await wait(150);
        ok($('matColours').querySelectorAll('[data-mat-colour]').length>20,'ohne RFID: Farben des Herstellers wieder da');
        slotState=old;update();await wait(100); }
      $('material').value=before;$('material').dispatchEvent(new Event('change',{bubbles:true}));await wait(150); }
    // STL vielleicht in Zoll: Angebot, Umrechnen ×25,4 (wie Größe), Strg+Z nimmt es zurück
    { const b=new ArrayBuffer(84+50*12),d=new DataView(b);d.setUint32(80,12,true);const v=[[0,0,0],[4,0,0],[4,2,0],[0,2,0],[0,0,1],[4,0,1],[4,2,1],[0,2,1]];
      [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]].forEach((tr,i)=>tr.forEach((q,j)=>v[q].forEach((c,k)=>d.setFloat32(84+50*i+12+j*12+k*4,c,true))));
      const keep=project;await loadFiles([new File([b],'zoll.stl')]);await wait(300);
      ok(!$('inchHint').classList.contains('hidden')&&/Zoll/.test($('inchHint').textContent),'sehr kleine STL: Angebot „In Zoll umrechnen“');
      await wait(450);$('inchApply').click();await wait(500);
      ok(Math.abs(project.parts[0].geom.x-101.6)<0.05&&$('inchHint').classList.contains('hidden'),'Zoll umgerechnet: 4 → 101,6 mm');
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,bubbles:true}));await wait(600);
      ok(Math.abs(project.parts[0].geom.x-4)<0.01&&!$('inchHint').classList.contains('hidden'),'Strg+Z: wieder 4 mm, Angebot wieder da');
      $('inchKeep').click();await wait(100);ok($('inchHint').classList.contains('hidden'),'„Passt so“ blendet das Angebot aus');
      showProject(keep);await wait(500); }
    // Modell aus zwei Teilen (eine STL, zwei getrennte Körper): Kopfzeile mit gemeinsamer Anzahl, Kopien als eine Zeile
    { const box=(x0,y0,x1,y1,h)=>{const v=[[x0,y0,0],[x1,y0,0],[x1,y1,0],[x0,y1,0],[x0,y0,h],[x1,y0,h],[x1,y1,h],[x0,y1,h]];return [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]].map(t=>t.map(i=>v[i]))};
      const tr=box(0,0,20,20,5).concat(box(40,0,55,15,2)),b=new ArrayBuffer(84+50*tr.length),d=new DataView(b);d.setUint32(80,tr.length,true);
      tr.forEach((t,i)=>t.forEach((q,j)=>q.forEach((c,k)=>d.setFloat32(84+50*i+12+j*12+k*4,c,true))));
      const keep=project;await loadFiles([new File([b],'satz.stl')]);setTab('model');await wait(300);
      const inp=$('partList').querySelector('[data-src-copies-n]');
      ok(project.parts.length===2&&!!inp,'Modell aus zwei Teilen: Kopfzeile mit Anzahl');
      inp.value='3';inp.dispatchEvent(new Event('change',{bubbles:true}));await wait(600);
      const rows=[...$('partList').querySelectorAll('[data-part]')];
      ok(project.parts.length===6&&rows.length===2&&rows.every(r=>/×3/.test(r.textContent)),'Anzahl 3 für das Modell: je Teil 3, zwei Zeilen „×3“');
      { const sets=projectSets();ok(sets.length===3&&sets.every(x=>x.length===2&&project.parts[x[0]].src===project.parts[x[1]].src&&project.parts[x[0]].copyGroup!==project.parts[x[1]].copyGroup),'Sätze: 3 × (Teil 1 + Teil 2)');
        update();await wait(100);ok(!$('plateSetsRow').classList.contains('hidden')&&$('plateSets').checked,'Schalter „Sätze zusammenhalten“ sichtbar und an'); }
      showProject(keep);await wait(500); }
    // Objekte überspringen (Tab ④): Liste aus dem G-Code, Befehl skip/start mit der Nummer (Drucker nachgestellt)
    { const objs=[{id:0,name:'a.stl_id_0_copy_0',polygon:[[0,0],[10,0],[10,10]]},{id:1,name:'a.stl_id_0_copy_1',polygon:[[20,0],[30,0],[30,10]]},{id:2,name:'b.stl_id_1_copy_0',polygon:[[40,0],[50,0],[50,10]]}];
      const of=window.fetch,sent=[],oc=window.confirm,hosts=store.settings.printerHosts;
      window.fetch=(u,o)=>{u=String(u);if(u.startsWith('api/printing/objects'))return Promise.resolve(new Response(JSON.stringify(objs),{status:200}));
        if(u.startsWith('api/anycubic/command')){sent.push(JSON.parse(o.body));return Promise.resolve(new Response('{"ok":true,"state":"sent"}',{status:200,headers:{'Content-Type':'application/json'}}))}
        if(u.startsWith('api/anycubic/status'))return new Promise(()=>{});return of(u,o)};
      window.confirm=()=>true;store.settings.printerHosts={...(hosts||{}),[WB_PRINTER]:'10.0.0.9'};
      const st={connected:true,printing:true,job:{name:'Smoke_Platte1',progress:10,skipped:[2],skipped_confirmed:false},temps:{},fans:{},lights:[],ace:[]};
      skRender(st);await wait(300);
      const rows=[...$('wbObjects').querySelectorAll('[data-sk-row]')];
      ok(rows.length===3&&/Kopie 2/.test(rows[1].textContent)&&/übersprungen/.test(rows[2].textContent),'Objekte: Liste mit Kopien, übersprungenes markiert');
      { const objs2=Array.from({length:30},(_,i)=>({id:i,name:'c.stl_id_0_copy_'+i,polygon:[[i,0],[i+1,0],[i+1,1]]}));const keepO=sk.objects,bx=$('wbObjects'),ph=bx.parentNode,nx=bx.nextSibling;document.body.appendChild(bx);sk.objects=objs2;skRender(st);
        const l=$('wbObjects').querySelector('.wb-obj-list');l.scrollTop=200;const s0=l.scrollTop;skRender({...st});skRender({...st,job:{...st.job,skipped:[2,5]}});
        ok(s0>0&&$('wbObjects').querySelector('.wb-obj-list').scrollTop===s0,'Objektliste: Scrollposition bleibt bei neuem Stand ('+s0+' px)');ph.insertBefore(bx,nx);sk.objects=keepO;skRender(st); }
      $('wbObjects').querySelector('[data-sk-sel="0"]').click();await wait(50);
      ok(sk.sel===0&&$('wbObjects').querySelector('[data-sk-row="0"]').classList.contains('sel'),'Objekt-Name angeklickt: hervorgehoben (bleibt stehen)');
      $('wbObjects').querySelector('[data-sk-skip="1"]').click();await wait(100);
      ok(sent.length===0&&sk.ask===1&&!!$('wbObjects').querySelector('[data-sk-yes="1"]')&&$('wbObjects').querySelector('[data-sk-row="1"]').classList.contains('sel'),'Überspringen: erst Rückfrage in der Liste, Objekt hervorgehoben, nichts gesendet');
      $('wbObjects').querySelector('[data-sk-no]').click();await wait(50);ok(sk.ask===-1&&sent.length===0,'Rückfrage abgebrochen: nichts gesendet');
      $('wbObjects').querySelector('[data-sk-skip="1"]').click();await wait(50);$('wbObjects').querySelector('[data-sk-yes="1"]').click();await wait(400);
      ok(sent.length===1&&sent[0].type==='skip'&&sent[0].action==='start'&&JSON.stringify(sent[0].data)==='{"parts":[1]}','Überspringen bestätigt: skip/start mit Objekt 1');
      // auch das letzte noch laufende Objekt lässt sich überspringen – mit deutlicher Rückfrage
      skRender({...st,job:{...st.job,skipped:[1,2]}});await wait(50);
      const last=$('wbObjects').querySelector('[data-sk-skip="0"]');ok(!!last&&!last.disabled,'letztes Objekt: Überspringen möglich');
      last.click();await wait(50);ok(/Letztes Objekt/.test($('wbObjects').querySelector('.wb-obj-ask').textContent),'letztes Objekt: Rückfrage sagt, dass danach nichts mehr gedruckt wird');
      $('wbObjects').querySelector('[data-sk-yes="0"]').click();await wait(400);
      ok(sent.length===2&&JSON.stringify(sent[1].data)==='{"parts":[0]}','letztes Objekt übersprungen: skip/start mit Objekt 0');
      window.fetch=of;window.confirm=oc;store.settings.printerHosts=hosts;sk.sel=sk.ask=-1;skRender(null); }
    // Bemalen (Werkzeugleiste): Strich mit der Maus auf dem Teil, Umschalt radiert, Rückgängig, Export mit paint_color, übersteht Neuladen
    { selectPart(0);setTab('3d');await wait(300);const p=project.parts[0];p.paintUser=null;
      ok(!$('tbPaint').disabled,'Werkzeugleiste: Bemalen verfügbar');
      $('tbPaint').click();await wait(150);
      ok(!$('paintPanel').classList.contains('hidden')&&$('ptTools').children.length===6&&$('ptSlots').querySelectorAll('[data-pt-slot]').length>1,'Bemalen: Feld mit 6 Werkzeugen und Slots');
      $('ptSlots').querySelector('[data-pt-slot="1"]').click();await wait(30);
      const cv=document.querySelector('#stage canvas'),r=cv.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
      const pe=(type,x,y,extra={})=>cv.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1,pointerId:7,pointerType:'mouse',isPrimary:true,...extra}));
      pe('pointerdown',cx,cy);for(let k=1;k<=6;k++){pe('pointermove',cx+k*5,cy);await wait(16)}pe('pointerup',cx+30,cy);await wait(500);
      const pu=p.paintUser;
      ok(!!pu&&Object.keys(pu.codes).length>0&&JSON.stringify(pu.slots)==='[1]','Strich auf dem Teil: bemalt mit Slot 2 ('+(pu?Object.keys(pu.codes).length:0)+' Dreiecke)');
      menuClick('export3mf');await wait(50);$('export3mfSave').click();await wait(150);
      const z=fflate.unzipSync(await blobBytes(downloads.filter(d=>d.name.endsWith('.3mf')).pop())),mesh=Object.keys(z).filter(k=>/3D\/Objects\/.*\.model$/.test(k)).map(k=>fflate.strFromU8(z[k])).join('');
      ok(/paint_color="[0-9A-F]+"/.test(mesh),'Export: Bemalung als paint_color im Netz');
      pe('pointerdown',cx+15,cy,{shiftKey:true});pe('pointerup',cx+15,cy,{shiftKey:true});await wait(500);
      ok(p.paintUser!==pu,'Umschalt + Klick radiert');
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,bubbles:true}));await wait(600);
      ok(project.parts[0].paintUser&&project.parts[0].paintUser.rev===pu.rev,'Strg+Z stellt die Bemalung vor dem Radieren wieder her');
      update();await wait(1600);project=null;await restoreProject();await wait(300);
      ok(project&&project.parts[0].paintUser&&JSON.stringify(project.parts[0].paintUser.codes)===JSON.stringify(pu.codes),'Bemalung übersteht Neuladen');
      paintMode(false);await wait(50);ok($('paintPanel').classList.contains('hidden')&&!$('tbPaint').classList.contains('active'),'Fertig schließt das Feld');
      project.parts[0].paintUser=null;update();await wait(100); }
    // Modell hinzufügen statt ersetzen
    addMode=true;await dropFile(mk('deckel.stl',50,30,4));await wait(300);
    ok(project.parts.length===4&&/ \+ /.test(project.name),'Modell hinzufügen erweitert das Projekt ('+project.name+')');
    // Einzelnes Teil entfernen (✕ in der Teileliste) und rückgängig machen
    setTab('model');await wait(50);
    { const name=project.parts[3].name;
      $('partList').querySelector('[data-del-part="3"]').click();await wait(80);
      ok(project.parts.length===3&&!project.parts.some(p=>p.name===name)&&$('partList').querySelectorAll('[data-part]').length===new Set(project.parts.map((p,i)=>p.copyGroup||'#'+i)).size&&/entfernt/.test($('toast').textContent),'✕ entfernt „'+name+'“');
      $('toast').querySelector('button').click();await wait(80);
      ok(project.parts.length===4&&project.parts[3].name===name&&project.parts.every((p,i)=>p.id===i),'Rückgängig stellt das Teil wieder her'); }
    // Abstand beim Anordnen: wirkt auf die Anordnung (Cache!), Grenzen 3–15 mm
    { const g0=packGapMm,tpl=plTpl(),gap=v=>{$('packGapIn').value=String(v);$('packGapIn').dispatchEvent(new Event('change'))};
      gap(99);ok(packGapMm===15&&$('packGapIn').value==='15','Abstand auf 15 mm begrenzt');
      const k15=layoutKey(tpl);gap(3);ok(packGapMm===3&&layoutKey(tpl)!==k15&&store.settings.packGap===3,'Abstand 3 mm gemerkt, Anordnung wird neu berechnet');
      gap(g0); }
    // Slot für alle Teile
    setTab('settings');await wait(50);
    ok(!$('partScope').classList.contains('hidden')&&!$('partSlotAll').classList.contains('hidden'),'Slot-Auswahl mit „Für alle Teile übernehmen“');
    sel('partSlot','2');$('partSlotAll').click();await wait(100);
    ok(project.parts.every(p=>p.slot===2),'Slot 3 für alle Teile übernommen');
    setTab('slice');await wait(100);
    const li=document.querySelector('#slotPanelList [data-slot-pick="1"]');ok(!!li,'Filament-Slots anklickbar');
    // Werte je Auftrag: nur kritische Bereiche
    setTab('settings');openOverrideDialog();await wait(50);
    ok(!!$('ovRows').querySelector('[data-ov="retr_len"]')&&!!$('ovRows').querySelector('[data-ov="sp_travel"]')&&!!$('ovRows').querySelector('[data-ov="accel"]'),'Werte anpassen: Travel, Beschleunigung, Rückzug');
    // Höchstwerte des Druckers: Kobra S1 laut Orca-Profil 600 mm/s, 20 000 mm/s² – nichts darüber, Hinweis am Feld
    { const P=project.parts[project.selected],ov0=P.overrides;
      ok(lastResult.limits.speed===600&&lastResult.limits.accel===20000&&!$('ovRows').querySelector('.ov-limit'),'Höchstwerte S1: 600 mm/s, 20 000 mm/s², keine eigene Zeile');
      P.overrides={...(ov0||{}),sp_outer:900,accel:50000};update();await wait(100);
      ok(lastResult.sp_outer===600&&lastResult.accel===20000&&lastResult.capped.length===2&&lastResult.warn.some(w=>/Höchstwerte/.test(w)),'gespeicherte Werte über dem Maximum: auf 600 mm/s / 20 000 mm/s² begrenzt, Hinweis');
      P.overrides=ov0;update();await wait(100);
      const fi=$('ovRows').querySelector('[data-ov="sp_fill"]');ok(+fi.max===600&&/600/.test(fi.title),'Eingabefeld Füllung: max 600, Höchstwert im Tooltip');
      fi.value='800';fi.dispatchEvent(new Event('change',{bubbles:true}));await wait(150);
      const row=$('ovRows').querySelector('[data-ov="sp_fill"]').closest('.ov-row');
      ok((P.overrides||{}).sp_fill===600&&lastResult.sp_fill===600&&/Höchstwert laut Hersteller: 600 mm\/s/.test(row.textContent),'Eingabe 800 mm/s → 600 gespeichert, Hinweis am Feld');
      const fi2=$('ovRows').querySelector('[data-ov="sp_fill"]');fi2.value='300';fi2.dispatchEvent(new Event('change',{bubbles:true}));await wait(150);
      ok(!/Höchstwert laut Hersteller/.test($('ovRows').querySelector('[data-ov="sp_fill"]').closest('.ov-row').textContent),'Wert unter dem Maximum: Hinweis verschwindet');
      P.overrides=ov0;update();await wait(100); }
    { const rl=$('ovRows').querySelector('[data-ov="retr_len"]'),fa=$('ovRows').querySelector('[data-ov="fan_aux"]'),fb=$('ovRows').querySelector('[data-ov="fan_box"]');
      ok(!!fa&&!!fb,'Kobra S1: Hilfs- und Gehäuselüfter im Dialog');
      rl.value='1.3';fb.value='10';ovApply();await wait(80);const po=project.parts[project.selected].overrides||{};
      ok(po.retr_len===1.3&&po.fan_box===10&&lastResult.retr&&lastResult.retr.len===1.3&&lastResult.fans2&&lastResult.fans2.box===10,'Rückzug 1,3 mm bleibt 1,3 (nicht gerundet), Gehäuselüfter 10 %');
      const pcl=plannedChanges(lastResult,0),pv=k=>(pcl.find(c=>c.key===k)||{}).value;
      ok(pv('filament_retraction_length')==='1.3'&&pv('during_print_exhaust_fan_speed')==='10'&&pv('additional_cooling_fan_speed')!=null,'Export Kobra S1: Rückzug, Gehäuselüfter 10, Hilfslüfter mit Vorgabe');
      delete po.retr_len;delete po.fan_box;update();await wait(50);openOverrideDialog();await wait(50); }
    { const keys=['nozzle_first','first_layer','seam','sp_top','sp_gap','max_vol','flow','pa','zhop','fan_first','brim_gap'];
      const miss=keys.filter(k=>!$('ovRows').querySelector('[data-ov="'+k+'"]'));ok(!miss.length,'Werte anpassen: alle geschriebenen Werte einstellbar'+(miss.length?' – fehlt '+miss.join(','):''));
      const sg=lastResult.suggested;ok(keys.filter(k=>k!=='pa').every(k=>sg[k]!==undefined&&sg[k]!==null&&sg[k]!==''),'jeder Wert hat einen Vorschlag');
      const nz=$('ovRows').querySelector('[data-ov="nozzle"]');nz.value='300';nz.dispatchEvent(new Event('input',{bubbles:true}));
      ok(/Herstellerbereich/.test(nz.closest('.ov-row').textContent),'Warnung: Düse außerhalb des Herstellerbereichs');nz.value='';nz.dispatchEvent(new Event('input',{bubbles:true})); }
    // Weitere Orca-Einstellungen: Stützen-Typ, Elefantenfuß – Vorschlag aus Rechnung bzw. Profil, geschrieben nur wenn gesetzt
    { const st=$('ovRows').querySelector('[data-ov="x:support_type"]'),ef=$('ovRows').querySelector('[data-ov="x:elefant_foot_compensation"]');
      ok(!!st&&!!ef,'Werte anpassen: Stützen-Typ und Elefantenfuß-Kompensation');
      ok(/0,075|0.075/.test(ef.closest('.ov-row').textContent),'Elefantenfuß: Vorschlag aus dem Profil (0,075 mm)');
      const before=plannedChanges(lastResult,0).map(c=>c.key);ok(!before.includes('elefant_foot_compensation'),'ohne Eingabe nicht geschrieben');
      st.value='normal(auto)';ef.value='0.15';ovApply();await wait(80);
      const pc=plannedChanges(lastResult,0),last=k=>pc.filter(c=>c.key===k).pop();
      ok(last('support_type')&&last('support_type').value==='normal(auto)'&&last('elefant_foot_compensation').value==='0.15','gesetzt: Stützen-Typ normal(auto), Elefantenfuß 0,15 im Export (zuletzt)');
      ok(!$('orderedSettings'),'Abschnitt in Orca-Reihenfolge entfernt');
      const p=project.parts[project.selected];delete p.overrides['x:support_type'];delete p.overrides['x:elefant_foot_compensation'];if(!Object.keys(p.overrides).length)p.overrides=null;update();await wait(50);openOverrideDialog();await wait(50); }
    // Tafel statt Kacheln/Dialog: Spalten, Anzeigezeilen, Kennzahlen oben, Klick springt zum Wert
    { ok(!$('ovDlg')&&!document.querySelector('#settings .th-card'),'kein Dialog, keine Kacheln mehr');
      ok([...document.querySelectorAll('.ov-colhead span')].map(x=>x.textContent).slice(0,3).join('|')==='Einstellung|Wert|Vorschlag','Tafel: Einstellung | Wert | Vorschlag');
      ovTab('Temperatur');ok([...$('ovRows').querySelectorAll('.ov-ro')].some(r=>!r.hidden&&/Herstellerbereich/.test(r.textContent)),'Anzeigezeile Herstellerbereich im Reiter Temperatur');
      ok($('settings').querySelectorAll('.key-strip .ks').length>=6,'Kennzahlen oben');
      const ks=$('settings').querySelector('.ks[data-ovk="nozzle"]');ks.click();await wait(80);
      ok(document.activeElement===$('ovRows').querySelector('[data-ov="nozzle"]')&&$('ovTabs').querySelector('.ov-tab.on').dataset.tab==='Temperatur','Klick auf Kennzahl Düse: Feld Düse in der Tafel');
      const ef=$('ovRows').querySelector('[data-ov="x:elefant_foot_compensation"]');ef.value='0.1';ef.dispatchEvent(new Event('change',{bubbles:true}));await wait(80);
      ok((project.parts[project.selected].overrides||{})['x:elefant_foot_compensation']===0.1&&$('ovRows').querySelector('[data-ov="x:elefant_foot_compensation"]').closest('.ov-row').classList.contains('set'),'Wert ändern gilt sofort (ohne Übernehmen)');
      $('ovRows').querySelector('[data-ov-x="x:elefant_foot_compensation"]').click();await wait(80);
      ok(!(project.parts[project.selected].overrides||{})['x:elefant_foot_compensation'],'× setzt auf den Vorschlag zurück'); }
    // Brim: nur noch eine Stelle – Breite und Art nebeneinander, keine „Brim-Art“ mehr unter den weiteren Orca-Einstellungen
    { const b=$('ovRows').querySelector('[data-ov="brim"]'),k=$('ovRows').querySelector('[data-ov="brim_kind"]');
      ok(!!k&&!$('ovRows').querySelector('[data-ov="x:brim_type"]'),'Brim-Art einmal (neben Brim), nicht doppelt');
      ok(b&&k&&b.closest('.ov-row').nextElementSibling===k.closest('.ov-row'),'Form außen direkt unter Brim außen');
      ok(/Löcher und Schriften frei/.test(k.closest('.ov-row').textContent),'Vorschlag: Ohrenkette – Löcher und Schriften frei');
      ok([...b.options].some(o=>o.value==='Nicht nötig'&&o.textContent==='aus'),'Brim außen: „aus“ wählbar');
      ok(b.closest('.ov-row').dataset.theme==='Brim & Haftung'&&b.closest('.ov-row').previousElementSibling.classList.contains('ov-group'),'eigener Abschnitt „Brim & Haftung“');
      ok(/In Orca:/.test($('ovBrimInfo').textContent)&&/brim_type/.test($('ovBrimInfo').textContent),'Brim: Zeile „In Orca“ mit den geschriebenen Werten');
      b.value='Nicht nötig';b.dispatchEvent(new Event('change',{bubbles:true}));const bi0=$('ovRows').querySelector('[data-ov="brim_inner"]');bi0.value='';bi0.dispatchEvent(new Event('change',{bubbles:true}));
      ok(/no_brim/.test($('ovBrimInfo').textContent),'außen und innen aus → no_brim');
      b.value='';b.dispatchEvent(new Event('input',{bubbles:true}));
      const bi=$('ovRows').querySelector('[data-ov="brim_inner"]');
      ok(bi&&bi.tagName==='SELECT'&&[...bi.options].map(o=>o.value).join()===',0,2,3,5','Brim innen: Auswahl aus / 2 / 3 / 5 mm');
      ok(/Vorschlag: aus/.test(bi.closest('.ov-row').textContent),'Brim innen: Vorschlag aus');
      const ik=$('ovRows').querySelector('[data-ov="brim_inner_kind"]');
      ok(ik&&[...ik.options].map(o=>o.value).join()===',large,all,corners,orca','Form innen: große Löcher / alle Löcher / Lochecken / Orca');
      bi.value='3';bi.dispatchEvent(new Event('input',{bubbles:true}));ik.value='orca';ik.dispatchEvent(new Event('input',{bubbles:true}));
      ok(/laufen zu/.test($('ovBrimInfo').textContent),'Orca innen: Warnung, dass kleine Löcher zulaufen');
      bi.value='';bi.dispatchEvent(new Event('input',{bubbles:true}));ik.value='';ik.dispatchEvent(new Event('input',{bubbles:true})); }
    // Als Standard merken: gilt für dieses Filament auf diesem Drucker als Vorschlag, Werkswert sichtbar, zurücksetzbar
    { const d0=JSON.stringify(store.settings.ovDefaults||null),bedIn=$('ovRows').querySelector('[data-ov="bed"]'),fac=lastResult.suggested.bed;
      bedIn.value=String(fac+5);$('ovDefSave').click();await wait(80);const key=lastResult.defKey;
      ok(store.settings.ovDefaults&&store.settings.ovDefaults[key]&&store.settings.ovDefaults[key].bed===fac+5&&lastResult.m.bed===fac+5,'Als Standard gemerkt: Heizbett '+(fac+5)+' für '+key);
      const p=project.parts[project.selected];ok(!p.overrides,'Teil-Anpassung steckt jetzt im Standard');
      ok(/Standard/.test($('ovRows').querySelector('[data-ov="bed"]').closest('.ov-row').textContent),'Tafel: „Standard … Werk …“');
      openOverrideDialog();await wait(50);ok(/Standard/.test($('ovRows').querySelector('[data-ov="bed"]').closest('.ov-row').textContent)&&!$('ovDefReset').classList.contains('hidden'),'Dialog: Standard und Werk, „Standard zurücksetzen“');
      const oc=window.confirm;window.confirm=()=>true;$('ovDefReset').click();await wait(80);window.confirm=oc;
      ok(!(store.settings.ovDefaults||{})[key]&&lastResult.m.bed===fac,'Standard zurückgesetzt: wieder Werkswert');
      store.settings.ovDefaults=JSON.parse(d0)||undefined;persist();openOverrideDialog();await wait(50); }
    /* Druckbett auf dem Server (tools/prefs.py „device“): gilt in jedem Browser – Server nachgebaut */
    { const b0=store.settings.bedKind||'stock',sel=$('bedKind'),of=window.fetch,posts=[];
      window.fetch=(u,o)=>{u=String(u);if(u.startsWith('api/prefs')){if(o&&o.method==='POST'){posts.push(JSON.parse(o.body));return Promise.resolve(new Response('{}',{status:200}))}
        return Promise.resolve(new Response(JSON.stringify({ovDefaults:store.settings.ovDefaults||{},device:{bedKind:'alu'}}),{status:200}))}return of(u,o)};
      try{ prefsOnServer=true;sel.value='alu';sel.dispatchEvent(new Event('change'));await wait(50);
        ok(posts.some(b=>b.key==='device'&&b.value.bedKind==='alu'),'Druckbett auf dem Server gespeichert ('+JSON.stringify(posts)+')');
        store.settings.bedKind='stock';sel.value='stock';await prefsPull();
        ok(store.settings.bedKind==='alu'&&sel.value==='alu','Druckbett vom Server übernommen (anderer Browser)'); }
      catch(e){ok(false,'Druckbett auf dem Server: '+e.message)}
      finally{ prefsOnServer=false;window.fetch=of;store.settings.bedKind=b0;sel.value=b0;persist();update(); } }
    openOverrideDialog('Tempo');await wait(50);
    ok($('ovTabs').querySelector('.ov-tab.on')?.dataset.tab==='Tempo','Dialog: Reiter Tempo aktiv');
    ok([...$('ovRows').querySelectorAll('.ov-row')].filter(r=>!r.hidden).every(r=>r.dataset.theme==='Tempo'),'Reiter zeigt nur Tempo-Werte');
    $('ovSearch').value='brim';$('ovSearch').dispatchEvent(new Event('input'));
    { const vis=[...$('ovRows').querySelectorAll('.ov-row')].filter(r=>!r.hidden);ok(vis.length>=5&&vis.every(r=>/brim/i.test(r.textContent+r.dataset.theme))&&vis.some(r=>r.dataset.theme!=='Tempo'),'Suche „brim“: Brim-Felder über alle Reiter'); }
    $('ovSearch').value='';$('ovSearch').dispatchEvent(new Event('input'));
    { const th=['Temperatur','Kühlung','Tempo','Qualität','Struktur','Filament','Brim & Haftung','Stützen','Oberflächen','Sonstiges'];ok([...$('ovTabs').querySelectorAll('[data-tab]')].map(b=>b.dataset.tab).join()===th.join(),'Reiter in Themenreihenfolge'); }
    ovTab('Tempo');
    ok(!$('ovPanel').classList.contains('hidden')&&document.activeElement&&document.activeElement.dataset.ov==='sp_outer','„✎ anpassen“ öffnet beim Abschnitt Tempo');
    const crit=$('ovRows').querySelector('[data-ov="critical"]');ok(!$('ovPanel').classList.contains('hidden')&&!!crit,'„Nur kritische Bereiche“ in Werte anpassen');
    crit.value='on';crit.dispatchEvent(new Event('input',{bubbles:true}));ovApply();await wait(80);
    ok(lastResult.supCritical===true&&(project.parts[project.selected].overrides||{}).critical==='on','nur kritische Bereiche je Auftrag an');
    // Filament ↔ Slot: PETG gewählt, im Slot steckt PLA (eigene Angabe) – Hinweis bei den Druckwerten und in ③, Übernehmen stellt um
    { const id=lastResult.printer.id,ms0=JSON.stringify(store.settings.manualSlots||null),p=project.parts[project.selected],m0=p.input.material,sl=p.slot??costDefaultSlot();
      const rows=Array.from({length:4},()=>null);rows[sl]={type:'PLA',colour:'#FFFFFF'};store.settings.manualSlots={...(store.settings.manualSlots||{}),[id]:rows};
      update();await wait(50);setTab('settings');sel('material','petg');await wait(80);
      ok(!$('matSlotWarn').classList.contains('hidden')&&/PLA/.test($('matSlotWarn').textContent)&&!$('costSlotWarn').classList.contains('hidden'),'PETG gewählt, PLA im Slot: Hinweis bei Druckwerten und Kosten');
      $('matSlotWarn').querySelector('[data-adopt-slots]').click();await wait(80);
      ok(getMat(p.input.material).kind==='pla'&&$('matSlotWarn').classList.contains('hidden'),'Filament aus dem Slot übernommen: PLA, Hinweis weg');
      p.input.material=m0;store.settings.manualSlots=JSON.parse(ms0)||undefined;persist();loadPartIntoForm(p);update();await wait(50); }
    // Restzeit mit Vorbereitung (Bett vermessen, Aufheizen): Zahlen wie Platte 1 am 01.10. (Orca 5557 s, echt 5983 s)
    { const d0=lv.data,at0=lv.at,pr0=store.settings.prepS;delete store.settings.prepS;lv.prep={job:null,s:null};
      lv.data={orca_s:5557,layer_s:Array(21).fill(100),layers:Array(21).fill([0,0])};lv.at={li:0,frac:0};
      const r0=lvRemaining({job:{name:'P1',layer:0,elapsed_min:2}});
      ok(r0&&r0.prep&&Math.abs(r0.s-(5557+300))<1,'Restzeit vor der 1. Schicht: Orca + restliche Vorbereitung ('+(r0&&Math.round(r0.s))+' s)');
      lv.at={li:0,frac:0.01};const r1=lvRemaining({job:{name:'P1',layer:1,elapsed_min:7}});
      ok(lv.prep.s===420&&store.settings.prepS===420&&Math.abs(r1.s-5557*0.99)<60,'1. Schicht: Vorbereitung 7 min gemerkt');
      lv.at={li:10,frac:0};const done=5557*10/21,r2=lvRemaining({job:{name:'P1',layer:11,elapsed_min:Math.round((420+done)/60)}});
      ok(Math.abs(r2.pace-1)<0.03,'Tempo ohne Vorbereitung gerechnet: kein Aufschlag ('+r2.pace.toFixed(3)+')');
      lv.data=d0;lv.at=at0;if(pr0!=null)store.settings.prepS=pr0;else delete store.settings.prepS;persist(); }
    // Mehrere Teile: Anpassung am ZWEITEN Teil – Slot-/Plattenwerte gelten trotzdem (Probedruck 2026-10-04: gingen verloren)
    { const keep=project.parts.map(q=>q.overrides);project.parts.forEach(q=>{q.overrides=null});
      if(project.parts.length>1){selectPart(1);await wait(50);setTab('settings');openOverrideDialog();await wait(50);
        const set=(k,v)=>{const el=$('ovRows').querySelector('[data-ov="'+k+'"]');el.value=String(v)};set('bed',63);set('sp_first',25);set('w',5);
        ok(/ganze Platte/.test($('ovRows').querySelector('[data-ov="sp_first"]').closest('.ov-row').textContent),'Dialog: „gilt für die ganze Platte“ bei erster Schicht');
        ovApply();await wait(80);
        const plan=exportPlan(costDefaultSlot()),pc=plannedChanges(plan.r,plan.slot),v=k=>(pc.find(c=>c.key===k)||{}).value;
        ok(v('hot_plate_temp')==='63'&&v('initial_layer_speed')==='25','Am 2. Teil angepasst: Bett 63 und erste Schicht 25 im Export (globale Werte)');
        ok($('ovWhere').value==='all'&&project.parts[0].overrides&&project.parts[0].overrides.w===5,'Standard „für alle Teile“: Wände an allen Teilen');
        // nur dieses Teil: Schalter aus
        project.parts.forEach(q=>{q.overrides=null});update();await wait(50);openOverrideDialog();await wait(50);
        $('ovWhere').value='part';$('ovWhere').dispatchEvent(new Event('change'));set('w',4);ovApply();await wait(80);
        ok(project.parts[1].overrides.w===4&&!(project.parts[0].overrides||{}).w&&store.settings.valScope==='part'&&$('partWhere').value==='part','„nur dieses Teil“: Wände nur am 2. Teil, Wahl gespeichert (auch in ②)');
        // Druckwerte je Platte: 2. Teil auf eigene Platte, Schichthöhe nur dort – jede Platte bekommt ihre eigene 3MF-Gruppe
        { const tpl=plTpl(),k=project.parts.length;movePart(1,projectLayout(tpl).count+1);await wait(80);
          project.parts.forEach(q=>{q.overrides=null});update();await wait(50);openOverrideDialog();await wait(50);
          $('ovWhere').value='plate';$('ovWhere').dispatchEvent(new Event('change'));set('layer',0.28);ovApply();await wait(80);
          const pl=partPlates(),p2=pl[1];
          ok(project.parts.every((q,i)=>(pl[i]===p2)===((q.overrides||{}).layer===0.28)),'„Platte“: Schichthöhe nur an den Teilen der Platte '+p2);
          const groups=plateGroups(tpl,exportPlan(costDefaultSlot()),pl);
          ok(groups.length===2&&groups.some(g=>g.plates.includes(p2)&&!g.plates.includes(pl[0])),'zwei Plattengruppen mit eigenen Werten ('+groups.map(g=>g.plates.join('+')).join(' | ')+')');
          const lh=g=>{const z=fflate.unzipSync(build3mfFor(exportArgs(costDefaultSlot(),g).a,fflate).bytes);const st=JSON.parse(fflate.strFromU8(z['Metadata/project_settings.config']));return String(st.layer_height)};
          const g2=groups.find(g=>g.plates.includes(p2)),g1=groups.find(g=>g!==g2);
          ok(lh(g2)==='0.28'&&lh(g1)!=='0.28','3MF je Gruppe: Platte '+p2+' mit 0,28 mm, die andere mit '+lh(g1)+' mm');
          ok(platesDiffer(costDefaultSlot()),'Hinweis für die Orca-3MF: Platten haben eigene Werte');
          project.parts.forEach(q=>{q.overrides=null});$('plateAuto').click();await wait(100);ok(project.parts.length===k,'aufgeräumt'); }
        $('ovWhere').value='all';$('ovWhere').dispatchEvent(new Event('change'));
        selectPart(0);await wait(30);}
      project.parts.forEach((q,i)=>{q.overrides=keep[i]});update();await wait(30); }
    // 3D-Fortschritt: Vorschau beim ersten Abruf noch nicht da (geplanter Start) – die Seite fragt später erneut
    { const of=window.fetch;let calls=0;
      window.fetch=(u,o)=>{u=String(u);if(u.startsWith('api/printing/preview')){calls++;return Promise.resolve(new Response('{}',{status:404}))}return of(u,o)};
      const st={connected:true,printing:true,job:{name:'Spaet_Platte1',layer:1,layers:10}};lv.name=null;lv.missing=false;
      liveUpdate(st);await wait(200);ok(lv.missing&&calls===1,'Vorschau fehlt beim ersten Abruf');
      liveUpdate(st);await wait(100);ok(calls===1,'nicht sofort erneut gefragt');
      lv.missingAt=Date.now()-30000;liveUpdate(st);await wait(200);ok(calls===2,'nach 20 s erneut gefragt');
      window.fetch=of;lv.name=null;lv.missing=false; }
    // Farbwechsel im Druck: Schlauch zum Kopf zeigt beim Zurückziehen die alte Farbe, danach wieder die des geladenen Slots (10.57.1)
    if(typeof THREE!=='undefined'){ const keep={sp:lv.aceSpools,g:lv.aceG,m:lv.filM,gm:lv.filGlowM,mv:lv.aceMove,last:lv.aceLast,sw:lv.swap,ft:lv.filTool,u:lv.aceUnits,fx:lv.aceUnitsFx};
      const mat=()=>new THREE.MeshStandardMaterial(),obj=()=>new THREE.Mesh(new THREE.BufferGeometry(),mat());
      const spool=(unit,slot)=>{const cv=document.createElement('canvas');cv.width=128;cv.height=48;const lbl=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv)}));const fil=obj();
        return {unit,slot,fil:fil.material,filMesh:fil,line:mat(),group:new THREE.Group(),tubes:[obj(),obj()],lbl,cv,txt:null,strand:obj(),spoolC:new THREE.Vector3(),inlet:new THREE.Vector3(),k:null,funnel:mat(),flow:lvFlowMat(100),flowS:lvFlowMat(150),glow:obj(),glowS:obj(),loaded:false,active:false}};
      lv.aceSpools=[spool(0,0),spool(0,1)];lv.aceG=null;lv.aceUnitsFx=[];lv.aceUnits=1;lv.filM=mat();lv.filGlowM=mat();lv.aceMove=null;lv.aceLast=null;lv.swap={drops:[]};
      const box=(loaded,status)=>[{id:0,loaded_slot:loaded,status,slots:[{index:0,colour:'#FF0000',present:true,loaded:loaded===0},{index:1,colour:'#0000FF',present:true,loaded:loaded===1}]}];
      const job={name:'x',layer:3,layers:10};
      lvAceColours({job,ace:box(0,1),ace_activity:null});lv.filTool=0;
      lvAceColours({job,ace:box(0,2),ace_activity:{phase:'unload',from:0,to:-1}});
      ok(lv.filM.color.getHexString()==='ff0000','Farbwechsel: Schlauch beim Zurückziehen in der alten Farbe');
      lvAceColours({job,ace:box(1,1),ace_activity:{phase:'done',from:0,to:1}});
      ok(lv.filM.color.getHexString()==='0000ff'&&lv.filTool===null,'Farbwechsel vorbei: Schlauch in der Farbe des neuen Slots (nicht die alte bis zum Neuladen)');
      Object.assign(lv,{aceSpools:keep.sp,aceG:keep.g,filM:keep.m,filGlowM:keep.gm,aceMove:keep.mv,aceLast:keep.last,swap:keep.sw,filTool:keep.ft,aceUnits:keep.u,aceUnitsFx:keep.fx}); }
    // Nivellierung: Bettnetz über Moonraker (Fläche, Kennzahlen, Tabelle), Abfrage nur bei Anlass, Werksfirmware → Hinweis statt Fehler
    { const of=window.fetch,hosts=store.settings.printerHosts;let calls=0,answer=null;
      window.fetch=(u,o)=>{u=String(u);if(u.startsWith('api/anycubic/mesh?')){calls++;return Promise.resolve(new Response(JSON.stringify(answer.body),{status:answer.status,headers:{'Content-Type':'application/json'}}))}return of(u,o)};
      store.settings.printerHosts={...(hosts||{}),[WB_PRINTER]:'10.0.0.9'};
      const P=[[1.014,0.705,0.666,0.697,1.104],[0.517,0.331,0.329,0.511,0.869],[0.261,-0.034,0.096,0.412,0.745],[0.012,0.126,0.193,0.351,0.452],[0.011,0.26,0.298,0.296,0.335]];
      answer={status:200,body:{probed:P,mesh:P,min:[5,5],max:[245,245],profile:'<b>x</b>',source:'moonraker'}};
      mh.host=null;mh.printing=null;meshOnStatus({connected:true,printing:false});await wait(150);
      ok(calls===1&&!$('wbMeshBody').classList.contains('hidden')&&/1[,.]138 mm/.test($('wbMeshStats').textContent),'Nivellierung: Netz geladen, Spanne 1,138 mm');
      ok(!$('wbMeshSum').innerHTML.includes('<b>')&&$('wbMeshTable').querySelectorAll('td').length===25,'Nivellierung: Profilname maskiert, Tabelle 5 × 5');
      meshOnStatus({connected:true,printing:false});await wait(50);ok(calls===1,'Nivellierung: ohne Anlass nicht erneut abgefragt');
      meshOnStatus({connected:true,printing:true});meshOnStatus({connected:true,printing:false});await wait(150);ok(calls===2,'Nivellierung: nach Druckende neu abgefragt');
      // Vergleich mit der vorigen Messung (history vom Server) und Schrauben-Schätzung an den Ecken
      { const Q=P.map(r=>r.slice());Q[0][4]=1.004;const O=[[0,0],[0,0]];
        answer={status:200,body:{probed:P,mesh:P,min:[5,5],max:[245,245],profile:'',source:'moonraker',at:1790000000,
          history:[{at:1789000000,probed:Q,min:[5,5],max:[245,245],profile:''},{at:1788000000,probed:O,min:[0,0],max:[1,1],profile:''}]}};
        $('wbMeshLoad').click();await wait(150);
        const opts=[...$('wbMeshCmp').options];
        ok(!$('wbMeshCmpRow').classList.contains('hidden')&&opts.length===3&&opts[1].selected&&opts[2].disabled,'Nivellierung: Vergleich mit voriger Messung vorgewählt, anderes Raster gesperrt');
        ok(/Größte Änderung\+0[,.]100 mm/.test($('wbMeshStats').textContent)&&/X 245, Y 5/.test($('wbMeshCmpNote').textContent),'Nivellierung: größte Änderung +0,100 mm vorn rechts');
        ok($('wbMeshTable').querySelectorAll('td small').length===25,'Nivellierung: Tabelle zeigt Änderung je Punkt');
        $('wbMeshCmp').value='';$('wbMeshCmp').dispatchEvent(new Event('change'));
        ok($('wbMeshCmpNote').classList.contains('hidden')&&!/Größte Änderung/.test($('wbMeshStats').textContent),'Nivellierung: ohne Vergleich');
        mh.cmp=null;$('wbMeshScrewsBtn').click();$('wbMeshPitch').value='0.5';$('wbMeshPitch').dispatchEvent(new Event('change'));
        const at0=$('wbMeshScrewAt').value;$('wbMeshScrewAt').value='inner';$('wbMeshScrewAt').dispatchEvent(new Event('change'));
        const si=[...$('wbMeshScrewGrid').children].map(e=>e.textContent);
        ok(/hinten rechts.*Bezug/.test(si[1])&&/vorne links.*−0[,.]020.*passt/.test(si[2])&&/vorne rechts.*\+0[,.]160.*anziehen.*⅜ Umdrehung \(115°\)/.test(si[3])&&/hinten links.*−0[,.]225.*lösen.*½ Umdrehung \(162°\)/.test(si[0])
          &&/X 65 \/ 185, Y 65 \/ 185/.test($('wbMeshScrewNote').textContent),'Nivellierung: Schrauben am inneren Quadrat (65/185 mm): '+si.join(' | '));
        const ref0=$('wbMeshScrewRef').value;$('wbMeshScrewRef').value='fl';$('wbMeshScrewRef').dispatchEvent(new Event('change'));
        const sf=[...$('wbMeshScrewGrid').children].map(e=>e.textContent);
        ok(/vorne links.*Bezug/.test(sf[2])&&/hinten rechts.*\+0[,.]020.*passt/.test(sf[1])&&/vorne rechts.*\+0[,.]180.*anziehen/.test(sf[3])&&/hinten links.*−0[,.]205.*lösen/.test(sf[0]),'Nivellierung: Bezug vorne links gewählt: '+sf.join(' | '));
        $('wbMeshScrewGrid').children[3].click();
        ok(/vorne rechts.*Bezug/.test($('wbMeshScrewGrid').children[3].textContent)&&$('wbMeshScrewRef').value==='fr','Nivellierung: Klick auf Schraube macht sie zum Bezug');
        $('wbMeshScrewRef').value=ref0;$('wbMeshScrewRef').dispatchEvent(new Event('change'));
        $('wbMeshScrewAt').value='corners';$('wbMeshScrewAt').dispatchEvent(new Event('change'));
        const sc=[...$('wbMeshScrewGrid').children].map(e=>e.textContent);
        $('wbMeshScrewAt').value=at0;$('wbMeshScrewAt').dispatchEvent(new Event('change'));
        ok(!$('wbMeshScrews').classList.contains('hidden')&&/hinten rechts.*Bezug/.test(sc[1])&&/vorne rechts.*\+0[,.]769.*anziehen.*1 ½ Umdrehungen/.test(sc[3])&&/hinten links.*−0[,.]324.*lösen.*⅝ Umdrehung \(233°\)/.test(sc[0]),'Nivellierung: Schrauben – Bezug, anziehen 1 ½, lösen ⅝: '+sc.join(' | '));
        $('wbMeshScrewsBtn').click(); }
      // Jetzt vermessen: nach Rückfrage POST mit Netzgröße und Bett, Stand abfragen, am Ende neues Netz laden; beim Drucken gesperrt
      { const posts=[];let cstate={started:1,bed:70,done:null,error:null};const of2=window.fetch,c0=window.confirm;
        window.fetch=(u,o)=>{u=String(u);if(u.startsWith('api/anycubic/mesh/calibrate')){if(o&&o.method==='POST')posts.push(JSON.parse(o.body));return Promise.resolve(new Response(JSON.stringify(o&&o.method==='POST'?{started:true}:{state:cstate}),{status:200,headers:{'Content-Type':'application/json'}}))}return of2(u,o)};
        window.confirm=()=>true;const n0=calls;
        $('wbMeshBed').value='70';$('wbMeshRun').click();await wait(150);
        ok(posts.length===1&&posts[0].size===undefined&&posts[0].bed===70&&posts[0].host==='10.0.0.9'&&$('wbMeshRun').disabled&&/läuft/.test($('wbMeshRunNote').textContent),'Nivellierung: Jetzt vermessen mit 70 °C gesendet, läuft: '+$('wbMeshRunNote').textContent);
        cstate={...cstate,done:2};clearTimeout(mh.calibTimer);await meshCalibPoll();await wait(150);
        ok(calls===n0+1&&!$('wbMeshRun').disabled&&/fertig/.test($('wbMeshRunNote').textContent),'Nivellierung: fertig → neues Netz geladen');
        mh.printing=null;meshOnStatus({connected:true,printing:true});ok($('wbMeshRun').disabled,'Nivellierung: beim Drucken gesperrt');
        meshOnStatus({connected:true,printing:false});await wait(150);mh.calib=null;meshRunState();
        // Alu-Bett: 10 min durchwärmen mitschicken, Rückfrage und Stand nennen es
        { const bk=store.settings.bedKind;store.settings.bedKind='alu';let q='';window.confirm=m=>{q=m;return true};posts.length=0;cstate={started:Date.now()/1000,bed:60,soak:10,done:null,error:null};
          $('wbMeshBed').value='60';$('wbMeshRun').click();await wait(150);
          ok(posts.length===1&&posts[0].soak===10&&/10 Minuten durchwärmen/.test(q)&&/durch/.test($('wbMeshRunNote').textContent),'Nivellierung: Alu-Bett → 10 min durchwärmen gesendet: '+$('wbMeshRunNote').textContent);
          cstate={...cstate,done:3};clearTimeout(mh.calibTimer);await meshCalibPoll();await wait(150);mh.calib=null;meshRunState();
          store.settings.bedKind=bk;posts.length=0;$('wbMeshRun').click();await wait(150);ok(posts[0]&&posts[0].soak===(bk==='alu'?10:0),'Nivellierung: Werksbett → ohne Durchwärmen');
          cstate={...cstate,done:4};clearTimeout(mh.calibTimer);await meshCalibPoll();await wait(150);mh.calib=null;meshRunState(); }
        window.fetch=of2;window.confirm=c0; }
      answer={status:404,body:{error:'Nivellierungsdaten gibt es nur mit Rinkhals (Moonraker) – Werksfirmware gibt sie nicht heraus',kind:'unsupported'}};
      $('wbMeshLoad').click();await wait(150);
      ok($('wbMeshBody').classList.contains('hidden')&&/Rinkhals/.test($('wbMeshNote').textContent),'Nivellierung: Werksfirmware → Hinweis');
      window.fetch=of;store.settings.printerHosts=hosts;mh.host=null; }
    // Kobra-S1-Vorgaben je Filament: ABS → Hilfslüfter 0, Abluft 10, Bett ≥ 100, Brim 5 mm, 10 min vorwärmen
    { const m0=$('material').value;setTab('settings');sel('material','abs');await wait(80);const r=lastResult;
      ok(r.fans2&&r.fans2.aux===0&&r.fans2.box===10&&r.m.bed>=100&&r.preheatMin===10&&/5 mm/.test(r.brim||''),'Kobra S1 + ABS: Hilfslüfter 0, Abluft 10, Bett '+r.m.bed+', Brim '+r.brim+', vorwärmen 10 min');
      sel('material','petg');await wait(80);ok(lastResult.fans2.aux===30&&lastResult.fans2.box===40&&!lastResult.preheatMin,'Kobra S1 + PETG: Hilfslüfter 30, Abluft 40, kein Vorwärmen');
      sel('material',m0);await wait(50); }
    // Sendedialog ohne Drucker: „busy“ ohne Auftrag (nach Abbruch) und PETG im G-Code ↔ PLA in der ACE – nur Anzeige, nichts gesendet
    { const ctx0=sendCtx,info0=sendInfo;
      sendCtx={slice:{job:'x',plates:[{plate:1,grams:[0,0,22.4]}]},materials:{2:{kind:'petg',name:'PETG'}},name:'t',onStarted:null};   // wie costState.materials: Objekt Slot → Filament
      sendInfo={state:'busy',printing:false,job:null,ace:[{id:0,slots:[{index:0,type:'ASA',present:true},{index:1,type:'PLA',present:true},{index:2,type:'PLA',present:true,colour:'#EFF0F1'},{index:3,type:'ABS',present:true}]}]};
      $('sendPlate').innerHTML='<option value="1">1</option>';renderSendDialog();
      ok(/kein Auftrag/.test($('sendState').textContent)&&!!$('sendState').querySelector('[data-send-refresh]')&&$('sendGo').disabled,'Senden: „busy“ ohne Auftrag – Hinweis aufs Display, erneut abfragen, Senden gesperrt');
      ok(!!$('sendMap').querySelector('[data-send-adopt]')&&/anderes Material/.test($('sendMap').textContent),'Senden: PETG↔PLA – „Filament aus der ACE übernehmen und neu slicen“');
      sendInfo={...sendInfo,state:'free'};renderSendDialog();ok(/bereit/.test($('sendState').textContent)&&!$('sendGo').disabled,'Senden: frei – bereit');
      // Später starten: Drucker darf jetzt beschäftigt sein, Bestätigung „Bett frei“ nötig, Anfrage mit Zeit, Trocknen, Filament
      { const of=window.fetch,posts=[];window.fetch=(u,o)=>{u=String(u);if(u.startsWith('api/schedule')){if(o&&o.method==='POST'){const b=JSON.parse(o.body);posts.push(b);
          return Promise.resolve(new Response(JSON.stringify({plan:{id:'x',name:'t',plate:1,state:'wait',start_at:b.start_at,dry:b.dry&&{...b.dry,start_at:b.start_at-b.dry.minutes*60,sent:false},note:null}}),{status:200,headers:{'Content-Type':'application/json'}}))}
          return Promise.resolve(new Response('{"plan":null}',{status:200,headers:{'Content-Type':'application/json'}}))}return of(u,o)};
        sendInfo={...sendInfo,state:'busy'};sendLaterReset();await wait(100);
        $('sendLater').checked=true;$('sendLater').dispatchEvent(new Event('input'));
        ok(!$('sendLaterRows').classList.contains('hidden')&&$('sendGo').disabled&&/Bett frei/.test($('sendLaterInfo').textContent),'Später starten: ohne Bestätigung „Bett frei“ gesperrt');
        const at=new Date(Date.now()+5*3600e3);at.setSeconds(0,0);$('sendAt').value=at.getFullYear()+'-'+String(at.getMonth()+1).padStart(2,'0')+'-'+String(at.getDate()).padStart(2,'0')+'T'+String(at.getHours()).padStart(2,'0')+':'+String(at.getMinutes()).padStart(2,'0');
        $('sendDry').checked=true;$('sendDry').dispatchEvent(new Event('input'));$('sendDryH').value='2';$('sendBedOk').checked=true;$('sendBedOk').dispatchEvent(new Event('input'));
        ok(!$('sendGo').disabled&&$('sendGo').textContent.includes('planen')||$('sendGo').textContent==='Planen'||$('sendGo').textContent==='Trotzdem planen','Später starten: Drucker beschäftigt, trotzdem planbar');
        ok($('sendDryTemp').value==='55'&&/Trocknen ab/.test($('sendLaterInfo').textContent),'Trocknen: Vorgabe 55 °C für PETG, Beginn angezeigt');
        $('sendGo').click();await wait(300);
        const b=posts[0]||{};ok(b.action==='create'&&b.start_at===Math.round(at.getTime()/1000)&&b.dry&&b.dry.minutes===120&&b.dry.temp===55&&b.bed_clear===true&&JSON.stringify(b.wants)==='[{"tool":2,"type":"PETG"}]','Planen: Startzeit, Trocknen 2 h, Filament je Werkzeug gesendet');
        schedRender();ok(!$('schedCard').classList.contains('hidden')&&/geplant/.test($('schedSum').textContent)&&/trocknen 55/.test($('schedSum').textContent)&&!$('schedCancel').classList.contains('hidden'),'Werkbank: geplanter Druck mit Trocknen und „Absagen“');
        sched.v={plan:{id:'x',name:'t',plate:1,state:'failed',start_at:b.start_at,note:'Nicht gestartet: Slot 3 leer'}};schedRender();
        ok($('schedNote').classList.contains('bad')&&/Slot 3/.test($('schedNote').textContent)&&!$('schedDismiss').classList.contains('hidden'),'Werkbank: nicht gestartet mit Grund, „Ausblenden“');
        // Vorwärmen sofort: Drucker frei, Start = jetzt + Dauer, Bett aus den Druckwerten
        posts.length=0;sched.v=null;sendInfo={...sendInfo,state:'free',printing:false};sendLaterReset();await wait(100);
        $('sendHeat').checked=true;$('sendHeat').dispatchEvent(new Event('input'));$('sendHeatBed').value='105';$('sendHeatBed').dispatchEvent(new Event('input'));
        ok(!$('sendHeatRow').classList.contains('hidden')&&/vorwärmen und drucken/i.test($('sendGo').textContent)&&!$('sendGo').disabled&&/105 °C/.test($('sendHeatInfo').textContent),'Vorwärmen: „Vorwärmen und drucken“, Hinweis mit Temperatur');
        const t0=Date.now()/1000;$('sendGo').click();await wait(300);const h=posts[0]||{};
        ok(h.preheat&&h.preheat.bed===105&&h.preheat.minutes===10&&h.bed_clear===true&&!h.dry&&Math.abs(h.start_at-(t0+620))<5,'Vorwärmen sofort: Plan mit Start in 10 min, ohne Trocknen');
        sendInfo={...sendInfo,state:'busy'};sched.v=null;sendLaterReset();await wait(100);$('sendHeat').checked=true;$('sendHeat').dispatchEvent(new Event('input'));
        ok($('sendGo').disabled&&/nicht frei/.test($('sendHeatInfo').textContent),'Vorwärmen sofort: Drucker beschäftigt → gesperrt');
        // eigener G-Code („G-Code drucken“): Später starten und Vorwärmen (Bett aus dem G-Code), Plan mit own und Zuordnung
        posts.length=0;sched.v=null;sendInfo={...sendInfo,state:'free',printing:false};
        sendCtx={slice:{job:'x',plates:[{plate:1,grams:[0,0,22.4],time_s:600}]},materials:[null,null,{kind:'asa',name:'ASA'}],name:'teil.gcode',onStarted:null,own:true,map:{2:0},colours:[],bed:100};
        sendLaterReset();await wait(100);
        ok(!$('sendLaterBox').classList.contains('hidden')&&!$('sendHeat').closest('label').classList.contains('hidden')&&$('sendHeat').checked&&$('sendHeatBed').value==='100','Eigener G-Code: „Später starten“ und „Bett vorwärmen“ sichtbar, Bett 100 °C aus dem G-Code (ASA angehakt)');
        $('sendLater').checked=true;$('sendLater').dispatchEvent(new Event('input'));$('sendAt').value=at.getFullYear()+'-'+String(at.getMonth()+1).padStart(2,'0')+'-'+String(at.getDate()).padStart(2,'0')+'T'+String(at.getHours()).padStart(2,'0')+':'+String(at.getMinutes()).padStart(2,'0');
        $('sendBedOk').checked=true;$('sendBedOk').dispatchEvent(new Event('input'));$('sendGo').click();await wait(300);
        { const o=posts[0]||{};ok(o.own===true&&JSON.stringify(o.slots)==='{"2":0}'&&o.name==='teil'&&JSON.stringify(o.wants)==='[{"tool":2,"type":"ASA"}]'&&o.preheat&&o.preheat.bed===100,'Eigener G-Code geplant: own, Zuordnung Werkzeug → Slot, Name ohne .gcode, Vorwärmen ('+JSON.stringify(o)+')'); }
        sched.v={plan:{id:'x',name:'teil',plate:1,own:true,state:'wait',start_at:Math.round(at.getTime()/1000),note:null}};schedRender();
        ok(/teil\.gcode/.test($('schedSum').textContent)&&!/Platte/.test($('schedSum').textContent),'Werkbank: geplanter eigener G-Code unter seinem Dateinamen, ohne Platte');
        sched.v=null;sendCtx={...sendCtx,bed:0};sendLaterReset();await wait(100);
        ok(!$('sendLaterBox').classList.contains('hidden')&&$('sendHeat').closest('label').classList.contains('hidden')&&!$('sendHeat').checked,'Eigener G-Code ohne Betttemperatur: „Später starten“ ja, „Bett vorwärmen“ nicht');
        sched.v=null;schedRender();window.fetch=of;if($('sendDlg').open)$('sendDlg').close(); }
      // Slice-Stand nicht mehr auf dem Server (z. B. nach einem Add-on-Neustart): einmal neu slicen, dann mit neuem Auftrag starten
      { const ol=window.lanApi,orc=window.runCosts,calls=[],cs0=costState;const sc0={job:'aaaaaaaaaaaaaaaa',plates:[{plate:1,grams:[5],total_g:5,time_s:60,changes:0}]};costState={...costState,slice:sc0,materials:{}};
        window.lanApi=async(u,o)=>{if(String(u).startsWith('api/anycubic/print')){const b=JSON.parse(o.body);calls.push(b.job);if(calls.length===1)throw Error('Slice-Auftrag nicht (mehr) vorhanden – bitte neu berechnen');return {job:{name:'neu'}}}return ol(u,o)};
        window.runCosts=async()=>{costState={...costState,slice:{...sc0,job:'0123456789abcdef'},sig:costSignature(),error:''}};
        openSendDialog=window.openSendDialog;sendCtx={slice:sc0,materials:costState.materials,name:'t',onStarted:null};if(!$('sendDlg').open)$('sendDlg').showModal();
        sendInfo={...sendInfo,state:'free',printing:false};sendLaterReset();await wait(50);renderSendDialog();
        $('sendGo').click();await wait(500);
        ok(calls.length===2&&calls[1]==='0123456789abcdef'&&calls[0]!==calls[1],'Slice-Stand weg: neu geslict und mit neuem Auftrag gestartet ('+calls.join(' → ')+')');
        window.lanApi=ol;window.runCosts=orc;costState=cs0;if($('sendDlg').open)$('sendDlg').close();if(document.body.dataset.tab!=='slice')setTab('slice'); }
      { const id=lastResult.printer.id,ms0=JSON.stringify(store.settings.manualSlots||null),rc=window.runCosts,os=window.openSendDialog,ad=window.adoptSlotMaterials;let adopted=0,resliced=0;
        store.settings.manualSlots={...(store.settings.manualSlots||{}),[id]:[null,{type:'PLA',colour:'#00FF00',override:true},{type:'PETG',colour:'#FFFFFF',override:true},null]};
        window.runCosts=async()=>{resliced++};window.openSendDialog=()=>{};window.adoptSlotMaterials=()=>{adopted++};
        await sendAdopt();const rows=store.settings.manualSlots[id];
        ok(rows[2]===null&&rows[1]&&rows[1].type==='PLA'&&adopted===1&&resliced===1,'Übernehmen: PETG-Angabe auf Slot 3 verworfen (ACE: PLA), passende bleibt, Teile umgestellt, neu geslict');
        window.runCosts=rc;window.openSendDialog=os;window.adoptSlotMaterials=ad;store.settings.manualSlots=JSON.parse(ms0)||undefined;persist();setTab('settings'); }
      sendCtx=ctx0;sendInfo=info0; }
    // Spulen-Dialog (braucht den Server; ohne Server nur der Hinweis)
    ACTIONS.spools();await wait(400);ok($('spoolDlg').open&&$('spoolBody').textContent.length>20,'Dialog Spulen & Restmengen');$('spoolDlg').close();
    // Darstellung: dunkel/hell (Sprache nicht umschalten – das lädt die Seite neu)
    const th=document.documentElement.dataset.theme;document.querySelector('[data-theme-set="dark"]').click();await wait(30);
    ok(document.documentElement.dataset.theme==='dark','Dunkelmodus schaltet um');
    document.querySelector('[data-theme-set="auto"]').click();await wait(30);ok(!!document.documentElement.dataset.theme,'zurück auf automatisch ('+th+')');
    ok(typeof t==='function'&&I18N.dict['Datei']==='File','englisches Wörterbuch geladen');
  }

  /* 13c) Großes Modell im Hintergrund lesen (js/import-worker.js): gleiches Ergebnis wie direkt gelesen, Fortschritt in %,
     neuere Datei bricht das Lesen ab */
  { const W0=window.Worker;let made=0;
    window.Worker=class extends W0{constructor(u,o){super(u,o);if(/import-worker/.test(u))made++}};
    // zwei getrennte Ringe (je 2·200·200 Dreiecke, ≈ 8 MB) → zwei Teile
    const torus=(cx,N)=>{const P=(i,j)=>{const u=2*Math.PI*(i%N)/N,v=2*Math.PI*(j%N)/N;return [(30+10*Math.cos(v))*Math.cos(u)+cx,(30+10*Math.cos(v))*Math.sin(u)+60,10*Math.sin(v)+10]},out=[];
      for(let i=0;i<N;i++)for(let j=0;j<N;j++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);out.push([a,b,c],[a,c,d])}return out};
    const tris=[...torus(50,200),...torus(150,200)],buf=new ArrayBuffer(84+tris.length*50),dv=new DataView(buf);dv.setUint32(80,tris.length,true);
    tris.forEach((tr,i)=>{let o=84+i*50+12;for(const p of tr)for(const c of p){dv.setFloat32(o,c,true);o+=4}});
    const big=new File([buf],'gross.stl');
    const sig=()=>project?project.parts.map(p=>[p.name,p.geom.n,p.geom.vol,p.geom.total,p.geom.bedArea,p.geom.x,p.geom.y,p.geom.z,p.geom.hidden.reduce((s,v)=>s+v,0),p.geom.pos===p.origPos,p.bodies?p.bodies.length:0].join('|')).join(' / '):'';
    const loaded=async before=>{for(let i=0;i<300&&!(project&&project!==before&&!/%/.test($('fileinfo').textContent));i++)await wait(100)};
    // Hintergrund: Fortschritt sichtbar, Fenster reagiert (längste Pause zwischen zwei Zeitgebern)
    const seen=new Set();let gap=0,lastT=performance.now(),run=true;
    (async()=>{while(run){await wait(20);const n=performance.now();gap=Math.max(gap,n-lastT);lastT=n;const m=/(\d+) %/.exec($('fileinfo').textContent);if(m)seen.add(+m[1])}})();
    let before=project;await dropFile(big);await loaded(before);run=false;
    const viaWorker=sig(),tw=project.parts.reduce((s,p)=>s+p.geom.n,0);
    ok(made===1&&tw===tris.length&&project.parts.length===2,'großes Modell im Hintergrund gelesen ('+made+' Worker, '+tw+' Dreiecke, '+project.parts.length+' Teile)');
    ok(seen.size>=2,'Fortschritt beim Lesen angezeigt ('+[...seen].sort((a,b)=>a-b).join(', ')+' %; längste Pause '+Math.round(gap)+' ms)');
    // direkt gelesen (wie bisher): exakt dieselben Teile und Analysewerte
    const min0=IMPORT_WORKER_MIN;IMPORT_WORKER_MIN=Infinity;
    before=project;await dropFile(big);await loaded(before);
    ok(made===1&&sig()===viaWorker,'direkt gelesen: gleiches Ergebnis wie im Hintergrund');
    IMPORT_WORKER_MIN=min0;
    // neuere Datei während des Lesens: die ältere verfällt, ihr Worker endet
    await dropFile(big);for(let i=0;i<100&&made<2;i++)await wait(20);
    before=project;await dropFile(stlFile('klein.stl',[[0,0,0,20,20,20]]));await loaded(before);await wait(1500);
    ok(made===2&&project.name==='klein.stl'&&importWorker===null,'neuere Datei bricht das Lesen im Hintergrund ab ('+project.name+')');
    // Nahtstelle direkt: bemalte 3MF (Platten, Einstellungen) und STL mit zwei Körpern – Worker und importModels liefern dasselbe
    { const v='<vertex x="0" y="0" z="0"/><vertex x="10" y="0" z="0"/><vertex x="0" y="10" z="0"/><vertex x="10" y="10" z="0"/><vertex x="0" y="0" z="5"/>';
      const tr='<triangle v1="0" v2="1" v3="2" paint_color="8"/><triangle v1="1" v2="3" v3="2" paint_color="2C"/><triangle v1="0" v2="1" v3="4" paint_supports="4"/>';
      const model='<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><resources><object id="1" type="model"><mesh><vertices>'+v+'</vertices><triangles>'+tr+'</triangles></mesh></object></resources><build><item objectid="1"/></build></model>';
      const zip=fflate.zipSync({'3D/3dmodel.model':fflate.strToU8(model),'_rels/.rels':fflate.strToU8('<Relationships><Relationship Target="/3D/3dmodel.model" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'),
        'Metadata/project_settings.config':fflate.strToU8('{"layer_height":"0.2"}'),'Metadata/model_settings.config':fflate.strToU8('<config><object id="1"><metadata key="name" value="Bemalt"/><metadata key="extruder" value="2"/></object><plate><metadata key="plater_id" value="1"/><model_instance><metadata key="object_id" value="1"/><metadata key="instance_id" value="0"/></model_instance></plate></config>')});
      const boxes=new Uint8Array(await stlFile('zwei.stl',[[0,0,0,10,10,10],[30,0,0,40,10,10]]).arrayBuffer());
      const plain=x=>JSON.stringify(x,(k,val)=>ArrayBuffer.isView(val)?[val.constructor.name,...val]:val instanceof Set?['Set',...val]:val instanceof Map?['Map',...val]:typeof val==='number'&&!isFinite(val)?String(val):val);
      for(const [name,bytes] of [['bemalt.3mf',zip],['zwei.stl',boxes]]){
        const direct=importModels([{name,bytes:bytes.slice()}],fflate),geoms=direct.parts.map(p=>makeGeom(p.name,p.pos));
        const w=await importInWorker([{name,bytes:bytes.slice()}],()=>{});
        const wg=w?w.parts.map(p=>{const g=p.geom;delete p.geom;return g}):[];
        ok(w&&plain(w)===plain(direct)&&plain(wg)===plain(geoms)&&wg.every((g,i)=>g.pos===w.parts[i].pos),'Worker = direkt gelesen: '+name+' ('+(w?w.parts.length:0)+' Teile)');
      }
    }
    window.Worker=W0; }

  /* 13b) Modell erstellen (Schild, QR) und Teil schneiden */
  { mkOpen('sign');
    ok($('makeDlg').open&&$('mk_text')&&/×/.test($('mkInfo').textContent),'Erstellen: Dialog mit Vorschau ('+$('mkInfo').textContent+')');
    $('mk_text').value='Smoke';$('mk_text').dispatchEvent(new Event('input',{bubbles:true}));
    $('mkCreate').click();await wait(400);
    const p=project.parts[0];
    ok(!$('makeDlg').open&&project.parts.length===1&&p.bodies&&p.bodies.length===2&&p.bodies[1].slot!==p.bodies[0].slot,'Erstellen: Schild als ein Teil mit Platte und Schrift (eigener Slot)');
    mkOpen('qr');$('mk_qrText').value='https://example.com';$('mk_qrText').dispatchEvent(new Event('input',{bubbles:true}));await wait(250);
    ok(/QR/.test($('mkInfo').textContent),'Erstellen: QR-Vorschau nennt die Version');
    $('mkAdd').click();await wait(400);
    ok(project.parts.length===2,'Erstellen: QR-Schild zum Projekt hinzugefügt');
    selectPart(0);if(!$('btnClip').classList.contains('active'))$('btnClip').click();$('clipAxisZ').click();$('clipSlider').value=0;$('clipCut').click();await wait(300);
    ok(project.parts.length===3&&project.parts[0].geom.z<4&&project.parts[1].geom.z<4,'Schneiden: Schild in zwei Teile (je unter 4 mm hoch)');
    $('btnClip').click(); }

  /* 14) Modell entfernen */
  menuClick('clear');ok(!$('modelCard').classList.contains('loaded')&&$('export3mf').disabled,'Modell entfernen setzt alles zurück');

  HTMLAnchorElement.prototype.click=origClick;URL.revokeObjectURL=origRevoke;
  ok(errors.length===0,'keine JavaScript-Fehler ('+errors.join(' | ')+')');
  if(!opts.hosts){store.settings.printerHosts=savedHosts;persist()}
  return {ok:log.length,fail,log};
}
