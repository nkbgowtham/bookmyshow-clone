# BookMyShow Clone - System Design

## 1. High-Level Architecture

```
                        +------------------+
                        |   React Client   |
                        |  (Vite + TS)     |
                        +--------+---------+
                                 |
                            HTTPS/JSON
                                 |
                        +--------v---------+
                        |  grpc-gateway    |
                        |  (REST reverse   |
                        |   proxy mux)     |
                        |  :8080           |
                        +--------+---------+
                                 |
                          in-process gRPC
                                 |
                        +--------v---------+
                        |   gRPC Server    |
                        |   :9090          |
                        |                  |
                        | +--------------+ |
                        | | Interceptors | |
                        | | Chain        | |
                        | +--------------+ |
                        | | Service      | |
                        | | Handlers     | |
                        | +--------------+ |
                        | | Business     | |
                        | | Logic Layer  | |
                        | +--------------+ |
                        | | Repository   | |
                        | | Layer (GORM) | |
                        | +--------------+ |
                        +--------+---------+
                                 |
                            MySQL driver
                                 |
                        +--------v---------+
                        |     MySQL 8      |
                        |   :3306          |
                        +------------------+
```

## 2. Single Binary Deployment

The application runs as a **single Go binary** containing both the gRPC server and the grpc-gateway HTTP mux. This simplifies deployment, reduces operational complexity, and avoids network hops between the REST proxy and gRPC server.

### Process layout

```go
func main() {
    // 1. Load config via Viper
    cfg := config.Load()

    // 2. Connect to MySQL via GORM
    db := database.Connect(cfg.Database)

    // 3. Run auto-migrations
    database.Migrate(db)

    // 4. Create gRPC server with interceptor chain
    grpcServer := grpc.NewServer(
        grpc.ChainUnaryInterceptor(
            interceptors.Recovery(),
            interceptors.Logger(),
            interceptors.Auth(cfg.JWT),
            interceptors.Metrics(),
            interceptors.Tracing(),
        ),
    )

    // 5. Register all 7 service handlers
    registerServices(grpcServer, db, cfg)

    // 6. Start gRPC listener on :9090
    go serveGRPC(grpcServer, cfg.GRPC.Port)

    // 7. Create grpc-gateway mux, register handlers pointing to localhost:9090
    gwMux := runtime.NewServeMux(...)
    registerGatewayHandlers(ctx, gwMux, cfg.GRPC.Addr)

    // 8. Wrap gwMux with CORS middleware, serve on :8080
    httpServer := &http.Server{
        Addr:    cfg.HTTP.Port,
        Handler: cors.Handler(gwMux),
    }
    httpServer.ListenAndServe()
}
```

### Startup order
1. Config load (Viper)
2. DB connection + migration
3. gRPC server start (background goroutine)
4. grpc-gateway HTTP server start (main goroutine, blocks)
5. Background job: expired seat lock cleanup (ticker every 60s)

## 3. Seven gRPC Services

| # | Service | Responsibility |
|---|---------|---------------|
| 1 | **AuthService** | User registration, login (issue JWT), refresh token rotation, logout (revoke refresh token) |
| 2 | **MovieService** | CRUD for movies, list/search with filters (city, genre, language), admin-only create/update/delete |
| 3 | **TheatreService** | CRUD for theatres and screens, list theatres by city, manage screens per theatre |
| 4 | **ShowtimeService** | CRUD for showtimes (movie + screen + time slot), list showtimes by movie/theatre/date |
| 5 | **SeatService** | Return seat map for a showtime (available/locked/booked), lock seats (temporary hold), unlock seats |
| 6 | **BookingService** | Create booking from locked seats, confirm after payment, cancel booking, list user booking history |
| 7 | **PaymentService** | Initiate payment (mock gateway), handle payment callback, query payment status |

## 4. Clean Architecture Layers

