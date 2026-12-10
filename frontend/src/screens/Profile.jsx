import { useNavigate, Link } from 'react-router-dom';
import * as api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { Page, H1, Load, Row, Button, Card } from '../components/ui.jsx';
import { fmt12 } from '../utils/time.js';
import { SLOT_LABEL } from '../services/mockData.js';
import { useState } from 'react';

export default function Profile() {
  const nav = useNavigate();
  const { logout } = useAuth();
  const state = useAsync(api.getProfile, []);
  const [dev, setDev] = useState(api.devMode.get());
  const pickDev = (v) => { api.devMode.set(v); setDev(v); };
  const initials = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <Page>
      <H1 className="mb-4">Profile</H1>
      <Load state={state}>{(p) => (
        <>
          <div className="mb-5 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-due-bg text-xl font-extrabold text-due">{initials(p.name)}</div>
            <div><p className="text-xl font-extrabold">{p.name}</p><p className="text-muted">{p.email}</p></div>
          </div>
          <h2 className="mb-2 text-lg font-extrabold">Dose times</h2>
          <ul className="space-y-2">
            {['morning', 'noon', 'night'].map((s) => (
              <li key={s}><Row title={SLOT_LABEL[s]} onClick={() => nav('/profile/times')}
                right={<span className="text-lg font-extrabold">{fmt12(p.times[s].meal)}</span>} /></li>
            ))}
            <li><button onClick={() => nav('/profile/times')}
              className="flex min-h-16 w-full items-center justify-between rounded-2xl border-2 border-brand bg-white px-4 text-left font-bold">
              Meal and day times <span className="text-brand">Edit ›</span></button></li>
            <li><Row title="Caregivers" right={<span className="font-extrabold">{p.caregivers} invited</span>} onClick={() => nav('/caregiver')} /></li>
          </ul>
          <Button variant="dangerOutline" className="mt-5" onClick={logout}>Log out</Button>

          {api.isMock && (
            <Card className="mt-8 !bg-white/60 text-sm">
              <p className="mb-2 font-extrabold">Developer tools (sample-data mode)</p>
              <p className="mb-2 text-muted">Choose what the next prescription scan does:</p>
              <div className="flex flex-wrap gap-2">
                {[['normal', 'Works'], ['empty', 'Nothing found'], ['error', 'AI error']].map(([v, t]) => (
                  <button key={v} onClick={() => pickDev(v)} aria-pressed={dev === v}
                    className={`min-h-12 rounded-xl border-2 px-4 font-bold ${dev === v ? 'border-brand bg-brand text-white' : 'border-line bg-white'}`}>{t}</button>
                ))}
              </div>
              <Link to="/reminder" className="mt-3 block font-bold text-brand underline">Preview the reminder notification</Link>
            </Card>
          )}
        </>
      )}</Load>
    </Page>
  );
}
