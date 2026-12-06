import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import './index.css';

// Meal Prep / Grocery screens were removed; drop their leftover data once.
try {
  localStorage.removeItem('fit_groceries');
} catch {
  /* storage unavailable */
}

// When a new version's service worker takes over, reload once so the phone
// shows it now instead of running the old cached screens until the next restart.
if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!reloaded) {
      reloaded = true;
      window.location.reload();
    }
  });
  // An installed app is often resumed rather than reopened, so check for an update on resume too.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void navigator.serviceWorker.getRegistration().then(r => r?.update());
    }
  });
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root was not found.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
