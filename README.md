# TogetherWe — Server

API for **TogetherWe**, a Social Development Events Platform where users can
create, join, and track community service events in their local area.

Built with Express, MongoDB, and BetterAuth (email/password + Google/GitHub
social login, JWT-protected private APIs).

## Run locally

```bash
npm install
cp .env.example .env   # fill in your own values
npm run dev
```

## Environment variables

See `.env.example`. In short: `MONGODB_URI`, `DB_NAME`,
`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (this server's public URL),
`FRONTEND_URL` (client origin for CORS), and Google and/or GitHub OAuth
credentials. Register the callback URL
`<BETTER_AUTH_URL>/api/auth/callback/google` (or `/github`) with the provider.

## Authentication

- Email/password registration requires at least 6 characters with an
  uppercase and a lowercase letter (enforced server-side).
- Private event APIs are protected with JWT validation. After login, the
  client gets a token (`authClient.token()` or `GET /api/auth/token`) and
  sends it on private requests:

```http
Authorization: Bearer <token>
```

## API

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/api/events/upcoming` | Public | All future events, sorted by date |
| GET | `/api/events/recent` | Public | 6 nearest upcoming events |
| GET | `/api/events/:id` | Public | Event details |
| POST | `/api/events` | JWT | Create an event (future date only) |
| POST | `/api/events/:id/join` | JWT | Join an event (no duplicates) |
| GET | `/api/events/joined` | JWT | Events the user joined, sorted by date |
| GET | `/api/events/manage` | JWT | Events the user created |
| PATCH | `/api/events/:id` | JWT, owner only | Update own event |
| DELETE | `/api/events/:id` | JWT, owner only | Delete own event |
| ALL | `/api/auth/*` | — | BetterAuth endpoints |
