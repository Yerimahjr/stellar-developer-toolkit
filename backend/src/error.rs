use axum::{http::StatusCode, response::IntoResponse, Json};
use serde::Serialize;

#[derive(Debug, thiserror::Error)]
pub enum ApiError {
    #[error("invalid Stellar account address")]
    InvalidAddress,
    #[error("resource not found on the selected Stellar network")]
    NotFound,
    #[error("unsupported Stellar network")]
    UnsupportedNetwork,
    #[error("Horizon request failed: {0}")]
    Horizon(String),
}

#[derive(Serialize)]
struct ErrorResponse {
    error: String,
}

impl IntoResponse for ApiError {
    fn into_response(self) -> axum::response::Response {
        let message = self.to_string();
        let status = match self {
            Self::InvalidAddress => StatusCode::BAD_REQUEST,
            Self::NotFound => StatusCode::NOT_FOUND,
            Self::UnsupportedNetwork => StatusCode::BAD_REQUEST,
            Self::Horizon(_) => StatusCode::BAD_GATEWAY,
        };

        (status, Json(ErrorResponse { error: message })).into_response()
    }
}
