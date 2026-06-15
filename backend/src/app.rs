use axum::{
    http::{header::CONTENT_TYPE, HeaderValue, Method},
    routing::get,
    Router,
};
use tower_http::{cors::CorsLayer, trace::TraceLayer};

use crate::{config::Config, horizon::HorizonClient, routes, routes::AppState};

pub fn build_router(config: Config, horizon: HorizonClient) -> Router {
    let cors = HeaderValue::from_str(&config.cors_allowed_origin)
        .map(|origin| {
            CorsLayer::new()
                .allow_origin(origin)
                .allow_methods([Method::GET])
                .allow_headers([CONTENT_TYPE])
        })
        .unwrap_or_else(|_| CorsLayer::permissive());

    let state = AppState { config, horizon };

    Router::new()
        .route("/health", get(routes::health))
        .route("/api/network/status", get(routes::network_status))
        .route(
            "/api/wallets/:address/validate",
            get(routes::validate_wallet),
        )
        .route("/api/assets", get(routes::assets))
        .route(
            "/api/accounts/:account_id/balances",
            get(routes::account_balances),
        )
        .route(
            "/api/accounts/:account_id/transactions",
            get(routes::account_transactions),
        )
        .layer(cors)
        .layer(TraceLayer::new_for_http())
        .with_state(state)
}
