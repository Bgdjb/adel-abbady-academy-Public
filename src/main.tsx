import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

// Remove the earlier experimental offline worker and its stale shell cache.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach((registration) => registration.unregister());
    }).catch(() => undefined);
    if ('caches' in window) {
      caches.keys().then((keys) => Promise.all(
        keys.filter((key) => key.startsWith('adel-academy-')).map((key) => caches.delete(key))
      )).catch(() => undefined);
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
