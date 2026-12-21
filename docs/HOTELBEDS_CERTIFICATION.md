# Hotelbeds certification implementation status

## Scope and safety

This branch prepares the Hotelbeds evaluation integration without changing `main` or enabling production bookings. All provider requests must use the evaluation environment until Hotelbeds grants certification and supplies production access.

## Implemented in this branch

- `GET /api/hotelbeds/status` performs a read-only authenticated request to the Hotelbeds evaluation status endpoint.
- Authentication uses `Api-key` and `X-Signature = SHA256(apiKey + secret + Unix timestamp seconds)`.
- The probe has a 10-second timeout and never returns credentials or upstream response bodies.
- The endpoint explicitly reports `bookingEnabled: false` and `certificationReady: false`.

## Required before certification

1. Verify the evaluation status endpoint using the account's Hotel API key and secret stored as server-side Vercel environment variables.
2. Create a client certificate in the Hotelbeds developer dashboard and associate it with the Hotel API key. The certificate list in the account must show the association.
3. Implement mutual-TLS transport for Hotel Booking API calls using the certificate and private key. Do not treat a successful status probe as proof that mTLS booking endpoints work.
4. Implement availability (`/hotels`) with multi-room and passenger/child-age validation, and persist rate keys safely with expiry.
5. Implement CheckRate (`/checkrates`) only for rates whose `rateType` is `RECHECK`. A `BOOKABLE` rate can proceed directly with its rate key.
6. Implement confirmation (`/bookings`) behind explicit customer confirmation, idempotency protection, and a server-side booking state machine. No booking endpoint is exposed by this branch.
7. Render cancellation conditions, rate comments, board/room details, and required supplier content before confirmation.
8. Generate and deliver the required voucher for every confirmed booking.
9. Add automated contract tests with sanitized fixtures for availability, recheck, confirmation, cancellation policy and voucher mapping.
10. Complete Hotelbeds' certification review on the evaluation environment. Only after written approval and production credentials should a separately reviewed production integration be enabled.

## Current blockers

- The account's API certificate association has not yet been confirmed.
- No authenticated status probe has been run from the deployed Vercel environment.
- Availability, CheckRate, booking confirmation, content synchronization and voucher delivery are not yet implemented.
- No certification approval or production credentials have been confirmed.

## Operational rules

- Never log API keys, secrets, signatures, certificates, private keys, passenger personal data, or full booking payloads.
- Never use production endpoints or create/cancel real reservations during evaluation.
- Do not label the provider as live, verified for inventory, or certification-ready based solely on credentials being present or the status endpoint returning HTTP 200.
