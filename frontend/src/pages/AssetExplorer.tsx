import { FormEvent, useState } from 'react';
import { BadgeDollarSign } from 'lucide-react';
import { ApiRequestError, api, type AssetsResponse } from '../api';
import { PageHeader } from '../components/PageHeader';
import { StatusPill } from '../components/StatusPill';
import { useToolkitNetwork } from '../network';

export function AssetExplorer() {
  const { network } = useToolkitNetwork();
  const [assetCode, setAssetCode] = useState('');
  const [assetIssuer, setAssetIssuer] = useState('');
  const [results, setResults] = useState<AssetsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      setResults(await api.assets(assetCode, assetIssuer, network));
    } catch (err) {
      setError(formatAssetError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <PageHeader
        title="Asset Explorer"
        description="Look up Stellar assets by code, issuer, or both on the selected Horizon network."
      />

      <form className="panel form-panel" onSubmit={onSubmit}>
        <div className="form-grid">
          <div>
            <label htmlFor="asset-code">Asset code</label>
            <input
              id="asset-code"
              value={assetCode}
              onChange={(event) => setAssetCode(event.target.value)}
              placeholder="USDC"
              spellCheck={false}
            />
          </div>
          <div>
            <label htmlFor="asset-issuer">Issuer account</label>
            <input
              id="asset-issuer"
              value={assetIssuer}
              onChange={(event) => setAssetIssuer(event.target.value)}
              placeholder="G..."
              spellCheck={false}
            />
          </div>
        </div>
        <div>
          <button type="submit" disabled={loading}>
            <BadgeDollarSign aria-hidden="true" />
            {loading ? 'Searching' : 'Search Assets'}
          </button>
        </div>
      </form>

      {error && <p className="error-text">{error}</p>}

      {results && (
        <div className="panel">
          <div className="panel-title">
            <h2>Assets</h2>
            <span>{results.assets.length} records</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Issuer</th>
                  <th>Supply</th>
                  <th>Accounts</th>
                  <th>Flags</th>
                </tr>
              </thead>
              <tbody>
                {results.assets.map((asset) => (
                  <tr key={asset.paging_token}>
                    <td>{asset.asset_code ?? asset.asset_type}</td>
                    <td>
                      <code>{asset.asset_issuer ?? 'Native XLM'}</code>
                    </td>
                    <td>{asset.amount}</td>
                    <td>{asset.num_accounts.toLocaleString()}</td>
                    <td>
                      <div className="flag-list">
                        {asset.auth_required && <StatusPill tone="neutral">required</StatusPill>}
                        {asset.auth_revocable && <StatusPill tone="neutral">revocable</StatusPill>}
                        {asset.auth_immutable && <StatusPill tone="neutral">immutable</StatusPill>}
                        {asset.auth_clawback_enabled && <StatusPill tone="neutral">clawback</StatusPill>}
                        {!asset.auth_required &&
                          !asset.auth_revocable &&
                          !asset.auth_immutable &&
                          !asset.auth_clawback_enabled && <span>None</span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

function formatAssetError(err: unknown) {
  if (err instanceof ApiRequestError && err.status === 400) {
    return 'Issuer must be a valid Stellar public account ID that starts with G.';
  }

  if (err instanceof ApiRequestError && err.status === 404) {
    return 'No matching asset was found on the selected network.';
  }

  return err instanceof Error ? err.message : 'Asset lookup failed';
}
