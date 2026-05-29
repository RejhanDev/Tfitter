# Tfitter

Ein Twitter-Klon mit Fokus auf Applikationssicherheit – erstellt im Rahmen des Moduls M183 an der GBS St. Gallen.

## Live-App

**[https://tfitter-production.up.railway.app](https://tfitter-production.up.railway.app)**

## Benutzung

1. **Registrieren** – Account erstellen unter `/register`
2. **Einloggen** – unter `/login`
3. **Tfeet schreiben** – im Feed einen Beitrag verfassen (max. 280 Zeichen)
4. **Liken** – Tfeets anderer Nutzer liken und entliken
5. **Folgen** – Nutzerprofile besuchen und folgen/entfolgen
6. **Profil** – eigene Tfeets und Statistiken einsehen

## Lokale Entwicklung

```bash
# Datenbank und App starten
docker compose up --build

# App läuft auf http://localhost:3000
```

## Dokumentation

Die vollständige Projektdokumentation (Konzept, Tech Stack, OWASP-Sicherheitsmassnahmen) befindet sich unter [`doc/dokumentation.md`](doc/dokumentation.md).
