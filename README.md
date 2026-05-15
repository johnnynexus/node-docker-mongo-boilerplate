# Node + TypeScript + Express + MongoDB Boilerplate

Production-leaning starter for a containerized REST API. TypeScript-first, strict
config, structured logging, validated requests, layered errors, secured by default.

## Stack

| Concern         | Choice                                              |
|-----------------|-----------------------------------------------------|
| Language        | TypeScript (NodeNext, strict)                       |
| Runtime         | Node.js >= 20                                       |
| HTTP            | Express 5                                           |
| Database        | MongoDB via Mongoose                                |
| Validation      | Zod                                                 |
| Logging         | pino + pino-http (request-id correlation)           |
| Security        | helmet, cors, express-rate-limit, compression       |
| Dev runner      | tsx (watch, no build step)                          |
| Build           | tsc → `dist/`                                       |
| Tests           | Vitest + Supertest                                  |
| Lint / Format   | ESLint (flat, typescript-eslint) + Prettier         |
| Container       | Multi-stage Dockerfile, non-root runtime user       |

## Layout

```
api/
├── src/
│   ├── index.ts                       entrypoint, fatal-error guard
│   ├── lib/
│   │   ├── config.ts                  typed AppConfig from env
│   │   ├── logger.ts                  pino instance, redaction
│   │   ├── server.ts                  express bootstrap, graceful shutdown
│   │   └── initializers/
│   │       ├── index.ts               orderly setup pipeline
│   │       ├── setupSecurity.ts       helmet, cors, rate-limit, compression
│   │       ├── mongo.ts               mongoose.connect + listeners
│   │       ├── setupRoutes.ts         mount router under api.prefix
│   │       └── setupErrorHandler.ts   404 + global error middleware
│   ├── middleware/
│   │   ├── asyncHandler.ts            async route → next(err) wrapper
│   │   ├── validate.ts                zod schema runner → PayloadError
│   │   ├── requestLogger.ts           pino-http, x-request-id correlation
│   │   └── errorHandler.ts            mongoose error mapping, JSON response
│   ├── errors/                        BaseError, PayloadError, NotFoundError, InternalError
│   ├── routes/
│   │   ├── index.ts                   router factory
│   │   ├── defaults.ts                /healthz, /ping (405 method-not-allowed)
│   │   ├── userRouter.ts              CRUD using validate + asyncHandler
│   │   └── schemas/userSchemas.ts     zod request schemas
│   ├── services/user/UserService.ts   data access, field whitelisting
│   └── models/UserSchema.ts           mongoose schema (timestamps, select:false)
├── test/                              vitest specs (.test.ts)
├── tsconfig.json                      build config (NodeNext, strict)
├── tsconfig.test.json                 typecheck config (incl. tests, noEmit)
├── eslint.config.js                   flat config
├── vitest.config.js
├── Dockerfile                         build → deps → runtime stages
├── .dockerignore
└── .env.example                       template for .env.development
```

## Getting started

### Prerequisites

- Node.js >= 20
- Docker (only required for the containerized workflow)

### 1. Install

```bash
cd api
npm install
```

### 2. Configure environment

Two env locations, two consumers:

| File                        | Used by                                              |
|-----------------------------|------------------------------------------------------|
| `./.env` (repo root)        | `docker compose` interpolation + `api` container env |
| `./api/.env.development`    | `npm run start:dev` (tsx watch, host-side)           |

Bootstrap both from the templates:

```bash
cp .env.example .env                        # repo root → for docker compose
cp api/.env.example api/.env.development    # api dir   → for local dev runner
```

Edit credentials in both. Variables read by `src/lib/config.ts`:

| Variable                | Default     | Notes                                 |
|-------------------------|-------------|---------------------------------------|
| `PORT`                  | `3000`      |                                       |
| `NODE_ENV`              | `development` |                                     |
| `LOG_LEVEL`             | dev: `debug`, prod: `info` | pino level             |
| `MONGO_PROTOCOL`        | —           | e.g. `mongodb://`                     |
| `MONGO_URL`             | —           | host:port (`my-app-db:27017`)         |
| `MONGO_USERNAME`        | —           |                                       |
| `MONGO_PASSWORD`        | —           |                                       |
| `MONGO_DB_NAME`         | —           |                                       |
| `TRUST_PROXY`           | `1`         | hops to trust for `req.ip`            |
| `CORS_ORIGIN`           | `*`         | comma-separated allowlist             |
| `RATE_LIMIT_WINDOW_MS`  | `60000`     |                                       |
| `RATE_LIMIT_MAX`        | `100`       | requests per window per IP            |

### 3. Run

```bash
# from repo root — builds image, starts mongo + api with healthchecks
docker compose up -d

# OR — local dev with tsx watch (requires a running mongo)
cd api && npm run start:dev
```

API listens on `http://localhost:3000` under prefix `/api/v1`.

For the compose path: `mongo` waits for healthy before `api` starts; `api`
exposes `/api/v1/healthz` which compose uses as its own healthcheck.
Mongo data persists in the `mongo-data` named volume.

## Scripts

