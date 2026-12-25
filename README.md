# Fashion Studio

Fashion storefront and admin panel backed by MongoDB.

## Applications

| Directory | Application | Local URL |
| --- | --- | --- |
| `frontend` | Next.js storefront and API | http://localhost:3000 |
| `backend` | React/Vite admin panel | http://localhost:3001 |

The admin uses the API served by the storefront. Start both applications for local development.

## Setup

Use Node.js 22 or later. Install the storefront dependencies with pnpm and the admin dependencies with npm, using their committed lockfiles.

1. Copy `frontend/.env.example` to `frontend/.env.local` and configure MongoDB. Use a replica set, such as Atlas, for transactional inventory updates.
2. In `frontend`, run `pnpm install` and `pnpm dev`.
3. In `backend`, run `npm ci` and `npm run dev`.
4. From an interactive terminal in `frontend`, run `npm run admin:create` to create the first administrator. The password prompt is hidden. There is no default administrator account.

Optional admin configuration is documented in `backend/.env.example`.

For the proposed shared-domain Vercel Services setup, see [DEPLOYMENT.md](DEPLOYMENT.md). Run `vercel dev --local` from the repository root to start both services together, with the storefront at `/` and the admin at `/admin/login`. The public API remains in the Next.js service at `/api/*`.

## Features

- Responsive storefront and admin panel with Fashion Studio branding.
- Server sessions, salted password hashes, and administrator checks on private APIs.
- Searchable, paginated products, orders, and customers.
- Product validation, image upload previews, stock quantities, and availability controls.
- Server-calculated checkout totals, idempotent order creation, and transactional stock reservations.
- Cash on Delivery and Stripe checkout, with signed payment verification and status history.
- Database-backed store contact details, shipping information, and a sizing guide.
- Health checks, snapshot backups, guarded staging restores, and payment reconciliation scripts.

Card checkout stays unavailable until the Stripe key and webhook secret are configured. Store contact details and business policies must be completed before launch.

## Checks

In `frontend`:

```sh
npm run typecheck
npm run test:unit
npm run build
```

With the storefront running against a staging database, run `npm run test:integration`. It creates disposable records and removes them afterward. Do not use a live customer database for routine CI tests.

In `backend`, run `npm run build`.

See [OPERATIONS.md](OPERATIONS.md) for production configuration, payment webhooks, backups, recovery, and scheduled jobs. Credentials, uploaded files, database snapshots, and local order data are excluded from this repository.
