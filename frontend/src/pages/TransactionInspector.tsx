import { FormEvent, useState } from 'react';
import { Search } from 'lucide-react';
import { ApiRequestError, api, type TransactionsResponse } from '../api';
import { PageHeader } from '../components/PageHeader';
import { StatusPill } from '../components/StatusPill';
import { useToolkitNetwork } from '../network';

export function TransactionInspector() {
  const { network } = useToolkitNetwork();
  const [accountId, setAccountId] = useState('');
  const [history, setHistory] = useState<TransactionsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setHistory(null);

    try {
      setHistory(await api.transactions(accountId.trim(), 20, network));
    } catch (err) {
      setError(formatAccountError(err, 'Transaction lookup failed'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <PageHeader
        title="Transaction Inspector"
        description="Review recent account transactions returned by Horizon."
      />

      <form className="panel form-panel" onSubmit={onSubmit}>
        <label htmlFor="transaction-account-id">Account ID</label>
        <div className="input-row">
          <input
            id="transaction-account-id"
            value={accountId}
            onChange={(event) => setAccountId(event.target.value)}
            spellCheck={false}
            placeholder="G..."
          />
          <button type="submit" disabled={loading || !accountId.trim()}>
            <Search aria-hidden="true" />
            {loading ? 'Searching' : 'Search'}
          </button>
        </div>
      </form>

      {error && <p className="error-text">{error}</p>}

      {history && (
        <div className="panel">
          <div className="panel-title">
            <h2>Recent Transactions</h2>
            <span>{history.transactions.length} records</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Hash</th>
                  <th>Ledger</th>
                  <th>Created</th>
                  <th>Status</th>
                  <th>Operations</th>
                </tr>
              </thead>
              <tbody>
                {history.transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>
                      <code>{transaction.hash.slice(0, 14)}...</code>
                    </td>
                    <td>{transaction.ledger.toLocaleString()}</td>
                    <td>{new Date(transaction.created_at).toLocaleString()}</td>
                    <td>
                      <StatusPill tone={transaction.successful ? 'good' : 'bad'}>
                        {transaction.successful ? 'success' : 'failed'}
                      </StatusPill>
                    </td>
                    <td>{transaction.operation_count}</td>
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