```
proto/<service>/v1/<service>.proto     -- API contract (protobuf)
        |
        v
gen/<service>/v1/                      -- Generated Go code (pb.go, grpc.go, gw.go)
        |
        v
internal/handler/<service>.go         -- gRPC Handler (implements generated interface)
        |                                Validates input, calls service layer,
        |                                maps domain objects to proto responses
        v
internal/service/<service>.go         -- Business Logic
        |                                Orchestrates repository calls,
        |                                enforces business rules,
        |                                manages transactions
        v
internal/repository/<service>.go      -- Data Access (GORM queries)
        |                                Single-table operations,
        |                                query builders, pagination
        v
internal/model/<entity>.go            -- GORM Models (struct tags)
                                         Maps 1:1 to MySQL tables
```

### Directory structure

```
bookmyshow/
├── cmd/
│   └── server/
│       └── main.go                   # Entry point
├── config/
│   ├── config.go                     # Viper config struct + loader
│   └── config.yaml                   # Default config values
├── proto/
│   ├── buf.yaml                      # Buf module config
│   ├── buf.gen.yaml                  # Buf code generation config
│   ├── auth/v1/auth.proto
│   ├── movie/v1/movie.proto
│   ├── theatre/v1/theatre.proto
│   ├── showtime/v1/showtime.proto
│   ├── seat/v1/seat.proto
│   ├── booking/v1/booking.proto
│   └── payment/v1/payment.proto
├── gen/                              # Generated code (gitignored optional)
│   ├── auth/v1/
│   ├── movie/v1/
│   ├── theatre/v1/
│   ├── showtime/v1/
│   ├── seat/v1/
│   ├── booking/v1/
│   └── payment/v1/
├── internal/
│   ├── handler/                      # gRPC service implementations
│   ├── service/                      # Business logic
│   ├── repository/                   # GORM data access
│   ├── model/                        # GORM model structs
│   ├── interceptor/                  # gRPC interceptors
│   ├── middleware/                    # HTTP middleware (CORS)
│   └── pkg/                          # Shared utilities
│       ├── jwt/                      # JWT issue/validate helpers
│       ├── password/                 # bcrypt hash/compare
│       └── pagination/               # Pagination helpers
├── migrations/                       # SQL migration files (optional, GORM AutoMigrate primary)
├── go.mod
├── go.sum
├── Makefile
└── docker-compose.yaml               # MySQL + app for local dev
```

## 5. Interceptor Chain

Interceptors are registered on the gRPC server in this exact order. They execute top-down for requests and bottom-up for responses.

```
Request flow:  Recovery → Logger → Auth → Metrics → Tracing → Handler
Response flow: Handler → Tracing → Metrics → Auth → Logger → Recovery
```

### 5.1 Recovery Interceptor
- Catches panics in any downstream handler or interceptor
- Converts panic to `codes.Internal` gRPC error
- Logs stack trace at ERROR level
- **Must be first** so it catches panics from all other interceptors

### 5.2 Logger Interceptor
- Logs every RPC call: method name, duration, status code
- Uses structured logging (slog or zerolog)
- Logs at INFO for success, WARN for client errors (4xx), ERROR for server errors (5xx)
- Adds request_id to log context

### 5.3 Auth Interceptor
- Extracts JWT from `authorization` metadata (Bearer token)
- Validates token signature, expiry, and claims
- Injects `user_id` and `role` into gRPC context metadata
- **Skip list** (public RPCs that do not require auth):
  - `AuthService/Register`
  - `AuthService/Login`
  - `AuthService/RefreshToken`
  - `MovieService/ListMovies`
  - `MovieService/GetMovie`
  - `MovieService/SearchMovies`
  - `TheatreService/ListTheatres`
  - `TheatreService/GetTheatre`
  - `TheatreService/ListScreens`
  - `ShowtimeService/ListShowtimes`
  - `ShowtimeService/GetShowtime`
  - `SeatService/GetSeatMap`
