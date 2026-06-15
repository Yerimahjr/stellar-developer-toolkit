# Deployment

## Backend

Set:

- `STELLAR_NETWORK`: `testnet`, `public`, or `futurenet`
- `BACKEND_HOST`: bind host, default `0.0.0.0`
- `BACKEND_PORT`: bind port, default `8080`
- `CORS_ALLOWED_ORIGIN`: allowed browser origin

```bash
cd backend
cargo build --release
./target/release/stellar-toolkit-backend
```

## Frontend

Set `VITE_API_BASE_URL` at build time.

```bash
cd frontend
npm ci
npm run build
```

Serve `frontend/dist` through a static web server or CDN.

## Smart Contract

```bash
cd smart-contracts/notes-contract
cargo build --release --target wasm32-unknown-unknown
```

Deploy and invoke with Soroban CLI according to your target network profile.
