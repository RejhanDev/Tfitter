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

---

## 1. Konzept & App-Idee

Tfitter ist ein Twitter-Klon, auf dem Nutzer kurze Beiträge – sogenannte Tfeets – verfassen, liken und kommentieren können. Nutzer können sich registrieren, ein öffentliches Profil anlegen, anderen Nutzern folgen und deren Beiträge in einem chronologischen Feed verfolgen.

Das Ziel von Tfitter ist nicht ein maximaler Funktionsumfang, sondern die praktische und nachvollziehbare Implementierung von Applikationssicherheit anhand eines realen Projekts. Die App ist öffentlich unter https://tfitter-production.up.railway.app erreichbar und kann mit Familie, Freunden und Kollegen geteilt werden.

---

## 2. Geplante Features

| Feature | Beschreibung |
|---|---|
| Registrierung & Login | Sicheres Konto erstellen und einloggen |
| Tfeets erstellen | Kurze Beiträge verfassen (max. 280 Zeichen) |
| Tfeets löschen | Nur eigene Beiträge löschen |
| Feed | Öffentlicher Feed aller Beiträge, chronologisch |
| Likes | Like-System mit Toggle-Funktion |
| Follow | Nutzern folgen und entfolgen |
| Profil | Öffentliche Profilseiten mit Tfeet-Übersicht |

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
| **Railway** | – | Deployment-Plattform mit integrierter PostgreSQL-Datenbank. Einfaches Deployment via Docker-Container. |

---

## 4. Technische Umsetzung

### 4.1 Deployment

Die App ist auf Railway deployed und unter https://tfitter-production.up.railway.app öffentlich erreichbar. Railway baut die App automatisch aus dem `Dockerfile` und stellt die Umgebungsvariablen (`DATABASE_URL`, `NEXTAUTH_SECRET`) als Secrets bereit.

```
docker compose up --build   # lokale Entwicklung
```

### 4.2 Code-Struktur

```
Tfitter/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── [...nextauth]/route.ts   # NextAuth Handler
│   │   │   └── register/route.ts        # Registrierung
│   │   ├── tweets/
│   │   │   ├── route.ts                 # GET Feed / POST Tweet
│   │   │   └── [id]/route.ts            # DELETE Tweet
│   │   ├── likes/[tweetId]/route.ts     # Like Toggle
│   │   └── users/[id]/
│   │       ├── route.ts                 # Profil GET
│   │       └── follow/route.ts          # Follow Toggle
│   ├── feed/page.tsx                    # Feed-Seite
│   ├── login/page.tsx                   # Login-Seite
│   ├── register/page.tsx                # Registrierungs-Seite
│   └── profile/[username]/page.tsx      # Profilseite
├── lib/
│   ├── auth.ts                          # NextAuth Konfiguration
│   ├── prisma.ts                        # Prisma Client
│   ├── rateLimit.ts                     # Rate Limiter
│   └── validations.ts                   # Zod Schemas
├── middleware.ts                         # Routen-Schutz
├── prisma/schema.prisma                 # Datenbankschema
└── next.config.js                       # Security Headers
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
| **Nur vertrauenswürdige Pakete** | Ausschliesslich weit verbreitete, aktiv gewartete Pakete mit hoher Download-Rate (Next.js, Prisma, NextAuth). |

#### Nachweis der Umsetzung

**Lockfile:** Commit `4f6b649 chore: commit lockfile for supply chain security` zeigt die bewusste Entscheidung, den Lockfile einzuchecken.

**Dependabot:** Auf GitHub sind automatisch generierte Dependency-Update-PRs sichtbar (Commits mit `chore(deps): bump ...`).

**Nur vertrauenswürdige Pakete** – `package.json`:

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

Alle verwendeten Pakete sind bekannte, weitverbreitete Open-Source-Bibliotheken mit aktiver Wartung und regelmässigen Sicherheits-Audits.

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
export default withAuth({ pages: { signIn: '/login' } });

export const config = {
  matcher: [
    '/feed',
    '/profile/:path*',
    '/api/likes/:path*',
    '/api/users/:path*/follow',
  ],
};
```

**`app/api/tweets/[id]/route.ts` – Ownership-Check:**

```typescript
const tweet = await prisma.tweet.findUnique({ where: { id: params.id } });

// Nur der Autor darf löschen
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

Ohne sichere Authentifizierung könnten Passwörter im Klartext gespeichert werden, Angreifer durch Brute-Force Passwörter erraten oder Session-Tokens durch XSS-Angriffe gestohlen werden.

#### Sicherheitsmassnahmen

| Massnahme | Beschreibung |
|---|---|
| **bcrypt mit Kostenfaktor 12** | Passwörter werden gehasht gespeichert. Kostenfaktor 12 macht Brute-Force-Angriffe rechenintensiv. |
| **Passwort-Policy via Zod** | Min. 8 Zeichen, mind. 1 Grossbuchstabe, mind. 1 Zahl. |
| **Rate Limiting auf Login/Register** | Max. 5 Anfragen pro IP pro Minute. Verhindert automatisierte Brute-Force-Angriffe. |
| **httpOnly Cookies mit SameSite=strict** | Session-Token ist für JavaScript nicht lesbar und wird nicht bei Cross-Site-Requests mitgesendet. |
| **JWT-Sessions** | Zustandslose Sessions ohne serverseitigen Session-Speicher. |

#### Nachweis der Umsetzung

**`lib/validations.ts` – Passwort-Policy:**

```typescript
export const registerSchema = z.object({
  password: z
    .string()
    .min(8, 'Min. 8 Zeichen')
    .regex(/[A-Z]/, 'Mind. 1 Grossbuchstabe')
    .regex(/[0-9]/, 'Mind. 1 Zahl'),
});
```

**`app/api/auth/register/route.ts` – bcrypt & Rate Limiting:**

```typescript
// Rate Limiting: max. 5 Anfragen pro IP pro Minute
const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
if (!rateLimit(ip)) {
  return NextResponse.json({ error: 'Zu viele Anfragen' }, { status: 429 });
}

