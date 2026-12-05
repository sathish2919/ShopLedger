# Repository Guidelines

## Project Structure & Module Organization

This repository is a CommonJS Node.js and Express application. `server.js` creates the app and mounts the API routes in `routes/` (`products.js`, `orders.js`, `customers.js`, and `reports.js`). Business logic is kept in focused modules under `lib/`, including pricing, tax, inventory, orders, reports, invoices, and ledger operations. Static browser assets live in `public/` (`index.html`, `css/`, and `js/`). `data/db.json` is the local JSON data store; `docs/architecture.svg` shows the architecture. There is currently no dedicated test directory.

## Build, Test, and Development Commands

- `npm install` installs the dependencies declared in `package-lock.json`.
- `npm start` runs `node server.js` and starts the app on the port configured in `config.js` (currently intended for local use).
- No build command is defined; the browser assets are served directly from `public/`.
- `npm test` is only a placeholder that exits with an error because no test suite is configured. Do not treat it as validation.

## Coding Style & Naming Conventions

Follow the existing style: CommonJS `require`/`module.exports`, `var` declarations, single-quoted strings, semicolons, and two-space indentation. Use descriptive lower camelCase for variables and functions, and lowercase file names such as `lib/inventory.js`. Keep route wiring in `routes/` and reusable business rules in `lib/`; avoid duplicating calculations across endpoints. No formatter or linter is configured, so match nearby code and keep changes focused.

## Testing Guidelines

There is no test framework, test naming convention, or coverage requirement configured yet. For changes, manually exercise the affected API or browser flow and review the resulting behavior. If adding tests, introduce a repeatable test command and document the framework and file convention in `package.json` and this guide.

## Commit & Pull Request Guidelines

Git history is not available in this checkout, so no repository-specific commit convention could be confirmed. Use short imperative commit subjects (for example, `Fix order discount rounding`). Pull requests should explain the user-visible change, note affected routes or modules, include steps used to validate it, and attach screenshots for UI changes. Link a related issue when one exists.

## Data and Configuration

The app reads and writes `data/db.json` directly. Preserve valid JSON and avoid committing real customer or transaction data. Keep environment-specific settings in `config.js` or environment variables rather than hard-coding secrets; never include credentials in commits.
