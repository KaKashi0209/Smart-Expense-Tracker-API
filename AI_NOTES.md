# AI Notes

Honest notes on how this project was built.

## 1. AI-assisted

All source files, tests, Docker setup, and docs were generated in one AI-assisted session, from a full spec (endpoints, validation rules, response format, folder layout).

## 2. Manual work

Direction and verification: defining the exact requirements, then independently running `npm install`, `npm test`, and live `curl` checks against the running server to confirm it actually works, and fixing the bug found along the way (below).

## 3. Reviewed and fixed

- **Query sanitizer bug**: `page`/`limit` came back as strings instead of numbers. Cause: Express 5 makes `req.query` a read-only getter that re-parses on every access, so `express-validator`'s `.toInt()`/`.trim()` on query fields don't persist. Fix: validators now only validate; `Number(...)`/`.trim()` conversion happens explicitly in the controllers.
- **uuid version**: bumped `uuid@10` → `uuid@11` (10 was flagged deprecated for CommonJS).
- **Category matching**: trim both sides before comparing, instead of assuming the query was already clean.

## 4. Bug fixed

The pagination string/number bug above — caught by the `paginates results` test, fixed in the controller, re-verified with `npm test` (22/22 passing) and manual curl checks.

## 5. Rejected suggestions

- **Bare JSON for summaries** (matching the spec's literal example) — rejected in favor of the standard `{ success, message, data }` envelope everywhere, since the spec also says *all* responses should use it. Noted in the README.
- **`asyncHandler` wrapper** — skipped; Express 5 already forwards rejected promises to the error handler.
- **`.escape()` sanitizer** on title/category — skipped; it HTML-encodes characters like `&`, which would corrupt stored data in a JSON API with no HTML renderer. `.trim()` is used instead.
- **ESLint/Prettier** — skipped, not in the spec's dependency list.

## 6. Architecture

`Route → Controller → Service → Repository → JSON file`, kept as asked instead of collapsing layers:

- Controllers stay thin (HTTP only); services hold business rules (filter/sort/paginate/summaries); only the repository knows a JSON file exists.
- `fileStorage.js` is generic (path + data in, safe read/write out); `expense.repository.js` is the only file that's expense-specific.
- Swapping JSON for a real database later means rewriting the repository only.
- No DI container/classes — plain function modules, since there's only one implementation of each layer to justify.

## 7. Tests

Four files, one per behavior area, each covering happy path + validation errors + business-rule edges:

- `expense.test.js` — create, 3 separate invalid-payload cases, list, filter, sort, pagination boundary.
- `search.test.js` — match by title, match by category, no-match, missing `q`.
- `summary.test.js` — one fixture (2 months, 3 categories) checked against overall/category/monthly summaries independently, plus monthly validation errors.
- `delete.test.js` — delete + confirm gone, 404 vs 400 (nonexistent id vs malformed id).

Each test file uses its own storage file (`tests/setupStorage.js`) so suites can't interfere with each other. 22/22 tests pass, ~91% statement coverage.

## 8. Scalability

- **Adding features**: new resource = new route/controller/service/repository files; nothing existing changes.
- **Query performance**: single `O(n)` pass per request for filter/sort/search/summary; pagination caps response size.
- **Concurrency**: writes are queued and atomic (temp file + rename) per file path, safe within one process.
- **Known limit**: the write queue is in-process memory, so multiple instances sharing one `expenses.json` would race each other. This is the honest ceiling of a JSON-file backend — the repository boundary exists so a database swap fixes it later.

## 9. How layers connect

Plain `require()`, one direction only (routes → controllers → services → repository/model → utils/config):

```
expense.routes.js       → controller, validation middleware, validators
expense.controller.js   → service, ApiResponse
expense.service.js      → repository, model, ApiError, logger
expense.repository.js   → config, fileStorage
app.js                  → routes, notFound + error middleware (registered last)
server.js               → app
```

Nothing lower ever requires something above it — the repository has never heard of `req`/`res`. All config (port, storage path, API prefix) is read once in `config/config.js` from `process.env`; no file hardcodes these values, which is also what lets tests redirect storage just by setting an env var before requiring the app.
