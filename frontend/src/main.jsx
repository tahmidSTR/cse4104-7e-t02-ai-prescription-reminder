import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import '@fontsource-variable/inter';
import './index.css';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { FlowProvider } from './context/FlowContext.jsx';
import * as api from './services/api.js';
import { setupReminderActions } from './utils/reminders.js';
import { setupBackButton } from './utils/backButton.js';

// HashRouter works when the app is loaded from files inside the Android APK (Capacitor).
const Router = import.meta.env.VITE_ROUTER === 'browser' ? BrowserRouter : HashRouter;

// Start-up work for the phone app
setupReminderActions().catch(() => {}); // Taken / Snooze / Skip buttons on the reminder notification
setupBackButton();                       // Android back button closes the app on a main screen
api.wakeServer();                        // wakes a sleeping free-tier server before the first request

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router>
      <AuthProvider>
        <FlowProvider>
          <App />
        </FlowProvider>
      </AuthProvider>
    </Router>
  </React.StrictMode>
);
