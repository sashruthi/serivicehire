# Smart Leads Dashboard — Project Specification

> Reconstructed from the types contract, build order, and standard assignment requirements.  
> Replace or extend this file if your course provides an official PDF.

## Overview

Build a full-stack **Smart Leads Dashboard** — a lead CRM where authenticated users manage sales leads, view pipeline statistics, and filter/search the lead list.

## Tech stack

| Layer | Technology |
|-------|------------|
| Backend | Node.js, Express, TypeScript |
| ORM | Drizzle ORM |
| Database | SQLite (file-based, zero-config) |
| Auth | JWT (Bearer token), bcrypt password hashing |
| Validation | Zod |
| Frontend | React 19, TypeScript, Vite, React Router |
| API format | JSON envelopes (`ApiResponse`, `PaginatedResponse`) |

## Build order

1. Folder structure (monorepo: `server/` + `client/`)
2. Server auth (register, login, JWT middleware)
3. Leads CRUD + list filters + stats
4. Frontend (login, dashboard, leads management)

## Database schema

### Users

- `id`, `name`, `email` (unique), `passwordHash`, `role` (`admin` | `user`), `createdAt`

### Leads

- `id`, `name`, `email`, `phone`, `company`, `source`
- `status`: `New` | `Contacted` | `Qualified` | `Lost`
- `notes`, `assignedTo` (user id), `createdBy` (user id)
- `createdAt`, `updatedAt`

## Types contract (`server/src/types/index.ts`)

- Drizzle-inferred: `User`, `NewUser`, `Lead`, `NewLead`
- Auth: `JwtPayload`, `AuthRequest`
- API: `ApiResponse<T>`, `PaginatedResponse<T>`
- Leads: `LeadFilters`, `LeadStats`

## API endpoints

### Auth (public unless noted)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register; returns `{ token, user }` |
| POST | `/api/auth/login` | Login; returns `{ token, user }` |
| GET | `/api/auth/me` | Current user (requires JWT) |

### Leads (all require JWT)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/leads/stats` | `LeadStats` counts by status |
| GET | `/api/leads` | Paginated list with filters |
| GET | `/api/leads/:id` | Single lead |
| POST | `/api/leads` | Create lead |
| PUT | `/api/leads/:id` | Update lead |
| DELETE | `/api/leads/:id` | Delete lead |

### Query params for `GET /api/leads`

- `status`, `source`, `search` (name/email/company)
- `sort`: `latest` (default) | `oldest`
- `page`, `limit`

### Response envelope

```json
{
  "success": true,
  "message": "...",
  "data": { }
}
```

Paginated list adds: `total`, `page`, `totalPages`, `limit`.

## Frontend pages

1. **Login** / **Register** — JWT stored in `localStorage`
2. **Dashboard** — stat cards: New, Contacted, Qualified, Lost, Total
3. **Leads** — table, filters, pagination, create/edit modal, delete confirm

## Seed data

- `admin@smartleads.com` / `password123` (admin)
- `sales@smartleads.com` / `password123` (user)
- Sample leads across all statuses

## Environment variables

See `.env.example`: `PORT`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`
