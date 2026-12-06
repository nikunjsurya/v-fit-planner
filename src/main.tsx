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

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root was not found.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
