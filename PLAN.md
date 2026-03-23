# BookMyShow Clone — Implementation Plan

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Language | Go 1.22+ | |
| RPC Framework | gRPC (`google.golang.org/grpc`) | All service communication |
| Schema | Protocol Buffers v3 | Single source of truth for services & messages |
| Proto Tooling | `buf` (buf.build) | Proto linting, code gen, breaking change detection |
| Code Gen | `protoc-gen-go` + `protoc-gen-go-grpc` + `protoc-gen-grpc-gateway` | Generate Go + gateway code |
| HTTP Gateway | `grpc-gateway` v2 | REST/HTTP → gRPC proxy for frontend |
| ORM | GORM | MySQL access |
| DB | MySQL 8 | |
| Migrations | `golang-migrate` | Schema versioning |
| Auth | `golang-jwt/jwt` v5 + gRPC unary/stream interceptors | JWT passed as gRPC metadata |
| Logging | Uber Zap | Structured JSON logs via interceptor |
| Config | Viper | |
| Monitoring | Prometheus + OpenTelemetry | Metrics + distributed tracing |
| API Docs | grpc-gateway OpenAPI v2 | Auto-generated from `.proto` annotations |
| Build | Go modules + Makefile | |
| Frontend | React 18 + TypeScript | |
| Bundler | Vite | |
| Routing | React Router v6 | |
| Server state | TanStack Query v5 | Calls grpc-gateway REST endpoints |
| Client state | Zustand | |
| Styling | Tailwind CSS | |
| HTTP client | Axios | Talks to grpc-gateway |

---

## Agents

| Agent | Model | Role |
|---|---|---|
| Orchestrator | Sonnet | Workflow coordination, user checkpoints, task breakdown |
| Architect | Opus + Haiku sub-agent | Research → Design → Boilerplate review → Post-reviewer review |
| Backend | Sonnet | Go + gRPC implementation |
| Frontend | Sonnet | React + TypeScript implementation |
| Backend Reviewer | Sonnet | Design adherence + code quality, max 3 iterations |
| Frontend Reviewer | Sonnet | Design adherence + code quality, max 3 iterations |

---

## Feature Scope (v0)

| Module | Features |
|---|---|
| Auth | Register, Login, JWT refresh, Role-based (USER, ADMIN) |
| Movies | List, Search, Details, Genres, Languages |
| Theatres | CRUD (Admin), Screens, Seat layout |
| Showtimes | Schedule management, Available shows by city/movie/date |
| Seats | Seat map, Lock on selection, Release on timeout |
| Booking | Create booking, Ticket generation, Booking history |
| Payment | Mock payment gateway, Success/Failure flow |
| Admin | Movie, Theatre, Showtime management |

---

## Execution Phases

### Phase 0 — Project Initialization ✅
Create project structure, agent skill files, backlog.md, PLAN.md.

### Phase 0.5 — Environment Setup
**Owner:** Orchestrator
**Run on:** host machine before any code is written or executed.

Install all system dependencies in this order:

#### Backend dependencies
| Tool | Version | Install |
|---|---|---|
| Go | 1.22+ | https://go.dev/dl — download tarball, extract to `/usr/local/go` |
| MySQL 8 | 8.0+ | `sudo apt install -y mysql-server && sudo systemctl start mysql` |
| buf CLI | latest | `curl -sSL https://github.com/bufbuild/buf/releases/latest/download/buf-Linux-x86_64 -o /usr/local/bin/buf && chmod +x /usr/local/bin/buf` |
| golang-migrate | latest | `go install -tags 'mysql' github.com/golang-migrate/migrate/v4/cmd/migrate@latest` |
| protoc-gen-go | latest | `go install google.golang.org/protobuf/cmd/protoc-gen-go@latest` |
| protoc-gen-go-grpc | latest | `go install google.golang.org/grpc/cmd/protoc-gen-go-grpc@latest` |
| protoc-gen-grpc-gateway | latest | `go install github.com/grpc-ecosystem/grpc-gateway/v2/protoc-gen-grpc-gateway@latest` |
| protoc-gen-openapiv2 | latest | `go install github.com/grpc-ecosystem/grpc-gateway/v2/protoc-gen-openapiv2@latest` |

