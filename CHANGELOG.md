# Änderungen

Alle nennenswerten Änderungen am Druck-Konfigurator. Versionen folgen [SemVer](https://semver.org/lang/de/): Hauptversion bei grundlegenden Änderungen, Nebenversion bei neuen Funktionen, Patch bei Fehlerbehebungen.

## [10.63.0] – 2026-12-06

### Geändert
- **Kobra S1: schneller wie im Anycubic Slicer.** Die Tempo-Werte waren viel vorsichtiger als das Anycubic-Profil (bei PLA HS ausgewogen: Außenwand 100 statt 200, obere Fläche 60 statt 200, Lückenfüllung 30 statt 250, erste Schicht 20 statt 50 mm/s). Jetzt nutzt **Schneller Druck** das Tempo des Anycubic-Profils, bei mittlerer Belastung auch 2 Wände und 15 % Füllung. **Ausgewogen** liegt in der Mitte zwischen den bisherigen Werten und dem Profil, **Hohe Qualität** bleibt wie bisher. Volumenstrom, Höchstwerte des Druckers und Objekt-Vorgaben (wasserdicht, mehrfarbig, präzise) bremsen weiter, TPU ist ausgenommen. Mit Orca geprüft, „Box pieces“: Qualität 2,4 h, Ausgewogen 1,9 h, Schnell 1,6 h.

### Neu
- **Priorität „Maximales Tempo“.** Wände, Füllung, Flächen und Travel bis zur Höchstgeschwindigkeit des Druckers, die Beschleunigung bis zu seinem Höchstwert (Kobra S1: 600 mm/s, 20 000 mm/s²). Es bremst dann nur noch der Volumenstrom des Filaments. Die erste Schicht bleibt wie bei „Schnell“, und ein Hinweis warnt vor raueren Sichtflächen. „Box pieces“: 1,5 h.
- Tests: Bedientest (Tempo je Priorität, Maximal, TPU, eigene Anpassung geht vor).

## [10.62.0] – 2026-12-06

### Neu
- **Druckwerte aus der 3MF des Designers.** Bambu Studio und OrcaSlicer vermerken in der 3MF, welche Werte der Designer bewusst geändert hat (`different_settings_to_system`), dazu seine Objekt-Einstellungen. Diese Werte übernimmt das Tool jetzt, soweit sie zum Modell gehören: Schichthöhe, Wände, Schalen, Fülldichte und -muster, Naht, Stützen (an/aus, Typ, Stil, Abstände, nur kritische Bereiche), Brim, Bügeln und Oberflächenmuster. Drucker- und Filamentwerte wie Temperatur, Tempo, Beschleunigung, Lüfter, Fluss, PA und Rückzug rechnet weiter das Tool für deinen Drucker. Unveränderte Werte des Bambu-Profils werden nicht übernommen. Im Datenblatt steht „vom Designer“. Rangfolge: deine Anpassung, dann der Designer, dann dein Standard, dann der Vorschlag. Beispiel „Box pieces“: 1 Wand und 10 % Füllung wie vom Designer.
- Tests: Bedientest (welche Werte übernommen werden, Brim-Stufen, Rangfolge, Markierung im Datenblatt).

## [10.61.2] – 2026-12-05

### Behoben
- **3MF des Designers ließ sich nicht slicen („unbekannter Fehler“).** Beispiel „Cube Tetris“: Die Überhang-Prüfung des Tools schaltete Baumstützen ein, obwohl der Designer sie aus hatte. Das Modell hat eine eigene Stützkonstruktion, und die Teile stehen 2 mm auseinander. Die Stützen wuchsen in die Nachbarteile, und Orca brach mit Code 155 ab (Druckpfade kollidieren). Jetzt gilt die Stützen-Einstellung des Designers (Projekt oder Objekt) als Vorschlag. Im Datenblatt steht dann „Aus – wie vom Designer“, und in der Werte-Tafel lassen sich die Stützen weiterhin einschalten.
- Bricht Orca mit Code 155 ab, nennt die Meldung jetzt den Grund statt „unbekannter Fehler“.
- Tests: Bedientest (Designer-Stützen, eigene Wahl gewinnt), Slicer (Fehlercode).

## [10.61.1] – 2026-11-29

### Behoben
- **Druck am Drucker wiederholen: Filamentauswahl wurde nicht angenommen.** Startet man eine Datei aus der Dateiliste des Druckers, baut die Firmware die Filament-Zuordnung aus der Kopfzeile `; paint_info = …`. Anycubic Slicer Next schreibt sie, OrcaSlicer nicht. Das Tool setzt sie jetzt beim Senden ein, mit Typ, Farbe und Nummer jedes benutzten Filaments. Gilt für Dateien, die ab dieser Version gesendet werden; ältere Dateien auf dem Drucker bitte einmal neu aus dem Tool senden. Beim Start aus dem Tool ändert sich nichts.
- Tests: Filamentangaben (nur benutzte Filamente, Platz im Kopfblock, nicht doppelt, zusammen mit dem Vorschaubild).

## [10.61.0] – 2026-11-28

### Geändert
- **Druckbett gilt in jedem Browser.** Die Wahl **Werksbett** oder **Alu-Bett 8 mm** lag bisher nur im Speicher des Browsers. In Home Assistant, auf dem iPhone oder nach dem Leeren des Browsers stand deshalb wieder das Werksbett da. Jetzt speichert der Server sie wie die eigenen Standardwerte (`/api/prefs`, Schlüssel `device`), und jede Seite holt sie beim Start. Wer bisher schon das Alu-Bett gewählt hatte, lädt die Wahl beim ersten Öffnen einmal hoch. Die Sicherung enthält sie mit.
- Tests: Einstellungen (Bett speichern, falsche Werte abgelehnt), Sicherung, Bedientest (Hochladen und Übernehmen vom Server).

## [10.60.0] – 2026-11-12

### Behoben
- **Kobra S1: ABS, ASA, PETG und TPU rechneten mit den PLA-Werten der Vorlage.** Der Slot bekam zwar den Namen des passenden Orca-Profils, aber die Orca-CLI übernahm dessen Werte nicht, sondern rechnete mit denen des PLA-Presets aus der Vorlage. Bei ABS lief so der Hilfslüfter mit 60 % statt 0 %, der Überhanglüfter mit 100 % statt 80 %, und es fehlte die Lüfter-Rampe bis Schicht 100. Auch Rückzug und Pressure Advance waren betroffen, wenn du sie nicht selbst gesetzt hattest. Die Vorlage enthält jetzt die Werte aller Anycubic-Filamentprofile für den Kobra S1 (beim Snapmaker U1 genauso), und der Export schreibt sie in den Slot. Was das Tool selbst berechnet (Temperaturen, Lüfter, Fluss, Hilfs- und Gehäuselüfter …), hat weiter Vorrang.

### Neu
- **Datenblatt: Lüfter-Schwellen aus dem Orca-Profil.** Unter **Material / Filament** stehen jetzt **Lüfter-Anlauf** (ab welcher Schicht und bis wann der Lüfter hochfährt, ob er auch bei langen Schichten läuft), **Überhänge / Brücken** und **Kurze Schichten**.
- Tests: Bedientest prüft die ABS-Werte im 3MF-Slot und die neuen Zeilen; die 3MF-Prüfung gegen die echte OrcaSlicer-CLI lief lokal durch.

## [10.59.0] – 2026-11-12

### Geändert
- **Druckkopf-Grafik: Druckzeit der Düse.** Oben rechts steht jetzt groß die Druckzeit der Düse, also die Druckstunden seit dem letzten „Düse prüfen/wechseln“ in der Wartung. Darunter steht die Gesamtzeit aller Drucke. Nach einem Düsenwechsel einfach den Wartungspunkt als erledigt markieren, dann zählt die Düse wieder ab null.

## [10.58.2] – 2026-11-11

### Behoben
- **Geplanter Druck: Vorwärmen startete nicht.** Der Plan zeigte „heizt vor“, das Bett blieb aber kalt. Die Antwort des Druckers wurde nicht ausgewertet: Lehnte er ab oder übernahm er das Ziel nicht, galt das Vorwärmen trotzdem als gesendet und wurde nie wiederholt. Jetzt prüft das Tool, ob der Drucker das neue Bett-Ziel meldet. Wenn nicht, steht der Grund am Plan und der nächste Durchlauf (alle 15 s) versucht es erneut. Auch die Temperatur-Knöpfe der Werkbank melden jetzt „nicht übernommen“ statt eines stummen OK.

## [10.58.1] – 2026-11-09

### Geändert
- **Druckkopf-Grafik in den Farben der Werkbank.** Statt der eigenen dunkelblauen Tafel nutzt sie jetzt Papier, Linien und Petrol der Werkbank und passt sich hell und dunkel an. Heizen ist rot wie die Heizbalken, Spule und Schichten bleiben in Filamentfarbe. Die eingebettete Ansicht (`?ansicht=kopf`) übernimmt dieselben Farben.

## [10.58.0] – 2026-11-09

### Neu
- **Werkbank: Druckkopf-Grafik.** Die Karte heißt jetzt **Druckkopf & Temperaturen**. Oben steht eine Zeichnung aus Spule in Filamentfarbe, Kühlkörper mit Slot-Nummer und drehendem Lüfter, Düse, Schichten und Bett. Daran beschriftet sind Bauteillüfter (dazu Zusatz und Gehäuse), Fluss, Speed, Düsentemperatur, Schicht, Farbwechsel (bisher / gesamt), Gesamtlaufzeit und Betttemperatur. Speed und Fluss schätzt das Tool aus dem G-Code an der Kopfposition, weil der Kobra S1 sie nicht meldet. Die Vorschau speichert dafür je Schicht den Querschnitt der Bahnen und die Farbwechsel. Die Gesamtlaufzeit kommt aus dem Druckverlauf (`maintenance.total_h`).
- **Home Assistant: Druckkopf-Grafik als Dashboard-Karte.** `custom:druckwerkstatt-card` mit `ansicht: kopf` zeigt die Grafik (Adresse `?ansicht=kopf`). Mit `leistung: <Entität>` erscheint zusätzlich die Leistung in Watt, zum Beispiel von einer Shelly-Steckdose, als „Energie“.
- Tests: Vorschau (Farbwechsel und Querschnitt je Schicht), Gesamtlaufzeit, Bedientest für die Grafik samt Leistung von der Karte.

## [10.57.1] – 2026-11-07

### Behoben
- **3D-Ansicht: Filament zum Kopf blieb nach einem Farbwechsel in der alten Farbe.** Beim Zurückziehen färbt die Ansicht den Schlauch in der Farbe des Slots, der zurückgeht. Danach setzte sie die Farbe nicht zurück, weil sie das Werkzeug schon kannte, und das blieb so bis zum Neuladen der Seite. Jetzt bekommt der Schlauch nach dem Wechsel die Farbe des geladenen Slots. Test im Bedientest.

## [10.57.0] – 2026-11-07

### Neu
- **Jetzt vermessen wartet beim Alu-Bett 10 Minuten:** Steht das Druckbett auf „Alu-Bett 8 mm“, heizt der Drucker vor dem Vermessen das Bett (`M190`) und hält es 10 Minuten (`G4`). Erst dann folgen Wischen, Z-Offset und Abtasten wie bisher. Die Düse bleibt in der Zeit kalt. Die Rückfrage und der Stand nennen die Wartezeit. Tests in `tests/mesh.py` und im Bedientest.

## [10.56.0] – 2026-11-07

### Neu
- **Druckbett wählbar (Kobra S1): Werksbett oder Alu-Bett 8 mm.** Beim dicken Aluminiumbett (z. B. Funssor mit 1000-W-Heizmatte) bleibt die Oberfläche am Rand kälter als der Fühler meldet, die Ecken heben sich langsam. Mit „Alu-Bett 8 mm“ gibt das Tool 5 °C mehr aufs Bett (im Datenblatt vermerkt, in der 3MF) und schlägt beim Senden 10 Minuten Vorwärmen vor. Eigene Werte gewinnen. Tests in `tests/overrides.js` und im Bedientest.

## [10.55.1] – 2026-11-07

### Behoben
- **Überhangwinkel änderte die Stützen nicht:** Der Schieber unter dem Viewer wirkte nur auf die rote Markierung, an Orca ging immer der Winkel der Stützreduzierung. Außerdem misst Orca zur Waagerechten, das Tool zur Senkrechten: „Weniger Stützen“ (55°) stützte in Orca mehr statt weniger. Jetzt geht der Schieber an Orca, umgerechnet auf 90° minus Wert (55° → Schwellenwinkel 35°). Mit der Orca-CLI geprüft: Modell mit zwei Armen (50° und 65° von der Senkrechten), bei 45° beide gestützt (52 273 Stützbahnen), bei 55° nur noch der steilere (23 773). Test in `tests/overrides.js`.

## [10.55.0] – 2026-11-07

### Neu
- **Nivellierung → Schrauben: Bezug wählbar.** Bisher war der Bezug immer die Schraube mit dem geringsten Gesamtaufwand. Jetzt lässt sich unter **Bezug** eine feste Ecke wählen (hinten/vorne, links/rechts), oder man tippt einfach auf die Schraube. Die anderen werden dann relativ zu ihr angegeben. Die Wahl bleibt gespeichert; „automatisch“ verhält sich wie bisher.

## [10.54.1] – 2026-11-04

### Behoben
- **Große Modelle ließen sich in Home Assistant nicht slicen:** Beim Slicen geht die fertige 3MF an den Server, bei einer STL mit 1,7 Mio. Dreiecken sind das 25 MB. Der Home-Assistant-Ingress weist so große Anfragen ab; direkt über Port 8765 ging es. Jetzt schickt die Seite 3MF und G-Code („G-Code drucken“) ab 8 MB in Teilen (`/api/upload`), und der Server setzt sie wieder zusammen. Mit der Datei aus dem Fehlerfall geprüft: 3 Teile, dasselbe Ergebnis wie direkt (6 h 11 min, 97,7 g). Abgebrochene Teil-Uploads räumt der Server nach einer Stunde weg. Tests in `tests/http_limits.py`.

## [10.54.0] – 2026-11-04

### Neu
- **Modell erstellen** (Datei → Modell erstellen …, auch in der leeren 3D-Ansicht): Schilder mit bis zu 3 Zeilen, Rand und Löchern; Schlüsselanhänger; **QR-Schilder** für Links, Texte oder WLAN-Zugänge (eigener QR-Erzeuger, Fehlerkorrektur L–H, Modulgröße frei); **Lithophanes** aus Fotos, flach stehend, flach liegend oder gebogen, mit Rahmen; **Bild-Relief und Logo** aus Bildern über eine Helligkeitsschwelle, als Motiv auf Platte oder als Umriss allein. Zweifarbige Modelle sind ein Teil mit zwei Körpern und eigenem Slot je Körper, damit sie beim Anordnen zusammenbleiben. Eine Vorschau von oben zeigt Maße und Farben.
- **Teil schneiden:** Im Schnitt-Feld der 3D-Ansicht zerlegt **Hier teilen** das gewählte Teil an der Ebene in zwei geschlossene Teile, auch mit Löchern in der Schnittfläche. Zweifarbige Teile behalten Körper und Slots, Rückgängig setzt das Teil wieder zusammen.
- Mitgeliefert: earcut 2.2.4 (ISC) zum Füllen von Flächen. Tests in `tests/makers.js`: QR-Codes Modul für Modul gegen eine Referenz, alle Netze geschlossen, Volumen, Schnitte. Dazu Prüfungen im Bedientest.

## [10.53.2] – 2026-11-02

### Behoben
- **3D-Fortschritt zeigte das Zurückziehen beim Farbwechsel falsch:** Die ACE-Animation lief bisher erst los, wenn der neue Slot schon geladen war, und zwar als kurzer 7-Sekunden-Ablauf. Während der knapp 2 Minuten davor lief das alte Filament einfach weiter vorwärts, oder es stand still. Jetzt folgt sie dem echten Ablauf (`ace_activity` vom Server): Solange die ACE zurückzieht, spult die alte Spule auf und das Filament läuft im Schlauch und im Kopfschlauch rückwärts zur ACE. Danach läuft der neue Slot schnell vor, mit seiner Farbe im Kopfschlauch, und sobald der Wechsel fertig ist, fallen die Spültropfen. Ältere Server ohne `ace_activity` bekommen weiter die kurze Animation.

## [10.53.1] – 2026-11-02

### Behoben
- **Farbwechsel-Anzeige ab dem ersten Moment:** Die ACE arbeitet zu Beginn eines Wechsels gut eine Minute lang, während der alte Slot noch als geladen gemeldet wird. Erst danach springt der Slot auf −1. Das zeigte bisher nur „ACE arbeitet“; jetzt steht dort gleich „Slot X wird zurückgezogen“, und die Zeit läuft ab diesem Moment. Geprüft an zwei echten Wechseln am Kobra S1 (Slot 1 → 3, Slot 3 → 1, knapp 2 Minuten).

## [10.53.0] – 2026-11-02

### Neu
- **Farbwechsel der ACE anzeigen:** In der ACE-Karte der Werkbank steht während eines Farbwechsels eine Zeile mit alter und neuer Farbe, dem Schritt („Slot 1 wird zurückgezogen“, „Slot 3 wird zum Kopf geführt“, „Farbe gewechselt“) und der Zeit seit Beginn. Der alte Slot ist gestrichelt umrandet, der neue pulsiert. Das Display in der 3D-Ansicht zeigt „Farbwechsel → Slot 3“, und Home Assistant bekommt den Sensor **ACE**. Grundlage ist ein Mitschnitt eines echten Wechsels am Kobra S1 mit zwei ACE: Die ACE meldet Status 2, solange sie arbeitet, und der geladene Slot geht vom alten auf −1 und dann auf den neuen. Ein Wechsel dauert etwa 45 s. Dafür gibt es keine neue Abfrage an den Drucker; ausgewertet werden die Meldungen, die ohnehin kommen. Tests in `tests/lan.py`, `tests/ha_mqtt.py` und im Bedientest.

### Behoben
- **ACE-Kacheln verschwanden beim Farbwechsel kurz:** Der S1 schickt dabei Teilmeldungen mit nur einem Slot und ohne geladenen Slot. Die ersetzten bisher die vollständige Liste beider Einheiten. Jetzt bleibt der letzte vollständige Stand stehen.

## [10.52.1] – 2026-11-02

### Entfernt
- **Heizbett einregeln (PID):** Die Karte ist wieder weg. Beim Test am Kobra S1 lief `PID_CALIBRATE` nur etwa 2,5 Minuten, gab kein Ergebnis aus und speicherte nichts. Die Anycubic-Firmware kennt den Befehl zwar, macht damit aber keinen PID-Abgleich wie Klipper. Mit den bisherigen Werten regelt der Drucker auch das Funssor-Aluminiumbett brauchbar: Bei Ziel 60 °C schwingt es höchstens auf 63 °C über.

## [10.52.0] – 2026-11-02

### Neu
- **Heizbett einregeln (PID):** Neue Karte in ④ Drucker, nur mit Rinkhals. Gedacht für einen Bettwechsel, etwa auf das 8-mm-Aluminiumbett von Funssor. Nach einer Rückfrage und nur bei freiem Drucker schickt der Server `PID_CALIBRATE HEATER=heater_bed TARGET=…` (60, 70 oder 100 °C). Danach liest er die neuen Werte aus der Konsole und vergleicht sie mit `printer_mutable.cfg`, also ob die Firmware sie gespeichert hat. Die Karte zeigt die alten und neuen Werte. `SAVE_CONFIG` schickt die Druckwerkstatt nicht von selbst. Endpunkte: `POST /api/anycubic/pid`, `GET /api/anycubic/pid`. Vermessen und PID-Abgleich schließen sich gegenseitig aus. Tests in `tests/mesh.py` und im Bedientest.

### Behoben
- **„Jetzt vermessen“ zeigte das alte Netz und das neue nur gestrichelt:** Die Firmware schreibt ein Netz erst beim nächsten `G9111` in ihre Datei, Moonraker meldet also das Netz der Messung davor. Der Server hielt das für ein neues Netz der Firmware und hat die eigene Messung verworfen. Jetzt gelten das Netz beim Start und alle Netze, die schon vorher in der Konsole standen, als veraltet. Geprüft mit der echten Konsole des Druckers.

## [10.51.0] – 2026-11-02

### Neu
- **Nivellierung: „Jetzt vermessen“:** Neuer Knopf in der Karte „Nivellierung“, nur aktiv, wenn der Drucker frei ist, und mit Rückfrage. Die Betttemperatur ist wählbar (60, 70 oder 100 °C). Über Moonraker (Rinkhals) laufen dann `G9111` wie beim Druckstart (heizen, Düse wischen, Z-Offset), `BED_MESH_CALIBRATE`, Heizungen aus und `BED_MESH_OUTPUT`. Die Karte zeigt, wie lange das Vermessen schon läuft, und danach das neue Netz samt Vergleich mit dem vorigen. Der Server prüft vor dem Start selbst, ob der Drucker druckt oder pausiert (`POST /api/anycubic/mesh/calibrate`, Stand über `GET …/mesh/calibrate`).
- Am Kobra S1 geprüft:
  - `G9111` allein misst nur den Z-Offset.
  - `BED_MESH_CALIBRATE` tastet immer 5 × 5 ab, `PROBE_COUNT=7,7` wird ignoriert. Deshalb gibt es keine Auswahl der Netzgröße.
  - Das gemessene Netz bleibt nur im Speicher; weder Moonraker noch `printer_mutable.cfg` übernehmen es, auch nicht mit `BED_MESH_PROFILE SAVE`.
  - Deshalb liest der Server das Netz aus der Konsole und zeigt es, bis die Firmware beim nächsten Druckstart ein eigenes speichert.
  - Tests in `tests/mesh.py` und im Bedientest.

## [10.50.1] – 2026-11-02

### Geändert
- **Schrauben am inneren Quadrat:** Beim Kobra S1 sitzen die Stellschrauben etwa am inneren Quadrat, nicht an den Ecken. Die Schätzung nimmt deshalb jetzt die Höhe an ¼ und ¾ der vermessenen Fläche (beim 5 × 5-Netz die Messpunkte bei X/Y 65 und 185 mm, sonst bilinear dazwischen). Neue Auswahl „Schrauben am“: inneres Quadrat (Standard) oder Rand. Bedientest ergänzt.

## [10.50.0] – 2026-11-02

### Neu
- **Nivellierung vergleichen:** Der Server merkt sich jede neue Messung des Bettnetzes (`DATA_DIR/mesh-history.json`, je Drucker die letzten 30, nur wenn sich das Netz geändert hat). In der Karte „Nivellierung“ gibt es die Auswahl „Vergleich mit“ (vorgewählt die vorige Messung): Die frühere Messung liegt gestrichelt über der Fläche, dazu kommen Spanne vorher, größte Änderung mit Ort und Änderung im Mittel, und in der Tabelle steht unter jedem Wert die Änderung. Die Kopfzeile zeigt, wann das Netz gemessen wurde.
- **Schrauben-Schätzung:** Neuer Knopf „Schrauben“. Aus den vier Eckpunkten des Netzes schätzt er je Ecke, ob anziehen (senkt die Ecke) oder lösen (hebt sie) und wie weit, in ⅛-Umdrehungen nach Gewinde M3, M4 oder M5. Bezug ist die Ecke mit dem geringsten Gesamtweg, unter 0,05 mm gilt eine Ecke als passend. Das setzt Stellschrauben mit Feder an den Ecken voraus, deshalb steht ein Hinweis dabei. Tests in `tests/mesh.py` und im Bedientest.

## [10.49.0] – 2026-10-26

### Neu
- **Druckwerte je Platte:** Neue Auswahl „Druckwerte gelten für“ in ② (und „Änderungen gelten für“ im Dialog ✎ Anpassen): alle Teile des Projekts, alle Teile auf Platte N oder nur dieses Teil. Auch Werte, die Orca nur einmal je Datei kennt – Schichthöhe, erste Schicht, Beschleunigung, Fahrgeschwindigkeit, Temperaturen, Lüfter, Fluss –, gelten jetzt je Platte. Haben Platten unterschiedliche Werte, baut die Seite je Gruppe gleicher Werte eine eigene 3MF und der Server slict nur deren Platten (`api/slice?…&partial=1`, Kette über `reuse`); ändert sich eine Platte, wird nur sie neu geslict. Geprüft mit OrcaSlicer 2.4.2: Platte 1 mit 0,2 mm, Platte 2 mit 0,28 mm, danach nur Platte 2 auf 0,24 mm neu. Die 3MF für OrcaSlicer bekommt die Werte von Platte 1 (mit Hinweis). Tests in `tests/slice.py` und im Bedientest.

## [10.48.0] – 2026-10-26

### Neu
- **3D-Fortschritt: „Kopf folgen“:** Neuer Schalter unten links in der 3D-Ansicht. Er holt die Kamera nah an die Düse (etwa 19 cm, flach von vorn, so dass man unter dem Kopf auf das Teil sieht) und fährt mit dem Druckkopf mit. Drehen und Zoomen gehen weiter und bleiben relativ zum Kopf; ausgeschaltet passt die Ansicht wieder alles ein. Die Wahl bleibt gespeichert.

## [10.47.6] – 2026-10-26

### Behoben
- **Kopien ziehen auf eine neue Platte mit:** Wer erst die Anzahl erhöhte und das Teil dann auf „Neue Platte“ schickte (Teileliste oder Werkzeugleiste), verschob nur das gewählte Exemplar – die Kopien blieben auf der alten Platte. Jetzt wandern alle Kopien mit, die auf derselben Platte stehen; Kopien auf anderen Platten bleiben, wo sie sind. Bedientest ergänzt.

## [10.47.5] – 2026-10-26

### Behoben
- **Neuer Druck stand anfangs auf 100 %:** Während der Vorbereitung (heizt vor, nivelliert, prüft …) meldet der Kobra S1 als Fortschritt den des Vorbereitungsschritts – nach dem Nivellieren 100 %. Werkbank, Reiter-Abzeichen, 3D-Fortschritt und Home Assistant zeigen bis zur ersten Schicht jetzt 0 %. Auch der Filamentzähler erkennt einen Druck, der in der Vorbereitung beginnt, wieder sicher als „von Anfang an“.

## [10.47.4] – 2026-10-26

### Behoben
- **Kamera flackerte in Home Assistant:** Die Bilder der Rinkhals-Kamera landen jetzt auf einer Leinwand (`createImageBitmap`), die das letzte Bild hält, bis das nächste fertig dekodiert ist. Vorher tauschte die Seite 15-mal je Sekunde die Blob-Adresse eines `<img>` – in der Home-Assistant-Ansicht zeichnete der Browser dabei zwischendurch leer. Ohne `createImageBitmap` (sehr alte Browser) bleibt es beim `<img>`.

## [10.47.3] – 2026-10-26

### Behoben
- **Pausengrund bei Verstopfung:** Erkennt der Kobra S1 festsitzendes Filament (Code 11518 „Filament is stuck“), schickt die Firmware 11 s später selbst eine zweite Pause-Meldung (Code 10401, chinesischer Text „vom Nutzer ausgelöst“) – Werkbank und Home Assistant zeigten dann diese statt des echten Grunds. Jetzt zählt die aussagekräftige Meldung dieser Pause: „Filament steckt fest – Düse verstopft oder Zuführung hängt“; 10401 allein heißt „am Drucker pausiert“. Chinesische Firmware-Texte werden nicht mehr angezeigt (nur der Code).

## [10.47.2] – 2026-10-25

### Behoben
- **Rinkhals-Kamera auch in Home Assistant:** Über den HA-Ingress blieb das MJPEG-Bild leer – Home Assistant komprimiert `multipart/x-mixed-replace`, dabei kommt der Strom nicht an. Der Server zerlegt den Strom jetzt in einzelne Bilder (`/api/anycubic/camera?frames=1`: je Bild 4 Byte Länge + JPEG als `application/octet-stream`, wird nicht komprimiert), die Seite liest sie mit `fetch` und zeigt sie im Bild an. Neu dabei: Bleibt das Bild 6 s stehen, verbindet die Seite selbst neu. Gemessen am Drucker: 1280 × 720, knapp 15 Bilder/s.

## [10.47.1] – 2026-10-25

### Verbessert
- **Bessere Kamera mit Rinkhals, Licht bleibt aus:** Läuft auf dem Kobra S1 Rinkhals, zeigen Werkbank ④ und die Dashboard-Karte das MJPEG-Bild von dessen mjpg-streamer (gemessen 1280 × 720, knapp 15 Bilder/s) statt des FLV-Stroms der Werksfirmware. Dafür schickt die Druckwerkstatt keinen Kamera-Startbefehl an den Drucker – der schaltete jedes Mal das Licht ein. Erkannt wird Rinkhals über Moonraker (`/server/webcams/list` auf Port 7125, 5 Minuten gemerkt); ohne Rinkhals bleibt alles wie bisher. Neu: `GET /api/anycubic/camera/info` (welche Quelle) und `GET /api/anycubic/camera/snapshot` (ein JPEG, nur mit Rinkhals). Test `tests/camera_src.py`.

## [10.47.0] – 2026-10-25

### Neu
- **Nivellierung in der Werkbank:** Neue Karte zeigt das Bettnetz des Druckers als 3D-Fläche (blau = tief, rot = hoch, überhöht, mit Nullebene und Beschriftung vorne/hinten/links/rechts), dazu Farbskala, Max, Min, Spanne und Mittelwert sowie auf Wunsch die Messpunkte als Tabelle. Geht ohne Druckauftrag, sobald der Drucker verbunden ist; neu abgefragt nach jedem Druckende und mit „Aktualisieren“. Nur mit Rinkhals: Der Server liest das Netz über Moonraker auf dem Drucker (`GET /api/anycubic/mesh`, Port 7125, nur lesend, nur private Adressen, Daten streng geprüft). Mit Werksfirmware steht in der Karte ein Hinweis statt eines Fehlers. Test `tests/mesh.py` gegen einen nachgebauten Moonraker.

## [10.46.4] – 2026-10-25

### Behoben
- **Kamera lief nach dem Druck endlos weiter:** Die Druckwerkstatt startete die Druckerkamera (Werkbank, Dashboard-Karte), stoppte sie aber nie – sie lief nach dem Druck weiter, solange der Drucker an war. Jetzt stoppt sie die selbst gestartete Kamera (`video/stopCapture`), wenn eine Minute lang niemand zusieht und der Drucker nicht druckt. Eine von der Anycubic-App gestartete Kamera bleibt unberührt.

## [10.46.3] – 2026-10-25

### Behoben
- **Druckhistorie mit viel zu langer Dauer** (z. B. 25 h 31 min statt gut 4 h): Wurde der Drucker nach dem Druck ausgeschaltet, sah die Druckwerkstatt das Ende erst beim nächsten Einschalten und zählte die ganze Zeit dazwischen mit. Jetzt merkt sie sich, wann sie den Druck zuletzt laufen sah und welche Restzeit der Drucker da meldete; nach einer Lücke von über 15 Minuten gilt das als Ende. Ältere Einträge bleiben unverändert (für die gelernte Druckzeit zählen solche Ausreißer ohnehin nicht).

## [10.46.2] – 2026-10-25

### Behoben
- **3D-Ansicht druckte in der falschen Farbe:** Werkbank ④, Dashboard-Karte und das Bild „3D-Fortschritt“ in Home Assistant färbten die Bahnen nach den Filament-Slots aus den Einstellungen des Konfigurators. Jetzt nehmen sie die Farbe des ACE-Slots, aus dem der Drucker wirklich druckt – mit der Zuordnung Werkzeug → Slot vom Druckstart (eigener G-Code mit umgestellten Slots, geplanter Druck). Wechselt eine Spule während des Drucks, färbt die Ansicht neu.

## [10.46.1] – 2026-10-24

### Behoben
- **Licht ging beim Öffnen der Kamera wieder an** (Issue #1, Ursache jetzt gefunden): Der Kobra S1 schaltet das Licht bei jedem Kamera-Startbefehl selbst ein (gemessen: 0,3 s danach). Läuft die Kamera schon – sie sendet nach dem letzten Zuschauer noch eine Weile weiter –, schließt sich die Druckwerkstatt jetzt ohne Startbefehl an. Neu laden, ein zweites Gerät oder die Dashboard-Karte lassen das Licht damit aus; nur beim ersten Kamerastart schaltet die Druckwerkstatt es wie bisher gleich wieder aus.

## [10.46.0] – 2026-10-24

### Neu
- **Sicherung und Umzug:** ⚙ Einstellungen → **Sicherung speichern** legt alles Dauerhafte in eine Datei: Spulen mit Druckhistorie und Preisen, eigene Standardwerte je Drucker/Filament, dazu aus dem Browser die eigenen Filamentprofile, Kosten- und Preiseinstellungen, Filament-Slots, Drucker-Adressen und die letzte Auswahl. **Sicherung einspielen …** zeigt den Inhalt und fragt: **Zusammenführen** oder **Ersetzen** (mit Rückfrage). Der Server prüft die ganze Datei, bevor er etwas schreibt – eine fehlerhafte Datei ändert nichts. Nicht in der Sicherung: Warteschlange, geplanter Druck (würde auf dem neuen Server von selbst starten), Zwischenspeicher, das geladene Modell und Zugangsdaten (PIN, MQTT). Benutzer „nur ansehen“ in Home Assistant können weder sichern noch einspielen.
- **Druckzeit lernt aus der Druckhistorie:** Das Tool vergleicht Orcas Schätzung mit der echten Dauer der letzten Drucke (bis 20, nur fertige, ohne übersprungene Objekte; Vorbereitung herausgerechnet) und passt seine Schätzungen an – Median, begrenzt auf 0,7–1,5, ab 3 Drucken. Gilt für die Druckzeit in ③ (mit Orcas Wert daneben: „Orca 2 h 50 min + Vorbereitung, angepasst nach 12 Drucken: +8 %“), die Platten, die Restzeit der Warteschlange (auch in Home Assistant), „fertig ≈“ beim geplanten Druck und die eigene Restzeit in ④. Die Restzeit, die der Drucker meldet, bleibt unverändert. Die Historie merkt sich dafür, ob ein Druck fertig wurde oder abgebrochen.
- **Wartungszähler in der Werkbank:** Druckstunden seit dem letzten „Erledigt“ für Düse (alle 200 h), Achsen schmieren/Riemen prüfen (300 h) und Druckplatte gründlich reinigen (50 h), Intervalle änderbar. Fällige Punkte stehen rot in der Karte **Wartung**. Home Assistant: neuer binary_sensor **Wartung fällig** (`maintenance_due`, Liste im Attribut `maintenance_note`). Wartung geht mit Export/Import der Spulen mit.

### Verbessert
- **Kosten bei großen Modellen ohne Einfrieren:** Die 3MF für das Slicen der Kostenkalkulation entsteht bei großen Modellen (ab etwa 50 000 Dreiecken, 3MF-Dateien nach Größe) im Hintergrund – vorher hing die Seite dabei mehrere Sekunden. Der Ladebalken zeigt solange „Erstelle 3MF …“. Wird ein neues Modell geladen, bricht der Bau ab. Die Datei ist dieselbe wie zuvor (Test `tests/export-worker.js`); geht der Hintergrund nicht, baut die Seite sie wie bisher selbst.

## [10.45.2] – 2026-10-24

### Behoben
- Home Assistant meldete nach einem Update der App erneut „Druck fertig“: Das Druck-Ereignis trug Modell und Firmware des Druckers im Gerät, die erst mit der ersten Druckerantwort kommen. Die geänderte Konfiguration baute die Entität neu auf, der wiederhergestellte letzte Stand löste die Automation aus. Das Ereignis verweist jetzt nur noch über die Kennung aufs Gerät und bleibt immer gleich. Das Automationsbeispiel im Handbuch prüft zusätzlich, ob das Ereignis frisch ist (unter 2 Minuten).

## [10.45.1] – 2026-10-24

### Intern
- `js/live-ui.js` (3D-Druckeransicht) und `js/export3mf.js` (3MF-Export) in kleinere Dateien aufgeteilt (`live-scene/-mech/-ace/-fx/-head.js`, `export3mf-settings/-mesh/-pack/-relayout.js`) – nur verschoben, keine Änderung im Verhalten.

## [10.45.0] – 2026-10-24

### Neu
- **„Später starten“ und „Bett vorwärmen“ für fertigen G-Code:** Auch eigener G-Code lässt sich planen. Die Betttemperatur fürs Vorwärmen kommt aus dem G-Code (ohne Angabe kein Vorwärmen); die Zuordnung Werkzeug → ACE-Slot gilt auch beim geplanten Start und wird vor dem Start geprüft. Die Werkbank zeigt den Dateinamen.
- **Großes Modell laden ohne Einfrieren:** Große Dateien (ab etwa 4 MB) werden im Hintergrund gelesen, mit Fortschritt „Lese … 45 %“ in der Modellkarte; die Seite bleibt bedienbar. Eine neue Datei bricht das Lesen der vorigen ab.
- **Home-Assistant-Add-on:** Option „Weitere Servernamen“ für den direkten Port ohne PIN (z. B. hinter einem Reverse-Proxy).

### Verbessert
- **Uploads gehen direkt auf die Platte:** Beim Slicen und beim G-Code-Import liegt die Datei nicht mehr ganz im Speicher (50 MB G-Code: Spitze 57 MB → 5 MB) – wichtig auf dem Raspberry Pi. Unvollständig übertragene Dateien werden abgelehnt statt halb übernommen.
- **Automatische Code-Prüfung (ESLint, Ruff)** bei jedem Push; ein Fehler hält das Release an. Der Anordnen-Test läuft jetzt auch auf GitHub (vorher nur mit lokalen Dateien).

## [10.44.2] – 2026-10-24

### Behoben
- **„Druck fertig“ nach jedem Neustart der App:** Das Druck-Ereignis in Home Assistant ging beim Neustart kurz auf „nicht verfügbar“ und zurück; die Beispiel-Automation („trigger: state“) meldete dadurch das letzte Ereignis – meist „fertig“ – erneut. Das Ereignis bleibt jetzt beim Neustart verfügbar. Im Handbuch hat die Beispiel-Automation zusätzlich `not_from`/`not_to: [unavailable, unknown]` – bitte in der eigenen Automation ergänzen, das schützt auch beim Neustart von Home Assistant.

## [10.44.1] – 2026-10-24

### Geändert
- **Warteschlange nach der letzten Platte geleert:** Ist die letzte Platte fertig und die Meldung raus (Seite/Browser-Benachrichtigung „Das war die letzte Platte“; „fertig“ an Home Assistant kommt wie bisher aus dem Druckerstand), wird die Warteschlange automatisch geleert – kein „alle Platten gedruckt“ mehr, das von Hand beendet werden muss. „Bett abräumen“ in Home Assistant bleibt an, bis der Drucker wieder druckt.

## [10.44.0] – 2026-10-24

Ergebnis eines Code-Reviews (Sicherheit, Fehlerbehandlung, Performance).

### Behoben – Drucken
- **Kurzer WLAN-Aussetzer:** Nach dem Neuverbinden wartet die Druckwerkstatt auf den echten Druckstatus. Vorher galt ein laufender Druck kurz als beendet: Platte „fertig“, falscher Eintrag in der Historie, Meldung „fertig“ an Home Assistant.
- **Kein doppelter Druckstart:** Während ein Druck hochgeladen wird, lässt sich der Dialog nicht schließen und kein zweiter Start auslösen; der Server lehnt einen gleichzeitigen zweiten Start ab. Eine alte Ablehnung des Druckers wird beim nächsten Start nicht mehr als neue gewertet.
- **Geplanter Druck:** Mit zwei ACE werden Slots 5–8 richtig erkannt. Ein einzelner Verbindungsaussetzer zur Startzeit lässt den Plan nicht mehr scheitern (bis 5 min Nachfrist). Während des Hochladens zeigt der Plan „startet“, und Seite und Absagen hängen nicht mehr.
- **Spulen, Warteschlange, Zeitplan:** Dateien werden sicher geschrieben; eine beschädigte Datei wird als `.corrupt-…` aufgehoben statt still überschrieben.
- Pause/Fortsetzen/Stopp bleiben gesperrt, solange ein Befehl läuft. Die Werkbank fragt weiter ab, auch wenn bei einer Meldung etwas schiefgeht.

### Behoben – Konfigurator
- Export und Kosten mit bemalter 3MF plus hinzugefügtem Teil brachen mit einem Fehler ab.
- Import: ungültige Dreiecke (NaN, falsche Indizes) werden entfernt und gemeldet; zu große oder beschädigte Dateien und ZIP-Bomben geben eine verständliche Meldung. Zwei schnell nacheinander geladene Dateien überschreiben sich nicht mehr.
- Importierte Profile werden geprüft; Werte aus Profilen und vom Drucker landen nur noch maskiert in der Seite.
- Farbanteile bemalter Dreiecke beim Import wie beim Bemalen gewichtet.

### Sicherheit – Server
- Nur noch die Dateien der Seite werden ausgeliefert (kein `/.git/`, keine Verzeichnislisten).
- Ohne PIN nur bekannte Servernamen (IP, `localhost`, Namen ohne Punkt, `.local`, `.lan`, `.fritz.box`, `.home.arpa`, `.internal`); weitere über `KONFIGURATOR_ALLOWED_HOSTS`. Schützt vor fremden Webseiten, die per DNS-Rebinding Befehle schicken.
- Ungültige Anfragegrößen, Zeitlimit für Verbindungen, höchstens zwei Uploads gleichzeitig, Fehler immer als verständliche Antwort, globale Sperre gegen PIN-Raten.
- Kamera und Status lassen sich nicht mehr von fremden Seiten auslösen.
- Schichtvorschau und Objekte überspringen nehmen bei ähnlichen Namen (z. B. Halter/Wandhalter) nicht mehr den falschen Druck.

### Schneller
- 3D-Druckeransicht und Modell-Ansicht zeichnen nur noch, wenn sich etwas bewegt, und gar nicht, wenn sie nicht zu sehen sind. Der Schlauch wird seltener neu gebaut; der Grafikspeicher wächst bei Druckstart/-ende nicht mehr.
- Kamera stoppt, wenn das Fenster im Hintergrund ist.
- Teilanalyse wird zwischengespeichert, Pinsel beim Bemalen flüssiger, großer STL-Import schneller.
- Dashboard-Karte startet nach einem Fehler nicht mehr ständig neu.
- Raster und flache Düse in der 3D-Ansicht wieder sichtbar.

## [10.43.0] – 2026-10-18

### Neu
- **OBJ öffnen:** Neben STL, 3MF und ZIP lassen sich jetzt OBJ-Dateien laden, auch in ZIPs. Getrennte Objekte (`o`, sonst Gruppen `g`) werden einzelne Teile mit ihrem Namen, Vielecke werden in Dreiecke zerlegt, und Meter-Dateien werden wie bei STL auf mm umgerechnet. Farben und Materialien (MTL) werden nicht übernommen.
- **G-Code drucken:** Fertig geslicten G-Code, z. B. aus OrcaSlicer, über **Datei → G-Code drucken …**, den Knopf in der Karte **Druckauftrag** oder per Drag & Drop an den Drucker senden. Der Dialog „An Drucker senden“ zeigt Druckzeit und Filament je Werkzeug aus dem G-Code. Jedes Werkzeug lässt sich auf einen beliebigen ACE-Slot legen, mit Warnung, wenn das Material nicht passt. Der Server prüft vor dem Start, ob der Drucker frei ist und ob der G-Code für dieses Modell geslicet wurde. Schichtvorschau, 3D-Fortschritt und Objekte überspringen funktionieren wie bei eigenen Drucken. „Später starten“ und „Bett vorwärmen“ gibt es dafür noch nicht.

## [10.42.9] – 2026-10-16

### Behoben
- **3D-Fortschritt: Lüfter blieben nach ein paar Sekunden stehen:** Die Lüfterräder und der Luftstrom drehten nur mit der Kopfbewegung. Mit echter Kopfposition steht die Kopfbewegung zwischen zwei Meldungen still, und mit ihr blieben z. B. der Gehäuselüfter und der Luftstrom stehen. Jetzt drehen sie in der eigenen Effekt-Schleife weiter, solange ein Lüfter läuft.

## [10.42.8] – 2026-10-16

### Behoben
- **Licht nach jedem Kamerastart wieder an** ([#1](https://github.com/TMA84/druck-konfigurator/issues/1)): Am Kobra S1 bestätigt, dass der Kamerastart (`video/startCapture`, auch beim Neuladen der Kamera) das Licht einschaltet. Bisher schaltete die Druckwerkstatt es erst bei der nächsten Abfrage wieder aus, also bis zu 5 s später. Jetzt prüft sie 0,5, 1,5 und 3 s nach dem Kamerastart und schaltet es dann gleich wieder aus.

## [10.42.7] – 2026-10-16

### Behoben
- **Bemalte 3MF: Farben direkt in der Teilekarte umstellen:** Bei Modellen, die der Designer per Bemalung je Dreieck eingefärbt hat (z. B. eine Schrift im Bambu Studio), zeigte die Teilekarte nur „bemalt mit 2 Farben“ mit zwei Farbpunkten und einem Verweis auf „Filamente“. Der Slot-Knopf des Teils änderte dabei so gut wie nichts. Jetzt hat jede Farbe des Designers eine eigene Zeile mit Slot zum Anklicken und dem Anteil an der Oberfläche, z. B. „Farbe 1 des Designers · 5 % der Oberfläche“ für die Schrift. Die Zuordnung gilt wie unter „Filamente“ für alle Teile mit dieser Farbe.

## [10.42.6] – 2026-10-14

### Behoben
- **Licht ging nach dem Ausschalten von selbst wieder an** ([#1](https://github.com/TMA84/druck-konfigurator/issues/1)): Der Kobra S1 schaltete das Licht einige Sekunden nach „aus“ wieder ein, vermutlich für die Kamera, die die Werkbank startet. Die Druckwerkstatt merkt sich jetzt den Wunsch „aus“. Schaltet der Drucker das Licht innerhalb von 60 s nach dem Ausschalten oder 25 s nach einem Kamerastart wieder ein, schaltet sie es erneut aus, höchstens sechsmal je Zeitfenster. Wer das Licht außerhalb dieser Fenster am Drucker einschaltet, behält es an.

## [10.42.5] – 2026-10-09

### Behoben
- **Werkbank: Lichtschalter sprang zurück:** Der Drucker schaltete das Licht, aber eine Statusabfrage, die schon vorher unterwegs war, setzte den Schalter danach wieder auf den alten Stand. Abfragen, die während eines Befehls laufen, verwirft die Werkbank jetzt. Quittiert der Drucker das Licht mit „done“, schaltet aber nicht um, meldet die Werkbank das („Drucker hat das Licht nicht umgeschaltet“).

### Geändert
- **Lichtschalter in „Temperaturen & Lüfter“:** Statt des Häkchens oben in der Leiste gibt es jetzt einen Schiebeschalter unter den Lüftern, mit „an/aus“ daneben. Dimmen kann der Kobra S1 nicht: Am Drucker getestet (2026-10-09) antwortet er auf 30 % mit 100 %, deshalb gibt es keinen Helligkeitsregler.

## [10.42.4] – 2026-10-09

### Geändert
- **3D-Fortschritt ohne Statuszeile:** Die Zeile unten rechts entfällt ganz. Fortschritt, Schicht und Restzeit stehen im kleinen Display am Drucker. Vor der ersten Schicht zeigt das Display jetzt „Vorbereitung (heizt vor …)“ statt „Schicht 0 von …“.

## [10.42.3] – 2026-10-09

### Geändert
- **3D-Fortschritt: kürzere Statuszeile:** Unten rechts steht nur noch die Schicht (z. B. „Schicht 118 von 375 (39 %)“). Z-Höhe und „Kopf: echte Position/geschätzt/geparkt“ entfallen, ohne Druck steht dort nur „Kein Druck aktiv“.

## [10.42.2] – 2026-10-09

### Geändert
- **3D-Fortschritt: echte Kopfposition immer an:** Der Schalter „Echte Kopfposition“ entfällt. Solange die 3D-Ansicht offen ist, fragt der Server die Kopfposition auch während des Drucks alle 5 s ab (am Kobra S1 seit 2026-09-29 geprüft und bisher schon Standard). Die Häkchen „Gehäuse/ACE“ rücken nach unten.

## [10.42.1] – 2026-10-09

### Behoben
- **3D-Fortschritt in schmaler Ansicht (Handy, Dashboard-Kachel):** Die Zeile „Schicht … von … · Z … · Kopf …“ überdeckte unten die Häkchen „Gehäuse/ACE/Echte Kopfposition“. Bis 620 px Breite steht sie jetzt darüber und bricht bei Bedarf um.

## [10.42.0] – 2026-10-09

### Neu
- **3D-Fortschritt: Hitze sichtbar:** Heizblock und Düse glühen je nach Düsentemperatur rot-orange, die Druckplatte schimmert warm nach Betttemperatur. Beim Aufheizen pulsiert der Schein.
- **3D-Fortschritt: Gehäuselicht:** Ist die Beleuchtung am Drucker an, leuchtet der Bauraum warm, dazu eine helle Leiste vorn unter dem Deckel (Helligkeit wie gemeldet).
- **3D-Fortschritt: Farbwechsel animiert:** Wechselt der Drucker mitten im Druck den Slot, läuft das alte Filament sichtbar zurück zur ACE (die Spule spult auf), das neue läuft schnell vor, und unter der Düse fallen Tropfen der Spülmenge von der alten zur neuen Farbe.
- **3D-Fortschritt: Pause, Fehler, Fertig:** Bei einer Pause pulsiert ein gelber Rahmen um das Gehäuse, und das Display zeigt den Grund. Bricht die Verbindung mitten im Druck ab oder wird der Druck abgebrochen, ist der Rahmen rot. Nach dem Druckende ist er eine Minute lang grün, und das Display zeigt „Fertig ✓“ mit dem Namen des Drucks.

## [10.41.2] – 2026-10-09

### Geändert
- **3D-Fortschritt: Filamentfluss bis in den Druckkopf:** Die Leuchtstreifen laufen jetzt auch vom Sammler über die Kette in den Kopf bis zur Düse, in der Farbe des gerade gedruckten Filaments.

## [10.41.1] – 2026-10-09

### Geändert
- **3D-Fortschritt: schönerer Filamentfluss:** Statt einzelner Punkte fließt der Faden selbst. Weiche Leuchtstreifen mit Schweif laufen in der Filamentfarbe von der Spule über den Einlass durch den Schlauch zum Drucker, umgeben von einem sanften Leuchtschein.

## [10.41.0] – 2026-10-09

### Neu
- **3D-Fortschritt: ACE in Bewegung:** Beim Drucken dreht sich die Spule im geladenen Slot (helle Speichen auf den Flanschen), im Schlauch zum Drucker laufen Lichtpulse in der Filamentfarbe, und der Einlass des Slots leuchtet pulsierend. Die anderen Slots sind gedimmt. Beim Trocknen glüht die Haube der Einheit warm-orange, dazu ein Schild „Trocknet 48 °C → 55 °C“. Die Bewegung läuft nur beim Drucken oder Trocknen und nur, solange die Ansicht sichtbar ist (etwa 30 Bilder/s).

## [10.40.4] – 2026-10-09

### Behoben
- **Dashboard-Karte „Druckwerkstatt 3D“ auf dem iPhone, eigentliche Ursache:** Ist die Oberfläche von Home Assistant per CSS-Zoom verkleinert (z. B. lovelace-global-mod „zoom-drawer“: `home-assistant-main { zoom: 0.75 }`), rechnet iOS den Zoom in der eingebetteten Seite doppelt. Die 3D-Ansicht blieb bei 75 % der Kachel, der Rest blieb weiß. Die Karte hebt den Zoom für die eingebettete Seite jetzt auf.

## [10.40.3] – 2026-10-09

### Behoben
- **Dashboard-Karte „Druckwerkstatt 3D“ auf dem iPhone:** Die 3D-Ansicht blieb in der Kachel bei ihrer ersten, kleineren Größe stehen, der Rest der Kachel blieb weiß. Die Karte gibt der eingebetteten Seite jetzt eine feste Pixelgröße und passt sie bei jeder Größenänderung an. Die Seite selbst nimmt 100 % statt 100vh.

## [10.40.2] – 2026-10-09

### Behoben
- **Dashboard-Karte „Druckwerkstatt 3D“ füllt die ganze Kachel:** Auf dem Handy war die Kachel höher als das Seitenverhältnis (z. B. in der Panel-Ansicht), darunter blieb ein leerer Streifen. Das Seitenverhältnis gilt jetzt als Mindesthöhe, die Karte füllt die Kachel immer ganz aus.

## [10.40.1] – 2026-10-09

### Neu
- **Dashboard-Karte „Druckwerkstatt 3D“ (`custom:druckwerkstatt-card`):** zeigt den 3D-Fortschritt auch Benutzern ohne Admin-Rechte im Dashboard. Die Webseiten-Karte mit der Ingress-Adresse meldete bei ihnen „401 Unauthorized“, weil Home Assistant die Ingress-Sitzung nur beim Öffnen des Add-on-Panels anlegt. Die Karte legt die Sitzung selbst an und hält sie offen. Das Add-on legt die Datei bei jedem Start unter `/local/druckwerkstatt/druckwerkstatt-card.js` ab.

## [10.40.0] – 2026-10-09

### Neu
- **3D-Fortschritt für alle Benutzer von Home Assistant:** Das Panel der Druckwerkstatt steht jetzt jedem Benutzer offen. Benutzer ohne Admin-Rechte landen in der 3D-Ansicht (`?ansicht=3d`) und können nur ansehen; Ändern, Drucken, Befehle, Kamera und Dateien sperrt der Server für sie (403). Admins sehen alles wie bisher. Die Rechte fragt das Add-on bei Home Assistant ab (`homeassistant_api`); ohne Antwort gilt „nur ansehen“.

## [10.39.15] – 2026-10-09

### Behoben
- **Druck senden nach Neustart des Druckers:** „Upload-Adresse zeigt nicht auf den Drucker“ – das Add-on hatte die Upload-Adresse aus der Zeit des Neustarts behalten. Passt sie nicht zum Drucker, holt es sie jetzt frisch vom Drucker; die Meldung nennt bei Bedarf beide Adressen.

## [10.39.14] – 2026-10-08

### Neu
- **3D-Fortschritt, Display am Drucker:** Oben rechts vorn auf dem Drucker steht wie am S1 ein kleines Display auf einem Fuß. Es zeigt den Fortschritt in Prozent mit Balken, die Schicht und die Restzeit (pausiert: gelber Balken); ohne Auftrag „Bereit“.

## [10.39.13] – 2026-10-08

### Verbessert
- **3D-Fortschritt, ACE-Einzug richtig herum:** Das Filament läuft oben vom Wickel ab, im Bogen vorn um die Spule und senkrecht von oben in den orangen Einlass im Gehäuse.
- **3D-Ansicht auch ohne Druckauftrag:** Ohne laufenden Druck bleibt die 3D-Ansicht stehen: Drucker, Gehäuse und ACE mit den Spulen und Restmengen, leeres Bett, Kopf an der gemeldeten Position oder geparkt über der Bettmitte.

## [10.39.12] – 2026-10-08

### Verbessert
- **3D-Fortschritt, Filament senkrecht in den ACE-Einlass:** Das Filament kommt vorn vom Wickel senkrecht herunter und geht von oben in den orangen Einlass; der Einlass sitzt dichter vor der Spule.
- **Kein Knick mehr am Sammler:** Die Schläuche vom ACE laufen in weiten Bögen (Hebel nach Abstand) senkrecht von unten in den Sammler – auch das obere ACE, das kaum tiefer liegt – und sind feiner unterteilt, damit sie nicht eckig wirken.

## [10.39.11] – 2026-10-08

### Verbessert
- **3D-Fortschritt, ACE-Front wie beim ACE Pro:** Statt der schwarzen Quader liegt oben auf der Front eine helle Leiste mit einem orangen Einlass direkt vor jeder Spule; das Filament läuft vorn vom Wickel schräg nach unten hinein.

## [10.39.10] – 2026-10-08

### Verbessert
- **3D-Fortschritt, ACE-Einzug vorn oben:** Vor jeder Spule steht eine schwarze Führung, etwa bis zur Spulenmitte hoch. Das Filament läuft oben vorn vom Wickel ab und oben in die Führung, wie beim ACE Pro.

## [10.39.9] – 2026-10-08

### Verbessert
- **3D-Fortschritt, Sammler von hinten gesehen links:** Der Sammler sitzt jetzt auf der richtigen Seite. Der Schlauch zum Kopf steigt auf, geht im 90°-Bogen durch die Rückwand und biegt waagerecht in den Anfang der Kette ein.
- **Gleichmäßige Bögen vom ACE zum Sammler:** Jeder Schlauch kommt waagerecht hinten aus dem ACE und läuft in einem einzigen Bogen senkrecht von unten in den Sammler.

## [10.39.8] – 2026-10-08

### Behoben
- **3D-Fortschritt, Schlauch zum Kopf ohne Knick:** Aus der Zusammenführung steigt der Schlauch senkrecht, biegt im 90°-Bogen nach vorn, geht waagerecht durch die Rückwand und läuft dort glatt in die Kette (vorher über den Deckel mit Knick).
- **3D-Fortschritt, Flimmern an der ACE-Haube:** Die Bodenfläche der Haube lag genau auf dem Unterteil und flimmerte (Streifen zwischen Haube und Unterteil). Sie entfällt, die Haube sitzt minimal darüber.

## [10.39.7] – 2026-10-08

### Verbessert
- **3D-Fortschritt, Zusammenführung versetzt:** Sie sitzt jetzt weiter links an der Rückwand (von vorn gesehen), etwa in der Mitte der oberen Hälfte. Die ACE-Schläuche kommen von unten hinein, oben geht ein Schlauch über die Rückwand zum Druckkopf.

## [10.39.6] – 2026-10-08

### Verbessert
- **3D-Fortschritt startet frontal von vorn:** Beim Laden blickt die Ansicht von vorn (leicht von oben) und zoomt genau so, dass Drucker, Gehäuse und ACE ins Bild passen (Ecken der Hülle statt Kugel – weniger Leerraum).
- **Zusammenführung von unten:** Die Schläuche der ACE laufen hinter dem Drucker entlang und von unten in die Zusammenführung an der Rückwand; oben kommt ein Schlauch heraus.
- **Ein Schlauch bis zum Kopf:** Von der Zusammenführung bis zum Druckkopf läuft der Schlauch jetzt am Stück (vorher sah der Übergang im Drucker wie abgebrochen aus).
- **ACE-Einzug vor den Rollen:** Die Spulen liegen auf zwei Tragrollen; der Einzug mit Trichter sitzt vorn unten vor den Rollen, das Filament läuft unten vom Wickel ab hinein.

## [10.39.5] – 2026-10-08

### Behoben
- **3D-Fortschritt, Zoom beim Laden (auch in Home Assistant):** Die Ansicht passt sich so lange neu an, bis man selbst dreht oder zoomt: wenn sie sichtbar wird oder ihre Größe ändert, wenn die ACE-Daten ankommen und beim Umschalten von Gehäuse/ACE. Etwas mehr Rand, damit nichts angeschnitten wird.

## [10.39.4] – 2026-10-08

### Verbessert
- **3D-Fortschritt, Filamenteinzug im ACE:** Die Spulen liegen in einer Wanne; das Filament läuft unten vom Wickel ab und hinten unten in den Einzug mit Trichter (Strang in Spulenfarbe, folgt der Restmenge).
- **Zusammenführung → Druckkopf:** Von der Zusammenführung hinten führt ein Schlauch durch die Rückwand zur Kette und weiter zum Kopf, mit Filament in der aktuellen Druckfarbe.
- **Zoom beim Laden:** Die 3D-Ansicht zoomt beim Laden so, dass alles Sichtbare (Drucker, Gehäuse, ACE) im Bild ist.
- **Gehäuse und ACE standardmäßig eingeblendet:** Beide sind in der 3D-Ansicht von Anfang an sichtbar und lassen sich weiter abschalten.
- **ACE-Hauben besser sichtbar:** Die klaren Hauben haben eine kräftigere Tönung und hellere Kanten.

## [10.39.3] – 2026-10-08

### Verbessert
- **3D-Fortschritt, Restmenge vorn auf der ACE:** Die Grammzahlen stehen als Schilder auf der Front jeder Einheit, je eines unter seiner Spule (statt schwebend über den Spulen).

## [10.39.2] – 2026-10-08

### Neu
- **3D-Fortschritt, Restmenge an den Spulen:** Der Wickel jeder Spule ist so dick wie das verbleibende Filament (aus der Filamentverwaltung; fast leer = dünner Ring um den Kern), darüber ein Schild mit der Restmenge in Gramm – rot unter 200 g.

## [10.39.1] – 2026-10-08

### Verbessert
- **3D-Fortschritt, ACE neben dem Drucker:** die beiden Einheiten stehen übereinander rechts neben dem Drucker (15 cm Abstand, gleiche Standfläche) statt obendrauf; Schläuche zum Verteiler hinten oben.
- **3D-Fortschritt, klare Haube:** gerundete, klare Haube mit feinen Kanten statt getöntem Kasten.

## [10.39.0] – 2026-10-08

### Neu
- **3D-Fortschritt, Gehäuse und ACE zuschaltbar:** Zwei Schalter unten links (Standard aus, gemerkt): **Gehäuse** – Seiten- und Rückwand, Sockel, Glastür mit Rahmen und Glasdeckel, durchscheinend; **ACE** – zwei ACE-Pro-Einheiten oben auf dem Drucker mit je 4 Spulen in den gemeldeten Slotfarben (leere Slots ohne Spule, die zweite Einheit nur, wenn gemeldet) und je Slot ein PTFE-Schlauch mit Filament in Spulenfarbe zum Verteiler hinten oben.

## [10.38.2] – 2026-10-08

### Behoben
- **3D-Fortschritt, XY-Motoren unter den Riemen:** Welle nach oben zum Ritzel, Halteblech zum hinteren Rahmen (vorher oben auf dem Rahmen); weit genug hinten, dass der Kopf auch in den hinteren Ecken frei bleibt.
- **3D-Fortschritt, Seitendüse:** näher an der Wand – der Kopf stieß ganz rechts daran.

## [10.38.1] – 2026-10-08

### Verbessert
- **3D-Fortschritt, Eckrollen im Gehäuse:** Die festen Rollen in den Ecken (vorn die Umkehrrollen, hinten die Rollen am Motor, an der Gegenseite die Eckrolle) sitzen in schwarzen Gehäusen mit Boden- und Deckplatte über beide Riemenebenen und Eckpfosten; nahe beieinander liegende Rollen teilen sich eines. Erkannt automatisch als die Rollen, die sich beim Fahren nicht bewegen.

## [10.38.0] – 2026-10-08

### Verbessert
- **3D-Fortschritt, XY-Riemenlauf nach der Anycubic-Skizze:** Je Riemen auf der Motorseite zwei Stränge (außen nach vorn, Umkehrrolle, innen zurück zum Wagen), hinten zwei Rollen mit dem Motor dazwischen („Omega“-Umschlingung), auf der Gegenseite ein einzelner Strang von der hinteren Eckrolle zum Wagen; an jedem Wagen je eine Rolle beider Riemen übereinander. Geprüft: Riemen lückenlos, auf allen Rollen und Ritzeln, Länge in jeder Kopfstellung gleich (wie bei echtem CoreXY).
- **3D-Fortschritt, Motoren oben auf dem Rahmen:** Welle nach unten mit Halteblech (Explosionsbild) – über dem Kopfweg.
- **3D-Fortschritt, Halterungen:** Y-Stangen mit Endblöcken an den Rahmenecken; Z-Spindeln mit Lagerböcken oben und unten und Strebe zur Rahmenwand. Spindeln, Wagenrollen und Motorritzel außerhalb des Kopfwegs (an 8 Randstellungen geprüft).

## [10.37.2] – 2026-10-08

### Behoben
- **3D-Fortschritt, schwarzer Balken am Seitenlüfter:** Die Austrittsöffnung der flachen Düse war um 90° verdreht und stand als 84 mm hoher senkrechter Balken im Bauraum – jetzt ein waagerechter Schlitz (84 × 6 mm).

### Verbessert
- **3D-Fortschritt, hellerer Hintergrund:** im dunklen Design Schiefergrau statt fast Schwarz – Rahmen und Mechanik heben sich besser ab.

## [10.37.1] – 2026-10-08

### Behoben
- **3D-Fortschritt, Z-Motor:** gleiche Form wie die XY-Motoren (abgerundete Kanten) statt eines scharfkantigen Würfels.

## [10.37.0] – 2026-10-08

### Neu
- **3D-Fortschritt, Z-Antrieb:** Unten im Gehäuse ein Z-Motor (hinten rechts) und ein geschlossener Zahnriemen über Ritzel an allen drei Spindeln und am Motor – der Riemen läuft außen im Bogen um die Ritzel (geprüft: lückenlos, genau auf dem Umfang); ändert sich die Höhe, drehen Motor, Ritzel und Spindeln gemeinsam und der Riemen läuft mit.

## [10.36.7] – 2026-10-08

### Verbessert
- **3D-Fortschritt, Riemen läuft rund um die Rollen:** Statt 90°-Ecken folgt der Riemen zwischen den Berührpunkten dem Rollenumfang (Bögen), an den vorderen Umkehrrollen im Halbkreis, am Motor im Bogen ums Ritzel; die Zähne laufen durchgehend mit (geprüft: keine Lücke, Riemen genau auf dem Umfang).
- **3D-Fortschritt, Umlenkrollen mit Zähnen:** Zahnkranz (16 Zähne) zwischen den Bordscheiben statt glatter Lauffläche.

## [10.36.6] – 2026-10-08

### Behoben
- **3D-Fortschritt, Z-Spindeln durch die Muttern:** Zu Druckbeginn (Bett ganz oben) endete die Spindel unter der Messingmutter. Jetzt stehen die Spindeln außerhalb des Kopfwegs und reichen bis über die Düsenspitze – in jeder Höhe laufen sie durch die Mutter (geprüft bei 0,2 / 100 / 240 mm), ohne den Kopf zu berühren.

## [10.36.5] – 2026-10-08

### Behoben
- **3D-Fortschritt, Riemenlauf:** Der Riemen liegt außen an den Rollen an statt durch ihre Mitte zu laufen – jede Rolle sitzt so, dass beide Riemenstücke sie tangential berühren (geprüft: Abstand Mitte–Riemen = Radius); die Umkehr vorn ist eine Rolle mit Durchmesser = Strangabstand, am Motor läuft der Riemen außen ums Ritzel.
- **3D-Fortschritt, Eckwagen:** Das schwarze Gehäuse umfasst die Enden beider X-Stangen.

## [10.36.4] – 2026-10-08

### Verbessert
- **3D-Fortschritt, Riemenrollen:** Umlenkrollen mit Bordscheiben, Lauffläche, Lagerscheibe (drei Löcher – Drehung sichtbar), Achse und Sechskantkopf; Motorritzel als GT2-Zahnscheibe (20 Zähne) mit Bordscheibe und Nabe mit Madenschraube.
- **3D-Fortschritt, Eckwagen an den Y-Schienen:** offene schwarze Gehäuse mit Führung um die Y-Stange, Boden- und Deckplatte und Außenwand – die beweglichen Umlenkrollen sitzen darin (nach Foto des Kobra S1).

## [10.36.3] – 2026-10-08

### Verbessert
- **3D-Fortschritt, Z-Spindeln:** sind echte Trapezgewindespindeln (Tr8: Kern mit vier erhabenen Gängen als Schraubenlinie) und drehen sich mit der Höhe – 8 mm Hub je Umdrehung –, dabei laufen sie sichtbar durch die Messingmutter am Bett.

## [10.36.2] – 2026-10-08

### Behoben
- **3D-Fortschritt, Kollisionen mit dem Druckkopf:** Die Z-Spindeln enden knapp unter der Düse (höher fährt das Bett nicht) statt bis zur Traverse zu reichen; die seitlichen Riemenstränge und die Motoren liegen außerhalb des Kopfwegs (≥ 5 mm Abstand, auch in den Ecken).
- **3D-Fortschritt, Seitenlüfter:** Die flache Düse sitzt etwa auf Höhe der Druckkopf-Düse.

## [10.36.1] – 2026-10-08

### Behoben
- **Home Assistant, Licht:** zeigt „An“/„Aus“ statt „Licht erkannt“ (ohne Geräteklasse Lichtsensor).

## [10.36.0] – 2026-10-08

### Neu
- **Mehr Werte in Home Assistant:** Ziel-Temperaturen von Düse und Bett, Bauteil-, Hilfs- und Gehäuselüfter (%), Druckgeschwindigkeit (Leise/Standard/Sport), Druckdauer bisher, Filament dieses Drucks (m), Licht (an/aus) und je ACE-Einheit Temperatur und Trocknen – dieselben Werte wie in der Werkbank.

## [10.35.2] – 2026-10-08

### Verbessert
- **3D-Fortschritt, Ansaugung des Seitenlüfters:** Luft aus dem Bauraum strömt als Kegel auf das Lüfterrad zu (Stärke nach der Leistung des Seitenlüfters), oben tritt sie als flacher Fächer aus der Düse.

## [10.35.1] – 2026-10-08

### Verbessert
- **3D-Fortschritt, Seitenlüfter:** Gehäuse mit Lüfterrad sitzt tiefer an der rechten Wand, ein Kanal führt hoch zur flachen Düse, die auf Höhe des Druckkopfs bleibt.

## [10.35.0] – 2026-10-08

### Neu
- **Warum pausiert der Druck?** Die Werkbank zeigt den Grund unter „pausiert“, Home Assistant als Sensor **Pausengrund**. Die Werksfirmware meldet nur pause 0/1; ermittelt wird: Pause aus der Druckwerkstatt (Werkbank/Home Assistant, eigener Befehl ≤ 90 s vorher) → Fehlercode/Text der Druck-Meldung → ACE ohne geladenen Slot („kein Filament im Drucker“) → „am Drucker pausiert – Grund nicht gemeldet“. Druck-Meldungen werden bei jedem Zustandswechsel vollständig mitgeschrieben (Rohdaten `print_log`), um die Erkennung an echten Pausen zu verbessern.
- **Benachrichtigung bei Pause und fertiger Platte:** Home-Assistant-Ereignis **Druck-Ereignis** (pausiert mit Grund, fortgesetzt, fertig, abgebrochen; vom Server, auch ohne offene Seite) – Beispiel-Automation fürs Handy im Handbuch. Die offene Seite meldet dasselbe als Browser-Benachrichtigung (Erlaubnis wird beim ersten Drucken erfragt).

## [10.34.4] – 2026-10-08

### Behoben
- **3D-Fortschritt, Schleppkette und Filamentschlauch:** Die Kette liegt als waagerechter Bogen knapp über dem Kopf – vom Rahmen hinten links nach links, links herum nach vorn zum Kopf; der Schlauch hängt in festem Abstand außen links an der Kette (vorher kreuzten sich Kette und Schlauch teilweise), löst sich erst am Kopf und das Filament läuft weiter bis zur Düse.

## [10.34.2] – 2026-10-08

### Verbessert
- **3D-Fortschritt, Gehäuselüfter erkennbar:** Rahmen mit Lüfterrad hinter einem dünnen Gitter in der Rückwand, das Rad dreht nach der gemeldeten Leistung. Die Abluft läuft innen als Kegel auf den Lüfter zu (angesaugt) und tritt hinter der Wand als schmaler Strahl aus.

## [10.34.1] – 2026-10-08

### Verbessert
- **3D-Fortschritt, Gehäuselüfter:** Der Luftstrom geht sichtbar durchs Gitter nach draußen (reicht etwa 6 cm hinter die Rückwand) statt am Gitter zu enden.

## [10.34.0] – 2026-10-08

### Neu
- **3D-Fortschritt, Lüfter mit Luftstrom:** großer Seitenlüfter rechts an der Wand mit flacher, waagerechter Düse oben auf Höhe des Druckkopfs – immer über dem Bett, flacher Luftfächer über die aktuelle Schicht, Gitter des Gehäuselüfters in der Rückwand, Bauteillüfter vorn am Kopf mit Luftstrom zur Düse, kleiner Hotend-Lüfter links am Kopf. Luftstrom (Dichte, Tempo) und Drehzahl der Lüfterräder richten sich nach den gemeldeten Werten (Bauteil-, Hilfs- und Gehäuselüfter in %); bei 0 % steht der Lüfter, kein Luftstrom. Der Hotend-Lüfter dreht beim Drucken immer.

### Verbessert
- **3D-Fortschritt nach Fotos des Kobra S1:** zwei X-Stangen (oben knapp unter der Kopfoberkante, unten auf halber Höhe), beide Riemen übereinander dazwischen in derselben Ebene, Y-Stangen auf Höhe der oberen X-Stange, Bauteillüfter im oberen Drittel der Front; Stangen und Riemen im hinteren Viertel des Kopfes (der Kopf ragt nach vorn), kleiner Hotend-Lüfter vorn unten an der linken Kopfseite.

## [10.33.3] – 2026-10-08

### Behoben
- **3D-Fortschritt, Z-Spindeln am Druckbett:** Die drei Spindeln (hinten mittig, vorn links und rechts) stehen jetzt direkt am Bett; Halter mit Messing-Spindelmutter verbinden das Bett mit jeder Spindel und bleiben beim Bett (vorher standen die Spindeln frei im Rahmen, ohne Verbindung zum Bett).

## [10.33.2] – 2026-10-08

### Behoben
- **3D-Fortschritt, Filament bis zur Düse:** Der Schlauch endet oben mittig im Kopf, das Filament läuft von dort senkrecht weiter bis zur Düsenspitze (vorher endete es am Schlauch).

## [10.33.1] – 2026-10-08

### Behoben
- **3D-Fortschritt, Druckkopf:** 100 statt 70 mm hoch – die Riemen enden jetzt im Kopf statt darüber frei in der Luft. Der orange Ring ist undurchsichtig und steht 2 mm über das Gehäuse; durchscheinend verschwand er von der Seite hinter dem Gehäuse und war nur von unten richtig zu sehen.

## [10.33.0] – 2026-10-08

### Verbessert
- **3D-Fortschritt, gedruckte Bahnen in Filamentfarbe:** Was der Kopf in der aktuellen Schicht schon gedruckt hat, erscheint sofort in der Farbe des Filaments (vorher Petrol); noch nicht gedruckt bleibt blass.
- **3D-Fortschritt, Riemen physikalisch richtig:** Die Zähne sitzen jetzt fest auf dem Riemen, gerechnet ab der Klemme am Kopf – fährt der Kopf, wandern sie auf jedem Abschnitt richtig (vorher rutschten sie auf stehenden Abschnitten, wenn sich ein Eckwagen bewegte); Rollen und Motorscheiben drehen um den Weg, der über sie gelaufen ist.
- **3D-Fortschritt, Proportionen wie beim Kobra S1:** Gehäuse ≈ Bauraum + 150 × 160 mm (S1: 400 × 410), Höhe Bauraum + 180, 20er-Profile, Stangen Ø 8 mm, NEMA-17-Motoren 42 × 42 × 40 mm in den hinteren Ecken, Riemen über den X-Stangen, Z-Spindeln am Rahmen.

## [10.32.1] – 2026-10-08

### Behoben
- **3D-Fortschritt, Motoren:** Beide Motorscheiben saßen auf derselben Höhe, die Riemen laufen aber auf zwei Ebenen – es sah aus, als triebe ein Motor beide. Jetzt sitzt jeder Motor mit Scheibe auf der Höhe seines Riemens (wie im Kobra S1: rechts oben, links unten), die Scheiben drehen mit ihrem Riemen.

## [10.32.0] – 2026-10-08

### Neu
- **3D-Fortschritt: Riemen, Schleppkette und Filament:** Kobra S1/S1 Max mit den zwei CoreXY-Riemen übereinander (Motoren hinten, Umlenkrollen vorn und an den Eckwagen, beide Enden am Kopf) – die Zähne laufen mit, Riemen A mit x + y, B mit x − y, die Rollen drehen sich. Bettschubser mit X-Riemen an der Traverse und Y-Riemen unter dem Bett. Dazu eine Schleppkette vom Rahmen zum Kopf und daneben der PTFE-Schlauch mit dem Filament in der Farbe der gerade gedruckten Bahn.

### Geändert
- **Veröffentlichen nur nach grünen Tests:** Das Container-Image baut erst, wenn die Tests auf GitHub (Node, Python, OrcaSlicer, Browser) für den Stand auf main grün sind; danach legt derselbe Workflow das GitHub-Release an (vorher eigener Workflow release.yml).

## [10.31.1] – 2026-10-08

### Neu
- **GitHub-Releases:** Nach jedem fertig gebauten Container-Image legt die Action „Release“ die Version aus CHANGELOG.md als Tag und Release an (Text = Abschnitt dieser Version).

### Geändert
- **Höchstwerte ohne eigene Zeile:** „Maximum dieses Druckers“ im Reiter Tempo entfällt (samt eigenen Höchstwerten und Hotend-Maximum) – es gilt die Herstellerangabe. Gibt man in einem Tempo- oder Beschleunigungsfeld mehr ein, wird auf den Höchstwert gesetzt und am Feld steht „Höchstwert laut Hersteller: … – darauf zurückgesetzt“ (Tooltip zeigt den Höchstwert); früher gespeicherte eigene Höchstwerte werden nicht mehr verwendet.

## [10.31.0] – 2026-10-08

### Verbessert
- **Brim beim Anordnen:** Der Abstand zwischen Teilen zählt ab dem Brim (Brim außen je Teil), der Brim bleibt auf dem Bett – vorher konnten die Brims ineinander gedruckter Teile zusammenwachsen. Gilt für das Rechteck-Verfahren und das Anordnen nach Grundfläche, in der Vorschau wie im Export.
- **Anordnen im Hintergrund:** Das Anordnen nach Grundfläche rechnet in einem Web Worker (js/nest-worker.js) – die Seite bleibt bedienbar, über den Platten steht „ordne platzsparend an …“; bis dahin gilt die Rechteck-Anordnung, Slicen und 3MF-Export warten auf das Ergebnis. Die Plattensignatur für das Teil-Slicen enthält jetzt die Lage der Teile.
- **Schräg anordnen (45°-Schritte):** Spart es eine Platte, werden Teile auch um 45/135/225/315° gedreht; Teile, die nur diagonal aufs Bett passen (z. B. 300-mm-Leiste auf 250 × 250), sind nicht mehr „zu groß“. 3MF-Matrix für beliebige Winkel, per Orca geprüft.
- **Warteschlange und neue Anordnung:** Braucht dasselbe Projekt jetzt weniger Platten, sagt es die Werkbank („2 statt 4 Platten“) und bietet – solange nichts gedruckt ist – „Warteschlange neu anlegen“ an.
- **Keine Browser-Popups bei Eingabefehlern:** Werte-Tafel, Kosten, Spülabfall, Filament-Editor und Düsen-Umrechnung zeigen den Fehler am Formular und markieren die Felder; Import-Fehler als Meldung.

### Neu
- **Hotend-Maximum (Volumenstrom) je Drucker:** dritter Wert in „Maximum dieses Druckers“ (eigener Wert – die Orca-Profile kennen kein Hotend-Maximum); der Volumenstrom geht nie darüber.

## [10.30.0] – 2026-10-08

### Neu
- **Höchstwerte je Drucker:** Höchstgeschwindigkeit und Druckbeschleunigung aus dem Orca-Maschinenprofil (machine_max_speed_x/y, machine_max_acceleration_extruding; normaler Modus) – Kobra S1 600 mm/s / 20 000 mm/s², Snapmaker U1 500 mm/s / 20 000 mm/s², alle Orca-Drucker aus ihrem Profil. Kein Tempo-Wert (Wände, Füllung, obere Fläche, Lückenfüllung, erste Schicht, Travel, Brücken) und keine Beschleunigung geht darüber – weder Vorschlag noch Anpassung noch eigener Standard; Eingaben darüber werden auf das Maximum gesetzt, das Datenblatt sagt es. Eigene Höchstwerte je Drucker oben im Reiter Tempo („Maximum dieses Druckers“).

## [10.29.0] – 2026-10-08

### Verbessert
- **Anordnen nach echter Grundfläche:** Dünne Rahmen, Winkel und Dreiecke bekamen je eine eigene Platte, weil nur mit dem umschließenden Rechteck gerechnet wurde (Rack-Teile belegen 18–28 % davon). Neu (js/nest.js): Grundfläche als 1-mm-Raster, Drehung 0/90/180/270°, Abstand zwischen den Umrissen, „unten links zuerst“ mit Vorausschau, welche Drehung des ersten Teils einer Platte am meisten Platz lässt. Wird genommen, wenn es Platten spart (z. B. RackV2: 5 statt 9 Platten, 4 XRiser + Backbar: 2 statt 5). Die Draufsicht zeigt die Umrisse. Nicht bei „Objekt für Objekt“.

## [10.28.0] – 2026-10-08

### Behoben
- **„Nicht gestartet: Slice-Auftrag nicht (mehr) vorhanden“:** Slice-Aufträge lagen im temporären Ordner – nach einem Neustart oder Update des Add-ons war der Stand der offenen Seite weg. Jetzt liegen sie mit DATA_DIR (Container, Home-Assistant-Add-on) im Datenordner (`slice-jobs`) und überstehen Neustarts; fehlt ein Auftrag trotzdem, slict die Seite einmal neu und startet dann gleich.

### Neu
- **Weitere Anycubic-Drucker mit LAN-Modus (experimentell):** Kobra S1 Max, Kobra 3 (Combo/V2), Kobra 3 Max und Kobra X – unter „Anderer Anycubic …“ (Abzeichen „LAN · experimentell“) gelten Drucken, Werkbank, ACE/Spülabfall, Spulen, Warteschlange, geplanter Druck und 3D-Fortschritt wie beim Kobra S1, über dieselbe Drucker-Verbindung. Modelltabelle (js/anycubic-models.js) mit Bauraum, Bauart, Lüftern und ACE-Anzahl aus den Orca-Profilen: S1 Max mit S1-Vorgaben für Hilfs-/Gehäuselüfter, Kobra 3/3 Max/X ohne. Senden-Dialog sperrt, wenn der Druck für ein anderes Modell geslict ist als das verbundene; Werkbank und Senden zeigen „experimentell“.
- **3D-Fortschritt je Bauart:** Bettschubser (Kobra 3, 3 Max, X) mit Z-Türmen, X-Achse und Y-Schienen unter dem Bett – die X-Achse fährt in Z, das Bett mit dem Teil in Y; CoreXY (S1, S1 Max) wie bisher; Bauraum je Modell.

## [10.27.3] – 2026-10-08

### Behoben
- **Warteschlange anlegen dauerte lange ohne Rückmeldung:** Der Server baute beim Anlegen für jede Platte die Vorschau und kopierte alle G-Codes (7 Platten × ~18 MB). Jetzt antwortet er sofort und sichert die Platten im Hintergrund – verknüpft statt kopiert, Vorschauen erst bei Bedarf. Der Knopf zeigt „Warteschlange wird angelegt …“.
- **Weitere Orca-Einstellungen wirkten nicht im Objekt:** Setzte man einen Wert, den das Tool auch selbst berechnet (z. B. Stützen-Typ, kleine Überhänge), blieb in den Objekt-Einstellungen der berechnete stehen – und der hat in Orca Vorrang. Jetzt gilt der zuletzt gesetzte Wert.

### Geändert
- 3D-Fortschritt: Druckkopf leicht durchsichtig, damit die Druckstelle zu sehen bleibt.
- **„Änderungen für alle Teile des Projekts“ standardmäßig an** (Wahl bleibt gespeichert) – vorher galten Werte nur für das gewählte Teil, andere Teile bekamen z. B. keine Stützen.
- Werte-Tafel, Reiter Stützen: „Stützen ab Überhang“ heißt jetzt **„Stützen bis Neigung (zur Waagerechten, höher = mehr)“** – Orca stützt Flächen, die flacher sind als der Winkel; 1° stützte fast nichts. Neu: **„Kleine Überhänge weglassen“** (Orca `support_remove_small_overhang`, Vorschlag ja) zum Abschalten, wenn kleine Ecken gestützt werden sollen.

## [10.27.2] – 2026-10-08

### Behoben
- **Keine Stützen an schrägen Überhängen, auch wenn sie ausdrücklich gewählt waren:** Der Vorschlag „Nur kritische Bereiche“ war an – damit stützt Orca nur Spitzen und Auskragungen; eine 55°-Schräge (über dem Grenzwinkel 45°) bekam keine einzige Stütze, mit „aus“ 98 Stützbahnen (Orca-CLI). Vorschlag jetzt **aus**; zum Sparen je Auftrag in der Werte-Tafel (Reiter Stützen) einschaltbar.

## [10.27.1] – 2026-10-08

### Behoben
- 3D-Fortschritt: Stangen silbern statt Kupfer, die beiden X-Stangen am Kopf übereinander statt hintereinander (wie am Kobra S1); drei Z-Spindeln – hinten in der Mitte, vorne links und vorne rechts.

## [10.27.0] – 2026-10-07

### Geändert
- **3D-Fortschritt wie der Kobra S1:** weißer Druckkopf mit orangem Streifen (nur die Außenhaut) und schwarzem Lüfter, zwei X-Stangen und die Y-Stangen in Kupfer, schwarze Eckwagen, blaue Motoren an den hinteren Ecken, schlanker rauchiger Rahmen mit Z-Spindeln, schwarze PEI-Platte; Rahmen und Mechanik bewegen sich gemeinsam (relativ dazu fährt das Bett). Standardansicht etwas weiter weg (mindestens ~230 mm).

## [10.26.0] – 2026-10-07

### Geändert
- **Neuer Name: Druckwerkstatt** (englisch: Print Workshop) – der Name ist mit dem Tool gewachsen. Geändert ist der angezeigte Name (Fenstertitel, Kopfzeile, Anmeldeseite, Handbuch, README, in Home Assistant Add-on-Name und Seitenleiste); Repository, Container-Image, Add-on-Kennung und das MQTT-Gerät in Home Assistant bleiben, damit Daten, Entitäten und Dashboards erhalten bleiben.
- 3D-Fortschritt: Traverse, Laufwagen und Schienen deckend und richtig verbunden (die Stangen sitzen in den Laufwagen unter der Traverse) – vorher lagen sie je nach Blickwinkel scheinbar davor oder dahinter.
- Handbuch, README und Handbuch-PDF auf den aktuellen Stand (Werte-Tafel, Brim außen/innen, 3D-Fortschritt, „Neue Spule eingelegt“, Warteschlange); alle Bilder neu aufgenommen. Der Bildgenerator stellt die Spulen jetzt immer nach (nie aus dem echten Datenordner).
- 3D-Fortschritt: Petrol-Streifen am Druckkopf entfernt – er lag als Platte quer durch den Kopf und verdeckte das Teil.
- 3D-Fortschritt: Bildausschnitt mindestens ~170 mm, damit der Druckkopf bei kleinen Teilen nicht das Bild füllt.

## [10.25.0] – 2026-10-07

### Geändert
- **3D-Fortschritt: Druckkopf und Mechanik neu gestaltet** – abgerundetes, durchscheinendes Graphit-Gehäuse mit Petrol-Streifen, Lüfterring, Alu-Heizblock und Messingdüse; X-Traverse als Alu-Profil mit Nut und Laufwagen, Y-Schienen als Stahlstangen (statt Glaskästen).
- Fortschrittsbalken des Drucks (und Fortschrittsbild für Home Assistant, Mal-Werkzeug) in Petrol statt Orange.

### Neu
- **„Neue Spule eingelegt“** (Spulen-Dialog, Restmenge auf der ACE-Kachel anklicken): Die ACE meldet für eine neue Spule gleicher Sorte und Farbe dieselben Werte – bisher zählte das Tool die alte weiter. Der Knopf archiviert die alte Spule und legt im Slot eine frische an (Füllgewicht, Marke, Preis übernommen; Füllgewicht wird wie bei jeder neuen Spule abgefragt).
- **Druckwerte neu: Reiter + Tabelle, direkt bearbeitbar.** Oben die Kennzahlen, darunter die Werte-Tafel mit Reitern nach Thema (mit Zähler) und Suche; je Reiter eine Tabelle **Einstellung | Wert | Vorschlag**. Wert direkt ändern – gilt beim Verlassen des Felds, bei Enter oder bei der Auswahl, × setzt auf den Vorschlag zurück. Werte ohne Anpassung (z. B. Herstellerbereich, Profilname) stehen als Anzeigezeilen im passenden Reiter, Erklärungen per „?“. Der separate Dialog „Werte für diesen Auftrag anpassen“ und die Themenkacheln entfallen; „Als Standard merken“, „für alle Teile“ und die Zeile „In Orca“ beim Brim sind in der Tafel.

## [10.24.0] – 2026-10-07

### Geändert
- **3D-Fortschritt schöner:** Bahnen als beleuchtete Raupen (Linienbreite × Schichthöhe, ein Instanz-Objekt – flüssig auch bei großen Drucken) statt 1-Pixel-Linien; gefüllte Druckplatte, dezentes Raster, Hintergrund passend zu hell/dunkel; aktuelle Schicht und Düse in Petrol. Über 600 000 Bahnen bleibt es bei den schnellen Linien.
- „Verbindung …“ und „Rohdaten“ in der Druckerleiste in hellem Petrol statt Orange.

## [10.23.0] – 2026-10-07

### Geändert
- **Druckwerte ruhiger:** oben die wichtigsten Kennzahlen (Düse, Heizbett, Schichthöhe, Wandlinien, Fülldichte, Stützen, Brim), darunter je Thema eine Karte als Liste „Bezeichnung … Wert“ (rechtsbündig, angepasste Werte in Petrol, Notizen klein darunter) in einem festen Raster statt unterschiedlich hoher Kacheln.
- **Abschnitt „Einstellungen in OrcaSlicer-Reihenfolge“ entfernt:** Er war fürs Eintippen von Hand gedacht – 3MF-Export und Slicen im Tool tragen alle Werte selbst ein, und die Druckwerte zeigen jetzt alles.

### Behoben
- **Warteschlange: nächste Platte ließ sich nicht starten („Auftrag nicht mehr vorhanden“):** Der Server behielt nur die letzten 8 Slice-Aufträge im temporären Ordner – jedes weitere Slicen (auch das automatische für die Kosten) räumte den Auftrag der Warteschlange weg, ein Neustart sowieso. Jetzt kopiert der Server den Auftrag der Warteschlange beim Anlegen (und beim Abrufen einer bestehenden) mit allen Platten und Vorschauen in den Datenordner (`queue-jobs`) und räumt die Kopie erst weg, wenn die Warteschlange beendet oder ersetzt wird.

## [10.22.0] – 2026-10-07

### Geändert
- **Neues Farbschema Graphit + Petrol** (hell und dunkel): kühles Anthrazit bzw. helles Blaugrau mit Petrol als Akzent; der Snapmaker U1 bekommt Bernstein, damit er sich abhebt.
- **Druckwerte: alle Werte als Kacheln nach Thema** – Temperatur, Kühlung, Tempo, Qualität, Struktur, Filament, Brim & Haftung, Stützen, Oberflächen, Sonstiges; nichts mehr eingeklappt, inkl. der weiteren Orca-Einstellungen, ohne Doppelungen. Jede Karte zeigt die Zahl angepasster Werte, Kachel anklicken öffnet die Anpassung bei dem Wert, „✎ anpassen“ den Reiter des Themas.
- **Werte anpassen mit Reitern und Suche:** dieselben Themen als Reiter (mit Zähler angepasster Werte), Suchfeld über alle Reiter (findet auch über den Themennamen, z. B. „brim“, „lüfter“).

## [10.21.0] – 2026-10-07

### Neu
- **Form innen** für den inneren Brim: *Ohrenkette – nur große Löcher* (Vorschlag), *Ohrenkette – alle Löcher, Mitte bleibt frei* (auch kleine Löcher und Schlitze, Ohren dort so klein, dass die Mitte offen bleibt), *Ohren nur an Lochecken*, *Orca innen ringsum* (Orcas eigener innerer Brim, mit Warnung, dass kleine Löcher zulaufen). Die Zeile „In Orca“ zeigt die jeweilige Einstellung. Mit der Orca-CLI geprüft (4-mm-Loch: frei / Brim mit offener Mitte / zu).

## [10.20.0] – 2026-10-07

### Geändert
- **Brim aufgeräumt:** eigener Abschnitt „Brim“ in „Werte für diesen Auftrag“ – **Brim außen** und **Brim innen** getrennt an/aus (je „aus“ wählbar), **Form außen** (Ohrenkette – Löcher und Schriften frei / Orca ringsum / Orca-Mausohren nur an Ecken) und **Abstand zum Teil**. Darunter die Zeile **„In Orca“**: welche Orca-Einstellungen für dieses Teil geschrieben werden (erkennt, ob das Teil Löcher oder Schriften in der ersten Schicht hat). Die Karte Aufbau zeigt außen und innen zusammen („5 mm · innen 3 mm“, „nur innen 3 mm“).

## [10.19.1] – 2026-10-06

### Behoben
- **Brim fehlte an langen geraden Kanten** (und neben Schlitzen nahe am Rand): Orca rückt gesetzte Mausohren auf den nächsten Eckpunkt des Umrisses, solange „Brim am kompensierten Umriss“ an ist – Ohren auf Kanten landeten an Lochecken (im Orca-2.4.2-Quelltext nachgelesen). Für Teile mit gesetzten Ohren ist das jetzt aus, und die Ohren bilden eine dichte Kette entlang des ganzen Außenrands (bzw. Lochrands bei Brim innen). Neben Löchern werden die Ohren kleiner statt wegzufallen (mindestens 0,3 mm Abstand zum Loch). Mit der Orca-CLI geprüft: Rahmen und Platte mit Schlitz 2 mm vom Rand – alle Kanten mit Brim, 0 Bahnen im Loch/Schlitz.

## [10.19.0] – 2026-10-06

### Geändert
- **Brim innen als eigene Auswahl** (aus / 2 / 3 / 5 mm, Vorschlag aus) statt Brim-Art „außen und in großen Löchern“ plus Zahlenfeld: gilt nur für große Löcher (mindestens dreifache Breite), kleine Löcher, Schlitze, Schriften und Inseln bleiben frei; auch ohne äußeren Brim möglich. Frühere Einstellungen werden übernommen. Mit der Orca-CLI geprüft (20-mm-Loch mit Brim, 4-mm-Loch frei, nur innen ohne Außenrand).

## [10.18.2] – 2026-10-06

### Behoben
- **Kein Brim (nur mit Raft):** Die gesetzten Mausohren lagen je nach Teilhöhe durch Rundung minimal über dem Bett (z. B. +0,00004 mm bei 2,667 mm Höhe) – Orca verwirft solche Ohren, es gab gar keinen Brim. Die Ohren liegen jetzt 0,05 mm unter der Unterseite; mit der Orca-CLI nachgestellt und geprüft.

## [10.18.1] – 2026-10-05

### Behoben
- **Brim schloss Schriften und kleine Öffnungen:** Orca zieht den äußeren Brim auch um jede Insel in einem Durchbruch (das Innere von Buchstaben, Stege in Öffnungen) – mit der Orca-CLI nachgestellt. Neue Brim-Art „außen – Löcher und Schriften frei“ (Vorschlag): Teile mit Löchern in der ersten Schicht bekommen gesetzte Mausohren auf den Ecken des Außenumrisses (Orca „painted“, `Metadata/brim_ear_points.txt`), Ecken nahe an Löchern bleiben frei; geprüft: 0 Brim-Bahnen im Loch, runde Teile mit durchgehendem Rand. Ohne Löcher bleibt der normale Brim.
- **Innerer Brim schloss kleine Öffnungen:** „außen und in großen Löchern“ setzt innen nur noch Ohren an den Ecken von Löchern mit mindestens dreifacher Innenbreite; kleine Löcher, Schlitze, Schriften und Inseln bleiben frei (Orca füllt bei seinem inneren Brim jedes Loch bis zur Brim-Breite). Neu: **Brim-Breite innen** separat einstellbar (Vorschlag höchstens 3 mm). Geprüft: 20-mm-Loch mit Brim an den Ecken, 4-mm-Loch frei.
- **Brim doppelt einstellbar:** „Brim-Art“ steht nicht mehr unter den weiteren Orca-Einstellungen, sondern direkt unter „Brim“; Skirt und Raft stehen im selben Abschnitt.

## [10.18.0] – 2026-10-05

### Neu
- **Druckwerte: Karte „Weitere Orca-Einstellungen“** – Stützen-Typ/-Stil (wenn gestützt wird), Elefantenfuß, Wandgenerator, Wandreihenfolge, Bügeln, Brim-Art, Linienbreite und alles, was du zusätzlich gesetzt hast; angepasste Werte hervorgehoben, Kachel anklicken öffnet den Dialog bei dem Wert.

### Geändert
- Weniger Hinweise in den Druckwerten: Düse (steht oben), „Vorschlag unverändert“, „STL-Maße … berücksichtigt“ entfallen; die Stützen-Empfehlung erscheint nur noch, wenn es Überhänge gibt.
- Stützen-Typ „Normal“ heißt auch in der Karte Aufbau so (statt „Baumstützen“); angepasste Kacheln schneiden den Text nicht mehr an.

## [10.17.0] – 2026-10-05

### Neu
- **Weitere Orca-Einstellungen anpassbar** (rund 30): Stützen-Typ und -Stil, Überhangwinkel, Abstände, Kontaktschichten, Grundmuster, Astdurchmesser; Elefantenfuß-Kompensation, Wandgenerator (Arachne), Wandreihenfolge, präzise Außenwand, Linienbreiten, Loch-/Konturkompensation; Bügeln, Oberflächenmuster, nur eine Wand oben; Brim-Art (Mausohren …), Skirt, Raft; Prime-Turm, Brücken-Tempo. Vorschlag = was ohne Eingabe gedruckt würde (Rechnung bzw. Druckerprofil), geschrieben nur, wenn gesetzt; auch als Standard merkbar.

### Behoben
- **3D-Fortschritt fehlte bei geplanten Drucken (z. B. mit Vorwärmen):** Der Server legte Vorschau und Objekte erst nach dem Start ab; die Seite hatte da schon nachgefragt, „keine Vorschau“ bekommen und es nie wieder versucht. Jetzt legt der Server sie vor dem Start ab, und die Seite fragt alle 20 s erneut, solange sie fehlen (auch die Objektliste zum Überspringen).

## [10.16.0] – 2026-10-04

### Behoben
- **Angepasste Werte wurden bei mehreren Teilen teils nicht gedruckt:** Werte, die Orca je Filament-Slot (Düse, Bett, Lüfter, Rückzug, Fluss, Z-Hop …) oder für die ganze Platte (Schichthöhe, erste Schicht, Travel, Beschleunigung) führt, kamen nur aus dem ersten Teil – am zweiten Teil gesetzt gingen sie verloren. Jetzt verteilt der Dialog sie auf alle Teile mit demselben Slot bzw. alle Teile und sagt das am Feld („gilt für die ganze Platte“).

### Neu
- **Angepasste Werte als Standard:** Im Dialog „Werte für diesen Auftrag“ **Als Standard für {Filament} merken** – gilt je Drucker und Filament als neuer Vorschlag, der Werkswert bleibt daneben sichtbar; **Standard zurücksetzen** stellt die Werkswerte wieder her. Werte für den einzelnen Auftrag haben Vorrang. Gespeichert **auf dem Server** – gelten in jedem Browser (Mac, iPhone, Home Assistant); vorhandene Werte aus dem Browser werden einmal übernommen.

## [10.15.0] – 2026-10-04

### Neu
- **Alle Werte anpassbar, immer mit Vorschlag:** „Werte für diesen Auftrag“ deckt jetzt alles ab, was das Tool in den Druck schreibt – neu: Düse erste Schicht, Höhe der ersten Schicht, Nahtposition, obere Fläche, Lückenfüllung, max. Volumenstrom, Durchflussverhältnis, Pressure Advance, Z-Hop, Lüfter erste Schicht, Brim-Abstand. Neben jedem Feld der Vorschlag (= was ohne Eingabe gedruckt wird); Warnung am Feld bei Düse außerhalb des Herstellerbereichs oder > 30 % Abweichung. Zeile im Datenblatt anklicken öffnet den Dialog bei diesem Wert.

### Behoben
- **ABS/ASA: Brim löste sich vom Teil.** Das Kobra-S1-Profil lässt 0,1 mm Spalt zwischen Brim und Teil, und der Brim folgte nicht dem durch die Elefantenfuß-Kompensation eingezogenen Umriss. Jetzt folgt jeder Brim dem kompensierten Umriss, bei ABS/ASA ohne Spalt – die innerste Brim-Linie überlappt die Außenwand 0,35 statt 0,27 mm (gemessen im G-Code).

## [10.14.0] – 2026-10-04

### Neu
- **Kobra-S1-Vorgaben je Filament:** PLA Hilfs-/Gehäuselüfter 60/60 %, PETG 30/40 %, ABS/ASA Hilfslüfter aus, Gehäuselüfter 10 %, Bett ≥ 100 °C, immer 5 mm Brim, 10 min Vorwärmen schon angehakt; TPU 30/60 %. Überschreibbar unter „Werte für diesen Auftrag“.

### Behoben
- **Werkbank, geplanter Druck:** Die Karte war eine schmale Spalte mit abgeschnittenem Text; jetzt eine Zeile über die ganze Breite. Der Druckauftrag zeigt „Bett heizt vor – Druck startet um …“ statt „Kein Druck aktiv“, oben steht „heizt vor“ / „trocknet“.

## [10.13.0] – 2026-10-04

### Behoben
- **Werte für diesen Auftrag: Kommastellen gingen verloren** – alles außer der Schichthöhe wurde ganzzahlig gespeichert (1,3 mm Rückzug → 1 mm). Jetzt auf die Schrittweite des Felds gerundet.

### Neu
- **Hilfs- und Gehäuselüfter einstellbar** (Kobra S1, „Werte für diesen Auftrag“): seitlicher Hilfslüfter und Gehäuselüfter/Abluft während des Drucks; geschrieben nur, wenn gesetzt (sonst Profil, je 60 %). „Lüfter“ heißt dort jetzt „Lüfter (Bauteil)“.
- **Bett vorwärmen** vor dem Druck (Sendedialog → „Vor dem Druck“, z. B. ABS/ASA): Temperatur und Dauer; „Vorwärmen und drucken“ heizt sofort und startet nach der Dauer, mit „Später starten“ direkt vor der Startzeit. Ausgeführt vom Server, nach erneuter Prüfung; bei Absage oder wenn der Druck nicht startet, geht die Heizung wieder aus.

## [10.12.2] – 2026-10-03

### Behoben
- **3D-Fortschritt zeigte beim Bett vermessen das Modell fertig:** Mit „Echte Kopfposition“ nahm das Tool die Schicht aus der Kopfhöhe – beim Vermessen steht der Kopf aber hoch über dem Bett (S1: Z ≈ 380 mm), das ergab die oberste Schicht. Jetzt zählt die Kopfhöhe erst ab Schicht 1 und nur, wenn sie zum Modell passt; davor steht „Vorbereitung vor der ersten Schicht“.

## [10.12.1] – 2026-10-03

### Behoben
- **„An Drucker senden“ öffnete sich nicht (10.12.0):** Der neue Teil „Später starten“ las die Filamente als Liste, nach dem Slicen sind sie aber ein Objekt je Slot – der Fehler brach das Öffnen ab. Behoben; ein Fehler in diesem Zusatzteil verhindert das Senden künftig nie mehr.

## [10.12.0] – 2026-10-03

### Neu
- **Tempo und Rückzug einstellbar:** Unter **Werte für diesen Auftrag** zusätzlich erste Schicht, Travel, Beschleunigung und **Rückzug** (Länge, Geschwindigkeit). Rückzug schreibt das Tool nur, wenn du ihn setzt – sonst bleibt das Orca-Profil des Slots. Jede Karte bei den Druckwerten hat **✎ anpassen** und öffnet den Dialog beim passenden Abschnitt.
- **Druck zeitlich planen** (Sendedialog → **Später starten**): Startzeit bis 14 Tage voraus, optional **vorher trocknen** – das Trocknen endet zum Druckstart. Bestätigung „Bett frei, richtige Druckplatte“ nötig; der Server startet zur Zeit, auch ohne offene Seite, nach erneuter Prüfung (Drucker frei, Filament passt) – sonst nicht, mit Grund. Anzeige und **Absagen** in der Werkbank, in Home Assistant „Geplanter Start“ und „Geplanter Druck“.

## [10.11.2] – 2026-10-02

### Behoben
- **Drucker zeigte das Modell nach dem Hochladen nicht an:** OrcaSlicer schreibt auf der Kommandozeile (Container) kein Vorschaubild in den G-Code. Das Tool zeichnet es jetzt selbst (schräg von oben, Filamentfarben, durchsichtiger Hintergrund) und setzt es wie Orca ein – Größe aus dem Profil (Kobra S1: 230 × 110 PNG). Beim Hochladen und beim Herunterladen des G-Codes; ein Fehler dabei hält den Druck nie auf.
- **3MF aus Bambu Studio ließ sich nicht slicen:** Objekte, die im Projekt auf „nicht drucken“ stehen oder neben den Platten liegen, nahm das Tool mit – beim Mitten des Designer-Layouts rutschte dadurch das echte Teil vom Bett, und Orca brach ab („keine Objekte auf der Platte“). Solche Objekte lässt das Tool jetzt weg, wie Bambu Studio/OrcaSlicer (mit Hinweis).

## [10.11.1] – 2026-10-02

### Verbessert
- **Jedes Objekt überspringbar**, auch das letzte noch laufende (bisher gesperrt – „dann abbrechen“). Beim letzten fragt die Zeile deutlicher nach: danach druckt der Drucker nichts mehr.

## [10.11.0] – 2026-10-02

### Neu
- **Home Assistant: Druck pausieren / fortsetzen** als Knöpfe – nur mit der Add-on-Option **Steuern aus Home Assistant** (Standard aus). Abbrechen geht nie über Home Assistant; ohne laufenden Druck lehnt der Drucker ab.
- **Home Assistant: „Filament knapp“** (`binary_sensor.druck_konfigurator_filament_low`): an, wenn eine Spule unter der Warnschwelle liegt oder die noch wartenden Platten der Warteschlange mehr brauchen, als im Slot ist; der Grund steht im Attribut `filament_note`.

### Verbessert
- **Druckzeiten mit Vorbereitung:** In ③, bei den Platten und in der Warteschlange kommt die gemessene Vorbereitung (Bett vermessen, Aufheizen; Standard 7 min) je Platte auf Orcas Zeit – z. B. „Druckzeit ≈ 16 min (Orca 9 min + Vorbereitung)“.
- **Seite lädt schneller:** Der Server verbot dem Browser bisher, irgendetwas zu behalten, und schickte bei jedem Öffnen 80 Dateien mit 2,1 MB. Jetzt bekommt jede Datei eine Versionskennung und bleibt im Browser, bis sie sich ändert; Texte kommen gzip-komprimiert. Erstes Öffnen 632 KB statt 2,1 MB, jedes weitere 5 KB (gemessen lokal: 90–140 ms statt 210–810 ms). Spürbar vor allem am Handy über Home Assistant.

## [10.10.0] – 2026-10-02

### Neu
- **Home Assistant: Kamera „3D-Fortschritt“** – das Add-on schickt bei jeder Schicht ein Bild des Druckfortschritts per MQTT (schräg von oben, in den Farben der ACE-Slots, aktuelle Schicht hell). Ohne Anmeldung am Add-on nutzbar: Dashboard, Handy-App, Bild in Benachrichtigungen. Gezeichnet ohne Zusatzpakete, schrittweise (0,2–0,4 s je Schicht, ~15 KB).
- **Sätze zusammenhalten** (Plattenübersicht, Standard an): Bei Modellen aus mehreren Teilen kommt jeder Satz ganz auf eine Platte – 20 RFID-Halter: Platte 1 mit 14, Platte 2 mit 6 kompletten Sätzen statt 20 Haltern + 8 Deckeln und 12 einzelnen Deckeln. Höchstens eine Platte mehr als frei verteilt, sonst frei (mit Hinweis).

### Verbessert
- **Modell-Ansicht aufgeräumt:** Die Werkzeug-Reiter (Platten, Lage, Größe, Farben, Bohrlöcher, Text) stehen in einem Raster – bisher waren „Bohrlöcher“ und „Text“ abgeschnitten. Bei Modellen aus mehreren Teilen mit gleicher Anzahl gilt nur die Anzahl in der Kopfzeile; die eigene Anzahl eines Teils gibt es über „Anzahl nur für dieses Teil …“. Hinweise erscheinen in der 3D-Ansicht oben statt über der Überhang-Leiste.
- **Werkbank → Rohdaten** zeigen die letzten 40 Meldungen des Druckers (Art, Aktion, Zustand, Alter) – zur Fehlersuche, z. B. was nach einem Abbruch kommt.
- **Falsches Filament früher bemerkt:** Ist bei den Druckwerten ein anderes Material gewählt als im Slot des Teils steckt (vom Drucker/ACE oder eigene Angabe), steht das rot unter der Filament-Auswahl und in ③ vor dem Slicen – mit **Filament aus dem Slot übernehmen**. Bisher fiel es erst im Sendedialog auf.

### Behoben
- **Restzeit ohne Vorbereitung:** Bett vermessen und Aufheizen vor der ersten Schicht (am S1 ~7 min) fehlten in der Restzeit und galten danach als „langsamer gedruckt“. Jetzt getrennt gerechnet; das Tool merkt sich die Dauer je Druck. Nachgerechnet an Platte 1 vom 01.10.: Orca 92,6 min, echt 99,7 min – mit Vorbereitung 99,6 min.
- **Druckhistorie: Dauer viel zu lang** – der Kobra S1 meldet einen fertigen oder abgebrochenen Druck weiter, bis am Display bestätigt wird; das Tool zählte bis dahin weiter (ein Druck stand mit 22 h in der Historie). Jetzt endet er bei „fertig“/„abgebrochen“.
- **Seite lud manchmal unvollständig** („Modell konnte nicht gelesen werden: … is not defined“): Der Server wies bei den gut 70 gleichzeitig geladenen Skripten einen Teil der Verbindungen ab (Warteschlange 5). Jetzt 128 – mit der alten kamen im Test nur ~20 von 100 gleichzeitigen Verbindungen durch, jetzt alle. Damit sind auch die gelegentlichen Fehlstarts der automatischen Tests weg.

## [10.9.6] – 2026-10-01

### Neu
- **Nur 3D-Fortschritt zum Einbetten:** `…/?ansicht=3d` zeigt bildschirmfüllend nur den 3D-Fortschritt des laufenden Drucks – z. B. als Webseiten-Karte im Home-Assistant-Dashboard. Ändert keine gespeicherten Einstellungen, kein Hinweisdialog.

## [10.9.5] – 2026-10-01

### Behoben
- **Objektliste im Druck sprang beim Scrollen zurück:** Sie wurde bei jedem neuen Stand (alle paar Sekunden) neu aufgebaut. Jetzt nur noch bei Änderungen, die Scrollposition bleibt.

## [10.9.4] – 2026-10-01

### Verbessert
- **Objekte überspringen – sehen, welches gemeint ist:** Name anklicken hebt das Objekt im 3D-Fortschritt **blau** hervor (Block vom Bett bis zur aktuellen Schicht, bleibt stehen – auch am Handy; gedruckte Bahnen sind ja schon orange). Die Rückfrage steht jetzt in der Liste (**Ja, überspringen** / **Nein**) statt als Browser-Dialog, damit das Objekt dabei sichtbar bleibt; bei Kamera-Ansicht wechselt sie zum 3D-Fortschritt.

### Behoben
- **Drucker blieb nach einem Neustart „beschäftigt“:** Riss die Verbindung ab (Drucker aus/neu gestartet), zeigte das Tool weiter den letzten Stand – z. B. „busy“ nach einem Abbruch – und kam teils nicht wieder an den Drucker heran (Verbindungs-Thread starb an einem unerwarteten Fehler). Jetzt: ohne Verbindung „nicht erreichbar“ statt altem Stand, nach 10 s baut die nächste Abfrage die Verbindung neu auf, ohne Verbindung startet kein Druck.

## [10.9.3] – 2026-10-01

### Verbessert
- **Senden: „beschäftigt“ ohne Auftrag** (Kobra S1 nach einem Abbruch) – der Dialog sagt, dass am Display meist ein Dialog wartet, mit **Erneut abfragen**.
- **Senden: falsches Material** – neuer Knopf **„Filament aus der ACE übernehmen und neu slicen“**: Teile aufs Filament der Slots umstellen, widersprechende eigene Slot-Angaben verwerfen, neu slicen, Dialog wieder öffnen.
- **Werkbank, Achsen:** Die Z-Knöpfe heißen jetzt **Bett ↑** (oben) und **Bett ↓** (unten) – wie sich das Bett beim Kobra S1 bewegt – statt Z+/Z− mit Erklärsatz.

## [10.9.2] – 2026-10-01

### Verbessert
- **SUNLU-Farben mit den echten Farbcodes** aus SUNLUs Farbtabellen auf sunlu.com (19 Filamente, z. B. Klein Blue #1729AB statt geschätzt #002FA7); fehlende Farben der Tabellen ergänzt. Shop-Farben ohne Tabelleneintrag bleiben als ungefähr markiert.

## [10.9.1] – 2026-10-01

### Neu
- **Umschalter „Farben | Grenzwinkel“** unter dem Modell (bleibt gemerkt): Farben = Slot-, Körper- und Malfarben wie gedruckt, auch für einfache Teile; Grenzwinkel = Überhänge blau/gelb/rot. Ersetzt „Farben zeigen“ unter Mehrfarbig.

### Behoben
- **Grenzwinkel in der Modellansicht wieder sichtbar:** Einfache Teile (STL) erschienen einfarbig in der Slotfarbe statt blau/gelb/rot nach Überhang – eine leere Modifikatorliste galt als „hat Modifikatoren“.

## [10.9.0] – 2026-10-01

### Neu
- **Platten kompakter:** Teile einer nicht vollen Platte liegen als mittiger Block statt an Rand und Ecke (12 Teile vorher als „L“, jetzt 3 × 4). Unter jeder Platte stehen Kopien als eine Zeile („Teil 1 ×20“). Beim automatischen Anordnen kein Hinweis „Nicht alles passte …“ mehr – weitere Platten sind dort gewollt.
- **Abstand beim Anordnen einstellbar** (Plattenübersicht, 3–15 mm, Standard 8 mm, bleibt gemerkt): kleine Teile passen dichter – 20 RFID-Halter-Sätze mit 3 mm: 38 Teile auf Platte 1 statt 28. Teile werden beim Anordnen auch um 180°/270° gedreht. Objekt für Objekt gilt weiter mindestens der Freiraum des Druckkopfs.
- **Anzahl für ein ganzes Modell:** Besteht ein Modell aus mehreren Teilen (z. B. der RFID-Halter aus Halter und Deckel), steht darüber eine Kopfzeile mit **einer** Anzahl für alle Teile – 20 Sätze sind eine Eingabe. Kopien erscheinen als **eine Zeile „×20“** statt 20 Zeilen; ✕ entfernt das Teil mit allen Kopien (mit Rückgängig); bei Kopien auf mehreren Platten stehen alle Platten in der Zeile.
- **① Modell und ② Druckwerte übersichtlicher:** Teile oben (ruhige Zeilen, Stützen als Farbpunkt, Details nur beim gewählten Teil), Filamente einklappbar mit schmaler Slot-Leiste, Werkzeuge des Teils als Reiter statt Abschnitten untereinander, Import-Hinweise in einer Zeile. Druckwerte links in Gruppen, **Farbwechsel & Spülmenge** jetzt dort (statt in ③), kleine 3D-Ansicht eingeklappt; rechts die Werte in drei Karten (Temperatur & Kühlung, Tempo, Aufbau), Hinweise mit Anzahl.
- **Überspringen im 3D-Fortschritt:** Objekt anklicken statt in der Liste suchen; unter der Maus orange umrandet.
- **Übersprungene Objekte im 3D-Fortschritt:** ab der Schicht des Überspringens dunkel, der Druckkopf lässt sie aus und fährt wie der Drucker gleich zum nächsten Objekt.
- **STL in Zoll:** Bei sehr kleinen STL (höchstens 10 mm) bietet das Tool „In Zoll umrechnen (×25,4)“ an, mit Rückgängig; Skalierung jetzt bis 3000 %.
- Druckhistorie: „Objekt(e) übersprungen“ bei solchen Drucken (der gezählte Verbrauch stimmt ohnehin, er kommt aus dem gemeldeten Filament).

### Behoben
- **Restzeit im Tab ④ sprang stark:** Angezeigt wurde die Schätzung des Druckers. Für Drucke aus dem Tool rechnet die Seite jetzt selbst: Orcas Gesamtzeit verteilt auf die Schichten (Weg und Vorschub aller Bewegungen, dazu die Farbwechsel mit der Wechselzeit des Profils), ab der aktuellen Schicht aufsummiert und an das gemessene Tempo angepasst. Der Wert des Druckers steht klein darunter.
- Kurztest des Container-Images scheiterte zufällig („Connection reset“, Exit-Code 23): „curl | grep -q“ mit pipefail – jetzt Antwort erst lesen, dann prüfen, mit Wiederholungen.

## [10.8.3] – 2026-09-30

### Verbessert
- **Kamera startet von selbst**, sobald sie im Tab ④ zu sehen ist (Ansicht „Kamera“, Drucker verbunden); in der 3D-Ansicht läuft kein Kamerastrom im Hintergrund. Von Hand gestoppt bleibt sie aus, bis der Tab wieder geöffnet wird.

## [10.8.2] – 2026-09-30

### Behoben
- **Kamerabild auf dem iPhone:** Der Player flv.js lief auf dem iPhone nicht. Jetzt mpegts.js (Nachfolger von flv.js), das auf dem iPhone ab iOS 17.1 über Apples ManagedMediaSource abspielt; ältere iPhones bekommen einen Hinweis.

## [10.8.1] – 2026-09-30

### Verbessert
- ② Druckwerte: Die Farben des Herstellers erscheinen nur noch, wenn der Slot des Teils seine Farbe nicht per RFID von der ACE bekommen hat – sonst steht dort nur „Farbe per RFID von der ACE gelesen“.

## [10.8.0] – 2026-09-30

### Neu
- **Objekte überspringen** während des Drucks (Tab ④ → Druckauftrag → Objekte): ein Teil, das sich gelöst hat, lässt sich weglassen, der Rest druckt weiter. Befehl der Werksfirmware (skip im Kanal „web“, Protokoll-Fakt aus anycubic-orca-plugin); Objekte aus dem G-Code, Umrisse im 3D-Fortschritt. Nur für Drucke aus dem Tool.

### Behoben
- **Kamera zeigte oft ein altes Bild:** Der Server reichte den Strom erst in vollen 64-KB-Blöcken weiter – bei der geringen Datenrate der Kamera Sekunden zu spät. Jetzt sofort; dazu verbindet sich die Kamera neu, wenn keine Bilder mehr kommen, holt Rückstand auf und startet frisch, wenn das Fenster wieder nach vorn kommt.

## [10.7.1] – 2026-09-30

### Behoben
- **STL in Meter** (z. B. aus Blender oder Onshape) wurde als winziges Teil gelesen und ließ sich nicht slicen (RFID-Halter). Wie OrcaSlicer rechnet das Tool solche Dateien jetzt auf Millimeter um und zeigt einen Hinweis.

## [10.7.0] – 2026-09-30

### Neu
- **Filamente von Anycubic und SUNLU** in ② Druckwerte, nach Hersteller gruppiert (16 Anycubic, 18 SUNLU) mit den **Druckwerten der Hersteller** (Anycubic: eigene Kobra-S1-Profile aus OrcaSlicer bzw. Produktseite; SUNLU: Produktseiten und SUNLUs Slicer-Profile) und ihren **Farben** (Anycubic mit den offiziellen Farbcodes aus dem Shop, SUNLU nach Farbnamen). Farbe anklicken trägt sie für den Slot des Teils ein. Alle 34 Profile mit der Orca-CLI geslict.
- **Stützen und Naht malen** (Bemalen → Stützen / Naht): erzwingen/verhindern wie in OrcaSlicer; erzwungene Stützen an einem Teil ohne Stützen werden als „nur gemalte Stellen“ (tree(manual)) exportiert – mit der Orca-CLI geprüft.
- **Lücken füllen** und **Vorschau beim Füllen** im Bemalen-Feld; Hinweis, wenn die Farbzuordnung selbst übermalte Stellen nicht mehr betrifft.
- **Bemalen wie in OrcaSlicer** (Werkzeugleiste, Pinsel): Farbe je Fläche mit Kreis, Kugel, Dreieck, Füllen (nach Flächenwinkel) und Höhenbereich; Radierer (auch Umschalt), alles entfernen; Größe per Regler oder Alt+Mausrad, Slot per Klick oder Taste 1–9. Kreis und Kugel teilen Dreiecke am Pinselrand fein auf – gespeichert im Orca-Format (paint_color). Die Lage der Teilstücke ist mit der Orca-CLI nachgemessen, der G-Code druckt genau die bemalte Fläche. Geht auf eigenen Modellen und auf Makerworld-Objekten (die Bemalung des Designers bleibt daneben erhalten), gilt für alle Kopien, mit Rückgängig, übersteht Neuladen, auf dem Handy mit dem Finger.
- Bemalung des Designers wird in der 3D-Ansicht jetzt genau gezeigt (auch geteilte Dreiecke), getrennte Teile einer Makerworld-3MF behalten ihre Bemalung beim Export.
- **Rückgängig / Wiederholen** für das ganze Projekt: Strg/⌘+Z, Strg/⌘+Umschalt+Z (oder Strg+Y) und zwei Knöpfe vorn in der Werkzeugleiste – Slot, Größe, Drehung, Platte, Kopien, Entfernen, Farbzuordnung, Druckreihenfolge, Beschriftung, Bohrlöcher (bis 60 Schritte).
- **Beschriftung auf Objekten des Designers** (Makerworld-/Orca-3MF): erhaben mit eigenem Slot oder vertieft; kommt als weiteres Bauteil ins Objekt, wie OrcaSlicer es speichert (mit Orca-CLI geprüft).

### Verbessert
- Pinselstriche werden auch bei großen bemalten Flächen flüssig angezeigt (nur die geänderten Dreiecke).
- Test `tests/paint-orca.js` (auf GitHub): Farbe, Stützen und Naht landen im Orca-G-Code genau dort, wo gemalt wurde; `tests/filaments.js` prüft die Herstellerprofile.
- **Bohrlöcher bleiben gewählt**, wenn ein Teil gedreht oder in der Größe geändert wird (das Loch wird im neuen Netz wiedergefunden).
- Test `tests/designer-3mf.js`: Makerworld-Aufbau ohne echte Datei – Bemalung, Farb-Modifikator, Drehen und Größe, Text am Objekt, Objekt für Objekt; mit Orca-CLI geslict (auch auf GitHub). Bedientest prüft zusätzlich Rückgängig, Bohrlöcher nach Größe/Drehung und das Wiederherstellen nach Neuladen.
- Aufgeräumt: alter Abschnitt „Farben des Designers“ und die alte Körperliste (beides steckt seit 10.6 in der Filamentliste und der Teileliste).
- Englische Oberfläche: fehlende Übersetzungen der neuen Tooltips und Bedienhilfen ergänzt.
- Handy: der gewählte Reiter wird in der Reiterleiste ins Bild geholt.
- Test `tests/paint.js` für die Bemalung je Dreieck (auch auf GitHub).
- README: Funktionsliste auf den Stand von 10.6 gebracht.

## [10.6.1] – 2026-09-30

### Neu
- **Ladebalken beim Slicen:** oben im Tab ③ nach jeder Änderung (Änderung erkannt → Slicen mit geschätzter Dauer, gelernt aus den letzten Läufen → Vorschau laden), dazu ein Kreisel am Reiter „③ Slicen & Kosten“, wenn im Hintergrund geslict wird.

## [10.6.0] – 2026-09-30

### Neu
- **Slot-Zuordnung wie in OrcaSlicer:** Slot-Chips in der Teileliste (Auswahl mit Farbe, Nummer, Material), Filamentleiste „Slots am Drucker“, bei 3MF „Modell → Slot“ mit den Filamenten des Designers; automatische Zuordnung nach Farbe und Material, Ansicht Slot- oder Designerfarben.
- **Filament folgt dem Slot:** In ② wird das Filament passend zum Slot gewählt (verknüpftes Spulenprofil zuerst), außer es wurde von Hand gewählt.
- **Mehrfarbige Teile:** Farben im Teil (Grundkörper, Körper, Modifikatoren, Beschriftung) mit eigenem Chip; **Bemalung je Dreieck** (Bambu/Orca paint_color, z. B. Mario mit 7 Farben) wird gelesen, angezeigt und beim Export auf die eigenen Slots umgeschrieben (mit Orca-CLI geprüft); **Farb-Modifikatoren** des Designers (z. B. Schriftzug) in der 3D-Ansicht eingefärbt.
- **Ganze Platte** in der 3D-Ansicht; Kamera passt das Teil mit Rand ein (auch hochkant).
- **Projekt übersteht Neuladen** (IndexedDB; große Daten nur einmal gespeichert). **Modell entfernen** – alles oder ein einzelnes hinzugefügtes Modell, mit Rückgängig.
- **Modellkarte aufgeräumt:** aufklappbare Abschnitte mit Kurzinfo, Platte und Anzahl in der Teilezeile, Bohrlöcher nur bei erkannten Löchern.
- **Druckwerte:** Stützwerte an einer Stelle, Slicer-Abschnitte aufklappbar, angepasste Werte markiert und filterbar, Slicer-Anleitung eingeklappt, JSON-Hinweise im Menü.
- **Handy-Ansicht** (bis 640 px).
- **Objekt für Objekt drucken:** Orca-Druckreihenfolge „nach Objekt“; Teile mit dem Freiraum des Druckkopfs angeordnet (S1: 60 mm), Warnung bei mehr als einem Teil über der X-Achsen-Höhe (mit Orca-CLI geprüft).
- **Werkzeugleiste in der 3D-Ansicht** wie in OrcaSlicer (Symbole: hinzufügen, neue Platte, ausrichten, anordnen, Kopie ±, trennen, entfernen, Fläche aufs Bett, drehen, Größe, Schnitt, Text, messen, ganze Platte, Drahtgitter, Achsen).
- **Makerworld-3MF bearbeiten:** Drehen, Fläche aufs Bett, Ausrichten, neue Platte und Trennen jetzt auch für Objekte des Designers (Drehung in der Objekt-Transformation, Modifikatoren drehen mit; mit Orca-CLI geprüft). Ausgegraute Werkzeuge nennen den Grund.
- **Größe ändern:** Prozent oder Zielmaß je Achse, gleichmäßig oder einzeln, „Bauraum füllen“; auch für Makerworld-3MF (Skalierung in der Objekt-Transformation, mit Orca-CLI geprüft).
- **Druckt aus** in ②: alle Slots des Teils (Grundkörper, Körper, Bemalung, Modifikatoren, Beschriftung), Warnung bei anderer Filamentart.

### Behoben
- Farben des Designers umlegen setzte eigene Slots anderer Teile zurück.
- Slots, die nur die Bemalung nutzt, bekamen nicht die Filamentwerte des Teils (Orca: „nozzle temperatures are incompatible“).

## [10.5.0] – 2026-09-29

### Neu
- **Druckkopf mit echten Geschwindigkeiten:** Die Vorschau speichert den Vorschub je Bahn aus dem G-Code (Format GCPV3); der Kopf fährt damit weiter – mit einem vereinfachten Bewegungsplaner wie Klipper (Kurvengeschwindigkeit aus dem Winkel, Rampen, Beschleunigung je Linienart, Rückzug/Z-Hop bei Fahrten; am echten Druck auf ±5 % genau) – bei älteren Vorschauen mit den Geschwindigkeiten aus den Druckereinstellungen je Linienart. Leerfahrten zwischen Teilen werden abgefahren statt übersprungen; Meldungsalter wird eingerechnet, ein Filter glättet Restsprünge.
- **Mechanik im 3D-Fortschritt:** Druckbett, X-Traverse und Y-Schienen, die mit dem Kopf mitfahren; Kopf in etwa echter Größe.
- **Farben:** Auf der aktuellen Schicht ist noch nicht Gedrucktes blass und färbt sich orange, sobald der Kopf darüber war; sehr dunkle Filamente werden aufgehellt.

### Behoben
- Bahnen blieben zunächst schwarz (zwei Farb-Aktualisierungen im selben Bild – die erste ging verloren).

## [10.4.0] – 2026-09-29

### Neu
- **Druckkopf folgt den Bahnen:** Die echte Position rastet auf der nächsten G-Code-Bahn ein; zwischen zwei Meldungen fährt der Kopf mit der gemessenen Geschwindigkeit weiter, Abweichungen gleichen sich weich aus (bei Fahrten/Parken gleitet er gerade). Flüssige Bewegung auch bei der Schätzung.
- **Genauerer Fortschritt:** Schicht aus der gemeldeten Höhe, Fortschritt innerhalb der Schicht in %; jede Bahn färbt sich in Filamentfarbe ein, sobald der Kopf sie abgefahren hat.
- **Echte Kopfposition standardmäßig an** (am Kobra S1 geprüft); Kopf passt sich der Modellgröße an.
- Handbuch-Bilder und PDF neu (3D-Fortschritt mit Druckkopf, zwei ACE, ✕ in der Teileliste).

### Intern
- Tests auf GitHub: Chrome ohne Fenster startet zuverlässig (Port von Chrome gewählt, bis zu 3 Versuche, kein Hängen mehr); Profil-Import im Bedientest abgewartet.

## [10.3.0] – 2026-09-29

### Neu
- **Druckkopf im 3D-Fortschritt:** geschätzt auf der aktuellen Schicht oder – Schalter **Echte Kopfposition** – an der Stelle, die der Drucker meldet (Abfrage auch während des Drucks, nur solange die Ansicht offen und der Schalter an ist; am Kobra S1 geprüft).
- **Kommende Schichten** im 3D-Fortschritt durchsichtig (Standard), ausgeblendet oder voll – der aktuelle Stand bleibt sichtbar.

## [10.2.0] – 2026-09-29

### Neu
- **Mehrere ACE-Einheiten:** Kobra S1 bis 2 ACE (8 Slots), andere Anycubic-Drucker bis 4 (16 Slots). Slots zählen durch (ACE 2 = Slot 5–8); Anzahl vom Drucker erkannt oder im Dialog Filament-Slots einstellbar. 3MF mit bis zu 16 Filamenten (Werte je Filament, Spülmatrix; mit Orca-CLI geprüft), Filamentverwaltung, HA-Sensoren und Druckstart über alle Einheiten; Tab ④ mit Reitern je ACE.
- **Einzelne Teile entfernen:** ✕ in der Teileliste (oder Entf), mit „Rückgängig“; bei 3MF-Projekten fehlt das Teil im Export, die übrigen bleiben an ihrer Stelle (mit Orca-CLI geprüft).

### Behoben
- **Licht/Trocknen „nicht bestätigt“**, obwohl der Drucker den Befehl ausführt: Kommt keine erkennbare Antwort, prüft der Server den gemeldeten Zustand (Licht, Trocknen, Nachfüllen, Lüfter). Bleibt der Fehler, nennt die Meldung, was der Drucker geantwortet hat.

## [10.1.0] – 2026-09-29

### Neu
- **Beschriftung:** Text auf ein Teil – **erhaben** mit eigenem Slot (andere Farbe) oder **vertieft** (Orca `negative_part`); Höhe, Tiefe, Strichstärke, Drehung, oberste Fläche oder Fläche anklicken, Warnungen bei Überstand. Schrift Hershey Simplex (eigene Umsetzung, `js/font-hershey.js`, Lizenzhinweis in THIRD_PARTY_NOTICES). Mit Orca geprüft (erhaben druckt aus dem eigenen Slot, vertieft schneidet die oberen Schichten).
- **Druckhistorie & Statistik:** echter Verbrauch und Kosten je Druck, Vergleich mit der Schätzung aus ③ (bei Drucken aus dem Tool), Monatsübersicht und Diagramm nach Filamenttyp, Filter, CSV-Export; bis 500 Drucke. HA-Sensoren „Filament/Kosten/Drucke diesen Monat“.
- **Filamentprofil aus einer Spule** anlegen und verknüpfen; „Filament aus dem ACE übernehmen“ nimmt dann dieses Profil.
- **PIN-Schutz** für den direkten Zugriff (`KONFIGURATOR_PIN`, Add-on-Option `access_pin`): Anmeldeseite, Sitzung 30 Tage, Sperre nach 5 Fehlversuchen; Home-Assistant-Ingress und `/api/health` bleiben frei.
- **Tests auf GitHub** (`.github/workflows/tests.yml`): Node, Python, OrcaSlicer (Slicen, 3MF-Prüfung) und Bedientest im Chrome ohne Fenster bei jedem Push.
- **Tablet-Ansicht:** Kopfzeile, Tabs und Drucker-Werkbank für Hoch- und Querformat, Bedienelemente ≥ 44 px bei Touch.

### Geändert
- Schneller bei vielen Teilen: Plattenverteilung zwischengespeichert, Zahlenformat mit festem Formatierer (`de()` war ≈ ⅔ der Rechenzeit eines Updates; ein Update jetzt ≈ 13–15 statt 35–50 ms).
- Wörterbücher aufgeräumt: 95 doppelt geführte Begriffe (teils mit abweichendem Englisch) an einer Stelle, 3 ungenutzte Einträge entfernt. Import der Filamentverwaltung bis 4 MB.

### Behoben
- Auf Englisch konnte ein Modell nicht geladen werden („Cannot set properties of null“): Der Übersetzer ersetzte den Block „Filament“ und löschte dabei die Kennzeichnung daneben. Er ersetzt jetzt nichts mehr, wenn die Übersetzung gleich ist, und behält Elemente mit id.
- ① Modell ließ sich unter 860 px Breite nicht scrollen.

### Geprüft
- Node: import 25, orient 15, export-project 11, holes 9, purge 11, costs 8, overrides 15, plates 44, engrave 26, export-project-arrange 56 (Orca). Python: lan 49, spools 93, printqueue 65, ha_mqtt 52, printed 7, preview 9, auth 36, slice 21 (Orca). verify-3mf ohne Fehler, Bedientest 127/127, Englisch ohne deutsche Reste.

## [10.0.0] – 2026-09-29

### Neu
- **Home Assistant über MQTT** (`tools/ha_mqtt.py`): Gerät „Druck-Konfigurator <Drucker>“ mit Sensoren für Druckerzustand, Fortschritt, Restzeit, Fertig um, Auftrag, Schicht, Düse/Bett, Warteschlange, Platten fertig/gesamt, **Bett abräumen** (binär, für Handy-Benachrichtigungen) und Restmenge je ACE-Slot – mit MQTT-Discovery. Das Add-on holt die Broker-Zugangsdaten selbst vom Mosquitto-Add-on (`services: mqtt:want`, Option `mqtt_enabled`); sonst `MQTT_HOST`/`MQTT_PORT`/`MQTT_USER`/`MQTT_PASSWORD`.
- **Warteschlange auf dem Server** (`tools/printqueue.py`, `api/queue`): erkennt „Platte fertig“ auch ohne offene Seite; alle Seiten zeigen denselben Stand; Benachrichtigung im Browser wie bisher, dazu der HA-Sensor. Druckstart bleibt ein Klick.
- **3D-Fortschritt in ④ Drucker** (`js/live-ui.js`): der geslicte Druck bis zur aktuellen Schicht – fertige Schichten in Filamentfarbe, aktuelle orange, kommende grau; Umschalter Kamera | 3D-Fortschritt. Die Vorschau speichert der Server beim Druckstart dauerhaft (`api/printing/preview`), sie übersteht Neuladen und Neustart. Nur für Drucke aus dem Tool.
- **Filamentverwaltung:** Export/Import der Spulen (Zusammenführen oder Ersetzen – z. B. vom Mac ins HA-Add-on); **neue Spule erkannt → Gewicht abfragen** (Banner auf der ACE-Karte); **Warnschwelle** „Warnen unter … g“ mit Hinweis vor dem Drucken („Zu wenig Filament“ / „Filament wird knapp“).
- **Makerworld-Projekte bleiben erhalten** beim Kombinieren (Modell hinzufügen), platzsparenden Anordnen und bei Kopien: Farb-Modifikatoren, Bemalung, SVG- und Negativteile des Designers bleiben; Kopien sind zusätzliche Instanzen desselben Objekts, hinzugefügte Teile eigene Objekte. Mit Orca geprüft (porta utensili auf 3 Platten, Schriftzug weiter aus Slot 2).
- Werkzeuge: `tools/headless.js` (Chrome ohne Fenster: Bedientest, Screenshots, Prüfungen), `tools/build-screenshots.js` (alle Bilder in docs/img neu).

### Geändert
- Handbuch: neue Bilder (Slicen & Kosten, Drucker mit 3D-Fortschritt, Spulen), Abschnitte Home Assistant, Warteschlange auf dem Server, Spulen-Export und Warnschwelle; überholte Aussagen korrigiert. PDF neu (`tools/build-handbuch.js` jetzt über das DevTools-Protokoll, auch am Mac zuverlässig).
- Bedientest `tests/ui-smoke.js` deckt Platten, Kopien, Modell hinzufügen, Slot für alle, Werte je Auftrag, Spulen-Dialog und Darstellung ab (127 Prüfungen).

### Behoben
- 3MF-Dialog warnte nach dem Anordnen einer Makerworld-3MF fälschlich vor zu großen Platten.
- Slot, der nur von einem Farb-Modifikator des Designers genutzt wird, bekam die Filamentwerte der Vorlage – Orca lehnte dann ab („nozzle temperatures are incompatible“).

### Geprüft
- Node: import 25, orient 15, export-project 11, holes 9, purge 11, costs 8, overrides 15, plates 37, export-project-arrange 56 (mit Orca). Python: lan 49, spools 65, printqueue 65, ha_mqtt 46, printed 7, preview 9, slice 21 (mit Orca). verify-3mf gegen Orca ok. Bedientest 127/127 (headless).

## [9.5.1] – 2026-09-29

### Neu
- **Slot für alle Teile übernehmen:** in ② neben der Slot-Auswahl („Für alle Teile übernehmen“) und in ③ unter den Filament-Slots („Slot N für alle Teile übernehmen“, erscheint, wenn die Teile verschiedene Slots haben). Körper mehrfarbiger Teile behalten ihre eigenen Slots; passt das Filament nicht zum Slot, wird es umgestellt.

## [9.5.0] – 2026-09-29

### Geändert
- **Teile platzsparend anordnen:** Statt zeilenweise („Regal“) packt das Tool jetzt in freie Rechtecke, probiert mehrere Reihenfolgen und dreht Teile um 90° um die Hochachse, wenn das eine Platte spart (sonst nicht). Beispiele: hohes Teil 100×230 + 6 × 60×60 und 2 × 200×100 + 4 × 40×40 jetzt 1 statt 2 Platten; nie mehr Platten als vorher. Gedrehte Teile stehen richtig in der 3MF, der Draufsicht und bei der Turm-Platzierung (mit Orca geprüft).
- **Platzsparend anordnen auch für Makerworld-Projekte:** Passen die Teile auf weniger Platten als vom Designer angelegt, zeigt ① Modell „Platzsparend angeordnet wären es 3 statt 4 Platten“ und bietet **Platzsparend anordnen** an (baut die 3MF neu auf; Farb-Modifikatoren und Bemalung des Designers entfallen). Beispiel porta utensili: 3 statt 4 Platten, 18 h 20 statt 18 h 42 min.

### Geprüft
- `tests/plates.js` 37/37 (Packen, Drehen nur bei Bedarf, im Bett und ohne Überlappung).

## [9.4.0] – 2026-09-29

### Neu
- **Modell hinzufügen** (Datei-Menü und „+ Hinzufügen“ in ① Modell): weitere Modelle ins bestehende Projekt laden und zusammen drucken, statt das Projekt zu ersetzen. Mit **Anzahl** (Platten) jedes Teil mehrfach. Kommt eine Makerworld-/Orca-3MF dazu, wird die 3MF neu aufgebaut: Platten und Körper-Slots bleiben, übrige Designer-Einstellungen, Farb-Modifikatoren und Bemalung entfallen (Hinweis im Modell). Geprüft: ACE-Guide + 3 × Deckel geslict (32,9 g).
- **Slot wählen auch bei einem einfarbigen Teil:** ② „Einstellungen für Teil“ zeigt die Slot-Auswahl jetzt auch bei nur einem Teil; in ③ **Filament-Slots** den Slot anklicken = damit drucken (markiert „druckt damit“). Bei mehreren Teilen setzt der Klick den Standard-Slot für Teile ohne eigenen Slot. Passt das Filament nicht zum Slot, wird es passend umgestellt.

### Geändert
- Draufsicht der Platten im Dunkelmodus: heller Rand, damit dunkle Teile auf dem Bett sichtbar sind.

## [9.3.3] – 2026-09-29

### Neu
- **„Nur kritische Bereiche“ (Stützen) je Auftrag einstellbar:** ② → *Werte für diesen Auftrag anpassen* → „Nur kritische Bereiche“ an/aus. Vorschlag bleibt **an** (wie bisher). An = OrcaSlicer stützt nur Spitzen und Auskragungen, normale Überhänge nicht; aus = auch normale Überhänge. Datenblatt, Stützparameter und Anleitung zeigen den gewählten Wert; bei „an“ erklärt die Anleitung, dass normale Überhänge ungestützt bleiben und wo man es ausschaltet.

### Behoben
- **Stützen erschienen beim Slicen scheinbar nicht:** Mit „nur kritische Bereiche“ erzeugt Orca bei normalen Überhängen keine Stützen, obwohl sie empfohlen oder eingeschaltet waren – das war nicht zu erkennen und nicht änderbar. Geprüft mit Orca: ACE-Guide (Makerworld) an 0 / aus 110 Stützbahnen, Trichterform an 0 / aus 98. Empfehlung bei wenigen Überhängen heißt jetzt „Ja – wenige Baumstützen“. Tests: `tests/slice.py` zählt die Stützbahnen im G-Code (an/aus), `tests/overrides.js` prüft Vorschlag und Umschalten.

## [9.3.2] – 2026-09-29

### Behoben
- **Kamera: „Kamera nicht verfügbar (Exception)“.** Beim Umstellen auf relative Pfade (9.2.0) wurde die Kamera-Adresse zu `http://…:8765api/…` zusammengesetzt. Jetzt relativ zur Seite aufgelöst – auch hinter dem Home-Assistant-Ingress. Fehlermeldungen der Kamera nennen zusätzlich den Grund. Geprüft: Der Server liefert den Strom (FLV, H.264 mit Codec-Daten am Anfang, ≈ 50–60 KB/s).

## [9.3.1] – 2026-09-29

### Geändert
- **Haftungsausschluss überarbeitet** (README und Dialog, Version 2 – wird einmal neu bestätigt): Steuern und Drucken über den LAN-Modus (Werkbank, Warteschlange, inoffizielle Schnittstelle), Kosten/Zeiten/Restmengen als Schätzungen, Betrieb als Server/Container/Home-Assistant-Add-on ohne eigene Anmeldung, OrcaSlicer unter eigener Lizenz, Home Assistant bei den Marken. Der alte Punkt „liest nur und steuert nichts“ stimmte nicht mehr.
- **Dank an das Ursprungsprojekt** [wolfb63-del/druck-konfigurator](https://github.com/wolfb63-del/druck-konfigurator): README (Abschnitt „Dank“), Fußzeile der Seite, Haftungsausschluss-Dialog, LICENSE (Urheber und Hinweis auf die Änderungen, wie CC BY-NC 4.0 es verlangt) und README des Home-Assistant-Add-ons.

## [9.3.0] – 2026-09-29

### Neu
- **Image automatisch bauen:** GitHub Actions (`.github/workflows/docker-image.yml`) baut bei jedem Push auf `main` `ghcr.io/tma84/druck-konfigurator` für amd64 und arm64 (je eigene Maschine, mit Kurztest: Server startet, OrcaSlicer da) – `:latest`, `:<Version>`, `:sha-…`. Das Home-Assistant-Add-on baut darauf auf.
- **Drucker vorgeben:** `KONFIGURATOR_PRINTER=<IP>` (im Add-on die Option `printer_ip`). Die Seite übernimmt den Drucker von selbst (solange im Browser keine eigene Adresse steht), die Filamentverwaltung zählt ab dem Start des Servers mit. Im Dialog Drucker-Verbindung steht, dass er aus den Server-Einstellungen kommt.

## [9.2.0] – 2026-09-29

### Neu
- **Home-Assistant-Add-on** im Repo [TMA84/ha-addons](https://github.com/TMA84/ha-addons) (Ordner `druck-konfigurator`): in der Seitenleiste über Ingress, optional direkt auf Port 8765, Daten der Filamentverwaltung in `/data`, amd64 und aarch64.

### Geändert
- Aufrufe des eigenen Servers mit relativen Pfaden (`api/…` statt `/api/…`), damit das Tool hinter einem Proxy mit Präfix läuft (Home-Assistant-Ingress). Geprüft mit einem nachgebauten Ingress: Seite, Slicen, Vorschau, Download, Filamentverwaltung.

## [9.1.2] – 2026-09-29

### Neu
- **Favicon:** Druckbett mit Schichten in Orange (`img/favicon.svg`, PNG 32 px und Apple-Touch-Icon 180 px), dazu Theme-Farbe für Browserleisten.

## [9.1.1] – 2026-09-29

### Behoben
- **Licht und Trocknen meldeten „Drucker hat den Befehl nicht bestätigt“**, obwohl der Drucker die Einstellung übernahm. Die Werksfirmware 2.7.2.7 bestätigt diese Befehle ohne die Nachrichten-Nummer der Anfrage; jetzt gilt auch die nächste Antwort derselben Art und Aktion als Bestätigung. Der Nachbau in `tests/lan.py` antwortet dafür wie die echte Firmware (49/49).

## [9.1.0] – 2026-09-29

### Neu
- **Filamentverwaltung „Spulen & Restmengen“** (⚙ Einstellungen und ACE-Karte im Tab Drucker). Der Server erkennt die Spulen in der ACE automatisch (RFID-Artikelnummer, Typ, Farbe) – neu eingelegt, herausgenommen, wieder eingelegt – und **errechnet die Restmenge**: Füllgewicht − Verbrauch − Spülabfall. Den Verbrauch zählt er beim Drucken selbst mit (vom Drucker gemeldete Millimeter, zugeordnet dem Slot im Druckkopf, Dichte je Typ; Spülabfall je Farbwechsel wie in ③), auch bei Drucken aus anderen Programmen und ohne offene Seite (`tools/spools.py`, Daten in `~/.druck-konfigurator/spools.json`, im Container im Volume `/data`).
- Restmenge auf den ACE-Kacheln und in der Slot-Liste; Warnung in ③ und im Senden-Dialog, wenn eine Platte mehr braucht, als auf der Spule ist. Korrektur durch Wiegen, eigene Spulen ohne RFID, Archiv, Verbrauch der letzten Drucke. Spulenpreis (€/kg) fließt in die Kosten.
- Die ACE meldet keine Restmenge (`consumables_percent` ist bei Firmware 2.7.2.7 immer 0) – deshalb die Rechnung.

### Geprüft
- `tests/spools.py` 25/25 (Erkennen, Umstecken, Wiedereinlegen, Verbrauch, Farbwechsel, Neustart mitten im Druck, Wiegen, Tracker). Am echten Kobra S1 (nur lesend): vier Spulen erkannt, laufender Druck zählt auf die ASA-Spule.

## [9.0.0] – 2026-09-29

### Neu
- **Englische Oberfläche.** Umschalter **DE / EN** oben rechts; ohne Auswahl nach Browsersprache. Alle Texte der Seite, Dialoge, Datenblatt, Kosten, Vorschau, Warteschlange, Werkbank und die Meldungen des Servers. Technik: `t('Deutscher Text {x}', {x})` (js/util.js), Wörterbücher `js/i18n/en-*.js`, feste Seitentexte übersetzt `js/i18n/dom.js` beim Laden. Werte, die in die 3MF oder zum Drucker gehen, bleiben unverändert; Zahlen im Format der Sprache.
- **Modernes Erscheinungsbild** (`css/modern.css`): ruhige Flächen und Karten, Systemschrift, schlanke Kopfzeile, Tabs mit Unterstrich, weichere Felder und Knöpfe.
- **Dunkelmodus:** ☀ / A / ☾ oben rechts – hell, automatisch (wie das System) oder dunkel (`js/theme.js`).

### Geprüft
- Englisch im Browser: alle vier Tabs und alle Dialoge ohne deutsche Reste (automatische Suche), Slicen mit Kosten je Platte. Deutsch: Bedientest 112/112, alle Node-Tests, 3MF-Regression gegen OrcaSlicer ok; Datenblatt-Ausgaben byte-gleich zu vorher (≈ 13.500 Vergleiche).

## [8.5.0] – 2026-09-29

### Neu
- **Kosten auch im Slicer:** Die 3MF enthält die Preise aus „Preise & Sätze“ – `filament_cost` je Slot (Filament- bzw. Typpreis) und `time_cost` (Strom + Verschleiß je Stunde). OrcaSlicer und AnycubicSlicerNext rechnen damit selbst (ohne Spülabfall, Aufschlag, MwSt.).

### Geprüft
- **AnycubicSlicerNext 1.4.1.1** (Orca 2.3.1) öffnet und slict die 3MF des Tools: eine und zwei Platten, alle geprüften Werte gleich wie in OrcaSlicer 2.4.2 (Temperaturen, Schichthöhe, Wände, Füllung, Stützen, Slot-Farben, Wechselzeit, Turm); Gramm/Zeit leicht anders (8,09 statt 7,88 g, 51 statt 55 min). Mit Kostenwerten: Filamentkosten 0,35 € aus den eigenen Preisen.
- `tests/slice.py` prüft die Kostenwerte im G-Code (18/18), `tests/verify-3mf.js` unverändert ok.

## [8.4.0] – 2026-09-28

### Neu
- **Farben des Designers → Slot** (① Modell, Makerworld-/Orca-3MF): jede Farbe des Designers – Objekt, Körper oder Farb-Modifikator wie ein Schriftzug – auf einen beliebigen ACE-Slot legen. Modifikatoren werden in der 3MF umgeschrieben; Bemalung mit dem Farbpinsel bleibt beim Slot des Designers (Hinweis).
- **Prüfung vor dem Slicen:** Mischt eine Platte PLA/TPU mit PETG/ABS/ASA, meldet das Tool das gleich verständlich („Slot 2 PLA zusammen mit Slot 1 ABS …“) mit Lösungsweg, statt Orca erst scheitern zu lassen. Auch auf der Plattenkarte.
- **Filament aus dem ACE übernehmen:** Knopf bei „Slot 1: braucht ABS, eingelegt ist ASA“ stellt die Teile auf das Filament im Slot um (nur sichtbar, wenn er etwas ändert).

### Behoben
- Orcas Meldung zu unverträglichen Düsentemperaturen kam teils als „unbekannter Fehler“ an.
- **Slice-Vorschau zeigte nach dem Laden eines neuen Modells noch das alte.** Jetzt verwirft ein neues Modell das letzte Slice-Ergebnis sofort (auch ein noch laufendes), die Vorschau ist leer bis zum neuen Slicen; schlägt das Slicen fehl, bleibt sie leer. Zeigt die Vorschau einen älteren Stand desselben Projekts, steht „älterer Stand“ daneben.

## [8.3.0] – 2026-09-28

### Neu
- **Platten-Übersicht** (① Modell): je Platte eine Karte mit Draufsicht aufs Bett, Teilen, genutzten Slots und Hinweis, wenn ein Slot anderes Filament braucht als eingelegt. Teile per Auswahl auf eine andere oder **neue Platte** verschieben; **Platzsparend anordnen** verteilt wieder automatisch. **Anzahl** je Teil (Kopien teilen Einstellungen, Slot und Farben). Makerworld-3MF: Platten des Designers, nur Anzeige.
- **Kosten und Zeit je Platte** (③): Tabelle mit Zeit, Farbwechseln, Filament und Kosten je Platte; Klick zeigt die Platte in der Vorschau.
- **Nur geänderte Platten neu slicen:** Ändert sich nur eine Platte, slict OrcaSlicer nur diese (`--slice N`), die übrigen G-Codes übernimmt der Server aus dem letzten Stand (`/api/slice?plates=…&count=…&reuse=…`). Fehlt der alte Stand, wird alles geslict.
- **Reihenfolge nach Filament:** Empfehlung, erst alle Platten mit dem eingelegten Filament zu drucken und dann gruppiert nach nötigem Spulentausch.
- **Druck-Warteschlange** (④ Drucker): „Alle Platten nacheinander …“ legt die Platten in dieser Reihenfolge an. Ist eine Platte fertig, meldet das Tool **„Bett abräumen“** (auch als Browser-Benachrichtigung und ● im Fenstertitel); die nächste startet erst nach Klick über den Senden-Dialog mit Slot-Prüfung. Restzeit aller Platten, Überspringen, Nochmal; abgebrochene Platten kommen zurück in die Warteschlange. Überwacht auch, wenn ein anderer Tab offen ist.
- **Bauraum beachten:** 3D-Ansicht zeigt den Bauraum des Druckers (Kobra S1: 250 × 250 × 250 mm) als Drahtbox, rot mit Hinweis, wenn das Teil nicht hineinpasst – jetzt auch in der **Höhe**. Plattenübersicht, 3MF-Dialog und Makerworld-Platten prüfen ebenfalls die Höhe. Die Slice-Vorschau zeigt das Druckbett mit Rand.

### Geprüft
- `tests/plates.js` (22 Prüfungen: geänderte Platten, Filamentbedarf, Reihenfolge, Warteschlange, Plattenzuordnung, Überlauf). `tests/slice.py` mit echtem OrcaSlicer: nur Platte 2 neu geslict, Platte 1 übernommen, Summe gleich (16/16). `tests/verify-3mf.js` unverändert ok. Im Browser: Kopien, Verschieben, Bauraum-Warnung (280 mm hoch), Teil-Neuslicen „1 von 2“, Warteschlange mit simuliertem Druckerstand (kein Befehl an den echten Drucker).

## [8.2.0] – 2026-09-28

### Neu
- **Werte für diesen Auftrag anpassen** (② Druckwerte): Düse, Bett, Schichthöhe, Wände, Deck-/Bodenschichten, Fülldichte, Füllmuster, Geschwindigkeiten, Lüfter, Stützen, Brim – je Teil, Vorschlag daneben, leer = Vorschlag. Die Anpassung wirkt in `compute()` selbst, dadurch gleich in Datenblatt (markiert, mit Vorschlag), 3MF, Slicen, Kosten und Drucken. Auf Wunsch für alle Teile.
- 3MF: weitere Füllmuster (kubisch, Gitter, Waben, Linien, Dreiecke, Kreuzschraffur, Blitz).

### Geprüft
- `tests/overrides.js` (13 Prüfungen: 3MF-Werte, Markierung, Vorschlag bleibt, gleicher Wert ≠ Abweichung, Stützen aus). Im Browser: Anpassung → Datenblatt markiert, 3MF mit 5 Wänden/50 %/kubisch/225 °C, Kosten automatisch neu (4,26 → 6,81 g).

## [8.1.0] – 2026-09-28

### Geändert
- **Drucker-Seite neu gestaltet:** Statusleiste (Drucker, Firmware, Zustand, Verbindung, Licht) · Druckauftrag groß mit lesbarem Namen (aus „0928-1842-Name_plate(01)_ASA_0.16_…“ wird „Name“ + „Platte 1 · ASA · 0,16 mm“), Fortschritt, Schicht, **fertig um**, Filament bisher · Kamera groß · Temperaturen mit Heizbalken · ACE als Slot-Kacheln in Filamentfarbe mit Trocknen-Fortschritt · Achsen während eines Drucks nur als Hinweis. Knöpfe ohne Auftrag ausgeblendet.

### Behoben
- **Slots aus der ACE nach einem Fehlversuch:** Scheiterte das Lesen (z. B. Container ohne Heimnetz), blieb die Seite still bei den eigenen Angaben. Jetzt neuer Versuch alle 30 s und beim Zurückkehren ins Fenster; Auswahllisten zeigen „(eigene Angabe)“, solange die Werte nicht vom Drucker stammen.

## [8.0.0] – 2026-09-28

### Geändert
- **Neue Aufteilung in Arbeitsschritte:** ① Modell (große 3D-Ansicht mit Teileliste, Lage, Mehrfarbig, Bohrlöchern daneben) · ② Druckwerte (Werte je Teil mit Teileauswahl, Datenblatt; Orca-Reihenfolge eingeklappt) · ③ Slicen & Kosten (Kosten, Ausgabe mit „Drucken …“ und 3MF, Slots, Spülmenge; Slice-Vorschau eingebettet statt als Fenster) · ④ Drucker. Registerkarten zeigen „geladen“, Gesamtpreis und Druckfortschritt.
- **Menüs zusammengefasst:** „Datei“ (Modell, 3MF, weitere Exporte) und „⚙ Einstellungen“ in Gruppen Filamente / Drucker / Farben & Kosten; das Menü „Export“ entfällt.
- Beim ersten Start öffnet der Schritt „Modell“.

### Geprüft
- Bedientest `tests/ui-smoke.js`: 112 von 112 (mit frischem Browserspeicher).

## [7.5.0] – 2026-09-28

### Neu
- **Filamentpreis je Typ** (PLA, PETG, ABS, ASA, TPU; „Preise & Sätze“). Reihenfolge: Einzelpreis des Filaments → Typpreis → Preis für andere. Slots ohne Filamentprofil (Farben des Designers) nach dem Typ, den die ACE meldet („PLA-CF“ → PLA). Bestehende Preise der Standardfilamente werden einmalig zu Typpreisen.
- **Kosten automatisch neu berechnen** nach jeder Änderung an Einstellungen oder Modell (Schalter im Abschnitt Kosten, Standard an): 1,5 s Verzögerung, nie zwei Slice-Aufträge gleichzeitig, fehlgeschlagene Stände werden nicht endlos wiederholt.

## [7.4.0] – 2026-09-28

### Neu
- **Direkt drucken:** „Drucken …“ (Kosten) bzw. „An Drucker senden …“ (Slice-Vorschau) lädt den G-Code einer geslicten Platte auf den Kobra S1 und startet ihn. Dialog mit Zustand des Druckers, Zuordnung Werkzeug → ACE-Slot (Warnung bei leerem Slot oder anderem Material) und Optionen (Bett vermessen, Flusskalibrierung, Zeitraffer). Server: Upload als multipart an die signierte Adresse aus `/info`, Start `print`/`start` im Kanal „slicer“ mit Datei, Größe, MD5 und Slotzuordnung (`/api/anycubic/print`); nur wenn der Drucker frei ist und der G-Code für das verbundene Modell geslict wurde. Protokollfakten aus anycubic-orca-plugin und kobra-connect, eigene Umsetzung.

### Geändert
- Auftragsnummer −1 ist bei LAN-Drucken der Normalfall (auch bei Anycubics Slicer) – der Hinweis dazu entfällt.

### Geprüft
- `tests/lan.py` (47 Prüfungen, Nachbau): Upload mit Token/multipart/Länge, Start im Kanal slicer mit Datei, Größe, MD5, taskid −1, Slotzuordnung und Optionen, zweiter Druck abgelehnt, G-Code für anderes Modell abgelehnt. Im Browser gegen den Nachbau: Slicen, Dialog mit Warnung, Senden, Werkbank zeigt „heizt vor“. **Am echten Drucker noch nicht gedruckt.**

## [7.3.0] – 2026-09-28

### Neu
- **Drucker-Werkbank** (Tab „Drucker“, Kobra S1 mit Werksfirmware im LAN-Modus): Druckauftrag (Fortschritt, Schicht, Zeiten; Pausieren, Fortsetzen, Abbrechen mit Rückfrage), Kamera (HTTP-FLV über den Server, Wiedergabe mit flv.js), Temperaturen mit Vorheiz-Voreinstellungen, drei Lüfter, Licht, Achsen (Fahren, Referenzieren, Motoren aus), ACE (Laden/Zurückziehen je Slot, Nachfüllen, Trocknen), Druckerdaten und Rohdaten.
- **Stehende Verbindung je Drucker** im Server (`PrinterLink`): eine Anmeldung, Abfrage alle 5 s, Befehle mit Bestätigung, neue Anmeldung bei Abbruch, Ende nach 10 min ohne Zugriff. Belegung und Werkbank nutzen sie gemeinsam.
- Befehle werden auf dem Server geprüft und die Nutzdaten dort gebaut: nur freigegebene Befehle, Grenzen (Düse ≤ 300 °C, Bett ≤ 110 °C, Achsweg ≤ 50 mm, Trocknen ≤ 70 °C/24 h), Achsen und Laden während eines Drucks gesperrt, Pause/Abbruch nur mit der Auftragsnummer des laufenden Drucks.

### Geprüft
- `tests/lan.py` (39 Prüfungen, Nachbau): Temperaturen, Lüfter, Licht, Achsen, Grenzen, Sperre während des Drucks, Pause mit Auftragsnummer. Bedientest im Browser gegen den Nachbau. Am echten Kobra S1 (Firmware 2.7.2.7) während eines laufenden Drucks nur gelesen: Auftrag, Temperaturen, Lüfter, Licht, ACE (trocknet) – Befehle nicht am echten Drucker ausgelöst.


## [7.2.0] – 2026-09-28

### Neu
- **Slice-Vorschau** (Kosten → „Slice-Vorschau“): der von OrcaSlicer erzeugte G-Code als Schichtansicht im Tool – je Platte, Schichtregler, „nur diese Schicht“, Farben nach Linienart oder nach Filament (Slotfarben der ACE), Legende zum Ausblenden, G-Code-Download. Der Server hebt die letzten fünf Aufträge auf und liefert je Platte eine kompakte Vorschau (`tools/gcode_preview.py`: nur Druckbahnen, gerade Bahnen zusammengefasst, 16-bit-Koordinaten – z. B. 27,5 MB G-Code → 9,5 MB).

### Geprüft
- `tests/preview.py` (relative/absolute Extrusion, Bögen, Schichten, Werkzeuge). Im Browser mit einem Makerworld-Projekt (4 Platten, 680 000 Bahnen je Platte): Schichten, Filamentfarben, Schrift des Designers in Slot 2 sichtbar.

## [7.1.0] – 2026-09-28

### Neu
- **Kostenkalkulation** (Tab „Einstellungen“ → Kosten): Die 3MF wird auf dem Server exakt mit der OrcaSlicer-Kommandozeile geslict (`/api/slice`, `tools/slicer.py`); daraus Filament je Slot, Spülabfall der ACE, Strom, Verschleiß, optional Aufschlag und MwSt. Preise je Filament und Sätze unter „Preise & Sätze …“; Änderungen rechnen sofort neu, Projektänderungen markieren das Ergebnis als veraltet.
- **Container mit OrcaSlicer 2.4.2** (Ubuntu 24.04, x86_64 und aarch64, ohne Bildschirm) – rund 1,5 GB.

### Behoben
- **Makerworld-Projekte ließen sich nicht slicen** (Kostenkalkulation, Orca-Kommandozeile): „File Version 2.7.1.62 not supported by current cli version 2.4.2“. Die Umstellung setzt jetzt die Dateiversion der eigenen Vorlage und die OrcaSlicer-Angabe; Geometrie, Platten und Farben bleiben.
- **Reinigungsturm auf dem Teil** („gcode path conflicts found between WipeTower and …“): Die Turmposition wird je Platte mit mehreren Farben frei gesucht; notfalls werden die Teile nach vorne links gerückt, sonst ohne Turm (Hinweis). Gilt für neue Exporte und Makerworld-Umstellungen.
- **Farben des Designers erkannt:** Modifikatoren mit eigenem Slot (z. B. Text/Logo) und bemalte Flächen zählen als mehrfarbig (Teileliste: „Farben vom Designer“).
- Fehlermeldungen beim Slicen enthalten Orcas eigentliche Fehlerzeilen; der letzte fehlgeschlagene Auftrag wird zur Fehlersuche aufgehoben (`SLICE_DEBUG_DIR`).
- **3MF: Temperaturbereich je Filament** (`nozzle_temperature_range_low/high`) wird jetzt aus dem Datenblatt geschrieben. Bisher blieb der PLA-Bereich der Vorlage stehen, und Orca verweigerte Mehrfarbdrucke mit ASA/ABS/PETG („nozzle temperatures are incompatible“).
- Export-Dialog markiert auch **Körper**, deren Slot ein anderes Material enthält.
- Orcas Meldung zu unverträglichen Temperaturen (z. B. PLA + ASA) erscheint verständlich auf Deutsch.

### Geprüft
- `tests/slice.py` (Mac-Orca und im Container: 13,18 g, 1 Wechsel, 55 min – gleiche Werte), `tests/costs.js`, `tests/verify-3mf.js` (Temperaturbereich im G-Code). PLA + ASA wird von Orca abgelehnt, ASA + ABS geslict.

## [7.0.0] – 2026-09-28

### Geändert
- **Nur noch Anycubic-Drucker** in der Auswahl (Kobra S1 und die Anycubic-Modelle aus den Orca-Profilen). Snapmaker U1 und die übrigen Hersteller bleiben im Code, sind aber ausgeblendet (`js/config.js`; `index.html?alle-drucker` zeigt alles).

### Neu
- **Kobra S1 mit Werksfirmware (LAN-Modus):** Der Server meldet sich wie Anycubics Slicer am Drucker an (HTTP 18910, MQTT über TLS 9883) und liest die ACE-Belegung. Schreiben lassen sich Einstellungen: Slot-Filament/-Farbe („Auch am Drucker speichern“ in „Belegung eintragen“) und „Automatisch nachfüllen“. Keine Druck-, Bewegungs- oder Heizbefehle; nur Drucker mit privater IP-Adresse. Verbindung wählbar: Automatisch / Werksfirmware / Rinkhals (Moonraker).
- **Container:** `Dockerfile` und `docker-compose.yml` für NAS/Heimserver (`KONFIGURATOR_HOST=0.0.0.0`). Neue Server-API `/api/health`, `/api/anycubic/status`, `/api/anycubic/command`.

### Neu (Einstellungen)
- **Im Tab „Einstellungen“** (linke Spalte): Filament-Slots mit Herkunft (vom Drucker / überschrieben / eigene Angabe) und Farbwechsel & Spülmenge mit Schätzung für das geladene Projekt. Mit eingerichteter Verbindung wird die ACE beim Start einmal gelesen.
- **Profile → Filament-Slots …:** Material und Farbe je Slot. Mit Verbindung aus der ACE gelesen, je Slot **überschreibbar** (bleibt auch nach erneutem Auslesen); ohne Verbindung eigene Angabe. Überschriebene Slots lassen sich bei Werksfirmware in die ACE schreiben. Ersetzt „Belegung eintragen“ im Export-Dialog („Slots bearbeiten“ öffnet denselben Dialog).
- **Profile → Farbwechsel & Spülmenge …:** Spülmenge am Drucker und optional eigene Messwerte (Abfall und Zeit je Wechsel) für Schätzung und Wechselzeit in der 3MF.

### Behoben
- **Drucker-Verbindung ging ohne „Speichern“ verloren:** Ein erfolgreicher Test übernimmt die Verbindung jetzt automatisch. Ohne Verbindung zeigt der Abschnitt „Filament-Slots“ im Tab Einstellungen ein IP-Feld mit „Verbinden“.
- **Am echten Kobra S1 (Firmware 2.7.2.7) geprüft:** ACE mit 4 RFID-Slots wird gelesen. „Geladen“ nur noch laut `loaded_slot` – status 5 bedeutet dort bei allen belegten Slots nur „bereit“. Verbindungsfehler nennen den Grund (abgelehnt / keine Antwort) und werden einmal wiederholt.
- **Mehrfarbig über alle Platten:** Steht dasselbe 3MF-Objekt auf mehreren Platten, gelten Körper-Slots, Slot und Werte jetzt für alle Platzierungen. Bisher übernahm der Export nur die erste Platzierung – Farben, die auf Platte 2 gewählt wurden, gingen verloren.

### Geprüft
- `tests/lan.py`: Handshake, Entschlüsselung, MQTT über TLS mit selbst signiertem Zertifikat, Belegung, Slot schreiben, Nachfüllen, abgelehnte Befehle – gegen einen nachgebauten Kobra S1 (26 Prüfungen), auch im Container. Bedientest im Browser gegen den Nachbau (`python tests/lan.py --serve`). **Noch nicht am echten Drucker geprüft.**

## [6.3.0] – 2026-09-28

### Neu
- **Mehrfarbig – mehrere Farben in einem Teil:** Körper eines Teils (berührende Körper einer STL, Bauteile eines 3MF-Objekts) bekommen je einen eigenen Slot. Kasten „Mehrfarbig“ in der Modellkarte mit Auswahl je Körper, Hervorheben in der Vorschau und „Farben zeigen“. In der 3MF wird jeder Körper ein eigenes Orca-Bauteil mit eigenem Slot; bei Makerworld-3MF wird der Slot je Bauteil in der Originaldatei gesetzt.
- **Dateien zu einem Teil vereinen** (z. B. eine STL je Farbe) und wieder **trennen**.
- Hohlräume (nach innen gerichtete Hüllen) werden ihrem Körper zugeordnet und nicht als eigener Körper gezählt.
- **Farbwechsel und Abfall (Kobra S1):** Der Export-Dialog schätzt Farbwechsel (gleiche Zahl wie OrcaSlicer), Abfall im Schacht und Wechselzeit. Auswahl „Spülmenge am Drucker“ (Empfehlung 1,0 statt Werk 1,5 – rund 30 % weniger Abfall); die 3MF bekommt die passende Wechselzeit (`machine_load_filament_time`) für eine richtige Zeitschätzung in Orca. Die Spülmenge selbst stellt man am Touchscreen ein – die Firmware spült selbst, der Slicer kann die Menge nicht setzen.

### Geprüft
- Mit der OrcaSlicer-CLI: Teil mit zwei Körpern in Slot 1 und 3 – beide Slots im Einsatz, Stiel mit T0, Hut mit T2, geschätzte Farbwechsel = Orca, Wechselzeit im G-Code (`tests/verify-3mf.js`). Wechselzahl zusätzlich an vier Anordnungen mit Orca verglichen (`tests/purge.js`).

## [6.2.0] – 2026-09-27

### Geändert
- **Drucker-Verbindung im Profil-Menü besser erklärt:** deutlich, dass das nur mit Klipper/Moonraker geht (nicht mit Werksfirmware), mit Links zu den nötigen Fremd-Firmwares – Rinkhals beim Kobra S1, die Extended Firmware von paxx12 beim Snapmaker U1. Ohne Moonraker der Hinweis auf "Belegung eintragen" als Alternative. Handbuch und README korrigiert (U1 brauchte bisher fälschlich keine erwähnte Fremd-Firmware).

## [6.1.0] – 2026-09-27

### Geändert
- **3MF-Export deutlich sichtbarer:** eigener Aufruf-Kasten mit Beschreibung und Knopf direkt oben im Datenblatt (bisher nur im Menü versteckt). Im Export-Dialog eine kurze Schritt-für-Schritt-Anleitung (Slot wählen → speichern → in OrcaSlicer über "Projekt öffnen" laden).

## [6.0.0] – 2026-09-27

### Neu
- **Rund 990 Drucker von 63 Herstellern** aus den OrcaSlicer-Profilen: Auswahl „Anderer Drucker …“ mit Suche. Geschwindigkeiten, Beschleunigung und Volumenstrom werden auf das Orca-Profil des Druckers begrenzt; die 3MF enthält dessen Drucker-, Prozess- und Filamentprofile. Herstellerdaten werden erst bei Bedarf geladen.
- Warnung, wenn der Start-G-Code eines Herstellerprofils fest auf eine Temperatur heizt.
- Filamentprofile je Slot bringen ihre Werte in die 3MF mit (auch für die Orca-Kommandozeile).

### Geprüft
- Mit der OrcaSlicer-CLI: je ein Drucker pro Hersteller sowie eine Stichprobe von Mehrkopf-Druckern (Bambu, Prusa XL, IDEX) – Bettmitte, Düsentemperatur, Geschwindigkeit, G-Code-Art, Start-G-Code. `tests/verify-orca-printers.js`.

### Bekannte Einschränkung
- Bei einer kleinen Zahl älterer Anycubic-Profile mit „marlin“-Firmware (z. B. Kobra Max, Kobra Plus) bricht die Orca-Kommandozeile beim Slicen ab; Ursache nicht abschließend geklärt. Betroffen sind eher gleichnamige Modelle mit Klipper-Nachfolgeprofil, das funktioniert.

## [5.8.0] – 2026-09-27

### Neu
- **Online-Version** über GitHub Pages: https://wolfb63-del.github.io/druck-konfigurator/ (ohne Live-Abfrage vom Drucker; „Vom Drucker laden“ erklärt dort, warum).
- Dokumentation: läuft auch unter macOS und Linux (nicht getestet); Start der Live-Abfrage dort mit `python3 tools/serve.py`.
- **Kleine 3D-Vorschau** unter der Modell-Karte: zeigt das gewählte Teil in seiner aktuellen Lage auf dem Bett, Überhänge rot – Auswirkungen von Drehen und Lage-Vorschlag sofort sichtbar, ohne in die 3D-Ansicht zu wechseln.

## [5.7.0] – 2026-09-26

### Neu
- **Objektart „Wasserdicht / Behälter“:** mindestens 4 Wandlinien, 5/6 Deck-/Bodenschichten, +5 °C, Außenwand 30 % langsamer, in der 3MF „Lückenfüllung überall“ und „Vertikale Schalendicke sicherstellen“; Hinweise zu Vasenmodus und Epoxid. Mit der OrcaSlicer-CLI geprüft.

## [5.6.0] – 2026-09-26

### Neu
- **Haftungsausschluss:** beim ersten Start im Tool zu bestätigen (erscheint erneut, wenn er sich inhaltlich ändert), jederzeit über **? → Haftungsausschluss** und die Fußzeile erreichbar; ausführlich in der README.

### Behoben
- Export-Dialog: „unbekannt“ statt abgeschnittenem Slot-Text, kein doppeltes „2 Teile (2 Teile)“.

## [5.5.0] – 2026-09-26

### Geändert
- **Drei Spalten** auf breiten Bildschirmen: Auswahl | Modell (Teile, Lage, Bohrlöcher) | Datenblatt – alle Modell-Einstellungen ohne Scrollen sichtbar. Unter 1240 px steht das Modell unter der Auswahl.

## [5.4.1] – 2026-09-26

### Geändert
- **Rückzug bleibt beim Orca-Standard** (Filament- bzw. Druckerprofil) und wird nicht mehr überschrieben – er hängt von Filament, Temperatur und Extruder ab. Das Datenblatt zeigt „Orca-Standard“ mit dem S1-Testwert als Richtwert. Damit gilt beim U1 wieder dessen eigener Rückzug (z. B. 1,5 mm).
- Export-Dialog: Hinweis über der Slot-Auswahl nennt das gewählte Filament („Wähle den Slot, in dem dein PETG steckt“).

## [5.4.0] – 2026-09-26

### Neu
- **Beschleunigung** in der 3MF, wenn das Datenblatt eine vorgibt (TPU: 800 mm/s² für Wände, Füllung und Flächen; Fahrten und erste Schicht bleiben). Mit der OrcaSlicer-CLI geprüft – die Wände werden tatsächlich höchstens mit diesem Wert gedruckt.

### Geändert
- Slot-Auswahl zeigt den Filamenttyp nur noch, wenn er wirklich bekannt ist (live vom Drucker oder selbst eingetragen). Die Typen aus der Orca-Vorlage werden nicht mehr angezeigt – sie spiegeln nicht wider, was gerade im Drucker steckt.

### Behoben
- Bei vielen Teilen war der untere Teil der linken Spalte (Teileliste, Lage, Bohrlöcher) nicht erreichbar. Die Spalte hat jetzt eine eigene Laufleiste.

## [5.3.0] – 2026-09-26

### Neu
- **Lüfter erste Schicht, Rückzug und Z-Hop** landen jetzt in der 3MF – als Filamentwert je Slot, das Druckerprofil bleibt unverändert. Mit der OrcaSlicer-CLI geprüft, beim Rückzug auch in den tatsächlichen G-Code-Befehlen.

### Hinweis
- Beim Snapmaker U1 ersetzen die Rückzugswerte des Tools (0,6–0,8 mm, aus den Kobra-S1-Tests) die 1,5 mm aus dem U1-Druckerprofil. Bei Fäden am U1 den Rückzug in „Werte anpassen“ erhöhen.

## [5.2.0] – 2026-09-26

### Neu
- **Filament-Belegung von Hand eintragen** (Export-Dialog → „Belegung eintragen“): Typ und Farbe je Slot, bleibt gespeichert. Damit funktionieren Slot-Hinweise, Presets und mehrfarbige Projekte auch mit Originalfirmware, ohne Live-Abfrage.

### Geändert
- Start per Doppelklick auf `index.html` ist der Normalfall; Python wird nur noch für die Live-Abfrage (Rinkhals/Moonraker) gebraucht.

## [5.1.0] – 2026-09-26

### Neu
- **Bohrlöcher verstärken:** Das Tool erkennt runde Löcher (senkrecht und waagerecht) und schlägt sie mit Häkchen vor. Angehakte Löcher bekommen im 3MF einen Orca-Modifikator – Ring von 3 mm mit 100 % Füllung. Mit der OrcaSlicer-CLI geprüft.

### Geändert
- Anleitungen und Datenblatt nennen für beide Drucker OrcaSlicer.

## [5.0.0] – 2026-09-26

Erste veröffentlichte Version. Basis ist der Druck-Konfigurator v4 (eine HTML-Datei), jetzt als Werkzeug mit 3D-Ansicht und direktem Export für OrcaSlicer.

### Neu
- **Oberfläche:** Druckerumschaltung Kobra S1 / Snapmaker U1 im Kopf, Menüs Datei/Profile/Export, Registerkarten Einstellungen und 3D-Ansicht, aufklappbares Datenblatt.
- **3MF-Export für OrcaSlicer:** auf Basis gespeicherter Orca-Vorlagen je Drucker; berechnete Filament-, Prozess- und Stützwerte, Slot wählbar, Liste aller Änderungen. Werte bleiben beim Öffnen in der Orca-Oberfläche erhalten.
- **Filament-Belegung live vom Drucker** über Moonraker (nur lesend), Start über `Konfigurator starten.cmd`.
- **Import:** STL mit mehreren Körpern, mehrere Dateien, ZIP (z. B. Makerworld), 3MF.
- **Mehrere Teile:** Teileliste; Filament, Objektart, Priorität, Support und Slot je Teil; abweichende Werte als Orca-Objekt-Einstellung.
- **Lage auf dem Bett:** Vorschlag der besten Auflagefläche (Stützen auf dem Teil zählen dreifach), Fläche anklicken, 90°-Tasten.
- **Stützen:** alle Stützwerte in der 3MF; Abstand zum Teil = Schichthöhe, PETG +0,05 mm.
- **Makerworld-3MF umstellen:** Bambu-Einstellungen durch das eigene S1-/U1-Profil ersetzen, Platten, Farben und Bemalung behalten, jede Platte auf die Bettmitte.
- **Handbuch** (`HANDBUCH.md`, `docs/Handbuch.pdf`).

### Geprüft
- Gleiche Eingabe → gleiches Ergebnis wie v4 (47.920 Kombinationen, `tests/compare-v4.js`).
- Export gegen die echte OrcaSlicer-Kommandozeile: jeder Wert im G-Code, Slots, Temperaturbefehle, Lage und Höhe auf dem Bett, Stützen je Teil, Makerworld-Projekt auf S1 und U1 (`tests/verify-3mf.js`).
- Bedientest aller Funktionen im Browser (`tests/ui-smoke.js`).

### Bekannte Grenzen
- 3MF-Export nur mit 0,4-mm-Düse.
- U1-Werte sind nicht am U1 gegengetestet.
- Schichthöhe gilt in Orca für die ganze Platte.
