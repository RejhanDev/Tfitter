# Tfitter

Tfitter ist ein Twitter-Klon, der im Rahmen des Moduls M183 (Applikationssicherheit) an der GBS St. Gallen entwickelt wurde. Nutzer können kurze Beiträge – sogenannte Tfeets – verfassen, andere Nutzer folgen und Beiträge liken.

## Live-App

**[https://tfitter-production.up.railway.app](https://tfitter-production.up.railway.app)**

## So funktioniert Tfitter

### 1. Account erstellen
Gehe auf `/register` und erstelle einen Account mit E-Mail, Benutzername und Passwort. Nach der Registrierung erhältst du eine Bestätigungsmail – erst nach der Verifizierung kannst du dich einloggen.

![Registrierung](screenshots/register.png)

### 2. Einloggen
Melde dich unter `/login` mit deiner E-Mail und deinem Passwort an. Falls du die Zwei-Faktor-Authentifizierung aktiviert hast, wirst du nach einem Code per E-Mail gefragt.

![Login](screenshots/login.png)

### 3. Tfeets schreiben
Im Feed kannst du Beiträge mit bis zu 280 Zeichen verfassen. Eigene Beiträge können jederzeit gelöscht werden.

![Feed](screenshots/feed.png)

### 4. Liken & Folgen
Klicke auf das Herz-Symbol um einen Tfeet zu liken. Besuche ein Nutzerprofil und klicke auf «Folgen» um dessen Beiträge zu abonnieren.

### 5. Profil & Einstellungen
Unter `/profile/[username]` siehst du das öffentliche Profil eines Nutzers. In den Einstellungen kannst du dein Profil bearbeiten, das Passwort ändern und die Zwei-Faktor-Authentifizierung aktivieren.

![Profil](screenshots/profile.png)

## Lokale Entwicklung

```bash
# Datenbank starten
docker compose up -d db

# App starten
npm install
npm run dev

# App läuft auf http://localhost:3000
```

## Dokumentation

Die vollständige Projektdokumentation (Konzept, Tech Stack, OWASP-Sicherheitsmassnahmen) befindet sich unter [`doc/dokumentation.md`](doc/dokumentation.md).
