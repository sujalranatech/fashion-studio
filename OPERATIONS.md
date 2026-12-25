# Running and maintaining Fashion Studio

The active applications are `frontend` (Next.js storefront and API, port 3000) and `backend` (Vite admin, port 3001). The older `fashion` directory is not used by these applications.

## Local development

Use `frontend/.env.example` as a configuration reference. Keep real settings in `frontend/.env.local`. Run `npm run dev` in each active application for separate local servers. The admin proxies API and image requests to the storefront in that mode. For the shared-domain Vercel setup, run `vercel dev --local` from the repository root and open `/admin/login` for the admin. See [DEPLOYMENT.md](DEPLOYMENT.md) for service routing and environment configuration. Uploaded images persist in MongoDB GridFS and are served from `/uploads/*`. External product image URLs must use HTTPS and a host listed in IMAGE_HOSTS (default: images.unsplash.com).

Admin access requires a real ADMIN user in MongoDB and a server session. Browser local storage does not grant permissions. Public registration always creates CUSTOMER accounts. Existing passwords are upgraded to salted scrypt hashes by `npm run migrate:passwords`; this preserves their current values. Remove or rotate old demo passwords before launch. No endpoint creates a default admin. For the first administrator, run `npm run admin:create` from an interactive terminal and enter an email and a new password. The password prompt is hidden. The command will not overwrite an existing account.

## Verification

From frontend:

- `npm run typecheck`
- `npm run test:unit`
- Start both apps, then `npm run test:integration`. This uses disposable records in the configured database and removes them in a finally block. It verifies authentication, permissions, product validation, paging, authoritative totals, checkout retries, concurrent stock reservations, cancellation and status history.
- `npm run build`

From backend: `npm run build`.

The integration runner uses APP_URL or http://127.0.0.1:3000. It never prints credentials. Do not run integration tests while a production deployment is handling customer traffic; use a staging database for routine CI.

## Payments

Configure STRIPE_SECRET_KEY and a signed webhook at /api/stripe/webhook. Subscribe to checkout.session.completed, checkout.session.async_payment_succeeded, checkout.session.expired and checkout.session.async_payment_failed. Confirm webhook delivery in Stripe's dashboard.

Card checkout stays unavailable until the Stripe key and webhook secret are both configured, and never uses a simulator as a fallback. Orders are marked paid only after the session amount, currency, order reference and payment state match. Cash on Delivery remains unpaid. Checkout retries use one database key and one Stripe idempotency key. Stock reservations and order creation share a MongoDB transaction, so use a replica set such as Atlas.

Set CRON_SECRET, then schedule `npm run reconcile:payments` every 10 minutes. It confirms missed successful payments and expires unpaid open sessions older than 30 minutes, restoring reserved stock. Ambiguous provider failures without a stored session remain reserved for 25 hours. Monitor deferred payments. Cancellation of a paid order does not issue a refund; arrange refunds in Stripe. Late payments on cancelled orders are logged as payment.refund_required and must be reviewed.

Stripe fulfillment reference: https://docs.stripe.com/checkout/fulfillment

## Backups and recovery

Run `npm run backup`. BACKUP_DIRECTORY must be on a restricted, encrypted volume outside the public directory. The script uses a consistent MongoDB snapshot transaction and writes compressed BSON Extended JSON for users, products, orders, store profile, counters and both GridFS image collections. Temporary sessions and login-attempt records are excluded. No external database tool is needed. Backups contain private customer data and password hashes; restrict access, encrypt storage and transfer, and keep an off-machine copy.

Schedule backups using the hosting platform or OS task scheduler and monitor exit codes. Alternatively enable Atlas backups if the cluster tier supports them. Scheduling and Atlas backup settings require deployment/account configuration; this repository alone does not enable them.

Regularly set BACKUP_FILE and RESTORE_DATABASE (for example fashion_restore_test), run `npm run restore:staging`, then verify catalog counts, order totals and user access. The restore command accepts only an empty database with a staging restore name and never overwrites existing records. Recreate indexes before using a restored database. Never restore directly over the live database without a recovery plan. Choose retention according to the store's operational and privacy requirements.

## Logs and health

GET /api/health returns 200 only when MongoDB responds. Route failures produce structured logs with operation, error type and requestId, without dumping request bodies or database credentials. Forward stderr to your hosting provider's log service and alert on repeated failures, webhook failures and payment.refund_required events.

Before launch confirm the estimated tax rate, shipping fees, delivery estimates, return eligibility and contact details with the store owner. Product-specific size measurements and a live email provider must be supplied before promising those services to customers.