#### MySQL setup
```sql
-- After MySQL install:
sudo mysql -e "CREATE DATABASE bookmyshow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
sudo mysql -e "CREATE USER 'bms'@'localhost' IDENTIFIED BY 'bms_password';"
sudo mysql -e "GRANT ALL PRIVILEGES ON bookmyshow.* TO 'bms'@'localhost'; FLUSH PRIVILEGES;"
```

#### Frontend dependencies
| Tool | Version | Install |
|---|---|---|
| Node.js | 20 LTS | `curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt install -y nodejs` |
| pnpm | latest | `npm install -g pnpm` |

#### Verify all installs
```bash
go version          # go1.22+
mysql --version     # 8.0+
buf --version
migrate -version
node --version      # v20+
pnpm --version
```

**Exit criteria:** All tools verified. MySQL running with `bookmyshow` database and `bms` user created.

### Phase 1 — Research & System Design
**Owner:** Architect (Haiku + Opus)
Haiku fetches design references → Opus produces 4 design artifacts in `design/`.

### Phase 2 — User Design Review
**Owner:** Orchestrator
Presents design to user → CHECKPOINT → user approves before proceeding.

### Phase 3 — Task Breakdown
**Owner:** Orchestrator
Breaks design into 13 backend tasks + 12 frontend tasks.

### Phase 4 — Boilerplate + Architect Review
**Owner:** Backend Agent → Architect
Backend writes boilerplate → Architect reviews → approves before implementation begins.

### Phase 5 — Parallel Implementation
**Owner:** Backend Agent + Frontend Agent (parallel)
Both implement full task lists independently.

### Phase 6 — Review Cycles (parallel)
**Owner:** Backend Reviewer ↔ Backend Agent | Frontend Reviewer ↔ Frontend Agent
Max 3 iterations each. After Backend Reviewer approves → Architect reviews backend.

### Phase 7 — Integration (sequential)
**Owner:** Frontend Agent
Backend exports OpenAPI → Frontend wires all API calls → Frontend Reviewer integration pass.

### Phase 7.5 — Service Bring-Up & Smoke Test
**Owner:** Orchestrator
**Run after:** Phase 7 (integration complete)

#### Backend bring-up
```bash
# 1. Install Go module dependencies
cd backend && go mod tidy

# 2. Generate proto code
make proto-gen

# 3. Run database migrations
make migrate-up

# 4. Start the server
make run
# Server starts:
#   gRPC on :9090
#   grpc-gateway (REST) on :8080
#   Prometheus metrics on :9091/metrics
```

#### Frontend bring-up
```bash
# 1. Install node dependencies
cd frontend && pnpm install

# 2. Start the dev server
pnpm dev
# Frontend starts on :5173
```

#### Smoke test (manual — Orchestrator instructs user)
Verify the following endpoints respond correctly before declaring the build complete:

| Check | Command |
|---|---|
| gRPC-gateway health | `curl http://localhost:8080/api/v1/movies` → 200 with empty list |
| Auth register | `curl -X POST http://localhost:8080/api/v1/auth/register` with JSON body |
| Auth login | `curl -X POST http://localhost:8080/api/v1/auth/login` → returns JWT |
| Metrics | `curl http://localhost:9091/metrics` → Prometheus metrics page |
| Frontend loads | Open `http://localhost:5173` in browser → home page renders |

**Exit criteria:** All 5 smoke test checks pass. Services are running and communicating correctly.

### Phase 8 — Backlog Review
**Owner:** Orchestrator
Compiles backlog.md → presents unresolved criticals to user.

---

## Feedback Loop Rules

```
Iteration 1 → Full review (CRITICAL + MAJOR + MINOR)
Iteration 2 → Re-check previous + new issues
Iteration 3 → CRITICAL only
After iteration 3:
  CRITICAL unresolved → backlog.md
  MAJOR/MINOR        → accepted as-is
  Reviewer marks APPROVED
```

---

## Design Artifacts

All in `design/`:
- `system-design.md` — architecture, service boundaries, interceptor chain, patterns
- `db-schema.md` — full MySQL schema
- `api-contracts.md` — gRPC services + HTTP mappings (grpc-gateway)
- `ui-component-tree.md` — pages, components, state ownership
