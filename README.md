# LernPilot

Lern-App zur Vorbereitung auf Klassenarbeiten. Live: https://splansch.github.io/LernPilot/

## Konten mit Einmal-Codes

Wie bei Tintenheft: Jede Person meldet sich mit Name und Code an, jeder Code gilt nur auf einem Gerät.
Die Codes liegen im Supabase-Projekt von Tintenheft (eigene Tabellen `lp_codes` und `lp_settings`).

**Einmalig einrichten:** In Supabase „SQL Editor“ → „New query“ öffnen, den Inhalt von
[`supabase/lernpilot.sql`](supabase/lernpilot.sql) einfügen, in der letzten Zeile `DEIN-ADMIN-CODE`
durch deinen Admin-Code ersetzen und „Run“ drücken.

Danach in LernPilot mit deinem Namen und dem Admin-Code anmelden. Unter „Codes verwalten“ erstellst
du Codes für andere, siehst ihre Aktivität und kannst einen Code für ein neues Gerät freigeben.

## Auf dem iPad als App

Seite in Safari öffnen → Teilen → „Zum Home-Bildschirm“. LernPilot startet dann mit eigenem Icon
im Vollbild und funktioniert auch ohne Internet (KI-Funktionen brauchen Internet).
