# Developer Notes Contract

A small Soroban contract for storing one developer note per authenticated
address.

## Methods

- `set_note(author, note)`: Stores or replaces a note. Requires `author` auth.
- `get_note(author)`: Returns the note for an address, if present.
- `remove_note(author)`: Removes the note. Requires `author` auth.

## Build

```bash
cargo build --release --target wasm32-unknown-unknown
```

## Test

```bash
cargo test
```
