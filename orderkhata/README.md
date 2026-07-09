# OrderKhata

WhatsApp & Facebook shop order tracker for Bangladesh.

## Features

- Order management (NEW → PACKED → SHIPPED → DELIVERED)
- Payment tracking (bKash, Nagad, COD) with due amounts
- Bengali + English UI
- bKash payment screenshot upload with transaction ID
- WhatsApp message templates (confirm, payment reminder, shipping)
- Public order form per shop (`/s/your-shop-slug`)
- Plan limits (Free: 30 orders/month)
- CSV export
- Rate limiting, optimistic locking, soft deletes
- Health (`/api/health`) and readiness (`/api/ready`) endpoints for load balancers

## Quick start

```bash
cd orderkhata
cp .env.example .env
npm install
npx prisma migrate dev
npm run dev
```

Open http://localhost:3000

## Environment

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | SQLite `file:./dev.db` or Postgres URL for production |
| `JWT_SECRET` | Min 32 characters (required in production) |
| `NODE_ENV` | `development` or `production` |

## Load-balanced deployment

```bash
docker compose up --build
```

This starts:
- 2 Next.js app instances (stateless)
- Nginx load balancer on port 8080
- Health checks route traffic only to healthy instances

For production, use PostgreSQL instead of SQLite:

```
DATABASE_URL=postgresql://user:pass@host:5432/orderkhata
```

Update `prisma/schema.prisma` provider to `postgresql` and run migrations.

## API overview

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/register` | POST | Create account |
| `/api/auth/login` | POST | Sign in |
| `/api/auth/logout` | POST | Sign out |
| `/api/auth/me` | GET | Current user |
| `/api/shop/setup` | POST | Create shop |
| `/api/shop/settings` | PATCH | Update shop |
| `/api/orders` | GET/POST | List/create orders |
| `/api/orders/stats` | GET | Dashboard stats |
| `/api/orders/export` | GET | CSV download |
| `/api/orders/:id` | GET/PATCH/DELETE | Order detail |
| `/api/public/:slug/orders` | GET/POST | Public form |
| `/api/health` | GET | Liveness |
| `/api/ready` | GET | Readiness (DB) |

## Plans (BDT)

- **Free**: ৳0 — 30 orders/month
- **Starter**: ৳499 — 300 orders/month
- **Pro**: ৳999 — unlimited
