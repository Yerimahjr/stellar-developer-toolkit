import { NavLink, Outlet } from 'react-router-dom';
import { Activity, BadgeDollarSign, Gauge, Search, ShieldCheck, WalletCards } from 'lucide-react';
import { useState } from 'react';
import type { NetworkName } from './network';

const navItems = [
  { to: '/', label: 'Dashboard', icon: Gauge },
  { to: '/wallet-validator', label: 'Wallet Validator', icon: ShieldCheck },
  { to: '/account-inspector', label: 'Account Inspector', icon: WalletCards },
  { to: '/asset-explorer', label: 'Asset Explorer', icon: BadgeDollarSign },
  { to: '/transaction-inspector', label: 'Transaction Inspector', icon: Search },
];

export function App() {
  const [network, setNetwork] = useState<NetworkName>('testnet');

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <Activity aria-hidden="true" />
          <div>
            <strong>Stellar Toolkit</strong>
            <span>Developer console</span>
          </div>
        </div>
        <div className="network-switcher" aria-label="Stellar network">
          <button
            className={network === 'testnet' ? 'active' : ''}
            type="button"
            onClick={() => setNetwork('testnet')}
          >
            Testnet
          </button>
          <button
            className={network === 'public' ? 'active' : ''}
            type="button"
            onClick={() => setNetwork('public')}
          >
            Mainnet
          </button>
        </div>
        <nav aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.to === '/'}>
                <Icon aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>
      <main className="main-panel">
        <Outlet context={{ network, setNetwork }} />
      </main>
    </div>
  );
}
