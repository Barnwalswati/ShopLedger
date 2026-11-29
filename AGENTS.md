# Repository Guidelines

## Project Structure & Module Organization

This is a small Node.js and Express POS, Khata ledger, and GST invoicing app. `server.js` starts the app and mounts routes. HTTP handlers live in `routes/` (`orders.js`, `products.js`, `customers.js`, `reports.js`); business logic and JSON persistence live in `lib/`. The browser interface is in `public/` (`index.html`, `js/`, `css/`). `config.js` holds shop, tax, coupon, and inventory settings. `data/db.json` is the local application store. There is no test directory or test suite in the repository.

## Build, Test, and Development Commands

- `npm start` runs `node server.js` and serves the app on the configured port (default 3000).
- `npm test` is currently a placeholder that exits with an error; no automated tests are configured.
- No build, lint, or formatter command is configured. For a change, inspect the affected route and library together; exercise the relevant UI/API flow in a suitable development copy.

## Coding Style & Naming Conventions

Follow the existing CommonJS style (`require`, `module.exports`) and two-space indentation. Use lower camel case for functions and variables, and descriptive lowercase filenames such as `inventory.js`. Keep route handlers focused on HTTP input/output and put reusable business rules in `lib/`. Preserve the JSON field names already used by the code (`id`, `sku`, `hsn`, `stock`, `reserved`; order line `qty`). There is no configured formatter or linter.

## Testing Guidelines

No framework, coverage target, or test naming convention is established. If adding tests, first add a real test runner and document its command; cover order creation, inventory boundaries and cancellation, Khata reversals, coupon calculations, and GST totals. Do not treat the current `npm test` placeholder as verification.

## Commit & Pull Request Guidelines

No Git commit history was available to establish a commit-message convention. Use a short imperative subject (for example, `Fix order cancellation stock release`). PRs should explain behavior changes, link the related issue when available, list verification performed, and include screenshots for visible UI changes.

## Data & Configuration

Keep credentials out of source control; `config.js` currently contains an admin key. `data/db.json` is live application data in this repository: avoid replacing it during development, and do not commit customer or transaction data from local testing.
