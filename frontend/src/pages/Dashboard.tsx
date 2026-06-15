import { useEffect, useState } from 'react';
import { CheckCircle2, ServerCrash } from 'lucide-react';
import { api, type NetworkStatus } from '../api';
import { PageHeader } from '../components/PageHeader';
import { StatusPill } from '../components/StatusPill';
import { useToolkitNetwork } from '../network';

export function Dashboard() {
  const { network } = useToolkitNetwork();
  const [status, setStatus] = useState<NetworkStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStatus(null);
    setError(null);
    api
      .networkStatus(network)
      .then(setStatus)
      .catch((err: Error) => setError(err.message));
  }, [network]);

  return (
    <section>
      <PageHeader
        title="Dashboard"
        description="Monitor Horizon connectivity and jump into common Stellar inspection workflows."
      />

      <div className="metric-grid">
        <article className="metric-card">
          <span>Network</span>
          <strong>{status?.network ?? 'Loading'}</strong>
        </article>
        <article className="metric-card">
          <span>Horizon</span>
          <strong>{status?.horizon_available ? 'Available' : status ? 'Unavailable' : 'Loading'}</strong>
        </article>
        <article className="metric-card">
          <span>Latest Ledger</span>
          <strong>{status?.latest_ledger?.toLocaleString() ?? 'Unknown'}</strong>
        </article>
      </div>

      <div className="panel">
        <div className="panel-title">
          {status?.horizon_available ? <CheckCircle2 aria-hidden="true" /> : <ServerCrash aria-hidden="true" />}
          <h2>Network Status</h2>
          {status && (
            <StatusPill tone={status.horizon_available ? 'good' : 'bad'}>
              {status.horizon_available ? 'online' : 'offline'}
            </StatusPill>
          )}
        </div>
        {error ? (
          <p className="error-text">{error}</p>
        ) : (
          <dl className="details-grid">
            <div>
              <dt>Horizon URL</dt>
              <dd>{status?.horizon_url ?? 'Checking...'}</dd>
            </div>
            <div>
              <dt>Horizon Version</dt>
              <dd>{status?.horizon_version ?? 'Unknown'}</dd>
            </div>
            <div>
              <dt>Core Version</dt>
              <dd>{status?.core_version ?? 'Unknown'}</dd>
            </div>
            <div>
              <dt>Network Passphrase</dt>
              <dd>{status?.network_passphrase ?? 'Unknown'}</dd>
            </div>
          </dl>
        )}
      </div>
    </section>
  );
}
