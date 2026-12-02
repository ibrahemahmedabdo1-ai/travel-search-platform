# Wayfare — Travel Search Platform
Standalone travel metasearch for **travel.otpprovider.com**.
## Stack
- Next.js App Router + TypeScript
- Vercel hosting
- Neon PostgreSQL
- Affiliate comparison model: compare offers, then complete booking with the travel provider.
## Local development
1. Copy `.env.example` to `.env.local`.
2. Set `DATABASE_URL` to the dedicated Neon `travel_search` database.
3. Run `npm install` then `npm run dev`.
## Health check
`GET /api/health` tests the server-side Neon connection without returning credentials.
## Live inventory
Homepage cards are explicitly illustrative sample inspiration, not live prices or availability. Connect approved affiliate APIs/feeds before showing bookable offers. Never fabricate inventory.
## Database
Initial schema is in `db/schema.sql`. Review and apply it only after confirming the production database target.

## Search and affiliate routes
- `POST /api/search` validates and saves a user search, then returns only non-expired offers marked available in `offer_cache`.
- `GET /api/search?sessionId=<uuid>` retrieves the verified cached offers for a saved search.
- `GET /api/partners` returns the configured affiliate directory and distinguishes affiliate-link readiness from live search API readiness.
- `GET /api/partners/<slug>/go` records an attributed click (without storing raw IP addresses) and redirects through the original Travelpayouts short link.
- Apply `db/migrations/002_expand_search_categories.sql` to an existing database. Provider-specific search credentials and approvals are still required before live supplier inventory can be fetched.

## Provider connections

Provider readiness is exposed at `GET /api/providers` and is checked on the server. Secret values are never returned to the browser.

Configure these Vercel Production + Preview + Development environment variables when credentials are available:

- `TRAVELPAYOUTS_API_TOKEN` — Travelpayouts account API token (Profile → API token).
- `HOTELBEDS_API_KEY` and `HOTELBEDS_API_SECRET` — Hotelbeds evaluation credentials. Use the test environment until certified.
- `HOTELBEDS_ENV` — optional; use `test` for evaluation and `production` only after approval.
- `NUITEE_API_KEY` — Nuitée Connect sandbox key; use a production key only after account activation.

Do not commit credentials or paste them into source code. Hotelbeds evaluation credentials use the test API host and have a limited daily quota. Nuitée sandbox credentials are suitable for integration testing; production access is separately activated. Hotelbeds and Nuitée are independent hotel suppliers and their results must be normalized and revalidated before booking. Existing Travelpayouts short links and full affiliate URLs remain unchanged.

### Obtain the credentials

- Travelpayouts: sign in at https://app.travelpayouts.com/ → Profile → API token. Copy the existing token; do not click Update token unless you intend to invalidate the old token used by other integrations.
- Hotelbeds: register at https://developer.hotelbeds.com/register/, then retrieve the Hotel API key and secret from the dashboard. Evaluation requests use https://api.test.hotelbeds.com.
- Nuitée Connect: create an account at https://connect.nuitee.com/, then open Developer tools → API Keys and copy the sandbox key. A production key requires account/payment setup.
