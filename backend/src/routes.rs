use axum::{
    extract::{Path, Query, State},
    Json,
};
use serde::{Deserialize, Serialize};

use crate::{
    config::{Config, StellarNetwork},
    error::ApiError,
    horizon::{Asset, Balance, HorizonClient, Transaction},
    stellar::is_valid_public_account_id,
};

#[derive(Clone)]
pub struct AppState {
    pub config: Config,
    pub horizon: HorizonClient,
}

#[derive(Serialize)]
pub struct HealthResponse {
    status: &'static str,
}

pub async fn health() -> Json<HealthResponse> {
    Json(HealthResponse { status: "ok" })
}

#[derive(Serialize)]
pub struct NetworkStatusResponse {
    network: StellarNetwork,
    horizon_url: String,
    horizon_available: bool,
    horizon_version: Option<String>,
    core_version: Option<String>,
    latest_ledger: Option<u64>,
    network_passphrase: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct NetworkQuery {
    pub network: Option<String>,
}

pub async fn network_status(
    State(state): State<AppState>,
    Query(query): Query<NetworkQuery>,
) -> Result<Json<NetworkStatusResponse>, ApiError> {
    let network = selected_network(&state, query.network.as_deref())?;
    let horizon = horizon_for_network(&state, network);
    let root = horizon.root().await.ok();

    Ok(Json(NetworkStatusResponse {
        network,
        horizon_url: state.config.horizon_url_for(network),
        horizon_available: root.is_some(),
        horizon_version: root
            .as_ref()
            .and_then(|value| value.horizon_version.clone()),
        core_version: root.as_ref().and_then(|value| value.core_version.clone()),
        latest_ledger: root.as_ref().and_then(|value| {
            value
                .core_latest_ledger
                .or(value.history_latest_ledger)
                .or(value.history_elder_ledger)
        }),
        network_passphrase: root.and_then(|value| value.network_passphrase),
    }))
}

#[derive(Serialize)]
pub struct WalletValidationResponse {
    address: String,
    valid: bool,
}

pub async fn validate_wallet(Path(address): Path<String>) -> Json<WalletValidationResponse> {
    Json(WalletValidationResponse {
        valid: is_valid_public_account_id(&address),
        address,
    })
}

#[derive(Serialize)]
pub struct BalancesResponse {
    account_id: String,
    balances: Vec<Balance>,
}

pub async fn account_balances(
    State(state): State<AppState>,
    Path(account_id): Path<String>,
    Query(query): Query<NetworkQuery>,
) -> Result<Json<BalancesResponse>, ApiError> {
    ensure_valid_account_id(&account_id)?;

    let network = selected_network(&state, query.network.as_deref())?;
    let account = horizon_for_network(&state, network)
        .account(&account_id)
        .await?;

    Ok(Json(BalancesResponse {
        account_id,
        balances: account.balances,
    }))
}

#[derive(Debug, Deserialize)]
pub struct TransactionsQuery {
    pub limit: Option<u8>,
    pub cursor: Option<String>,
    pub network: Option<String>,
}

#[derive(Serialize)]
pub struct TransactionsResponse {
    account_id: String,
    transactions: Vec<Transaction>,
}

pub async fn account_transactions(
    State(state): State<AppState>,
    Path(account_id): Path<String>,
    Query(query): Query<TransactionsQuery>,
) -> Result<Json<TransactionsResponse>, ApiError> {
    ensure_valid_account_id(&account_id)?;

    let network = selected_network(&state, query.network.as_deref())?;
    let limit = query.limit.unwrap_or(20).clamp(1, 200);
    let transactions = horizon_for_network(&state, network)
        .transactions(&account_id, limit, query.cursor.as_deref())
        .await?;

    Ok(Json(TransactionsResponse {
        account_id,
        transactions: transactions.embedded.records,
    }))
}

#[derive(Debug, Deserialize)]
pub struct AssetQuery {
    pub asset_code: Option<String>,
    pub asset_issuer: Option<String>,
    pub limit: Option<u8>,
    pub network: Option<String>,
}

#[derive(Serialize)]
pub struct AssetsResponse {
    network: StellarNetwork,
    assets: Vec<Asset>,
}

pub async fn assets(
    State(state): State<AppState>,
    Query(query): Query<AssetQuery>,
) -> Result<Json<AssetsResponse>, ApiError> {
    if let Some(asset_issuer) = query.asset_issuer.as_deref() {
        ensure_valid_account_id(asset_issuer)?;
    }

    let network = selected_network(&state, query.network.as_deref())?;
    let limit = query.limit.unwrap_or(20).clamp(1, 200);
    let assets = horizon_for_network(&state, network)
        .assets(
            query.asset_code.as_deref(),
            query.asset_issuer.as_deref(),
            limit,
        )
        .await?;

    Ok(Json(AssetsResponse {
        network,
        assets: assets.embedded.records,
    }))
}

fn ensure_valid_account_id(account_id: &str) -> Result<(), ApiError> {
    if is_valid_public_account_id(account_id) {
        Ok(())
    } else {
        Err(ApiError::InvalidAddress)
    }
}

fn selected_network(state: &AppState, value: Option<&str>) -> Result<StellarNetwork, ApiError> {
    match value {
        Some(value) => StellarNetwork::from_name(value).ok_or(ApiError::UnsupportedNetwork),
        None => Ok(state.config.network),
    }
}

fn horizon_for_network(state: &AppState, network: StellarNetwork) -> HorizonClient {
    if network == state.config.network {
        state.horizon.clone()
    } else {
        HorizonClient::new(state.config.horizon_url_for(network))
    }
}
