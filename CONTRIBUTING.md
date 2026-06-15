# Contributing

Thanks for improving Stellar Developer Toolkit.

## Checks

Backend:

```bash
cd backend
cargo fmt --check
cargo clippy --all-targets --all-features -- -D warnings
cargo test
```

Frontend:

```bash
cd frontend
npm ci
npm run lint
npm run build
```

Contracts:

```bash
cd smart-contracts/notes-contract
cargo fmt --check
cargo test
```

## Pull Requests

- Keep changes focused.
- Add or update tests for behavior changes.
- Update documentation when configuration, endpoints, or workflows change.
- Include screenshots for UI changes.
