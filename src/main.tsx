import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { DialogProvider } from './components/DialogProvider.tsx';
import './index.css';

// Add a global class if running inside the native Tauri app
if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
  document.documentElement.classList.add('is-tauri');
}

// Initialize theme
const savedTheme = localStorage.getItem('phytracker-theme') || 'dark';
if (savedTheme === 'dark') {
  document.documentElement.classList.add('dark');
} else {
  document.documentElement.classList.remove('dark');
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <DialogProvider>
        <App />
      </DialogProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
