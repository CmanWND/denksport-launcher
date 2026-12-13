# DenkSpiel – Game Launcher

Eine statische, mobiloptimierte Spielesammlung als installierbare PWA.

## GitHub Pages
Repository → Settings → Pages → Deploy from a branch → Branch `main` → Folder `/(root)` → Save. Nach dem Deployment: https://cmanwnd.github.io/denksport-launcher/

## Android installieren
Seite in Chrome öffnen → Menü ⋮ → „App installieren“ oder „Zum Startbildschirm hinzufügen“.

## Lokal testen
Im Projektordner einen lokalen Webserver starten, z. B. `python -m http.server 8000`, dann http://localhost:8000 öffnen. ES-Module funktionieren nicht zuverlässig über `file://`.

## Neues Spiel ergänzen
1. Neue Datei `games/mein-spiel.js` erstellen.
2. Ein Spielobjekt exportieren mit `id`, `title`, `category`, `icon`, `tint`, `description` und `mount(root, context)`.
3. In `games/registry.js` importieren und dem `games`-Array hinzufügen.
4. Datei in `sw.js` zur `FILES`-Liste ergänzen und den Cache-Namen erhöhen.

`context.finish(score)` meldet eine beendete Runde. Der Launcher speichert Runden und Bestwerte lokal im Browser.
