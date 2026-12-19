import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { requestPersistentStorage } from './data/db';
import { checkVersion } from './update';
import '@fontsource/caveat/latin-600.css';
import '@fontsource/caveat/latin-700.css';
import './index.css';

// Neue Version uebernommen -> einmal neu laden (iPhone macht das sonst nicht immer).
// Beim allerersten Besuch gibt es noch keinen alten Worker: dann nicht neu laden.
let reloaded = !navigator.serviceWorker?.controller;
navigator.serviceWorker?.addEventListener('controllerchange', () => {
  if (reloaded) return;
  reloaded = true;
  location.reload();
});

registerSW({
  immediate: true,
  // Homescreen-Apps (iPhone) laden beim Zurueckholen nicht neu: dann selbst nach einer neuen Version schauen.
  // autoUpdate laedt die Seite neu, sobald die neue Version bereit ist.
  onRegisteredSW(_url, reg) {
    if (!reg) return;
    const check = () => {
      if (navigator.onLine) reg.update().catch(() => {});
      void checkVersion();
    };
    check();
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
