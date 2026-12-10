import { NavLink, Link } from 'react-router-dom';
import { HomeIcon, ClockIcon, PillIcon, UserIcon, CameraIcon } from './Icons.jsx';

const tab = ({ isActive }) =>
  `flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-bold ${isActive ? 'text-brand' : 'text-muted'}`;

export default function BottomNav() {
  return (
    <nav aria-label="Main" className="sticky bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="relative flex items-end px-1">
        <NavLink to="/home" className={tab}><HomeIcon />Home</NavLink>
        <NavLink to="/history" className={tab}><ClockIcon />History</NavLink>
        <div className="flex flex-1 justify-center">
          <Link to="/scan" aria-label="Scan a prescription"
            className="-mt-7 mb-1 flex h-16 w-16 flex-col items-center justify-center rounded-full bg-brand text-white shadow-lg ring-4 ring-white">
            <CameraIcon />
          </Link>
        </div>
        <NavLink to="/medicines" className={tab}><PillIcon />Medicines</NavLink>
        <NavLink to="/profile" className={tab}><UserIcon />Profile</NavLink>
      </div>
    </nav>
  );
}
