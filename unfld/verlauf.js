// Versionsverlauf, neueste zuerst. Der oberste Eintrag ist die App-Version. Dieselbe Nummer gehört in sw.js (CACHE).
"use strict";
const VERLAUF = [
  {v:"0.22.0", d:"2026-12-27", t:["Weiße und helle Teile liegen auf einem dunkleren Hintergrund, auch beim Freistellen", "Beim Einfärben in Weiß bleiben Falten besser sichtbar"]},
  {v:"0.21.0", d:"2026-12-27", t:["Eigene Fotos einfärben", "Beim Hinzufügen weiterer Farben wird dein Foto mit eingefärbt"]},
  {v:"0.20.0", d:"2026-12-27", t:["Gespeicherte Fotos im Teil drehen, Vorder- und Rückseite einzeln"]},
  {v:"0.19.0", d:"2026-12-27", t:["Foto beim Zuschneiden drehen"]},
  {v:"0.18.0", d:"2026-12-27", t:["Foto beim Freistellen vergrößern: mit zwei Fingern oder über Plus und Minus", "Der Radierer arbeitet vergrößert feiner"]},
  {v:"0.17.0", d:"2026-12-27", t:["Neuer Reiter „Wäsche“ mit Waschmaschine, in der deine Teile liegen", "Teile aus dem Schrank in die Wäsche legen und zurück in den Schrank holen", "Shorts für Herren haben ein eigenes Bild, gerade geschnitten bis zum Knie"]},
  {v:"0.16.0", d:"2026-12-27", t:["Der Pack-Assistent beachtet deine Tragezahlen und packt genug Teile ein", "Er sagt, was du vor der Reise oder unterwegs waschen musst"]},
  {v:"0.15.0", d:"2026-12-27", t:["Tragen bis zur Wäsche je Kleidungsart einstellen: gilt für alle Teile dieser Art, im Profil unter „Wäsche“", "Einzelne Teile dürfen weiter eine eigene Zahl haben"]},
  {v:"0.14.0", d:"2026-12-27", t:["Vorder- und Rückseite: zweites Foto je Teil, im Teil umschaltbar", "Im Inserat werden beide Bilder gespeichert und geteilt"]},
  {v:"0.13.0", d:"2026-12-27", t:["35 statt 15 Farben, zum Beispiel Anthrazit, Creme, Oliv, Petrol, Bordeaux und Senf", "Beim Wischen wählen: Alles, Damen oder Herren. Im Profil änderbar", "Die Suche findet auch Farbfamilien: „blau“ zeigt Navy, Denim und Petrol"]},
  {v:"0.12.0", d:"2026-12-27", t:["Art und Farbe eines Fotos lassen sich suchen: einfach lostippen, zum Beispiel „Pulli“ oder „blau“", "Die Stärke steht jetzt über den Hintergrundfarben. Die Farben bleiben in einer Zeile zum Wischen"]},
  {v:"0.11.0", d:"2026-12-27", t:["Radierer für Fotos: Reste einfach wegwischen, Größe einstellbar", "Rückgängig-Pfeil beim Freistellen, Schritt für Schritt"]},
  {v:"0.10.0", d:"2026-12-27", t:["Fotos zuschneiden: Rahmen eng um dein Teil ziehen", "Hintergrundfarben wählen: im Foto auf alles tippen, was noch weg soll. Jede Farbe lässt sich zurückholen", "Kleine Reste vom Hintergrund verschwinden von selbst"]},
  {v:"0.9.0", d:"2026-12-27", t:["Tragen bis zur Wäsche: ein T-Shirt 1-mal, ein Pulli 4-mal, eine Jeans 6-mal. Die Zahl lässt sich bei jedem Teil ändern", "Teile in der Wäsche werden nicht mehr vorgeschlagen. Mit „Gewaschen“ hängen sie wieder im Schrank", "Die Wochenplanung zählt mit und sagt, was bis dahin gewaschen sein muss"]},
  {v:"0.8.0", d:"2026-12-26", t:["Suche im Schrank nach Art, Farbe, Name oder Marke", "Teile wachsen aus dem Schrank in ihre Detailansicht und zurück", "Im Kreislauf nach links wischen: Verkaufen oder Behalten", "Federnde Schalter", "Der graue Knopf bei „Weitere Farben“ sagt, was noch fehlt"]},
  {v:"0.7.0", d:"2026-12-22", t:["Beim Wischen lassen sich alle 15 Farben wählen", "Jedes Teil lässt sich in weiteren Farben oder doppelt hinzufügen"]},
  {v:"0.6.0", d:"2026-12-22", t:["Schrank als Datei sichern und auf jedem Gerät wieder laden"]},
  {v:"0.5.0", d:"2026-12-22", t:["Version und Verlauf stehen unten auf jeder Seite", "Die App aktualisiert sich von selbst, sobald es eine neue Version gibt"]},
  {v:"0.4.1", d:"2026-12-22", t:["Bildquellen öffnen sich auch ohne Netz", "Keine Fehlerseite mehr, wenn die Verbindung abbricht"]},
  {v:"0.4.0", d:"2026-12-22", t:["Termine aus deinem Kalender bestimmen den Anlass", "Inserate mit fertigem Bild zum Speichern und Teilen", "Ton beim Scannen eines Produktpasses"]},
  {v:"0.3.1", d:"2026-12-22", t:["Die Markierung in der unteren Leiste gleitet ruhiger"]},
  {v:"0.3.0", d:"2026-12-22", t:["Echte Fotos statt gezeichneter Kleider"]},
  {v:"0.2.0", d:"2026-12-22", t:["Fenster lassen sich nach unten wegziehen", "Zurück-Geste, Rückgängig und Halten zum Löschen", "Weichere Bewegungen in der ganzen App"]},
  {v:"0.1.1", d:"2026-12-22", t:["Der untere Button ist auf Android wieder sichtbar"]},
  {v:"0.1.0", d:"2026-12-22", t:["Erster Prototyp mit Wischen, Produktpass, Outfits, Packliste und Inserat"]}
];
