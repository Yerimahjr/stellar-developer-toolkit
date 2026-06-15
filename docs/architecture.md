# Architecture

The toolkit is a monorepo with independently deployable packages.

## Backend

The backend is a Rust Axum API. It validates Stellar public account IDs locally
and reads account data from Horizon. The Horizon base URL is selected by
`STELLAR_NETWORK`.

## Frontend

The frontend is a React + Vite + TypeScript app. It uses `VITE_API_BASE_URL` to
call the backend and provides developer-focused inspection views.

## Smart Contracts

The Soroban contract stores developer notes keyed by the authenticated author.
It is intentionally small so teams can extend it with indexing, access control,
or richer note metadata.
