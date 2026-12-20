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

## Kostenlose KI (LernPilot-KI)

Wie die Bild-KI bei Tintenheft: Die App fragt eine Supabase-Funktion, die Google Gemini mit dem
Gratis-Kontingent aufruft. Der Schlüssel (Secret `GEMINI_API_KEY`) bleibt geheim in Supabase.
Nur angemeldete Konten dürfen sie benutzen, höchstens 100 Anfragen pro Konto und Tag.

**Einmalig einrichten:** In Supabase „Edge Functions“ → „Deploy a new function“ → „Via Editor“,
Name `lernpilot-ki`, Inhalt von [`supabase/functions/lernpilot-ki/index.ts`](supabase/functions/lernpilot-ki/index.ts)
einfügen und deployen. Danach in den Einstellungen der Funktion „Verify JWT“ ausschalten.
Das Secret `GEMINI_API_KEY` gibt es schon von Tintenheft. Das SQL-Skript muss (erneut) ausgeführt sein.