```bash
npm run start:dev      # tsx watch, --env-file=.env.development
npm run build          # tsc → dist/
npm start              # node dist/index.js (production)
npm run typecheck      # tsc -p tsconfig.test.json (incl. tests, noEmit)
npm run lint           # eslint .
npm run lint:fix       # eslint . --fix
npm run format         # prettier --write .
npm run format:check   # prettier --check .
npm test               # vitest run
npm run test:watch     # vitest
npm run test:coverage  # vitest run --coverage
npm run docker:build   # docker build local image
npm run docker:run     # docker run -p 3000:3000
npm run docker:stop    # docker stop api
```

## API surface

All routes mounted under `/api/v1`.

### System

| Method | Path        | Response                      |
|--------|-------------|-------------------------------|
| GET    | `/healthz`  | `{ "status": "ok" }`          |
| GET    | `/ping`     | `{ "message": "pong" }`       |
| *      | `/ping`     | 405 method-not-allowed JSON   |
| *      | unmatched   | 404 typed `NotFoundError`     |

### User

| Method | Path           | Body / Params                       |
|--------|----------------|-------------------------------------|
| POST   | `/user`        | `createUserBody` (strict)           |
| GET    | `/user/:_id`   | ObjectId                            |
| PUT    | `/user/:_id`   | `updateUserBody` (strict, ≥1 field) |
| DELETE | `/user/:_id`   | ObjectId                            |

`createUserBody`:

```json
{
  "name":   { "first": "Jane", "last": "Doe" },
  "email":  "jane@example.com",
  "active": true,
  "banned": false,
  "locale": "en-US"
}
```

Unknown fields are rejected (`.strict()`). `email` is lowercased + trimmed.
Update body uses the same shape but every field is optional, with the constraint
that at least one is present.

## Error contract

All errors return one shape:

```json
{
  "error": {
    "type":      "payload | not_found | internal",
    "code":      400,
    "messages":  ["..."],
    "key":       "field.path | [\"field.path\", ...] | null",
    "service":   "user | null",
    "timestamp": 1778778252675
  }
}
```

Sources mapped to `PayloadError` (400) by `errorHandler`:

- `ZodError` from `validate(...)` middleware
- Mongoose `ValidationError`
- Mongoose `CastError`
- Mongo duplicate-key error (`code 11000`)

Anything else falls through to `InternalError` (500). 5xx responses are logged
with the request-id via `req.log` (pino).

Routes throw — they don't `try/catch`. `asyncHandler` forwards to `next(err)`,
the global handler serializes.

## Logging

`pino` JSON to stdout. Every request gets a `x-request-id` (honors inbound
`x-request-id` header, otherwise generates a UUID; echoes back on the response).
`req.log` is a child logger bound to that id, automatically used inside the
error handler for 5xx events. Sensitive fields (`authorization`, `cookie`,
`*.password`, `*.token`) are redacted.

## Security defaults

- `helmet()` (CSP, HSTS, X-Frame-Options, etc.)
- `cors()` with credential support, allowlist via `CORS_ORIGIN`
- `compression()`
- `express-rate-limit` (100 req / minute / IP by default)
- `express.json({ limit: "100kb" })`
- `x-powered-by` disabled
- `trust proxy` configurable
- Mongo password redacted in connection log
- Service-layer field whitelist on user create/update (no prototype pollution
  surface from `req.body`)

## Process lifecycle

`startServer()` registers handlers for `SIGTERM`, `SIGINT`,
`unhandledRejection`, `uncaughtException`. On a signal, the HTTP server stops
accepting new connections, mongoose disconnects, then the process exits.
A 10-second hard-kill timer guarantees forward progress.

## Testing

```bash
npm test
```

Vitest discovers `test/**/*.test.ts` and `src/**/*.test.ts`. Bundled specs
cover the error classes and zod schemas. Add integration tests with
`supertest` against the exported `app` (export `app` from `lib/server.ts` if
you need to mount it without listening).

## Docker

```bash
# build the image only
docker build -t my-app/express-api:latest-dev ./api

# bring up the full stack
docker compose up -d --build
docker compose logs -f api
docker compose down -v        # also drops the mongo volume
```

`docker-compose.yaml`:

- `mongo` — `mongo:7`, root creds from root `.env`, healthcheck via `mongosh ping`,
  data in named volume `mongo-data`
- `api` — built from `./api`, env injected via root `.env`, depends on
  `mongo: service_healthy`, healthcheck hits `/api/v1/healthz`, `MONGO_URL`
  overridden to `mongo:27017`, `NODE_ENV=production`

Image stages:

1. **build** — installs all deps, runs `tsc` to produce `dist/`
2. **deps**  — installs runtime-only deps
3. **runtime** — copies `dist/` + `node_modules` (prod), runs as non-root
   `app` user, `CMD ["node", "dist/index.js"]`

`.dockerignore` keeps `node_modules`, `.env*`, `.git`, `dist` out of the
build context.

## Adding a resource

1. Schema  — `src/models/<X>Schema.ts`
2. Service — `src/services/<x>/<X>Service.ts` with field whitelisting
3. Zod    — `src/routes/schemas/<x>Schemas.ts` (export inferred types)
4. Router — `src/routes/<x>Router.ts` using `validate(...)` + `asyncHandler(...)`
5. Wire   — register in `src/routes/index.ts` (gate via `config.routes.<x>`)
6. Test   — `test/<x>Schemas.test.ts` + service/integration tests
