import { useEffect } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import BottomNav from './components/BottomNav.jsx';
import { Page, H1 } from './components/ui.jsx';
import Login from './screens/Login.jsx';

// The app is designed for Android phones only.
// On a bigger screen it stays a centred, phone-sized column.
function Shell() {
  const { pathname } = useLocation();
  // Scroll to the top every time the user opens a new screen
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="flex min-h-dvh justify-center">
      <div className="relative flex min-h-dvh w-full max-w-[480px] flex-col bg-surface pt-[env(safe-area-inset-top)] sm:shadow-2xl">
        <Outlet />
      </div>
    </div>
  );
}

// Only logged-in users can open the screens inside this route
function Protected() {
  const { user } = useAuth();
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

// Screens that show the bottom navigation bar (Home, History, Medicines, Profile)
function Tabs() {
  return (<><div className="flex flex-1 flex-col"><Outlet /></div><BottomNav /></>);
}

// Login and Register are hidden from users who are already logged in
function Public({ children }) {
  const { user } = useAuth();
  return user ? <Navigate to="/home" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route path="/login" element={<Public><Login /></Public>} />
        <Route element={<Protected />}>
          <Route element={<Tabs />}>
            {/* Temporary placeholder: replace this when the Home screen is added */}
            <Route path="/home" element={<Page><H1>Home (coming soon)</H1></Page>} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Route>
    </Routes>
  );
}