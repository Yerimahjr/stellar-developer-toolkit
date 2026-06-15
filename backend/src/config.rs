use std::env;

#[derive(Clone, Debug)]
pub struct Config {
    pub host: String,
    pub port: u16,
    pub network: StellarNetwork,
    pub horizon_url: String,
    pub cors_allowed_origin: String,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, serde::Serialize)]
#[serde(rename_all = "lowercase")]
pub enum StellarNetwork {
    Public,
    Testnet,
    Futurenet,
    Custom,
}

impl std::fmt::Display for StellarNetwork {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        let value = match self {
            Self::Public => "public",
            Self::Testnet => "testnet",
            Self::Futurenet => "futurenet",
            Self::Custom => "custom",
        };
        write!(f, "{value}")
    }
}

impl Config {
    pub fn from_env() -> Self {
        let host = env::var("BACKEND_HOST").unwrap_or_else(|_| "0.0.0.0".to_string());
        let port = env::var("BACKEND_PORT")
            .ok()
            .and_then(|value| value.parse().ok())
            .unwrap_or(8080);
        let cors_allowed_origin =
            env::var("CORS_ALLOWED_ORIGIN").unwrap_or_else(|_| "http://localhost:5173".to_string());

        let network_name = env::var("STELLAR_NETWORK").unwrap_or_else(|_| "testnet".to_string());
        let network = StellarNetwork::from_name(&network_name).unwrap_or(StellarNetwork::Testnet);
        let default_horizon_url = network.default_horizon_url();

        let horizon_url =
            env::var("HORIZON_URL").unwrap_or_else(|_| default_horizon_url.to_string());

        Self {
            host,
            port,
            network,
            horizon_url,
            cors_allowed_origin,
        }
    }

    pub fn horizon_url_for(&self, network: StellarNetwork) -> String {
        if matches!(network, StellarNetwork::Custom) || network == self.network {
            self.horizon_url.clone()
        } else {
            network.default_horizon_url().to_string()
        }
    }
}

impl StellarNetwork {
    pub fn from_name(value: &str) -> Option<Self> {
        match value.to_lowercase().as_str() {
            "public" | "mainnet" => Some(Self::Public),
            "testnet" => Some(Self::Testnet),
            "futurenet" => Some(Self::Futurenet),
            "custom" => Some(Self::Custom),
            _ => None,
        }
    }

    pub fn default_horizon_url(self) -> &'static str {
        match self {
            Self::Public => "https://horizon.stellar.org",
            Self::Testnet => "https://horizon-testnet.stellar.org",
            Self::Futurenet => "https://horizon-futurenet.stellar.org",
            Self::Custom => "",
        }
    }
}
