# DenkSpiel Cloud einrichten (Supabase)

Die Community-Funktionen benötigen ein eigenes Supabase-Projekt. Die bestehende GitHub-Pages-App bleibt kostenlos statisch gehostet.

## 1. Supabase-Projekt anlegen
1. Auf https://supabase.com einloggen und ein neues Projekt erstellen.
2. Projektname z. B. `denkspiel-community` wählen und ein sicheres Datenbankpasswort festlegen.
3. Warten, bis das Projekt bereit ist.

## 2. Datenbank vorbereiten
1. Im Supabase-Projekt den **SQL Editor** öffnen.
2. Die Datei `supabase-schema.sql` aus diesem Repository vollständig kopieren.
3. Als neue SQL-Abfrage einfügen und ausführen.
4. Unter **Authentication → Providers → Email** die E-Mail-Anmeldung aktiviert lassen. Für den ersten Test kann die E-Mail-Bestätigung ausgeschaltet werden; vor öffentlichem Start sollte sie aktiviert sein.

## 3. Öffentliche Browser-Zugangsdaten eintragen
1. In Supabase zu **Project Settings → API** (bzw. **API Keys**) wechseln.
2. Projekt-URL und den öffentlichen **anon / publishable key** kopieren.
3. In GitHub die Datei `supabase.js` öffnen und nur diese beiden Platzhalter ersetzen:
   - `https://DEIN-PROJEKT.supabase.co` durch die Project URL
   - `DEIN_SUPABASE_ANON_KEY` durch den öffentlichen anon/publishable key

**Wichtig:** Niemals den `service_role`- oder Secret-Key in diese Browser-Datei eintragen. Der öffentliche Schlüssel ist für die Verwendung im Browser gedacht; der Datenbankzugriff wird durch Row Level Security begrenzt.

## 4. Anmeldung testen
1. DenkSpiel öffnen: https://cmanwnd.github.io/denksport-launcher/?v=7
2. E-Mail, Passwort (mindestens 6 Zeichen) und gewünschten Spielernamen eingeben.
3. **Konto erstellen** wählen. Falls E-Mail-Bestätigung aktiv ist, zuerst den Link in der E-Mail öffnen und anschließend anmelden.
4. Danach sollten Kontostatus und Bestenliste erscheinen.

## Datenübernahme und Synchronisierung
- Beim ersten Konto-Login werden die vorhandenen lokalen Gesamtpunkte, XP und gespielten Runden einmalig in dieses Konto übernommen.
- Neue abgeschlossene Runden werden als einzelne Ereignisse synchronisiert. Noch nicht übertragene Runden bleiben lokal in einer Warteschlange und werden beim nächsten Login nachgesendet.
- Auf einem weiteren Gerät mit demselben Konto werden die Cloud-Gesamtwerte geladen.
- Lokale Bestwerte je Spiel, Abzeichen und Tageschallenge-Historie werden derzeit weiterhin lokal verwaltet. Die globale Bestenliste zeigt Gesamtpunkte und Level.
- Die Bestenliste ist für alle Besucher lesbar. Das ist eine Freizeit-Bestenliste, kein manipulationssicheres Turniersystem: Browserbasierte Spiele können Scores nicht vollständig vor Manipulation schützen.
