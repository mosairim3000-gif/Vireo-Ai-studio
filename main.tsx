import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ThemeProvider } from './lib/theme';
import { AuthProvider } from './lib/auth';
import { IntegrationsProvider } from './lib/integrations';
import './styles/index.css';

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <IntegrationsProvider>
          <App />
        </IntegrationsProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
);
