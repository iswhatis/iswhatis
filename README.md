# IsWhatIs

Real local LLM speeds on real hardware. No hype—just what actually runs.

IsWhatIs (`iswhatis.org`) is a sourced benchmark database and instant device matcher for local LLMs under 10B parameters.

## Local development

```bash
npm install
npm run dev
```

Without `POSTGRES_URL` or `DATABASE_URL`, public pages read the 54 verified runs from `src/data/seed-entries.json`. Writes stay in memory for the current process so preview still works.

## Database

```bash
# Requires POSTGRES_URL or DATABASE_URL
npm run db:seed
```

`src/db/init.ts` creates tables if missing and seeds entries with `ON CONFLICT (id) DO NOTHING`.

## Environment

| Variable | Purpose |
| --- | --- |
| `POSTGRES_URL` or `DATABASE_URL` | Postgres connection |
| `ADMIN_TOKEN` | Bearer token for `/api/admin/*` |
| `RESEND_API_KEY` | Optional Resend API key |
| `RESEND_AUDIENCE_ID` | Optional Resend audience for newsletter signups |
| `RESEND_FROM_EMAIL` | Optional from address for inquiry mail |
| `OWNER_EMAIL` | Sponsor inquiry notification |
| `BOT_EMAIL` | Sponsor inquiry notification |

## Admin API

All admin routes require `Authorization: Bearer <ADMIN_TOKEN>`.

- `GET /api/admin/queue`
- `POST /api/admin/approve` `{ id, action: "approve" \| "reject" }`
- `GET /api/admin/stats`
- `GET /api/admin/searches`
- `GET /api/admin/sponsors`
- `POST /api/admin/sponsors`
