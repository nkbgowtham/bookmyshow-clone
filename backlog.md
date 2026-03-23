# BookMyShow Clone — Backlog

Unresolved CRITICAL issues after 3 review iterations are tracked here.
Orchestrator appends items; user decides what moves to v1.

---

<!-- Items will be appended here during Phase 6 review cycles -->

---

## Phase 8 — Post-Build Backlog (2026-03-23)

> No unresolved CRITICALs from review cycles. Items below are deferred scope, known gaps, and v1 hardening suggestions.

---

### 🔴 Must-Fix Before Real Deployment

**[BL-01] No way to create an ADMIN user**
- All registered users get `role = 'USER'` by default. Admin pages exist in the frontend but are unreachable without an ADMIN JWT.
- Suggested fix: Add a `make seed-admin` target that runs a one-off SQL UPDATE, or add a `POST /v1/auth/promote` RPC (protected by a master secret env var).

**[BL-02] OpenTelemetry tracing is a no-op stub**
- `internal/interceptor/tracing.go` logs debug lines but does not create real OTEL spans or export to any collector.
- Suggested fix: Replace with `go.opentelemetry.io/contrib/instrumentation/google.golang.org/grpc/otelgrpc` and configure an OTLP exporter (Jaeger/Tempo).

**[BL-03] Payment gateway is mocked**
- `PaymentService.InitiatePayment` generates a `GW-<random>` reference and returns a `localhost` mock URL. There is no real payment provider.
- Suggested fix: Integrate Razorpay/Stripe SDK; store gateway order ID; handle real webhook signature verification in `PaymentCallback`.

**[BL-04] JWT secret is a hardcoded default**
- `config.yaml` has `secret: "change-me-in-production"`. The app starts fine without overriding it.
- Suggested fix: Add a startup check that rejects the default secret when `env != development`, or require `BMS_JWT_SECRET` to be set.

---

### 🟡 Should-Fix (v1 Hardening)

**[BL-05] No unit or integration tests**
- Testing was explicitly deferred to v0. Zero `*_test.go` files exist in the backend; zero `*.test.ts` files in the frontend.
- Suggested fix: Add repository-layer integration tests (using a test DB or `sqlmock`) and service-layer unit tests with mocked repositories; React Testing Library for critical flows (login, seat selection, booking).

**[BL-06] No rate limiting on auth endpoints**
- `/api/v1/auth/login` and `/api/v1/auth/register` have no rate limiting. Brute-force and credential-stuffing attacks are unconstrained.
- Suggested fix: Add a `golang.org/x/time/rate` token-bucket middleware on the grpc-gateway HTTP mux, or use an API gateway (nginx, Envoy) in front.

**[BL-07] Refresh token rotation gap**
- If a refresh request fails mid-flight (DB write succeeded, response lost), the old token is deleted but the new token was never returned to the client — the user is logged out.
- Suggested fix: Add a grace period where the old token remains valid for N seconds after a new one is issued (sliding window pattern).

**[BL-08] No email verification on registration**
- Users can register with any email. No verification step exists.
- Suggested fix: Send a verification link (via a mail service like SendGrid) and set `email_verified_at` on click. Block login until verified (or at least block admin-sensitive actions).

**[BL-09] Seat lock not released on browser close**
- If a user abandons the seat selection page without clicking "Release", the lock persists until the 15-min TTL expires. The background cleanup handles it but seats are unavailable in the interim.
- Suggested fix: Add a `beforeunload` event in `SeatSelectionPage` that fires the unlock API, and/or reduce TTL to 5 minutes.

**[BL-10] No pagination on admin list endpoints**
- Admin movie, theatre, showtime list endpoints return all records. With large datasets this will OOM.
- Status: The backend `List` implementations do support `page`/`pageSize`, but the admin frontend hooks (`useAdminMovies`, `useAdminTheatres`, `useAdminShowtimes`) do not pass them.
- Suggested fix: Add `page` state and a simple pagination control to all three admin list pages.

---

### 🟢 Nice-to-Have (v2 Scope)

**[BL-11] No search by theatre city in frontend**
- The `ListTheatres` RPC supports `?city_id=` filtering and `ListShowtimes` supports `?city_id=`. The frontend home page does not have a city selector yet.

**[BL-12] Movie images not displayed**
- `movie_images` table and `AddMovieImage`/`DeleteMovieImage` RPCs are implemented in the backend. The admin movie form and the movie detail page do not yet render or upload images.

**[BL-13] Seat template management UI missing**
- `CreateSeatTemplate` and `ListSeatTemplates` RPCs exist. The `SeatLayoutBuilder` component exists. But there is no dedicated admin page to create/browse templates — only the inline screen-creation form uses them.

**[BL-14] No Docker / docker-compose setup**
- Service bring-up requires manual Go, MySQL, Node, and pnpm setup. A `docker-compose.yml` (backend + MySQL + frontend) would make the project immediately runnable anywhere.

**[BL-15] OpenAPI spec not exposed as UI**
- `protoc-gen-openapiv2` generates a spec into `backend/docs/`. There is no Swagger UI or Redoc endpoint wired up.
- Suggested fix: Serve `docs/apidocs.swagger.json` via a `/docs` route on the HTTP gateway using `httpFileServer`.

**[BL-16] No refresh token invalidation on logout**
- `POST /v1/auth/logout` currently just clears the client-side store. The refresh token row in DB is NOT deleted on logout, meaning the refresh token remains valid until its 7-day TTL expires.
- Suggested fix: Pass the refresh token in the logout request body and delete the DB row.

---

## Summary

| Priority | Count | Items |
|----------|-------|-------|
| 🔴 Must-fix before deployment | 4 | BL-01 to BL-04 |
| 🟡 v1 hardening | 6 | BL-05 to BL-10 |
| 🟢 v2 scope | 6 | BL-11 to BL-16 |

**No items were escalated from review cycles** — all CRITICAL and MAJOR issues found during Phase 6 were fixed in-cycle.
