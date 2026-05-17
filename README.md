# Smart Leads Dashboard

Full-stack lead CRM with JWT authentication, Drizzle ORM (SQLite), and a React dashboard.

## Quick start

```bash
# From project root
cp .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

- **API:** http://localhost:5000  
- **App:** http://localhost:5173  

## Demo accounts

| Email | Password | Role |
|-------|----------|------|
| admin@smartleads.com | password123 | admin |
| sales@smartleads.com | password123 | user |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start API + Vite client |
| `npm run build` | Build server and client |
| `npm run db:migrate` | Apply Drizzle migrations |
| `npm run db:seed` | Seed users and sample leads |

## Project structure

```
ass/
├── server/          Express API + Drizzle
├── client/          React + Vite frontend
├── PROMPT.md        Assignment spec (reconstructed)
└── .env.example
```

## API overview

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/leads/stats`, `GET|POST /api/leads`, `GET|PUT|DELETE /api/leads/:id`

All lead routes require `Authorization: Bearer <token>`.

See [PROMPT.md](./PROMPT.md) for the full specification.
