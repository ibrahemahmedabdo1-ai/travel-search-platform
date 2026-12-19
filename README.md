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

## Truthful price policy
- Never label sample, cached, stale, or reference data as a live/bookable offer.
- The current Aviasales Data API integration returns cached search insights, not a live fare or guaranteed availability.
- The Aviasales Flights Search API is a separate, approval-gated live product. Travelpayouts currently documents a verified 50,000 monthly active user requirement. Do not claim live search until access is approved and the live API integration is implemented and tested.
- When the provider's booking link exposes `expected_price_currency`, the API response preserves that original currency. If the source currency is missing, it stays null; do not infer it from the user's display currency.
- `GET /api/currency/convert?from=USD&to=EGP&amount=100` retrieves a current reference rate from Frankfurter and returns its publication date. This is a display conversion only, not a booking, card or bank settlement rate. If a pair is unavailable, the endpoint returns an error and callers must retain the supplier's original amount/currency without conversion.
- Currency display preferences are USD, EGP, SAR, AED and EUR. The original supplier amount and currency must remain available beside any converted display amount.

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

## Travelpayouts integrations
- `POST /api/travelpayouts/links` — server-side partner-link creation through the official Travelpayouts Links API. The destination URL is restricted to the selected partner's approved domain, and the API token never reaches the browser.
- `POST /api/travelpayouts/flights` — Aviasales GraphQL Flight Data API for cached one-way price insights by IATA origin, destination and month. Responses are explicitly labelled cached; this is not live inventory.
- `GET /api/integrations` and `/integrations` — safe readiness dashboard for Travelpayouts, transfer and hotel APIs, plus optional partner feeds, without displaying secret values.
- `GET /api/currency/convert` — fresh reference-rate conversion with source date and an explicit non-transaction disclaimer.

### Additional environment variables

See `.env.example`. Add real credentials in Vercel Project Settings → Environment Variables, then redeploy:

- `TRAVELPAYOUTS_API_TOKEN` — Profile → API token. This powers the partner-link and Aviasales cached-data endpoints, provided the relevant brand/project access is active.
- `TRAVELPAYOUTS_TRS_ID` and `TRAVELPAYOUTS_MARKER` — defaults are the existing Wayfare Travelpayouts project and marker; override only if the account project changes.
- `INTUI_API_TOKEN` — only after intui.travel supplies the API credential for the connected partner program.
- `TIQETS_FEED_URL`, `VIATOR_FEED_URL`, `AIRALO_FEED_URL`, `OMIO_DATA_URL`, `WEGOTRIP_API_TOKEN` — optional feed/API locations or credentials, only when actually supplied by each program.
- Hotelbeds and Nuitée variables remain independent supplier credentials and are not included in Travelpayouts.

The Aviasales GraphQL Data API is based on cached search insights. The real-time Aviasales Flights Search API is separate and approval-gated; current Travelpayouts guidance lists a verified 50,000 MAU requirement. This repository must not mark live flight search as enabled until approval is obtained and the live endpoint has passed authenticated tests. Hotel search remains unavailable until a hotel supplier API is approved, configured and tested.

## Expanded provider registry
The integration center tracks credentials and access requirements for:
- Travelpayouts partner links and Aviasales cached flight-price data (not live flight availability).
- intui.travel transfers.
- Hotelbeds, Nuitée, Booking.com Demand API and Expedia Group Rapid for lodging and supported travel products.
- Viator Affiliate API and Airalo Partner API.
- Omio partner search for rail, bus and flight discovery (partner approval required).

The registry exposes official setup and documentation links at `GET /api/integrations`. It deliberately distinguishes credentials-present from API-verified. No provider is marked verified until an authenticated live health/search test has been implemented and passed. Luggage storage and travel insurance remain affiliate/referral destinations unless a separately approved supplier API is obtained. See `.env.example` for variable names. Never commit secrets.
