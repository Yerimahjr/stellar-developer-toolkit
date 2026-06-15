import { FormEvent, useState } from 'react';
import { WalletCards } from 'lucide-react';
import { ApiRequestError, api, type BalancesResponse } from '../api';
import { PageHeader } from '../components/PageHeader';
import { useToolkitNetwork } from '../network';

export function AccountInspector() {
  const { network } = useToolkitNetwork();
  const [accountId, setAccountId] = useState('');
  const [balances, setBalances] = useState<BalancesResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setBalances(null);

    try {
      setBalances(await api.balances(accountId.trim(), network));
    } catch (err) {
      setError(formatAccountError(err, 'Account lookup failed'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <PageHeader
        title="Account Inspector"
        description="Fetch balances for funded Stellar accounts through the configured Horizon network."
      />

      <form className="panel form-panel" onSubmit={onSubmit}>
        <label htmlFor="account-id">Account ID</label>
        <div className="input-row">
          <input
            id="account-id"
            value={accountId}
            onChange={(event) => setAccountId(event.target.value)}
            spellCheck={false}
            placeholder="G..."
          />
          <button type="submit" disabled={loading || !accountId.trim()}>
            <WalletCards aria-hidden="true" />
            {loading ? 'Loading' : 'Inspect'}
          </button>
        </div>
      </form>

      {error && <p className="error-text">{error}</p>}

      {balances && (
        <div className="panel">
          <div className="panel-title">
            <h2>Balances</h2>
            <span>{balances.balances.length} assets</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Balance</th>
                  <th>Issuer</th>
                </tr>
              </thead>
              <tbody>
                {balances.balances.map((balance) => (
                  <tr key={`${balance.asset_type}-${balance.asset_code ?? 'native'}`}>
                    <td>{balance.asset_code ?? balance.asset_type}</td>
                    <td>{balance.balance}</td>
                    <td>{balance.asset_issuer ?? 'Native XLM'}</td>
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

function formatAccountError(err: unknown, fallback: string) {
  if (err instanceof ApiRequestError) {
    if (err.status === 400) {
      return 'Enter a valid Stellar public account ID that starts with G.';
    }

    if (err.status === 404) {
      return 'That account was not found on the selected network. It may be unfunded or you may need to switch networks.';
    }
  }

  return err instanceof Error ? err.message : fallback;
}