// Passwort-Hashing mit Kostenfaktor 12
const passwordHash = await bcrypt.hash(password, 12);
```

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

**`lib/rateLimit.ts` – Rate Limiter:**

```typescript
export function rateLimit(ip: string, limit = 5, windowMs = 60_000): boolean {
  // Max. 5 Anfragen pro IP pro Minute
  if (entry.count >= limit) return false;
  entry.count++;
  return true;
}
```

---

### 5.4 A03:2021 – Injection

#### Risiko bezogen auf Tfitter

Ohne Schutzmassnahmen könnten Angreifer über Formularfelder SQL-Befehle einschleusen (SQL-Injection) oder schadhaften JavaScript-Code in Tfeets einbetten, der bei anderen Nutzern ausgeführt wird (XSS).

#### Sicherheitsmassnahmen

| Massnahme | Beschreibung |
|---|---|
| **Prisma ORM** | Alle Datenbankzugriffe laufen über Prisma mit parametrisierten Queries. Kein manuelles SQL möglich. |
| **Zod Input-Validierung** | Alle API-Eingaben werden vor der Verarbeitung serverseitig validiert und abgelehnt, wenn sie nicht dem Schema entsprechen. |
| **React HTML-Escaping** | React escaped alle Variablen in JSX automatisch, was XSS-Angriffe über Tfeet-Inhalte verhindert. |
| **Security Headers** | `X-XSS-Protection` und `X-Content-Type-Options` als zusätzliche Schutzschicht im Browser. |

#### Nachweis der Umsetzung

**`lib/validations.ts` – Zod Schema für Tweets:**

```typescript
export const tweetSchema = z.object({
  content: z
    .string()
    .min(1, 'Tfeet darf nicht leer sein')
    .max(280, 'Max. 280 Zeichen'),
});
```

**`app/api/tweets/route.ts` – Validierung vor Datenbankzugriff:**

```typescript
const result = tweetSchema.safeParse(body);
if (!result.success) {
  return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
}

// Erst nach erfolgreicher Validierung in die Datenbank schreiben
const tweet = await prisma.tweet.create({
  data: { content: result.data.content, authorId: session.user.id },
});
```

**`next.config.js` – Security Headers:**

```javascript
{ key: 'X-Content-Type-Options', value: 'nosniff' },
{ key: 'X-Frame-Options', value: 'DENY' },
{ key: 'X-XSS-Protection', value: '1; mode=block' },
```

Prisma verwendet intern parametrisierte Queries. Ein Angriff wie:
```
content: "'; DROP TABLE tweets; --"
```
wird von Prisma als normaler String behandelt und in der Datenbank gespeichert – nie als SQL-Befehl ausgeführt.

---

### 5.5 Gesamtqualität Security

Die Sicherheitsmassnahmen in Tfitter greifen auf mehreren Ebenen ineinander und bilden ein konsistentes Sicherheitskonzept:

```
Anfrage
  │
  ▼
Middleware (A01) ──── Nicht eingeloggt? → Redirect zu /login
  │
  ▼
Rate Limiter (A07) ── Zu viele Anfragen? → 429
  │
  ▼
Zod Validierung (A03:2021) ── Ungültige Daten? → 400
  │
  ▼
Session-Check (A01) ── Kein gültiger Token? → 401
  │
  ▼
Ownership-Check (A01) ── Fremde Ressource? → 403
  │
  ▼
Prisma ORM (A03:2021) ── Parametrisierte Query → Datenbank
```

Die Abhängigkeiten werden durch Dependabot (A03:2025) laufend auf Sicherheitslücken geprüft. Security Headers in `next.config.js` schützen zusätzlich auf Browser-Ebene. Passwort-Hashes gelangen durch konsequentes Prisma-`select` nie in API-Responses.

---

## 6. Teamarbeit & Organisation

### Team

| Name | GitHub |
|---|---|
| Dominick Schustereit de la Rosa | Domi261 |
| Rejhan Kjerimi | rejhankjerimi |

### Aufgabenverteilung

| Bereich | Verantwortlich |
|---|---|
| Projekt-Setup & Template | Dominick |
| Datenbankschema (Prisma) | Rejhan |
| Authentifizierung (NextAuth, bcrypt) | Rejhan |
| API Routes (Tweets, Likes, Follow) | Rejhan |
| Middleware & Zugriffskontrolle | Dominick |
| Rate Limiting | Dominick |
| Security Headers | Dominick |
| Railway Deployment | Rejhan |
| Dokumentation | Dominick |

### Vorgehen

Das Projekt wurde iterativ entwickelt. In der ersten Woche wurden Projekt-Setup und Authentifizierung umgesetzt. In den folgenden Wochen kamen Core Features (Tfeets, Feed, Likes) und Social Features (Follow, Profile) dazu. In der letzten Phase wurde der Fokus auf Security Hardening (Middleware, Rate Limiting, Security Headers) und Deployment auf Railway gelegt.

Die Zusammenarbeit erfolgte über GitHub. Commits beider Teammitglieder sind in der Commit-History des Repositories sichtbar.
