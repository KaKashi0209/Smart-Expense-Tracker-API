# Smart Expense Tracker API

A clean, production-quality REST API for tracking personal expenses. Built with Node.js and Express, backed by a local JSON file (no database), following a layered clean-architecture design.

## Overview

The API lets clients create expenses, list them with filtering/sorting/pagination, search by title or category, delete them, and pull summaries (overall, per-category, and monthly). Every request is validated, every response follows one of two consistent envelopes, and all business rules live outside the HTTP layer so they can be tested and reused independently of Express.

## Architecture

Requests flow through a single, one-directional pipeline:

```
Route -> Middleware (validation) -> Controller -> Service -> Repository -> JSON file
```

- **Routes** wire URLs to controllers and attach validation chains. No logic.
- **Controllers** are thin HTTP adapters: parse the request, call a service method, shape the response. No business logic.
- **Services** own all business rules — filtering, sorting, pagination, search, summaries, and validation of state (e.g. "does this id exist?"). Framework-agnostic; could be reused by a CLI or a different transport.
- **Repositories** are the only layer that knows about persistence. They expose `readExpenses()` / `writeExpenses()` plus small CRUD helpers, and delegate the actual file I/O to a generic storage utility.
- **Models** define how a raw payload becomes a stored `Expense` (assigns a UUID, normalizes fields).

This keeps each layer replaceable in isolation — e.g. the JSON file could be swapped for a real database by rewriting only `expense.repository.js`.

## Folder Structure

```
expense-tracker/
├── README.md
├── AI_NOTES.md
├── Dockerfile
├── docker-compose.yml
├── package.json
├── .gitignore
├── jest.config.js
├── src/
│   ├── app.js                        # Express app: middleware, routes, error handling
│   ├── server.js                     # Boots the HTTP server
│   ├── config/
│   │   └── config.js                 # Centralized env-driven configuration
│   ├── routes/
│   │   └── expense.routes.js
│   ├── controllers/
│   │   └── expense.controller.js
│   ├── services/
│   │   └── expense.service.js        # Business logic: filter/sort/paginate/search/summaries
│   ├── repositories/
│   │   └── expense.repository.js     # Persistence-only layer
│   ├── models/
│   │   └── expense.model.js          # Expense factory (assigns UUID, normalizes fields)
│   ├── middlewares/
│   │   ├── error.middleware.js       # Centralized error handler
│   │   ├── validation.middleware.js  # Runs express-validator chains
│   │   └── notFound.middleware.js    # 404 for unmatched routes
│   ├── validators/
│   │   └── expense.validator.js      # express-validator rule sets
│   └── utils/
│       ├── ApiError.js
│       ├── ApiResponse.js
│       ├── logger.js
│       └── fileStorage.js            # Generic, reusable JSON read/write helper
├── storage/
│   └── expenses.json                 # Data file (acts as the "database")
└── tests/
    ├── setupStorage.js                # Test helper: isolated storage per test file
    ├── expense.test.js
    ├── summary.test.js
    ├── search.test.js
    └── delete.test.js
```

## Features

- Create, list, search, and delete expenses
- Filter by category, sort by `date`/`amount`, paginate with `page`/`limit`
- Case-insensitive search across title and category
- Overall summary, per-category summary, and monthly summary (grouped by category)
- Centralized request validation (express-validator) with detailed error payloads
- Centralized error handling with a consistent error envelope
- Consistent success envelope across every 2xx response
- Safe, atomic, queued JSON file writes (no corruption under concurrent requests)
- Security middleware: Helmet, CORS, compression
- Structured JSON logging for application events + Morgan for HTTP access logs
- Dockerized, with data persisted via a bind-mounted volume

## API Documentation

Base URL: `http://localhost:3000/api/v1`

All successful responses follow:

```json
{ "success": true, "message": "…", "data": { } }
```

All error responses follow:

```json
{ "success": false, "message": "…", "error": "ERROR_CODE" }
```

Validation errors additionally include a `details` array of `{ field, message }`.

### Create Expense

`POST /expenses`

Request body:

```json
{ "title": "Lunch", "amount": 250, "category": "Food", "date": "2026-08-01" }
```

- `201 Created` with the created expense (including its generated `id`)
- `400` with `error: "VALIDATION_ERROR"` if title/category are missing or empty, amount is not `> 0`, or date is not valid ISO 8601

### List Expenses

`GET /expenses?category=Food&sort=date&order=desc&page=1&limit=10`

Query params (all optional):

| Param      | Values              | Default |
|------------|---------------------|---------|
| `category` | any non-empty string | none (no filter) |
| `sort`     | `date` \| `amount`   | none (insertion order) |
| `order`    | `asc` \| `desc`      | `asc` |
| `page`     | positive integer     | `1` |
| `limit`    | 1–100                | `10` |

Response `data`:

