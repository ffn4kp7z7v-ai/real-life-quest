import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { requestPersistentStorage } from './data/db';
import '@fontsource/caveat/latin-600.css';
import '@fontsource/caveat/latin-700.css';
import './index.css';

registerSW({ immediate: true });
requestPersistentStorage();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
