import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { App } from './App';
import { AccountInspector } from './pages/AccountInspector';
import { AssetExplorer } from './pages/AssetExplorer';
import { Dashboard } from './pages/Dashboard';
import { TransactionInspector } from './pages/TransactionInspector';
import { WalletValidator } from './pages/WalletValidator';
import './styles.css';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'wallet-validator', element: <WalletValidator /> },
      { path: 'account-inspector', element: <AccountInspector /> },
      { path: 'asset-explorer', element: <AssetExplorer /> },
      { path: 'transaction-inspector', element: <TransactionInspector /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