- For ADMIN-only RPCs, checks `role == ADMIN` after token validation
- Returns `codes.Unauthenticated` for missing/invalid token
- Returns `codes.PermissionDenied` for insufficient role

### 5.4 Metrics Interceptor
- Records RPC call count, latency histogram, error rate
- Labels: service, method, status_code
- Exposes Prometheus-compatible `/metrics` endpoint on the HTTP server

### 5.5 Tracing Interceptor
- Propagates trace context (OpenTelemetry or similar)
- Creates span per RPC call with method name
- Adds span attributes: user_id, status_code
- Optional in initial implementation; placeholder for observability

## 6. grpc-gateway REST Bridge

### How it works
- `protoc-gen-grpc-gateway` reads `google.api.http` annotations in proto files
- Generates `*.pb.gw.go` files with HTTP handlers that translate JSON <-> protobuf
- At runtime, a `runtime.ServeMux` registers these handlers
- The mux connects to the gRPC server via a local gRPC dial (in-process or loopback)

### CORS Configuration
```go
corsHandler := cors.New(cors.Options{
    AllowedOrigins:   []string{"http://localhost:5173"}, // Vite dev server
    AllowedMethods:   []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
    AllowedHeaders:   []string{"Authorization", "Content-Type", "X-Request-ID"},
    ExposedHeaders:   []string{"X-Request-ID"},
    AllowCredentials: true,
    MaxAge:           300,
})
```

### Swagger / OpenAPI endpoint
- `protoc-gen-openapiv2` generates `*.swagger.json` from proto files
- Swagger JSON served at `GET /swagger/` via a static file handler on the HTTP mux
- Swagger UI (optional) embedded or served via CDN link

### HTTP mux route layout
```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh
POST   /api/v1/auth/logout
GET    /api/v1/movies
GET    /api/v1/movies/{id}
GET    /api/v1/movies/search
POST   /api/v1/movies              (ADMIN)
PUT    /api/v1/movies/{id}         (ADMIN)
DELETE /api/v1/movies/{id}         (ADMIN)
GET    /api/v1/theatres
GET    /api/v1/theatres/{id}
POST   /api/v1/theatres            (ADMIN)
PUT    /api/v1/theatres/{id}       (ADMIN)
GET    /api/v1/theatres/{theatre_id}/screens
POST   /api/v1/theatres/{theatre_id}/screens  (ADMIN)
GET    /api/v1/showtimes
GET    /api/v1/showtimes/{id}
POST   /api/v1/showtimes           (ADMIN)
PUT    /api/v1/showtimes/{id}      (ADMIN)
GET    /api/v1/showtimes/{showtime_id}/seats
POST   /api/v1/seats/lock
POST   /api/v1/seats/unlock
POST   /api/v1/bookings
GET    /api/v1/bookings/{id}
GET    /api/v1/bookings
POST   /api/v1/bookings/{id}/cancel
POST   /api/v1/payments/initiate
POST   /api/v1/payments/callback
GET    /api/v1/payments/{booking_id}/status
```

## 7. JWT Authentication Flow

### Token structure
- **Access token**: Short-lived (15 minutes), contains `user_id`, `role`, `exp`
- **Refresh token**: Long-lived (7 days), opaque random string, stored hashed in DB

### Login flow
```
Client → POST /api/v1/auth/login { email, password }
Server:
  1. Lookup user by email
  2. bcrypt.Compare(password, user.password_hash)
  3. Generate access_token (JWT, 15 min)
  4. Generate refresh_token (random 32 bytes, hex encoded)
  5. Hash refresh_token with SHA-256, store in refresh_tokens table
  6. Return { access_token, refresh_token, expires_in: 900 }
```

### Auth interceptor flow
```
Every RPC call:
  1. Check if method is in skip list → pass through
  2. Extract "authorization" from metadata
  3. Strip "Bearer " prefix
  4. jwt.Parse(token, signingKey) → claims
  5. Check claims.ExpiresAt > now
  6. Inject user_id, role into context
  7. For ADMIN RPCs: check role == "ADMIN"
```

