# Postfach verbinden (E-Mails als Kunden)

Real-Life-Quest läuft komplett auf dem Handy – es gibt **keinen eigenen Server**.
Deshalb gilt für E-Mails:

| Weg | Status | Kosten | Server nötig? |
| --- | --- | --- | --- |
| E-Mail-Text einfügen | ✅ fertig | 0 € | nein |
| `.eml`-Datei einwerfen | ✅ fertig | 0 € | nein |
| Android: aus der Mail-App „Teilen“ | ✅ fertig (installierte App) | 0 € | nein |
| **Gmail verbinden** | ✅ vorbereitet – braucht einmalig eine Client-ID | 0 € | nein |
| Outlook / Hotmail (Microsoft Graph) | 🔜 möglich ohne Server, noch nicht gebaut | 0 € | nein |
| GMX, Web.de, T-Online (nur IMAP) | ⛔ geht nur mit Server | Server-Kosten | **ja** |

## So funktioniert die Gmail-Verbindung

1. Man tippt im 📬 Briefkasten auf **„Mit Google verbinden“**.
2. Google öffnet sein eigenes Anmeldefenster. Die App bekommt einen Zugangsschlüssel mit
   **nur Leserecht** (`gmail.readonly`), gültig ca. 1 Stunde, **nur im Arbeitsspeicher** – er wird nie gespeichert.
3. Die App fragt Gmail direkt vom Handy aus nach passenden Mails
   (Rechnung, Abo, Vertrag, Mahnung, Beitrag, Lastschrift, Kündigung, Bescheid, Frist …,
   ohne Werbung und soziale Netzwerke) seit dem letzten Nachsehen.
4. Jede Mail wird auf dem Handy ausgewertet (Betrag, Frist, Absender, Kurzfassung) und als Kunde angelegt.
   Bereits geholte Mails kommen nicht doppelt.
5. **Jede Woche am Post-Tag** (in ⚙️ wählbar) steht der 📬 Postbote am Fenster und fragt: „Soll ich nachsehen?“

Warum fragt der Postbote, statt still im Hintergrund zu suchen?
Eine Web-App darf auf dem iPhone nicht im Hintergrund laufen, und Google verlangt für die Anmeldung
einen Tipp des Nutzers. Ein echter Hintergrund-Abruf ginge nur mit Server.

## Einmalige Einrichtung (kostenlos)

1. <https://console.cloud.google.com> öffnen → **Neues Projekt** (z. B. „Real-Life-Quest“). Keine Kreditkarte nötig.
2. **APIs & Dienste → Bibliothek → „Gmail API“ → Aktivieren.**
3. **OAuth-Zustimmungsbildschirm**: Nutzertyp **Extern**, App-Name, eigene E-Mail als Support-Adresse.
   Bereich `…/auth/gmail.readonly` hinzufügen. Status bleibt **„Test“** → unter **Testnutzer** die eigene Gmail-Adresse eintragen.
4. **Anmeldedaten → Anmeldedaten erstellen → OAuth-Client-ID → Webanwendung.**
   Bei **Autorisierte JavaScript-Quellen** eintragen:
   - `https://ffn4kp7z7v-ai.github.io`
   - zum Testen am Rechner zusätzlich `http://localhost:5173`
5. Die **Client-ID** kopieren (endet auf `.apps.googleusercontent.com`). Sie ist kein Geheimnis.
6. Eintragen – eine der beiden Möglichkeiten:
   - **Nur auf dem eigenen Handy:** 📬 Briefkasten → „⚙️ Einrichtung für Gmail“ → Client-ID einfügen → Speichern.
   - **Für alle Nutzer der App:** GitHub → Repo → *Settings → Secrets and variables → Actions → Variables* →
     neue Variable `GOOGLE_CLIENT_ID` mit der Client-ID. Beim nächsten Deploy ist die Verbindung für alle freigeschaltet.

## Grenzen im Test-Modus

- Im Status „Test“ dürfen sich **bis zu 100 eingetragene Testnutzer** verbinden. Google zeigt dabei den Hinweis
  „Google hat diese App nicht überprüft“ → *Weiter*. Für dich und ein paar Testpersonen reicht das.
- Die Zustimmung läuft im Test-Modus nach einigen Tagen ab – dann fragt Google beim nächsten Nachsehen einfach erneut.
- Für eine **öffentliche Veröffentlichung** müsste Google die App prüfen. Weil `gmail.readonly` ein „eingeschränkter Bereich“
  ist, gehört dazu eine kostenpflichtige Sicherheitsprüfung. Das ist erst nötig, wenn mehr als 100 Leute die App nutzen sollen.

## Datenschutz

- Mails gehen direkt von Google auf das Handy – über keinen fremden Server.
- Gespeichert wird nur der daraus gemachte Kunde (Titel, Betrag, Frist, Kurzfassung, Absender) in der Browser-Datenbank auf dem Handy.
- „Trennen“ im Briefkasten löscht die Verbindung; zusätzlich kann man den Zugriff unter
  <https://myaccount.google.com/permissions> jederzeit widerrufen.

## Später (ohne Server möglich)

- **Outlook/Hotmail:** gleiches Prinzip mit Microsoft Graph (`Mail.Read`) und einer kostenlosen App-Registrierung in Microsoft Entra.
- Für GMX/Web.de/T-Online bliebe nur IMAP – das kann ein Browser nicht, dafür wäre ein Server nötig.
