# Real-Life-Quest – Dschungel-Café (Prototyp 1)

Alltags-Papierkram als Ladenspiel. Aufgaben (Rechnungen, Briefe, Fristen) kommen als
Kunden ans Verkaufsfenster des Dschungel-Cafés und stellen sich in eine Warteschlange.

## Spielregeln

- **Neuer Kunde** = neue Aufgabe (Titel, Art, Frist, Aufwand, optional Betrag und Notiz).
- **Warteschlange**: vorn steht der dringendste Kunde (früheste Frist). Von Hand
  vorgezogene Kunden kommen zuerst.
- **Geduld**: je näher die Frist, desto ungeduldiger der Kunde. Ohne Frist bleibt er entspannt.
- **Bedienen** = erledigt. Es gibt Münzen je nach Aufwand (5 / 10 / 20) plus Trinkgeld
  je nach Stimmung (entspannt +50 %, wartet +30 %, ungeduldig +10 %, überfällig −50 %).
- **Wegschicken** = auf später verschieben. Der Kunde geht in den Dschungel und stellt
  sich zur gewählten Zeit von selbst wieder an.
- **📷 Foto**: Brief oder Rechnung abfotografieren. Danach sensible Daten mit dem Finger
  schwärzen (IBAN, BIC und Kundennummern werden automatisch vorgeschlagen). Die Texterkennung
  läuft auf dem Handy und füllt Titel, Art, Frist und Betrag vor. Gespeichert wird nur das
  geschwärzte Bild, und nur nicht geschwärzter Text wird ausgewertet.
- **Kasse**: Münzen, heute bediente Kunden, Serie (Tage in Folge mit mindestens einem bedienten Kunden).

Alle Daten bleiben lokal auf dem Gerät (IndexedDB). Es gibt keinen Server und kein Konto.

## Entwickeln

```bash
npm install
npm run dev      # Entwicklungsserver
npm run build    # Produktions-Build nach dist/
```

## Aufbau

```
src/
  domain/   Spielregeln und Datenmodell (keine Abhängigkeit zu UI oder Speicher)
  data/     Lokale Datenbank (Dexie/IndexedDB) und alle Änderungen an Aufgaben
  theme/    Themen: Figuren, Bestellungen, Texte, Farben. Neues Thema = neue Datei
  photo/    Foto: Laden, Schwärzen-Editor, Texterkennung (Tesseract, lokal)
  sources/  Schnittstelle für spätere Quellen (E-Mail, Kalender)
  ui/       Bildschirme und Komponenten (React)
```

Die Dateien der Texterkennung werden bei `npm run dev`/`npm run build` aus `node_modules`
nach `public/ocr/` kopiert (`scripts/copy-ocr-assets.mjs`).

## Geplant

- **KI-Erkennung (Variante B)**: das geschwärzte Foto wird von Claude ausgewertet (bessere Titel/Fristen).
- **E-Mail-Anbindung**: Mails mit Rechnungen/Fristen werden automatisch zu Kunden.
  Beides braucht einen kleinen eigenen Server.

## Veröffentlichung

Bei jedem Push auf `main` baut GitHub Actions die App und veröffentlicht sie auf
GitHub Pages (`.github/workflows/deploy.yml`). Einmalig im Repository einstellen:
**Settings → Pages → Source: GitHub Actions**.

Auf dem Handy die Seite öffnen und „Zum Home-Bildschirm hinzufügen“ wählen.

## Später: Android/iOS

Die App lässt sich mit [Capacitor](https://capacitorjs.com) ohne Umbau des Codes verpacken:

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap init "Real-Life-Quest" de.reallifequest.app --web-dir dist
npm run build && npx cap add android && npx cap add ios
```

Dann sind auch echte Erinnerungen möglich, wenn ein Kunde aus dem Dschungel zurückkommt
(`@capacitor/local-notifications`).
