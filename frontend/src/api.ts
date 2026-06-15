import type { NetworkName } from './network';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export type NetworkStatus = {
  network: 'public' | 'testnet' | 'futurenet' | 'custom';
  horizon_url: string;
  horizon_available: boolean;
  horizon_version?: string;
  core_version?: string;
  latest_ledger?: number;
  network_passphrase?: string;
};

export type WalletValidation = {
  address: string;
  valid: boolean;
};

export type Balance = {
  balance: string;
  asset_type: string;
  asset_code?: string;
  asset_issuer?: string;
  buying_liabilities?: string;
  selling_liabilities?: string;
};

export type BalancesResponse = {
  account_id: string;
  balances: Balance[];
};

export type Transaction = {
  id: string;
  hash: string;
  ledger: number;
  created_at: string;
  source_account: string;
  successful: boolean;
  fee_charged: string;
  operation_count: number;
  memo_type?: string;
  memo?: string;
};

export type TransactionsResponse = {
  account_id: string;
  transactions: Transaction[];
};

export type Asset = {
  asset_type: string;
  asset_code?: string;
  asset_issuer?: string;
  paging_token: string;
  amount: string;
  num_accounts: number;
  auth_required: boolean;
  auth_revocable: boolean;
  auth_immutable: boolean;
  auth_clawback_enabled: boolean;
};

export type AssetsResponse = {
  network: NetworkName;
  assets: Asset[];
};

type RequestOptions = {
  network?: NetworkName;
  params?: Record<string, string | number | undefined>;
};

export class ApiRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
  }
}

function buildPath(path: string, options: RequestOptions = {}) {
  const params = new URLSearchParams();

  if (options.network) {
    params.set('network', options.network);
  }

  Object.entries(options.params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      params.set(key, String(value));
    }
  });

  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

async function request<T>(path: string, options?: RequestOptions): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${buildPath(path, options)}`);

  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: response.statusText }));
    throw new ApiRequestError(body.error ?? 'Request failed', response.status);
  }

  return response.json() as Promise<T>;
}

export const api = {
  networkStatus: (network?: NetworkName) => request<NetworkStatus>('/api/network/status', { network }),
  validateWallet: (address: string) =>
    request<WalletValidation>(`/api/wallets/${encodeURIComponent(address)}/validate`),
  balances: (accountId: string, network?: NetworkName) =>
    request<BalancesResponse>(`/api/accounts/${encodeURIComponent(accountId)}/balances`, { network }),
  transactions: (accountId: string, limit = 20, network?: NetworkName) =>
    request<TransactionsResponse>(
      `/api/accounts/${encodeURIComponent(accountId)}/transactions`,
      { network, params: { limit } },
    ),
  assets: (assetCode?: string, assetIssuer?: string, network?: NetworkName) =>
    request<AssetsResponse>('/api/assets', {
      network,
      params: {
        asset_code: assetCode?.trim(),
        asset_issuer: assetIssuer?.trim(),
        limit: 30,
      },
    }),
};
