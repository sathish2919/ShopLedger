# ShopLedger

Local Node.js and Express application for retail billing, inventory, orders, and customer ledgers.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `data/db.example.json` to `data/db.json`.
3. Start the app with `npm start` and open <http://localhost:3000>.

Run the test suite with `node --test`.

`data/db.json` is the local data store and is ignored by Git. Keep customer and transaction data out of commits.
Set the `ADMIN_KEY` environment variable to enable the admin export endpoint; it returns HTTP 403 while the key is unset.
