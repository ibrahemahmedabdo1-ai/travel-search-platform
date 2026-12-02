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
