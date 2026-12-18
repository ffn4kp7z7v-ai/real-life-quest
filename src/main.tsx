import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { requestPersistentStorage } from './data/db';
import '@fontsource/caveat/latin-600.css';
import '@fontsource/caveat/latin-700.css';
import './index.css';

registerSW({
  immediate: true,
  // Homescreen-Apps (iPhone) laden beim Zurueckholen nicht neu: dann selbst nach einer neuen Version schauen.
  // autoUpdate laedt die Seite neu, sobald die neue Version bereit ist.
  onRegisteredSW(_url, reg) {
    if (!reg) return;
    const check = () => {
      if (navigator.onLine) reg.update().catch(() => {});
    };
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') check();
    });
    setInterval(check, 30 * 60 * 1000);
  },
});
requestPersistentStorage();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