```json
{
  "items": [ { "id": "…", "title": "Lunch", "amount": 250, "category": "Food", "date": "2026-08-01" } ],
  "pagination": { "page": 1, "limit": 10, "totalItems": 1, "totalPages": 1 }
}
```

### Search Expenses

`GET /expenses/search?q=lunch`

Case-insensitive match against `title` and `category`. `q` is required. Response `data` is an array of matching expenses.

### Overall / Category Summary

`GET /expenses/summary`

```json
{ "total": 5000, "count": 25 }
```

`GET /expenses/summary?category=Food`

```json
{ "category": "Food", "total": 1500 }
```

### Monthly Summary

`GET /expenses/summary/monthly?year=2026&month=8`

```json
{
  "month": "2026-08",
  "total": 3500,
  "count": 12,
  "categories": { "Food": 1500, "Travel": 1200, "Shopping": 800 }
}
```

`year` and `month` (1–12) are both required.

### Delete Expense

`DELETE /expenses/:id`

- `204 No Content` on success (no body)
- `400` if `:id` is not a valid UUID
- `404` with `error: "RESOURCE_NOT_FOUND"` if no expense has that id

### Health Check

`GET /health` — returns `200` with service uptime. Not versioned, used for container/orchestrator liveness checks.

## Installation

Requires Node.js 18+.

```bash
npm install
```

## Environment Variables

Create a `.env` file in the project root and adjust as needed (all have sensible defaults if omitted):

| Variable            | Description                                  | Default                 |
|---------------------|-----------------------------------------------|--------------------------|
| `PORT`              | HTTP port the server listens on               | `3000`                  |
| `NODE_ENV`          | `development` \| `production` \| `test`        | `development`            |
| `API_PREFIX`        | Prefix mounted before `/expenses`             | `/api/v1`                |
| `STORAGE_FILE_PATH` | Path to the JSON data file (relative to CWD, or absolute) | `storage/expenses.json` |

## Running Locally

```bash
npm install
npm run dev      # nodemon, auto-restarts on change
# or
npm start         # plain node
```

The API is then available at `http://localhost:3000/api/v1/expenses`.

## Running with Docker

```bash
docker compose up --build
```

This builds the image, starts the container, exposes port `3000`, and bind-mounts `./storage` so expense data survives container restarts.

## Running Tests

```bash
npm test               # runs the full Jest + Supertest suite
npm run test:coverage  # same, with a coverage report
```

Each test file points at its own isolated JSON file under `storage/` (via `tests/setupStorage.js`) so test suites never interfere with each other or with your local `storage/expenses.json`.

## Example Requests

```bash
# Create
curl -X POST http://localhost:3000/api/v1/expenses \
  -H "Content-Type: application/json" \
  -d '{"title":"Lunch","amount":250,"category":"Food","date":"2026-08-01"}'

# List, filtered and paginated
curl "http://localhost:3000/api/v1/expenses?category=Food&page=1&limit=10"

# Search
curl "http://localhost:3000/api/v1/expenses/search?q=lunch"

# Monthly summary
curl "http://localhost:3000/api/v1/expenses/summary/monthly?year=2026&month=8"

# Delete
curl -X DELETE http://localhost:3000/api/v1/expenses/<id>
```

## Assumptions

- No authentication/authorization was requested, so none is implemented — every request is treated as trusted.
- `GET /expenses/summary` doubles as both the "overall" and "by category" endpoint, distinguished by the presence of the `category` query parameter, per the spec's own examples.
- Category filtering/matching is case-insensitive exact match (not substring) everywhere except the dedicated `/search` endpoint, which is substring-based.
- `amount` accepts decimal values; sums are rounded to 2 decimal places to avoid floating-point drift.
- A single shared JSON file is an intentional constraint of the assignment; it is adequate for a single-instance deployment but is not safe for multi-instance horizontal scaling (see below).

## Future Improvements

- Swap the JSON-file repository for a real database (Postgres/Mongo) behind the same repository interface — no other layer would need to change.
- Add authentication (API keys or JWT) and per-user expense scoping.
- Add update (`PATCH`/`PUT`) support for existing expenses.
- Add rate limiting (e.g. `express-rate-limit`) for public deployments.
- Add OpenAPI/Swagger documentation generated from the validators.
- Support CSV/PDF export for monthly reports.

## Notes on the Chosen Stack

- **Express 5** is used (not 4). Express 5 forwards rejected promises from `async` route handlers/middleware to the error handler automatically, so controllers stay free of repetitive `try/catch` boilerplate.
- One consequence: Express 5 makes `req.query` a read-only getter that re-parses the raw query string on each access, so `express-validator` sanitizers that mutate query values (`.toInt()`, `.trim()`) don't persist. This project's query validators therefore validate only; the necessary `Number(...)`/`.trim()` conversions happen explicitly in the controllers at the point of use.
