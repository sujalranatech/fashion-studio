# Vercel Services deployment

The proposed service names and public paths in `vercel.json` need owner confirmation before the configuration is pushed or deployed.

## Actual repository layout

| Service | Root | Framework | Public paths |
| --- | --- | --- | --- |
| `admin` | `backend` | Vite | `/admin` and `/admin/*` |
| `frontend` | `frontend` | Next.js | `/api/*`, storefront pages, images, and all remaining paths |

`backend` contains a browser-based admin interface. All authentication, MongoDB, checkout, upload and order APIs are Next.js Route Handlers in `frontend/src/app/api`. Routing `/api` to the Vite service would return the wrong application.

Both services are public in this proposal. The admin's sign-in page and static assets are public; private API operations continue to require a verified administrator session.

## Routing and bindings

The public router selects the admin service for `/admin` and `/admin/*`, preserving the path. The Vercel build writes the admin files under `build/admin`, matching their public `/admin/` asset base. React Router uses that same base for links and deep links. The service checks its filesystem before applying the `/admin/index.html` SPA fallback, so scripts, styles and images keep their correct content types. The admin router accepts the bare `/admin` entry path without a trailing-slash redirect loop.

The admin browser calls same-origin URLs such as `/api/products`. The top-level `/api/*` rewrite sends those requests directly to Next.js. Storefront links use `/` on the shared domain.

The root `images` configuration enables Vercel's native image optimizer for the shared deployment. On Vercel, Next.js generates `/_vercel/image` URLs; local development keeps `/_next/image`. Keep the allowed sizes and remote hosts in the root configuration aligned with the storefront's image configuration. Bundled catalog images, branding, and GridFS uploads are allowed local sources.

There are no server-function-to-service calls in this architecture, so no bindings are declared. A static Vite bundle cannot use a runtime service binding. Do not put internal service URLs or credentials into `VITE_*` variables. If a separate private API is added later, declare its binding on the server-side caller and read that variable only inside runtime functions.

## Local validation

Install each application's dependencies first: `pnpm install` in `frontend`, and `npm ci` in `backend`. Then run from the repository root:

```sh
npx vercel@latest dev --local
```

Use `http://localhost:3000/` for the storefront, `http://localhost:3000/admin/login` for admin sign-in, and `http://localhost:3000/api/health` for the database health check. The local runner starts both services; do not also start a separate Next.js dev server in the same `frontend` directory.

`--local` does not link a Vercel account or deploy a project. Next.js still reads the ignored `frontend/.env.local` file locally. If overriding the public development port, set APP_URL and ADMIN_URL to the new shared origin for that command.

For separate development servers, the existing `frontend` and `backend` dev commands still work. The admin uses its normal root path and local API proxy in that mode.

This Windows workstation's Vercel CLI runs detected both services but could not finish installing builders: the current and preceding CLI releases failed with an EPERM symbolic-link error. That prevents claiming a complete `vercel dev` validation here. Production builds and a separate local shared-origin browser/API smoke test are checked independently; rerun `vercel dev --local` in a supported environment before deployment.

## Vercel project settings

Import the GitHub repository as one Vercel project with the repository root selected, not either application directory. Both applications pin Node.js 24.x. The admin explicitly installs with npm 11.13.0 using npm ci; the storefront explicitly installs with pnpm 12.11.2 so Vercel does not select an older pnpm that cannot parse its lockfile. Vercel reads the per-service framework and build settings from `vercel.json`.

Configure secrets in Vercel's environment settings for each intended deployment environment:

- MONGODB_URI: the existing Atlas database connection string. Permit the deployment runtime to connect to Atlas.
- APP_URL and ADMIN_URL: the same public deployment origin, without `/admin` appended. For previews, avoid pointing a preview's payment return URLs at the production deployment.
- STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET: enable card checkout only after both are configured. The public webhook remains `/api/stripe/webhook`.
- CRON_SECRET: required if an external scheduler calls the payment reconciliation endpoint.
- STORE_TAX_RATE and IMAGE_HOSTS: confirm the existing business settings.
- ENABLE_EXPERIMENTAL_COREPACK=1: use the storefront's pinned pnpm version when installing its dependencies.

Leave VITE_STOREFRONT_URL empty for this shared-domain deployment. It is an optional public build-time URL for other hosting layouts, not a service binding. No binding variables need manual values for this configuration.

## Persistent images and backups

New uploads are stored in the existing MongoDB database with GridFS, in `productImages.files` and `productImages.chunks`. Public URLs remain `/uploads/<filename>`, served by a Next.js runtime route. No writable deployment filesystem is needed. The upload limit is 4 MB to leave room for multipart overhead under Vercel's request-size limit.

The backup and staging-restore scripts include both GridFS collections. Run those operational scripts from an appropriate administration environment; Vercel functions do not provide a persistent local backup directory. Any legacy images that exist only in an ignored local `public/uploads` directory must be re-uploaded before relying on those URLs in production.

## References

- https://vercel.com/docs/services
- https://vercel.com/docs/services/routing
- https://vercel.com/docs/services/bindings
- https://vercel.com/docs/services/config-reference
- https://vercel.com/docs/cli/dev
- https://vercel.com/docs/functions/limitations
