import { useEffect } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import BottomNav from './components/BottomNav.jsx';
import Login from './screens/Login.jsx';
import Register from './screens/Register.jsx';
import Home from './screens/Home.jsx';
import History from './screens/History.jsx';
import Profile from './screens/Profile.jsx';
import Prescriptions from './screens/Prescriptions.jsx';
import PrescriptionDetail from './screens/PrescriptionDetail.jsx';
import MedicineInfo from './screens/MedicineInfo.jsx';
import DayTimes from './screens/DayTimes.jsx';
import SetStart from './screens/SetStart.jsx';
import Scan from './screens/Scan.jsx';
import Preview from './screens/Preview.jsx';
import Reading from './screens/Reading.jsx';
import CheckResult from './screens/CheckResult.jsx';
import EditMedicine from './screens/EditMedicine.jsx';
import NothingFound from './screens/NothingFound.jsx';
import Confirmed from './screens/Confirmed.jsx';
import ReminderPreview from './screens/ReminderPreview.jsx';
import CaregiverView from './screens/CaregiverView.jsx';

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

// Screens that show the bottom navigation bar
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
        <Route path="/register" element={<Public><Register /></Public>} />
        <Route element={<Protected />}>
          {/* Screens with the bottom navigation bar */}
          <Route element={<Tabs />}>
            <Route path="/home" element={<Home />} />
            <Route path="/history" element={<History />} />
            <Route path="/medicines" element={<Prescriptions />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
          {/* Full screens without the bottom navigation bar */}
          <Route path="/medicines/rx/:id" element={<PrescriptionDetail />} />
          <Route path="/medicines/info/:name" element={<MedicineInfo />} />
          <Route path="/profile/times" element={<DayTimes />} />
          <Route path="/profile/times/:slot" element={<SetStart />} />
          {/* Scan flow */}
          <Route path="/scan" element={<Scan />} />
          <Route path="/scan/preview" element={<Preview />} />
          <Route path="/scan/reading" element={<Reading />} />
          <Route path="/scan/check" element={<CheckResult />} />
          <Route path="/scan/edit/:id" element={<EditMedicine />} />
          <Route path="/scan/none" element={<NothingFound />} />
          <Route path="/scan/confirmed" element={<Confirmed />} />
          {/* Reminder preview and optional caregiver screen */}
          <Route path="/reminder" element={<ReminderPreview />} />
          <Route path="/caregiver" element={<CaregiverView />} />
        </Route>
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Route>
    </Routes>
  );
}