### Refresh token flow
```
Client → POST /api/v1/auth/refresh { refresh_token }
Server:
  1. Hash incoming refresh_token with SHA-256
  2. Lookup hash in refresh_tokens table
  3. Check expires_at > now
  4. Delete old refresh_token row (rotation)
  5. Issue new access_token + new refresh_token
  6. Store new refresh_token hash in DB
  7. Return { access_token, refresh_token, expires_in: 900 }
```

### Logout flow
```
Client → POST /api/v1/auth/logout (with access_token)
Server:
  1. Extract user_id from context
  2. Delete all refresh_tokens for user_id
  3. Return success
  (Access token remains valid until expiry - short-lived so acceptable)
```

## 8. Seat Locking Strategy

### Problem
Multiple users may attempt to book the same seats simultaneously. We need temporary seat holds to prevent double-booking while allowing users time to complete payment.

### Solution: seat_locks table with TTL + SELECT FOR UPDATE

#### Step 1: User requests seat lock
```sql
-- Within a single transaction:
BEGIN;

-- Pessimistic lock: lock the seat rows to prevent concurrent modifications
SELECT id FROM seats
WHERE id IN (seat_id_1, seat_id_2, seat_id_3)
  AND screen_id = ?
  AND is_active = 1
FOR UPDATE;

-- Check no existing valid locks or confirmed bookings exist for these seats + showtime
SELECT seat_id FROM seat_locks
WHERE seat_id IN (seat_id_1, seat_id_2, seat_id_3)
  AND showtime_id = ?
  AND expires_at > NOW()
FOR UPDATE;

-- If any rows returned → seats are already locked → return FAILED_PRECONDITION

SELECT bs.seat_id FROM booking_seats bs
JOIN bookings b ON b.id = bs.booking_id
WHERE bs.seat_id IN (seat_id_1, seat_id_2, seat_id_3)
  AND b.showtime_id = ?
  AND b.status IN ('PENDING', 'CONFIRMED');

-- If any rows returned → seats are already booked → return FAILED_PRECONDITION

-- Insert locks with 15-minute TTL
INSERT INTO seat_locks (seat_id, showtime_id, user_id, locked_at, expires_at)
VALUES
  (seat_id_1, ?, ?, NOW(), NOW() + INTERVAL 15 MINUTE),
  (seat_id_2, ?, ?, NOW(), NOW() + INTERVAL 15 MINUTE),
  (seat_id_3, ?, ?, NOW(), NOW() + INTERVAL 15 MINUTE);

COMMIT;
```

#### Step 2: Background cleanup job
```go
// Runs every 60 seconds via time.Ticker
func (j *CleanupJob) CleanExpiredLocks(ctx context.Context) {
    result := j.db.WithContext(ctx).
        Where("expires_at < ?", time.Now()).
        Delete(&model.SeatLock{})
    log.Info("cleaned expired locks", "count", result.RowsAffected)
}
```

#### Step 3: Booking confirmation
```sql
BEGIN;

-- Verify locks still belong to this user and haven't expired
SELECT id FROM seat_locks
WHERE seat_id IN (...)
  AND showtime_id = ?
  AND user_id = ?
  AND expires_at > NOW()
FOR UPDATE;

-- If count != expected → locks expired → return FAILED_PRECONDITION

-- Create booking
INSERT INTO bookings (user_id, showtime_id, total_amount, status, booking_ref, created_at)
VALUES (?, ?, ?, 'PENDING', ?, NOW());

-- Create booking_seats
INSERT INTO booking_seats (booking_id, seat_id, price) VALUES ...;

-- Delete locks (they are now booking_seats)
DELETE FROM seat_locks WHERE seat_id IN (...) AND showtime_id = ? AND user_id = ?;

COMMIT;
```

