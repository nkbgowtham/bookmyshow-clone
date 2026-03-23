# BookMyShow Clone

A full-stack movie ticket booking platform built with **Go + gRPC** on the backend and **React + TypeScript** on the frontend — cloning the core functionality of [BookMyShow](https://www.bookmyshow.com/).

> **This project was built entirely by a multi-agent AI system using [Claude Code](https://claude.ai/claude-code)** — no human wrote any of the application code. The sections below describe both the application itself and how it was constructed.

---

## Table of Contents

- [Application Overview](#application-overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [How This Project Was Built](#how-this-project-was-built)
  - [Claude Code & Skills](#claude-code--skills)
  - [The Multi-Agent System](#the-multi-agent-system)
  - [Agent Definitions](#agent-definitions)
  - [Multi-Model Strategy](#multi-model-strategy)
  - [Build Workflow (Phase by Phase)](#build-workflow-phase-by-phase)
  - [Parallel Execution](#parallel-execution)
  - [Review Loops](#review-loops)
  - [Design Artifacts](#design-artifacts)
  - [Task Breakdown](#task-breakdown)
- [Known Issues & Backlog](#known-issues--backlog)

---

## Application Overview

The app covers the full movie booking lifecycle:

```
Browse movies → Select showtime → Pick seats → Confirm booking → Pay → View history
```

It includes a separate Admin panel for managing movies, theatres, screens, and showtimes, with role-based access control enforced at the gRPC interceptor level.

---

## Tech Stack

### Backend

| Layer | Technology |
|---|---|
| Language | Go 1.22+ |
| RPC Framework | gRPC (`google.golang.org/grpc`) |
| Schema | Protocol Buffers v3 |
| Proto Tooling | `buf` (lint, codegen, breaking change detection) |
| Code Generation | `protoc-gen-go`, `protoc-gen-go-grpc`, `protoc-gen-grpc-gateway`, `protoc-gen-openapiv2` |
| HTTP Gateway | `grpc-gateway` v2 (REST ↔ gRPC proxy for frontend) |
| ORM | GORM |
| Database | MySQL 8 |
| Migrations | `golang-migrate` |
| Auth | `golang-jwt/jwt` v5 + gRPC unary/stream interceptors |
| Logging | Uber Zap (structured JSON) |
| Config | Viper (`BMS_` env var prefix) |
| Metrics | Prometheus |
| Tracing | OpenTelemetry |
| API Docs | grpc-gateway OpenAPI v2 (auto-generated) |

### Frontend

| Layer | Technology |
|---|---|
| Framework | React 18 + TypeScript (strict mode) |
| Bundler | Vite |
| Routing | React Router v6 |
| Server State | TanStack Query v5 |
| Client State | Zustand |
| Styling | Tailwind CSS |
| HTTP Client | Axios (with JWT attach + refresh interceptor) |

---

## Features

| Module | Features |
|---|---|
| Auth | Register, Login, JWT access + refresh tokens, Role-based (USER / ADMIN) |
| Movies | List, Search, Details, Genres, Languages, Images |
| Theatres | CRUD (Admin), Screens, Seat layout templates |
| Showtimes | Schedule management, Available shows by city / movie / date / language |
| Seats | Seat map, Lock on selection (15-min TTL), Release on timeout, Background cleanup job |
| Booking | Create booking, Ticket generation, Booking history, Cancel booking |
| Payment | Mock payment gateway, Success/Failure flow |
| Admin | Movie, Theatre, Showtime management (ADMIN role only) |

---

## Project Structure

```
bookmyshow/
├── backend/
│   ├── cmd/server/main.go          # gRPC server + grpc-gateway entrypoint
│   ├── internal/
│   │   ├── config/                 # Viper config struct
│   │   ├── database/               # GORM MySQL connection + pool
│   │   ├── interceptor/            # Recovery, Logger, Auth, Metrics, Tracing
│   │   ├── models/                 # GORM models (20 tables)
│   │   ├── repository/             # Repository interfaces + MySQL implementations
│   │   ├── service/                # gRPC service implementations + cleanup job
│   │   └── metrics/                # Prometheus collectors
│   ├── proto/<service>/v1/         # .proto definitions for all 7 services
│   ├── gen/<service>/v1/           # Generated Go code (never manually edited)
│   ├── migrations/                 # 20 SQL migration files (up + down)
│   ├── pkg/
│   │   ├── jwt/                    # Token issue + validate
│   │   ├── logger/                 # Uber Zap singleton
│   │   └── errors/                 # gRPC status code helpers
│   ├── docs/                       # OpenAPI v2 specs per service
│   ├── buf.yaml                    # buf lint + breaking change config
│   ├── buf.gen.yaml                # buf code generation config
│   ├── config.example.yaml         # Config template (copy to config.yaml)
│   └── Makefile
│
├── frontend/
│   └── src/
│       ├── api/                    # Axios client + per-service API functions
│       ├── components/
│       │   ├── common/             # Layout, Navbar, Footer, ProtectedRoute
│       │   ├── movies/             # MovieCard, MovieHero, ShowtimeCard, etc.
│       │   ├── seats/              # SeatMap, SeatLegend, CountdownTimer
│       │   ├── booking/            # BookingCard, BookingSuccess
│       │   └── admin/              # MovieForm, TheatreForm, ShowtimeForm
│       ├── pages/                  # Route-level page components (lazy-loaded)
│       ├── store/                  # Zustand: authStore, bookingStore
│       ├── hooks/                  # TanStack Query hooks (one per feature)
│       ├── types/                  # TypeScript interfaces mirroring proto DTOs
│       └── router/                 # React Router v6 config
│
├── design/                         # Architect-produced design artifacts
│   ├── system-design.md
│   ├── db-schema.md
│   ├── api-contracts.md
│   └── ui-component-tree.md
│
├── .claude/skills/                 # Claude Code agent skill definitions
│   ├── orchestrator/
│   ├── architect/
│   ├── backend/
│   ├── frontend/
│   ├── backend-reviewer/
│   └── frontend-reviewer/
│
├── PLAN.md                         # Full implementation plan
├── STATUS.md                       # Phase tracker
├── tasks.md                        # 26-task breakdown (BK-01–BK-13, FE-01–FE-13)
└── backlog.md                      # Post-build issues and v1 hardening items
```

---

## Getting Started

### Prerequisites

| Tool | Version | Install |
|---|---|---|
| Go | 1.22+ | https://go.dev/dl |
| MySQL | 8.0+ | `sudo apt install -y mysql-server` |
| buf | latest | `curl -sSL https://github.com/bufbuild/buf/releases/latest/download/buf-Linux-x86_64 -o /usr/local/bin/buf && chmod +x /usr/local/bin/buf` |
| golang-migrate | latest | `go install -tags 'mysql' github.com/golang-migrate/migrate/v4/cmd/migrate@latest` |
| Node.js | 20 LTS | https://nodejs.org |
| pnpm | latest | `npm install -g pnpm` |

### Database Setup

```sql
sudo mysql -e "CREATE DATABASE bookmyshow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
sudo mysql -e "CREATE USER 'bms'@'localhost' IDENTIFIED BY 'your_password';"
sudo mysql -e "GRANT ALL PRIVILEGES ON bookmyshow.* TO 'bms'@'localhost'; FLUSH PRIVILEGES;"
```

### Backend

```bash
cd backend

# 1. Copy and edit config
cp config.example.yaml config.yaml
# Edit config.yaml: set your DB DSN and a strong JWT secret

# 2. Install Go dependencies
go mod tidy

# 3. Generate proto code
make proto-gen

# 4. Run migrations
make migrate-up

# 5. Start server
make run
# gRPC on :9090 | REST gateway on :8080 | Prometheus on :9091/metrics
```

### Frontend

```bash
cd frontend
pnpm install
pnpm dev
# Runs on http://localhost:5173
```

### Verify

```bash
curl http://localhost:8080/api/v1/movies          # → 200 empty list
curl http://localhost:9091/metrics                 # → Prometheus output
# Open http://localhost:5173 in browser
```

---

## API Documentation

The grpc-gateway generates OpenAPI v2 specs for all 7 services. After starting the backend:

```bash
curl http://localhost:8080/swagger.json
```

Individual service specs are in `backend/docs/`.

**Services:**

| Service | Endpoints |
|---|---|
| `AuthService` | Register, Login, RefreshToken, Logout |
| `MovieService` | List, Search, Get, Create, Update, Delete, Add/Delete Image |
| `TheatreService` | List, Get, Create, Update, ListScreens, CreateScreen, SeatTemplates |
| `ShowtimeService` | List, Get, Create, Update |
| `SeatService` | GetSeatMap, LockSeats, UnlockSeats |
| `BookingService` | Create, Get, ListUser, Cancel |
| `PaymentService` | Initiate, Callback, GetStatus |

---

## How This Project Was Built

This project was constructed entirely by a **multi-agent AI system** built on top of **Claude Code**. No human wrote any application code — the user designed the agent architecture, approved the system design, and validated checkpoints.

### Claude Code & Skills

[Claude Code](https://claude.ai/claude-code) is Anthropic's CLI for AI-assisted software engineering. It supports a **Skills** system: custom agent personas defined as Markdown files stored in `.claude/skills/<agent-name>/SKILL.md`. Each skill file contains a system prompt that gives an agent its identity, responsibilities, coding standards, and workflow rules.

This project defines **6 skills**, each representing a specialized agent in the build pipeline.

### The Multi-Agent System

```
User
 └── Orchestrator (coordinator)
      ├── Architect (design + review)
      │    └── Haiku Sub-agent (web research)
      ├── Backend Agent (Go implementation)
      ├── Frontend Agent (React implementation)
      ├── Backend Reviewer (code review ↔ Backend Agent)
      └── Frontend Reviewer (code review ↔ Frontend Agent)
```

Each agent operates with a scoped context: it reads only the artifacts relevant to its role, follows strict coding standards defined in its skill, and communicates results to the Orchestrator.

### Agent Definitions

#### Orchestrator — `claude-sonnet-4-6`
The workflow coordinator. Owns the full execution lifecycle across 9 phases. Enforces phase transition gates (e.g., no implementation starts before design is approved), manages user checkpoints, dispatches agents, and maintains `backlog.md` with unresolved issues.

#### Architect — `claude-opus-4-6` (with Haiku sub-agent)
The most capable model in the pipeline. Responsible for:
1. **Research phase**: Spawns a `claude-haiku-4-5` sub-agent to search the web for BookMyShow architecture references, seat locking patterns, and gRPC design patterns.
2. **Design phase**: Uses the research to produce 4 design artifacts (`system-design.md`, `db-schema.md`, `api-contracts.md`, `ui-component-tree.md`).
3. **Boilerplate review**: Reviews the Go project skeleton before implementation begins.
4. **Post-implementation review**: Final architectural review after Backend Reviewer approves.

The Architect enforces clean architecture principles: no DB code in service layer, all errors as gRPC status codes, generated code never manually edited.

#### Backend Agent — `claude-sonnet-4-6`
Go + gRPC specialist. Reads the 3 design artifacts before writing a single line of code. Executes 13 sequential tasks (BK-01 → BK-13) covering: project boilerplate, DB setup, migrations, GORM models, proto definitions, code generation, server bootstrap, JWT auth, repository layer, service layer, interceptor chain, error handling, and OpenAPI export.

Follows strict standards: repository interfaces injected into services (never concrete implementations), all config via Viper, structured Zap logging on every RPC.

#### Frontend Agent — `claude-sonnet-4-6`
React + TypeScript specialist. Reads design artifacts and runs 13 tasks (FE-01 → FE-13) in parallel with the backend. Implements the full UI: routing, Tailwind design system, Zustand stores, TanStack Query hooks, Axios client with JWT refresh interceptor, and all pages. FE-13 (integration) is sequential and waits for backend completion.

JWT tokens stored in Zustand memory only (never localStorage) — a security decision enforced at both the agent and reviewer levels.

#### Backend Reviewer — `claude-sonnet-4-6`
Adversarial reviewer in a gated loop with the Backend Agent. Reviews code against design artifacts and enforces:
- **CRITICAL**: Design adherence, gRPC error handling, security (bcrypt, no secrets in logs, RBAC)
- **MAJOR**: Context propagation, goroutine leaks, observability
- **MINOR**: Naming conventions, unused imports, Makefile completeness

Max 3 iterations. After iteration 3, any remaining CRITICALs go to `backlog.md` and the reviewer issues `APPROVED` to unblock the pipeline.

#### Frontend Reviewer — `claude-sonnet-4-6`
Same adversarial pattern for the frontend. Enforces TypeScript strict mode, no `any` types, correct state ownership, JWT security, React rendering correctness (memo, keys, error boundaries), and TanStack Query conventions.

### Multi-Model Strategy

Different models were selected by cost/capability tradeoff:

| Agent | Model | Reason |
|---|---|---|
| Architect (design + review) | `claude-opus-4-6` | Deep reasoning needed for architecture decisions, schema design, and cross-cutting review |
| Haiku Sub-agent (research) | `claude-haiku-4-5` | Fast web searches; results are fed to Opus for synthesis |
| All other agents | `claude-sonnet-4-6` | Strong coding capability at lower cost for implementation and review tasks |

### Build Workflow (Phase by Phase)

```
Phase 0    → Project structure + all 6 skill files created
Phase 0.5  → Environment setup (Go, MySQL, buf, Node, pnpm verified)
Phase 1    → Architect: Haiku researches → Opus produces 4 design artifacts
Phase 2    → User reviews and approves design  ← HUMAN CHECKPOINT
Phase 3    → Orchestrator breaks design into 26 tasks (13 backend + 13 frontend)
Phase 4    → Backend Agent writes boilerplate → Architect reviews → APPROVED
Phase 5    → Backend Agent (BK-02→BK-13) + Frontend Agent (FE-01→FE-12) run in parallel
Phase 6    → Backend Reviewer ↔ Backend Agent (parallel with Frontend Reviewer ↔ Frontend Agent)
             → Architect reviews backend after Backend Reviewer approves
Phase 7    → Frontend Agent wires all real API calls (FE-13, sequential)
Phase 7.5  → Service bring-up + smoke test (9 checks, all green)
Phase 8    → Orchestrator compiles backlog.md (16 items, 0 unresolved CRITICALs)
```

### Parallel Execution

Phase 5 and Phase 6 used parallel agent execution — a key design decision to reduce total build time:

- **Phase 5**: Backend Agent and Frontend Agent ran simultaneously. The frontend was built against design artifacts and mock data; real API wiring happened in FE-13 after the backend was complete.
- **Phase 6**: Backend Reviewer ↔ Backend Agent and Frontend Reviewer ↔ Frontend Agent ran as two independent review loops at the same time.

### Review Loops

The review system uses a **gated iteration loop** with escalating strictness:

```
Iteration 1 → Full review: CRITICAL + MAJOR + MINOR
Iteration 2 → Re-check prior issues + any new ones
Iteration 3 → CRITICAL only (final pass)

After iteration 3:
  Unresolved CRITICAL → backlog.md (do not block pipeline)
  Unresolved MAJOR/MINOR → accepted as-is
  Reviewer marks: APPROVED
```

All CRITICAL and MAJOR issues in this project were resolved within 3 iterations. The backlog contains no escalated review items — only deferred scope and hardening suggestions.

### Design Artifacts

Before any code was written, the Architect produced 4 design documents in `design/`:

- **`system-design.md`** — Architecture diagram, service boundaries, interceptor chain order, seat locking strategy, JWT flow, clean architecture layers
- **`db-schema.md`** — Full MySQL schema: 20 tables with all indexes, foreign keys, and constraints
- **`api-contracts.md`** — Every gRPC RPC with input/output message shapes, HTTP mappings via grpc-gateway, auth requirements, and error codes
- **`ui-component-tree.md`** — All 12 pages, component hierarchy, state ownership map (TanStack Query vs Zustand vs useState), and API calls per page

These artifacts served as the **single source of truth** for all downstream agents. Every agent (backend, frontend, reviewers) was required to read them before doing any work, and every review was validated against them.

### Task Breakdown

The Orchestrator decomposed the design into 26 atomic tasks:

**Backend (BK-01 → BK-13):** sequential, each depending on the previous
| Task | Description |
|---|---|
| BK-01 | Project boilerplate (go.mod, buf configs, Makefile, folder skeleton) |
| BK-02 | Database connection + GORM + Uber Zap logger |
| BK-03 | 20 SQL migration files (up + down) |
| BK-04 | 19 GORM models with relationships |
| BK-05 | .proto definitions for all 7 services with grpc-gateway annotations |
| BK-06 | buf code generation (pb.go, grpc.pb.go, pb.gw.go, swagger.json) |
| BK-07 | gRPC server + grpc-gateway mux + CORS + Prometheus endpoint |
| BK-08 | JWT pkg + auth interceptor (unary + stream) + AuthService |
| BK-09 | Repository layer (interfaces + MySQL implementations for all domains) |
| BK-10 | Service layer (all 7 gRPC service implementations + seat cleanup job) |
| BK-11 | Interceptor chain: Recovery → Logger → Auth → Metrics → Tracing |
| BK-12 | Error helpers (gRPC status codes → correct HTTP codes via gateway) |
| BK-13 | OpenAPI spec export + `/swagger.json` endpoint |

**Frontend (FE-01 → FE-13):** FE-01 to FE-12 parallel with backend; FE-13 sequential after BK-13
| Task | Description |
|---|---|
| FE-01 | Vite + React 18 + TypeScript boilerplate + folder structure |
| FE-02 | React Router v6 with protected + admin routes |
| FE-03 | Tailwind design system + Layout/Navbar/Footer components |
| FE-04 | Zustand stores (authStore in memory, bookingStore in sessionStorage) |
| FE-05 | Axios client with JWT interceptor + TanStack Query setup + all typed API functions |
| FE-06 | Login + Register pages with validation |
| FE-07 | Home page + movie listing + search (debounced) + filters |
| FE-08 | Movie detail page + showtime selection with date/language filters |
| FE-09 | Seat selection page (colour-coded seat map + lock countdown timer) |
| FE-10 | Booking confirmation + mock payment flow + success screen |
| FE-11 | Booking history page with cancel action |
| FE-12 | Admin pages (Movie / Theatre / Showtime CRUD) |
| FE-13 | Replace all mocks with real API calls; verify JWT + CORS end-to-end |

---

## Known Issues & Backlog

See [`backlog.md`](./backlog.md) for the full list. Summary:

| Priority | Count | Examples |
|---|---|---|
| 🔴 Must-fix before real deployment | 4 | No way to create ADMIN user, JWT secret not enforced in prod, payment is mocked, OTel tracing is a stub |
| 🟡 v1 hardening | 6 | No tests, no rate limiting on auth, refresh token rotation gap, no email verification |
| 🟢 v2 scope | 6 | Docker Compose, Swagger UI, city selector, real image upload, seat template UI |

**No items were escalated from review cycles** — all CRITICAL and MAJOR issues found during Phase 6 were fixed in-cycle by the Backend and Frontend Agents.

---

## Built With

- [Claude Code](https://claude.ai/claude-code) — AI CLI for software engineering
- [Anthropic Claude](https://anthropic.com) — claude-opus-4-6, claude-sonnet-4-6, claude-haiku-4-5
- Multi-agent skill system designed by the project owner

> The agent skill definitions that built this project are in `.claude/skills/`. They can be reused or adapted to build similar projects with the same multi-agent pipeline.
