# ShopLedger

Local Node.js and Express application for retail billing, inventory, orders, and customer ledgers.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `data/db.example.json` to `data/db.json`.
3. Start the app with `npm start` and open <http://localhost:3000>.

Run the test suite with `node --test`.

`data/db.json` is the local data store and is ignored by Git. Keep customer and transaction data out of commits.
The admin export endpoint uses the built-in demo key `shopledger-admin-2021`; set `ADMIN_KEY` to override it.
