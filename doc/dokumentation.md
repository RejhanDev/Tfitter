# Tfitter – Projektdokumentation

**Modul:** M183 – Applikationssicherheit implementieren  
**Schule:** GBS St. Gallen  
**Team:** Dominick Schustereit de la Rosa, Rejhan Kjerimi  
**Datum:** Mai 2026  
**GitHub:** https://github.com/RejhanDev/Tfitter  
**Live-App:** https://tfitter-production.up.railway.app

---

## Inhaltsverzeichnis

1. [Konzept & App-Idee](#1-konzept--app-idee)
2. [Geplante Features](#2-geplante-features)
3. [Tech Stack](#3-tech-stack)
4. [Technische Umsetzung](#4-technische-umsetzung)
5. [Applikationssicherheit](#5-applikationssicherheit)
   - [A03:2025 – Software Supply Chain Failures](#51-a032025--software-supply-chain-failures)
   - [A01:2025 – Broken Access Control](#52-a012025--broken-access-control)
   - [A07:2021 – Identification and Authentication Failures](#53-a072021--identification-and-authentication-failures)
   - [A03:2021 – Injection](#54-a032021--injection)
   - [Gesamtqualität Security](#55-gesamtqualität-security)
6. [Teamarbeit & Organisation](#6-teamarbeit--organisation)
7. [Quellen](#7-quellen)

---

## 1. Konzept & App-Idee

Tfitter ist ein Twitter-Klon, auf dem Nutzer kurze Beiträge – sogenannte Tfeets – verfassen, liken und einem öffentlichen Feed folgen können. Nutzer können sich registrieren, ein öffentliches Profil anlegen, anderen Nutzern folgen und deren Beiträge in einem chronologischen Feed verfolgen.

Das Ziel von Tfitter ist nicht ein maximaler Funktionsumfang, sondern die praktische und nachvollziehbare Implementierung von Applikationssicherheit anhand eines realen Projekts. Die App ist öffentlich unter https://tfitter-production.up.railway.app erreichbar.

![Landing Page](screenshots/landingpage.png)

---

## 2. Geplante Features

| Feature | Beschreibung |
|---|---|
| Registrierung & Login | Sicheres Konto erstellen und einloggen |
| E-Mail-Verifizierung | Konto erst nach Bestätigung der E-Mail nutzbar |
| Zwei-Faktor-Authentifizierung | Optionale 2FA via E-Mail-Code |
| Passwort zurücksetzen | Sicherer Reset-Link per E-Mail |
| Tfeets erstellen | Kurze Beiträge verfassen (max. 280 Zeichen) |
| Tfeets löschen | Nur eigene Beiträge löschen |
| Feed | Öffentlicher Feed aller Beiträge, chronologisch |
| Likes | Like-System mit Toggle-Funktion |
| Follow | Nutzern folgen und entfolgen |
| Profil | Öffentliche Profilseiten mit Tfeet-Übersicht |
| Einstellungen | Profil, Passwort und E-Mail ändern |

---

## 3. Tech Stack

| Technologie | Version | Begründung |
|---|---|---|
| **Next.js** | 14 | Full-Stack-Framework mit App Router; vereint Frontend und Backend via API Routes in einem Projekt. Kein separater Backend-Server nötig. |
| **TypeScript** | 5 | Typsicherheit reduziert Laufzeitfehler und macht den Code nachvollziehbarer. |
| **PostgreSQL** | 16 | Relationale Datenbank mit ACID-Konformität für strukturierte Datenhaltung von Nutzern, Tfeets, Likes und Follows. |
| **Prisma ORM** | 5 | Typsicherer Datenbankzugang; verhindert SQL-Injection durch parametrisierte Queries automatisch. Kein manuelles SQL nötig. |
| **NextAuth.js** | 4 | Session-Management mit sicheren httpOnly-Cookies. Bewährte Bibliothek mit aktiver Wartung. |
| **bcryptjs** | 2 | Industriestandard für sicheres Passwort-Hashing mit konfigurierbarem Kostenfaktor. |
| **Zod** | 3 | Serverseitige Input-Validierung aller API-Requests; fängt ungültige Eingaben vor dem Datenbankzugriff ab. |
| **Resend + React Email** | – | Transaktionale E-Mails für Verifizierung, Passwort-Reset und 2FA-Codes. |
| **Railway** | – | Deployment-Plattform mit integrierter PostgreSQL-Datenbank. Einfaches Deployment via Docker-Container. |

---

## 4. Technische Umsetzung

### 4.1 Deployment

Die App ist auf Railway deployed und unter https://tfitter-production.up.railway.app öffentlich erreichbar. Railway baut die App automatisch aus dem `Dockerfile` bei jedem Push auf `main` und stellt die Umgebungsvariablen (`DATABASE_URL`, `NEXTAUTH_SECRET`, `RESEND_API_KEY`) als Secrets bereit. Die `docker-compose.yml` wird von Railway nicht verwendet.

---

### 4.2 Lokale Entwicklung

> **Hinweis:** Die App lässt sich zwar technisch aufsetzen, ist aber lokal **nicht vollständig nutzbar**. Alle zentralen Flows – Registrierung (E-Mail-Verifizierung), Passwort-Reset und Zwei-Faktor-Authentifizierung – sind auf den Versand echter E-Mails via Resend angewiesen. Resend funktioniert nur mit einem gültigen API-Key und einer verifizierten Absender-Domain; lokal schlägt der E-Mail-Versand fehl, weshalb z. B. kein Account aktiviert werden kann. Die produktive Instanz unter https://tfitter-production.up.railway.app ist voll funktionsfähig.

#### Voraussetzungen

| Tool | Zweck |
|---|---|
| **Node.js** (v18+) | App lokal ausführen |
| **Docker** | PostgreSQL-Datenbank lokal betreiben |

#### Erste Einrichtung

**1. Repository klonen**

```bash
git clone https://github.com/RejhanDev/Tfitter.git
cd Tfitter
```

**2. `.env` erstellen**

```bash
cp .env.example .env
```

Die `.env` ausfüllen:

```env
DATABASE_URL=postgresql://tfitter:tfitter@localhost:5432/tfitter
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=        # beliebiger zufälliger String, z.B. mit: openssl rand -base64 32
RESEND_API_KEY=         # Pflichtfeld – ohne gültigen Key schlägt der E-Mail-Versand fehl (siehe Hinweis oben)
EMAIL_FROM=noreply@tfitter.local
```

> Die `.env`-Datei ist in `.gitignore` eingetragen und wird nie ins Repository committed.

**3. Dependencies installieren**

```bash
npm install
```

**4. Datenbank starten**

```bash
docker compose up -d db
```

Nur der `db`-Service (PostgreSQL) wird gestartet — nicht die App. Die App wird direkt lokal ausgeführt, weil so Hot-Reload funktioniert und Code-Änderungen sofort sichtbar sind, ohne das Docker-Image neu bauen zu müssen.

**5. Datenbank-Schema einrichten**

```bash
npx prisma migrate deploy
```

Dieser Schritt wird nur beim ersten Mal (oder nach neuen Migrationen) benötigt.

**6. App starten**

```bash
npm run dev
```

Die App läuft anschliessend unter http://localhost:3000.

#### Warum nur die DB in Docker?

Die `docker-compose.yml` definiert zwei Services: `db` (PostgreSQL) und `app` (Next.js). Für die lokale Entwicklung wird nur `db` via Docker gestartet; die App läuft direkt mit `npm run dev`.

| Ansatz | Vorteil | Nachteil |
|---|---|---|
| Nur `db` in Docker, App lokal | Hot-Reload, schnelle Iteration | `DATABASE_URL` muss `localhost` statt `db` verwenden |
| Alles in Docker (`docker compose up`) | Exakt wie Produktion | Kein Hot-Reload, Image muss bei jeder Änderung neu gebaut werden |

> Wenn alles in Docker läuft, kommunizieren die Container über das interne Docker-Netzwerk — dort heisst der Datenbank-Host `db`. Von ausserhalb Docker (z.B. `npm run dev`) muss stattdessen `localhost` verwendet werden.

Der `app`-Service in der `docker-compose.yml` bleibt dennoch sinnvoll: Er erlaubt es, den Produktions-Build lokal vollständig zu testen, bevor ein Push auf `main` erfolgt.

---

### 4.3 Code-Struktur

```
Tfitter/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── [...nextauth]/route.ts         # NextAuth Handler
│   │   │   ├── register/route.ts              # Registrierung
│   │   │   ├── verify-email/route.ts          # E-Mail bestätigen
│   │   │   ├── resend-verification/route.ts
│   │   │   ├── request-password-reset/route.ts
│   │   │   ├── reset-password/route.ts
│   │   │   ├── change-password/route.ts
│   │   │   ├── request-email-change/route.ts
│   │   │   ├── confirm-email-change/route.ts
│   │   │   └── 2fa/
│   │   │       ├── send/route.ts              # 2FA-Code senden (Aktivierung)
│   │   │       ├── send-login-code/route.ts   # 2FA-Code senden (Login)
│   │   │       ├── enable/route.ts            # 2FA aktivieren
│   │   │       └── disable/route.ts           # 2FA deaktivieren
│   │   ├── tweets/
│   │   │   ├── route.ts                       # GET Feed / POST Tweet
│   │   │   └── [id]/route.ts                  # DELETE Tweet
│   │   ├── likes/[tweetId]/route.ts           # Like Toggle
│   │   └── users/[id]/
│   │       ├── route.ts                       # Profil GET / PATCH
│   │       └── follow/route.ts               # Follow Toggle
│   ├── check-your-email/page.tsx
│   ├── feed/
│   │   ├── FeedClient.tsx
│   │   └── page.tsx
│   ├── forgot-password/page.tsx
│   ├── login/page.tsx
│   ├── page.tsx                               # Landing Page
│   ├── layout.tsx
│   ├── globals.css
│   ├── Providers.tsx
│   ├── profile/[username]/
│   │   ├── FollowButton.tsx
│   │   └── page.tsx
│   ├── register/page.tsx
│   ├── reset-password/page.tsx
│   ├── settings/
│   │   ├── account/page.tsx
│   │   ├── security/
│   │   │   ├── ChangeEmailForm.tsx
│   │   │   ├── ChangePasswordForm.tsx
│   │   │   ├── TwoFactorForm.tsx
│   │   │   └── page.tsx
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── SettingsSidebar.tsx
│   └── verify-email/page.tsx
├── components/
│   └── PasswordStrengthMeter.tsx              # Passwort-Stärke-Anzeige
├── emails/
│   ├── _base.tsx
│   ├── EmailChangeConfirm.tsx
│   ├── PasswordChanged.tsx
│   ├── ResetPassword.tsx
│   ├── TwoFactorCode.tsx
│   └── VerifyEmail.tsx
├── hooks/
│   └── usePasswordStrength.ts
├── lib/
│   ├── auth.ts                                # NextAuth Konfiguration
│   ├── email.ts
│   ├── env.ts
│   ├── password.ts                            # Passwort-Policy + HIBP-Check
│   ├── prisma.ts
│   ├── rateLimit.ts                           # Rate Limiter
│   ├── resend.ts
│   ├── tokens.ts                              # Token-Verwaltung (2FA, Reset)
│   └── validations.ts                         # Zod Schemas
├── middleware.ts                              # Routen-Schutz + Nonce-CSP
├── prisma/schema.prisma                       # Datenbankschema
├── next.config.js                            # Security Headers
└── Dockerfile
```

---

## 5. Applikationssicherheit

### 5.1 A03:2025 – Software Supply Chain Failures

#### Risiko bezogen auf Tfitter

Tfitter verwendet zahlreiche externe Pakete (Next.js, Prisma, NextAuth, bcryptjs, Zod). Jede dieser Abhängigkeiten könnte durch einen kompromittierten Maintainer oder eine schadhafte Version manipuliert werden. Ein Angreifer könnte über eine manipulierte Paketversion Schadcode einschleusen, der beim Build oder zur Laufzeit ausgeführt wird.

#### Sicherheitsmassnahmen

| Massnahme | Beschreibung |
|---|---|
| **`package-lock.json` committen** | Fixiert exakte Versionen aller Abhängigkeiten. Verhindert, dass beim Build eine neuere, möglicherweise kompromittierte Version gezogen wird. |
| **Dependabot aktiviert** | GitHub erstellt automatisch Pull Requests für bekannte Sicherheitslücken in Abhängigkeiten. |
| **`npm audit` in CI** | Bei jedem Push auf `main` wird automatisch ein Security-Audit aller Abhängigkeiten ausgeführt. Bei kritischen Lücken schlägt die Pipeline fehl. |
| **Nur vertrauenswürdige Pakete** | Ausschliesslich weit verbreitete, aktiv gewartete Pakete mit hoher Download-Rate (Next.js, Prisma, NextAuth). |

#### Nachweis der Umsetzung

**`.github/dependabot.yml` – Dependabot Konfiguration:**

```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
```

**`.github/workflows/ci.yml` – npm audit in CI:**

```yaml
jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm audit --audit-level=critical
```

![GitHub Actions mit CI und Dependabot](screenshots/actions.png)

**`package.json` – nur vertrauenswürdige Pakete:**

```json
"dependencies": {
  "@prisma/client": "^5.22.0",
  "bcryptjs": "^2.4.3",
  "next": "^14.2.15",
  "next-auth": "4.24.11",
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "zod": "^3.23.8"
}
```

---

### 5.2 A01:2025 – Broken Access Control

#### Risiko bezogen auf Tfitter

Ohne korrekte Zugriffskontrolle könnte ein nicht eingeloggter Nutzer auf geschützte Seiten zugreifen, ein Nutzer die Tfeets eines anderen löschen oder das Passwort-Hash eines Nutzers über die API abrufen.

#### Sicherheitsmassnahmen

| Massnahme | Beschreibung |
|---|---|
| **Zentraler Routen-Schutz via Middleware** | Alle geschützten Routen werden serverseitig durch NextAuth-Middleware abgesichert. |
| **Ownership-Check beim Löschen** | Vor jedem Tweet-Delete wird serverseitig geprüft, ob der anfragende Nutzer der Autor ist. |
| **Kein `passwordHash` in API-Responses** | Der Passwort-Hash wird in keiner API-Response zurückgegeben. |
| **Self-Follow-Prevention** | Nutzer können sich nicht selbst folgen. |

#### Nachweis der Umsetzung

**`middleware.ts` – zentraler Routen-Schutz:**

```typescript
function requiresAuth(pathname: string): boolean {
  if (pathname === '/feed') return true;
  if (pathname.startsWith('/profile')) return true;
  if (pathname.startsWith('/settings')) return true;
  if (pathname.startsWith('/api/likes/')) return true;
  if (pathname.startsWith('/api/users/') && pathname.endsWith('/follow')) return true;
  if (pathname.startsWith('/api/tweets')) return true;
  return false;
}
```

**`app/api/tweets/[id]/route.ts` – Ownership-Check:**

```typescript
const tweet = await prisma.tweet.findUnique({ where: { id: params.id } });
if (!tweet) {
  return NextResponse.json({ error: 'Tweet nicht gefunden' }, { status: 404 });
}

if (tweet.authorId !== session.user.id) {
  return NextResponse.json({ error: 'Kein Zugriff' }, { status: 403 });
}
```

**`app/api/users/[id]/route.ts` – kein `passwordHash` in Response:**

```typescript
const user = await prisma.user.findUnique({
  where: { id: params.id },
  select: {
    id: true,
    username: true,
    displayName: true,
    bio: true,
    createdAt: true,
    _count: { select: { tweets: true, followers: true, following: true } },
    // passwordHash ist NICHT im select
  },
});
```

**`app/api/users/[id]/follow/route.ts` – Self-Follow-Prevention:**

```typescript
if (followerId === followingId) {
  return NextResponse.json(
    { error: 'Kann sich nicht selbst folgen' },
    { status: 400 }
  );
}
```

---

### 5.3 A07:2021 – Identification and Authentication Failures

#### Risiko bezogen auf Tfitter

Ohne sichere Authentifizierung könnten Passwörter im Klartext gespeichert werden, Angreifer durch Brute-Force Passwörter erraten, kompromittierte Passwörter aus bekannten Datenlecks verwendet werden, oder Session-Tokens gestohlen werden.

#### Sicherheitsmassnahmen

| Massnahme | Beschreibung |
|---|---|
| **bcrypt mit Kostenfaktor 12** | Passwörter werden gehasht gespeichert. Kostenfaktor 12 macht Brute-Force-Angriffe rechenintensiv. |
| **Starke Passwort-Policy** | Min. 10 Zeichen, mind. 1 Grossbuchstabe, 1 Kleinbuchstabe, 1 Zahl, 1 Sonderzeichen. |
| **Passwort-Stärke-Anzeige** | Visueller Stärke-Indikator zeigt dem Nutzer live die Sicherheit seines Passworts. |
| **HIBP Pwned Password Check** | Passwort wird via k-Anonymity gegen die HaveIBeenPwned-Datenbank geprüft. Kompromittierte Passwörter werden blockiert. |
| **E-Mail-Verifizierung** | Nach der Registrierung muss die E-Mail bestätigt werden. Login ist erst danach möglich. |
| **Zwei-Faktor-Authentifizierung (2FA)** | Optionale 2FA via E-Mail-OTP. Codes werden gehasht gespeichert und laufen nach 10 Minuten ab. |
| **Rate Limiting auf Login** | Max. 10 Versuche pro E-Mail-Adresse pro Minute. Verhindert Brute-Force-Angriffe. |
| **Rate Limiting auf Register** | Max. 5 Anfragen pro IP pro Minute. Verhindert automatisierte Massenregistrierungen. |
| **Rate Limiting auf Tweets** | Max. 5 Tfeets pro Nutzer pro Minute. Verhindert Spam. |
| **httpOnly Cookies mit SameSite=strict** | Session-Token ist für JavaScript nicht lesbar und wird nicht bei Cross-Site-Requests mitgesendet. |

#### Nachweis der Umsetzung

**`lib/password.ts` – Passwort-Policy und HIBP-Check:**

```typescript
export const PASSWORD_MIN_LENGTH = 10;

export function evaluatePassword(password: string): PasswordChecks {
  return {
    minLength: password.length >= PASSWORD_MIN_LENGTH,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasDigit: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };
}

/** k-anonymity: nur die ersten 5 Zeichen des SHA-1-Hashes verlassen den Server */
export async function isPasswordPwned(password: string): Promise<boolean> {
  try {
    const hash = createHash('sha1').update(password).digest('hex').toUpperCase();
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);

    const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: { 'Add-Padding': 'true' },
      signal: AbortSignal.timeout(5_000),
      cache: 'no-store',
    });

    if (!res.ok) return false; // fail open – nie blockieren wenn API nicht erreichbar

    const text = await res.text();
    return text.split('\n').some((line) => line.split(':')[0].trim() === suffix);
  } catch {
    return false;
  }
}
```

![Registrierung mit Passwort-Stärke-Anzeige](screenshots/regristrierung.png)

![HIBP-Fehlermeldung bei kompromittiertem Passwort](screenshots/hibp-error.png)

**`lib/auth.ts` – Rate Limiting auf Login:**

```typescript
if (!rateLimit(`login:${credentials.email}`, 10, 60_000)) {
  throw new Error('RATE_LIMITED');
}
```

![Rate Limiting beim Login](screenshots/login_rate_limit.png)

**2FA-Login Flow:**

```typescript
if (user.twoFactorEnabled) {
  if (!credentials.twoFactorCode) throw new Error('2FA_REQUIRED');
  const codeValid = await verifyTwoFactorCode(user.id, credentials.twoFactorCode);
  if (!codeValid) throw new Error('2FA_INVALID');
}
```

![2FA Code-Eingabe beim Login](screenshots/2fa-lgoin.png)

![2FA in den Security-Einstellungen](screenshots/2fa-settings.png)

**`lib/auth.ts` – sichere Session-Cookies:**

```typescript
cookies: {
  sessionToken: {
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
    },
  },
},
```

---

### 5.4 A03:2021 – Injection

#### Risiko bezogen auf Tfitter

Ohne Schutzmassnahmen könnten Angreifer über Formularfelder SQL-Befehle einschleusen (SQL-Injection) oder schadhaften JavaScript-Code in Tfeets einbetten, der bei anderen Nutzern ausgeführt wird (XSS).

#### Sicherheitsmassnahmen

| Massnahme | Beschreibung |
|---|---|
| **Prisma ORM** | Alle Datenbankzugriffe laufen über Prisma mit parametrisierten Queries. Kein manuelles SQL möglich. |
| **Zod Input-Validierung** | Alle API-Eingaben werden vor der Verarbeitung serverseitig validiert. |
| **React HTML-Escaping** | React escaped alle Variablen in JSX automatisch — die primäre XSS-Verteidigung. |
| **Nonce-basierte CSP** | Pro Request wird ein einzigartiger Nonce generiert. Nur Scripts mit diesem Nonce dürfen ausgeführt werden. Inline-Scripts ohne Nonce und externe Script-URLs werden blockiert. |
| **Weitere Security Headers** | `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, `X-XSS-Protection`, `Referrer-Policy`, `Permissions-Policy`. |

#### Nachweis der Umsetzung

**`middleware.ts` – Nonce-CSP pro Request:**

```typescript
function generateNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Buffer.from(bytes).toString('base64');
}

function buildCSP(nonce: string): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    `style-src 'self' 'nonce-${nonce}'`,
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self' https://api.pwnedpasswords.com",
  ].join('; ');
}
```

Mit dieser Nonce-CSP sind die klassischen XSS-Angriffsvektoren blockiert:

| Angriffsvektor | Ohne CSP | Mit Nonce-CSP |
|---|---|---|
| Inline-Script-Injection (`<script>alert(1)</script>`) | ❌ möglich | ✅ blockiert |
| Externe Script-URL (`<script src="https://evil.com/xss.js">`) | ❌ möglich | ✅ blockiert |
| DOM-XSS im eigenen Code | ❌ möglich | ❌ nicht durch CSP abgedeckt |

> **Hinweis:** CSP ist eine Defense-in-Depth-Massnahme. DOM-XSS im eigenen Code wird primär durch Reacts automatisches HTML-Escaping verhindert. CSP ist die zweite Verteidigungslinie, falls diese erste versagt.

**`lib/validations.ts` – Zod Schema für Tweets:**

```typescript
export const tweetSchema = z.object({
  content: z
    .string()
    .min(1, 'Tfeet darf nicht leer sein')
    .max(280, 'Max. 280 Zeichen'),
});
```

Prisma verhindert SQL-Injection durch parametrisierte Queries. Ein Angriff wie:
```
content: "'; DROP TABLE tweets; --"
```
wird als normaler String gespeichert — nie als SQL-Befehl ausgeführt.

![Security Headers im Browser](screenshots/csp.png)

---

### 5.5 Gesamtqualität Security

Die Sicherheitsmassnahmen in Tfitter greifen auf mehreren Ebenen ineinander:

```
Anfrage
  │
  ▼
Nonce-CSP (A03:2021) ──── Browser blockiert Scripts ohne Nonce
  │
  ▼
Middleware (A01) ──────── Nicht eingeloggt? → Redirect zu /login
  │
  ▼
Rate Limiter (A07) ─────── Zu viele Anfragen? → 429
  │
  ▼
Zod Validierung (A03:2021) Ungültige Daten? → 400
  │
  ▼
Session-Check (A01) ────── Kein gültiger Token? → 401
  │
  ▼
2FA-Check (A07) ─────────── Code fehlt/ungültig? → Fehler
  │
  ▼
Ownership-Check (A01) ──── Fremde Ressource? → 403
  │
  ▼
Prisma ORM (A03:2021) ──── Parametrisierte Query → Datenbank
```

**Dependabot** (A03:2025) prüft Abhängigkeiten wöchentlich, **`npm audit`** läuft automatisch in der CI. Passwörter werden mit **bcrypt** (Kostenfaktor 12) gehasht und gegen die **HaveIBeenPwned-Datenbank** geprüft. Session-Tokens sind durch **httpOnly-Cookies** vor JavaScript-Zugriff geschützt.

![Profil-Seite](screenshots/profil.png)

---

## 6. Teamarbeit & Organisation

### Team

| Name | GitHub |
|---|---|
| Dominick Schustereit de la Rosa | Domi261 |
| Rejhan Kjerimi | RejhanDev |

### Aufgabenverteilung

| Bereich | Verantwortlich |
|---|---|
| Projekt-Setup & Template | Dominick |
| Datenbankschema (Prisma) | Rejhan |
| Authentifizierung (NextAuth, bcrypt) | Rejhan |
| E-Mail-System (Resend, React Email) | Rejhan |
| E-Mail-Verifizierung & Passwort-Reset | Rejhan |
| Zwei-Faktor-Authentifizierung (2FA) | Rejhan |
| Nonce-basierte CSP in Middleware | Rejhan |
| API Routes (Tweets, Likes, Follow) | Rejhan |
| Middleware & Zugriffskontrolle | Dominick |
| Rate Limiting (Login, Register, Tweets) | Dominick |
| HIBP Pwned Password Check | Dominick |
| Passwort-Policy & Stärke-Anzeige | Dominick |
| Security Headers | Dominick |
| CI/CD Pipeline & Dependabot | Dominick |
| Railway Deployment | Rejhan |
| Dokumentation | Dominick |

### Vorgehen

Das Projekt wurde iterativ in mehreren Entwicklungsphasen umgesetzt. Nachfolgend ist der Verlauf der Entwicklung anhand der tatsächlichen Commit-History beschrieben.

---

#### Woche 1 – KW 19 (04.05. – 10.05.2026): Projektsetup & Datenbankschema

In der ersten Woche wurde das Fundament des Projekts gelegt. Das GitHub-Repository wurde erstellt und das Next.js-Projekt aufgesetzt. Prisma ORM wurde eingerichtet und das initiale Datenbankschema mit den Modellen `User`, `Tweet`, `Like` und `Follow` definiert. Ausserdem wurde der `package-lock.json` direkt von Beginn an committed, um die Abhängigkeiten für die Supply Chain Security zu fixieren.

| Datum | Commit | Beschreibung |
|---|---|---|
| 04.05.2026 | `2d67258` | Initial commit – GitHub-Repository erstellt |
| 07.05.2026 | `06f0d38` | Initial setup – Next.js-Projektstruktur aufgebaut |
| 08.05.2026 | `4f6b649` | `package-lock.json` committed (Supply Chain Security) |
| 08.05.2026 | `f359be6` | Prisma-Setup mit initialem Schema und Konfigurationsdateien |

---

#### Woche 2–3 – KW 20–21 (11.05. – 24.05.2026): Konzept- und Planungsphase

In diesen zwei Wochen fanden keine Commits statt. Die Zeit wurde für die konzeptionelle Planung des Projekts genutzt: Definition der zu implementierenden OWASP-Kategorien, Festlegung des Tech Stacks, Aufgabenverteilung im Team und Planung der Sicherheitsmassnahmen.

---

#### Woche 4 – KW 22 (25.05. – 28.05.2026): Core Backend, Authentifizierung & Deployment

Ab dem 27. Mai begann die intensive Entwicklungsphase. In kurzer Zeit wurde das gesamte Backend-Grundgerüst umgesetzt: NextAuth.js für Session-Management, bcrypt für Passwort-Hashing, alle API Routes für Tweets, Likes und Follow sowie der erste Deployment-Versuch auf Railway mit Docker.

| Datum | Commit | Beschreibung |
|---|---|---|
| 27.05.2026 | `94af111` | Initial commit des funktionsfähigen App-Grundgerüsts |
| 27.05.2026 | `b0b614f` | Main-Branch für Push vorbereitet |
| 27.05.2026 | `80c07f1` | Backend-Fehler behoben |
| 27.05.2026 | `88d7f6f` | Weitere Backend-Probleme behoben |
| 27.05.2026 | `96f14be` | Railway-Deployment-Konfiguration ergänzt |
| 27.05.2026 | `da69be0` | `Dockerfile` für Railway-Deployment erstellt |
| 28.05.2026 | `35ea363` | Railway-Deployment-Absturz behoben |

---

#### Woche 5 – KW 22/23 (29.05. – 30.05.2026): E-Mail-System, Frontend & Passwort-Reset

Am 29. und 30. Mai wurde das E-Mail-System mit Resend und React Email aufgebaut, inklusive typisierter E-Mail-Templates für Verifizierung, Passwort-Reset und 2FA-Codes. Gleichzeitig wurden das Frontend-Design überarbeitet, Bugs bei Like- und Follow-Buttons mit optimistischen UI-Updates behoben und die Passwort-Reset-Funktion mit vollständigem Flow (Forgot Password → Reset Link → Neues Passwort) implementiert. Mehrere Railway-Deployment-Fixes (ARG-Deklarationen im Dockerfile, Prisma-Konfigurationsfix) wurden über Pull Requests eingespielt.

| Datum | Commit | Beschreibung |
|---|---|---|
| 29.05.2026 | `d3d35d0` | Frontend-Design überarbeitet |
| 29.05.2026 | `e581789` | Like-Button-Bug + optimistische Updates behoben |
| 29.05.2026 | `4d8bb14` | Follow-Button-Bug + optimistische Updates behoben |
| 29.05.2026 | `3e0abd1` | E-Mail-System mit Resend + React Email Templates implementiert |
| 29.05.2026 | `c910c77` | Env-Var-Validierung beim Start + Resend-Client extrahiert |
| 29.05.2026 | `5a877ec` | `.env.example` für Build-Zeit-Env-Vars ergänzt |
| 29.05.2026 | `33b745b` | `prisma.config.ts` entfernt (inkompatibel mit Prisma v5) |
| 29.05.2026 | `3e438c9` | `ARG`-Deklarationen im Dockerfile für Env-Vars vor `next build` ergänzt |
| 30.05.2026 | `ae3726a` | Forgot-Password-Seite + Reset-Link beim Login implementiert |
| 30.05.2026 | `0312827` | E-Mail-Existenzprüfung vor dem Versand des Reset-Links |
| 30.05.2026 | `9e16296` | Resend-Fehler im Passwort-Reset-Flow sichtbar gemacht |
| 30.05.2026 | `51a3ea8` | E-Mail-Templates für Resend SDK v6 zu HTML vorgerendert |

---

#### Woche 6 – KW 23 (31.05.2026): Security Hardening, 2FA, CSP & Dokumentation

Der letzte Entwicklungstag war der intensivste: Alle wesentlichen Sicherheitsmassnahmen wurden implementiert und verfeinert. E-Mail-Verifizierung beim Signup, die komplette Settings-Seite (Account + Security), Zwei-Faktor-Authentifizierung via E-Mail-OTP, Rate Limiting auf Login und Tweets, die CI/CD-Pipeline mit `npm audit` und Dependabot, sowie die Content Security Policy – zunächst mit `unsafe-inline`, dann schrittweise zu einer vollständig nonce-basierten CSP verschärft. Authentifizierungsprüfungen für Settings- und Tweet-Routes wurden verbessert, hartcodierte Secrets aus der Docker-Konfiguration entfernt, die lokale Entwicklungsdokumentation ergänzt und die Codestruktur final refaktoriert. Abschliessend wurden das README, die Dokumentation und alle Screenshots finalisiert.

| Datum | Commit | Beschreibung |
|---|---|---|
| 31.05.2026 | `39da2b1` | E-Mail-Verifizierung beim Signup implementiert |
| 31.05.2026 | `e02129c` | Settings-Seite mit Account- und Security-Tabs erstellt |
| 31.05.2026 | `266baa2` | Profil-Bearbeitung in Account-Settings |
| 31.05.2026 | `c01eb37` | Passwort-Änderungsformular in Security-Settings |
| 31.05.2026 | `b764b10` | E-Mail-Änderungsformular in Security-Settings |
| 31.05.2026 | `a4a62ef` | Zwei-Faktor-Authentifizierung (2FA) via E-Mail-OTP implementiert |
| 31.05.2026 | `38a5bfe` | 2FA-Bugs behoben |
| 31.05.2026 | `6466cb7` | Dependabot + CI-Workflow für Supply Chain Security ergänzt |
| 31.05.2026 | `0e16e96` | CI auf Main-Branch beschränkt |
| 31.05.2026 | `12ecd04` | Audit-Level auf `critical` gesenkt |
| 31.05.2026 | `1ec4a3a` | Rate Limiting auf Login und Tweet-POST implementiert (A07:2021) |
| 31.05.2026 | `b8c89c8` | Tweet-Rate-Limit auf 5 pro Minute gesenkt |
| 31.05.2026 | `562f993` | Content-Security-Policy-Header hinzugefügt (A03:2021) |
| 31.05.2026 | `fd93324` | HIBP-API in CSP erlaubt + Fetch-Cache für Pwned-Check deaktiviert |
| 31.05.2026 | `0623c91` | CSP von `unsafe-inline`/`unsafe-eval` auf Nonce-basiert verschärft |
| 31.05.2026 | `3aae67a` | CSP um `style-src` Nonce ergänzt + `Strict-Transport-Security`-Header |
| 31.05.2026 | `6609f11` | Eigenes SVG-Logo auf allen Seiten eingesetzt |
| 31.05.2026 | `9734251` | Screenshots für README erstellt |
| 31.05.2026 | `d06160b` | Dokumentation und README mit Screenshots, Quellen und korrekter Struktur aktualisiert |
| 31.05.2026 | `3eb6f28` | Codestruktur refaktoriert und UI überarbeitet |
| 31.05.2026 | `a60af73` | CSP-Code-Snippet in Docs an tatsächlichen Nonce-Style-Src angepasst |
| 31.05.2026 | `66a9639` | Wochenplan aktualisiert |
| 31.05.2026 | `c91f847` | Authentifizierungsprüfungen für Settings- und Tweet-Routes verbessert, Dokumentation aktualisiert |
| 31.05.2026 | `57e4f95` | Hartcodierte Secrets aus `docker-compose` entfernt |
| 31.05.2026 | `2c1203d` | Lokale Entwicklungsanleitung (Abschnitt 4.2) ergänzt |
| 31.05.2026 | `b6ddc4d` | Dokumentation für lokale Tests aktualisiert |
| 31.05.2026 | `3a36549` | Refactor der Codestruktur zurückgesetzt (Revert) |
| 31.05.2026 | `c422a60` | Refactor und UI-Überarbeitung erneut eingespielt (Reapply) |
| 31.05.2026 | `950fb95` | Root-Layout auf dynamisches Rendering für CSP-Nonce-Injection umgestellt |
| 31.05.2026 | *(ausstehend)* | **Final Commit** – Rejhan Kerimi |

---

Die Zusammenarbeit erfolgte über GitHub mit Feature-Branches und Pull Requests. Commits beider Teammitglieder sind in der Commit-History sichtbar.

---

## 7. Quellen

| Quelle | Link |
|---|---|
| OWASP Top 10 (2021) | https://owasp.org/www-project-top-ten/ |
| OWASP A01 – Broken Access Control | https://owasp.org/Top10/A01_2021-Broken_Access_Control/ |
| OWASP A03 – Injection | https://owasp.org/Top10/A03_2021-Injection/ |
| OWASP A07 – Authentication Failures | https://owasp.org/Top10/A07_2021-Identification_and_Authentication_Failures/ |
| OWASP A03:2025 – Software Supply Chain | https://owasp.org/www-project-top-ten/ |
| HaveIBeenPwned API | https://haveibeenpwned.com/API/v3 |
| Next.js Security Headers | https://nextjs.org/docs/app/building-your-application/configuring/content-security-policy |
| NextAuth.js Dokumentation | https://next-auth.js.org/ |
| Prisma ORM Dokumentation | https://www.prisma.io/docs |
| bcrypt Dokumentation | https://www.npmjs.com/package/bcryptjs |
