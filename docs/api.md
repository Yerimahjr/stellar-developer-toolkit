# API Reference

## `GET /health`

Returns process health.

## `GET /api/network/status`

Returns the configured Stellar network, Horizon URL, Horizon health status, and
latest ledger metadata when available.

## `GET /api/wallets/:address/validate`

Returns whether the supplied value is a syntactically valid Stellar public
account ID.

## `GET /api/accounts/:account_id/balances`

Returns balances for a Stellar account from Horizon.

## `GET /api/accounts/:account_id/transactions?limit=20&cursor=...`

Returns recent transactions for an account from Horizon.
