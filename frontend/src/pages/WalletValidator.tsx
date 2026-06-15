import { FormEvent, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { api, type WalletValidation } from '../api';
import { PageHeader } from '../components/PageHeader';
import { StatusPill } from '../components/StatusPill';

const exampleAddress = 'GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF';

export function WalletValidator() {
  const [address, setAddress] = useState(exampleAddress);
  const [result, setResult] = useState<WalletValidation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      setResult(await api.validateWallet(address.trim()));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Validation failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <PageHeader
        title="Wallet Validator"
        description="Check whether a Stellar public account ID is well formed before using it in tooling."
      />

      <form className="panel form-panel" onSubmit={onSubmit}>
        <label htmlFor="wallet-address">Stellar account ID</label>
        <div className="input-row">
          <input
            id="wallet-address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            spellCheck={false}
            placeholder="G..."
          />
          <button type="submit" disabled={loading}>
            <ShieldCheck aria-hidden="true" />
            {loading ? 'Checking' : 'Validate'}
          </button>
        </div>
      </form>

      {(result || error) && (
        <div className="panel result-panel">
          {error ? (
            <p className="error-text">{error}</p>
          ) : (
            result && (
              <>
                <StatusPill tone={result.valid ? 'good' : 'bad'}>
                  {result.valid ? 'valid address' : 'invalid address'}
                </StatusPill>
                <code>{result.address}</code>
              </>
            )
          )}
        </div>
      )}
    </section>
  );
}