### Lock lifecycle
```
User selects seats → LockSeats RPC → seat_locks rows created (TTL 15 min)
       |
       ├─ User completes payment within 15 min
       │    → CreateBooking → locks converted to booking_seats → locks deleted
       │
       ├─ User explicitly unlocks
       │    → UnlockSeats RPC → locks deleted
       │
       └─ User abandons / timeout
            → Background job deletes expired locks every 60s
```

## 9. Config Management

### Viper configuration

Config is loaded from `config/config.yaml` with environment variable overrides.

```yaml
# config/config.yaml
server:
  grpc_port: ":9090"
  http_port: ":8080"

database:
  host: "localhost"
  port: 3306
  user: "bookmyshow"
  password: "password"
  name: "bookmyshow"
  max_open_conns: 25
  max_idle_conns: 10
  conn_max_lifetime: "5m"

jwt:
  secret: "change-me-in-production"
  access_token_ttl: "15m"
  refresh_token_ttl: "168h"   # 7 days

cors:
  allowed_origins:
    - "http://localhost:5173"

seat_lock:
  ttl: "15m"
  cleanup_interval: "60s"

log:
  level: "info"
  format: "json"
```

### Environment variable override convention
Viper automatically maps env vars using the prefix `BMS_` and underscore-separated path:
```
BMS_DATABASE_HOST=mysql-prod
BMS_DATABASE_PASSWORD=secure-password
BMS_JWT_SECRET=production-secret-key
BMS_SERVER_HTTP_PORT=:8080
```

### Config struct
```go
type Config struct {
    Server   ServerConfig   `mapstructure:"server"`
    Database DatabaseConfig `mapstructure:"database"`
    JWT      JWTConfig      `mapstructure:"jwt"`
    CORS     CORSConfig     `mapstructure:"cors"`
    SeatLock SeatLockConfig `mapstructure:"seat_lock"`
    Log      LogConfig      `mapstructure:"log"`
}
```

## 10. Proto File Organization

```
proto/
├── buf.yaml
├── buf.gen.yaml
├── auth/
│   └── v1/
│       └── auth.proto
├── movie/
│   └── v1/
│       └── movie.proto
├── theatre/
│   └── v1/
│       └── theatre.proto
├── showtime/
│   └── v1/
│       └── showtime.proto
├── seat/
│   └── v1/
│       └── seat.proto
├── booking/
│   └── v1/
│       └── booking.proto
└── payment/
    └── v1/
        └── payment.proto
```

Each proto file:
- Uses `package <service>.v1;`
- Imports `google/api/annotations.proto` for HTTP mappings
- Imports `google/protobuf/timestamp.proto` for time fields
- Uses `option go_package = "github.com/user/bookmyshow/gen/<service>/v1;<service>v1";`

## 11. Buf Tooling

### buf.yaml
```yaml
version: v2
modules:
  - path: proto
deps:
  - buf.build/googleapis/googleapis
  - buf.build/grpc-ecosystem/grpc-gateway
lint:
  use:
    - DEFAULT
breaking:
  use:
    - FILE
```

### buf.gen.yaml
```yaml
version: v2
plugins:
  - remote: buf.build/protocolbuffers/go
    out: gen
    opt: paths=source_relative
  - remote: buf.build/grpc/go
    out: gen
    opt: paths=source_relative
  - remote: buf.build/grpc-ecosystem/gateway
    out: gen
    opt: paths=source_relative
  - remote: buf.build/grpc-ecosystem/openapiv2
    out: swagger
```

### Code generation command
```bash
buf generate
```

This produces in `gen/<service>/v1/`:
- `<service>.pb.go` — protobuf message types
- `<service>_grpc.pb.go` — gRPC server/client interfaces
- `<service>.pb.gw.go` — grpc-gateway HTTP handlers

And in `swagger/`:
- `<service>/v1/<service>.swagger.json` — OpenAPI spec
