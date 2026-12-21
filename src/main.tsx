import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { UserShell } from './components/UserShell.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UserShell appName="SentinelGuard" accent="#10b981" defaultDark={true}>
      <App />
    </UserShell>
  </StrictMode>
);
