use reqwest::{Client, StatusCode};
use serde::{Deserialize, Serialize};

use crate::error::ApiError;

#[derive(Clone)]
pub struct HorizonClient {
    base_url: String,
    client: Client,
}

impl HorizonClient {
    pub fn new(base_url: String) -> Self {
        Self {
            base_url: base_url.trim_end_matches('/').to_string(),
            client: Client::new(),
        }
    }

    pub async fn account(&self, account_id: &str) -> Result<AccountResponse, ApiError> {
        self.get(&format!("/accounts/{account_id}")).await
    }

    pub async fn transactions(
        &self,
        account_id: &str,
        limit: u8,
        cursor: Option<&str>,
    ) -> Result<TransactionCollection, ApiError> {
        let mut request = self
            .client
            .get(format!(
                "{}/accounts/{account_id}/transactions",
                self.base_url
            ))
            .query(&[("limit", limit.to_string()), ("order", "desc".to_string())]);

        if let Some(cursor) = cursor {
            request = request.query(&[("cursor", cursor)]);
        }

        self.send(request).await
    }

    pub async fn assets(
        &self,
        asset_code: Option<&str>,
        asset_issuer: Option<&str>,
        limit: u8,
    ) -> Result<AssetCollection, ApiError> {
        let mut request = self
            .client
            .get(format!("{}/assets", self.base_url))
            .query(&[("limit", limit.to_string()), ("order", "desc".to_string())]);

        if let Some(asset_code) = asset_code {
            request = request.query(&[("asset_code", asset_code)]);
        }

        if let Some(asset_issuer) = asset_issuer {
            request = request.query(&[("asset_issuer", asset_issuer)]);
        }

        self.send(request).await
    }

    pub async fn root(&self) -> Result<RootResponse, ApiError> {
        self.get("").await
    }

    async fn get<T>(&self, path: &str) -> Result<T, ApiError>
    where
        T: for<'de> Deserialize<'de>,
    {
        self.send(self.client.get(format!("{}{}", self.base_url, path)))
            .await
    }

    async fn send<T>(&self, request: reqwest::RequestBuilder) -> Result<T, ApiError>
    where
        T: for<'de> Deserialize<'de>,
    {
        let response = request
            .send()
            .await
            .map_err(|error| ApiError::Horizon(error.to_string()))?;

        if response.status() == StatusCode::NOT_FOUND {
            return Err(ApiError::NotFound);
        }

        if !response.status().is_success() {
            return Err(ApiError::Horizon(format!(
                "unexpected status {}",
                response.status()
            )));
        }

        response
            .json::<T>()
            .await
            .map_err(|error| ApiError::Horizon(error.to_string()))
    }
}

#[derive(Debug, Deserialize, Serialize)]
pub struct AccountResponse {
    pub id: String,
    pub account_id: String,
    pub sequence: String,
    pub balances: Vec<Balance>,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct Balance {
    pub balance: String,
    pub asset_type: String,
    pub asset_code: Option<String>,
    pub asset_issuer: Option<String>,
    pub buying_liabilities: Option<String>,
    pub selling_liabilities: Option<String>,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct TransactionCollection {
    #[serde(rename = "_embedded")]
    pub embedded: TransactionRecords,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct TransactionRecords {
    pub records: Vec<Transaction>,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct Transaction {
    pub id: String,
    pub hash: String,
    pub ledger: u32,
    pub created_at: String,
    pub source_account: String,
    pub successful: bool,
    pub fee_charged: String,
    pub operation_count: u32,
    pub memo_type: Option<String>,
    pub memo: Option<String>,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct AssetCollection {
    #[serde(rename = "_embedded")]
    pub embedded: AssetRecords,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct AssetRecords {
    pub records: Vec<Asset>,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct Asset {
    pub asset_type: String,
    pub asset_code: Option<String>,
    pub asset_issuer: Option<String>,
    pub paging_token: String,
    pub amount: String,
    pub num_accounts: u64,
    pub auth_required: bool,
    pub auth_revocable: bool,
    pub auth_immutable: bool,
    pub auth_clawback_enabled: bool,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct RootResponse {
    pub horizon_version: Option<String>,
    pub core_version: Option<String>,
    pub history_latest_ledger: Option<u64>,
    pub history_elder_ledger: Option<u64>,
    pub core_latest_ledger: Option<u64>,
    pub network_passphrase: Option<String>,
}
