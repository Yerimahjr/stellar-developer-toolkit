FROM rust:1-bookworm AS builder

WORKDIR /app
COPY Cargo.toml ./
COPY src ./src
RUN cargo build --release

FROM debian:bookworm-slim AS runtime

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY --from=builder /app/target/release/stellar-toolkit-backend /usr/local/bin/stellar-toolkit-backend

ENV BACKEND_HOST=0.0.0.0
ENV BACKEND_PORT=8080
EXPOSE 8080

CMD ["stellar-toolkit-backend"]
