import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../services/api.js';
import { useAsync } from '../hooks/useAsync.js';
import { Load } from '../components/ui.jsx';
import { fmt12, fmtLongDate } from '../utils/time.js';
import { SLOT_LABEL } from '../services/mockData.js';

// Shows how the dose reminder looks. The real one is a Capacitor local notification on the phone.
export default function ReminderPreview() {
  const nav = useNavigate();
  const state = useAsync(api.getDashboard, []);
  const [msg, setMsg] = useState('');
  const act = async (id, status) => { if (id) await api.markDose(id, status); nav('/home', { replace: true }); };

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-[#16233a] px-5 pt-16 text-white">
      <Load state={state}>{(d) => {
        const dose = d.next;
        return (
          <>
            <p className="text-center text-7xl font-extrabold">{dose ? fmt12(dose.time).replace(/ [AP]M/, '') : '2:00'}</p>
            <p className="mb-8 text-center text-white/70">{fmtLongDate(new Date())}</p>
            <div className="rounded-3xl bg-white p-4 text-ink">
              <p className="text-sm text-muted">Medication Reminder · now</p>
              <p className="text-xl font-extrabold">Time for your {dose ? SLOT_LABEL[dose.slot].toLowerCase() : 'noon'} dose</p>
              <p className="mb-3">{dose ? `${dose.medicines.join(', ')}, ${dose.meal} meal` : 'No dose is due right now'}</p>
              <div className="grid grid-cols-3 gap-2">
                <button className="min-h-12 rounded-full bg-good-bg font-bold text-good" onClick={() => act(dose?.id, 'taken')}>Taken</button>
                <button className="min-h-12 rounded-full bg-due-bg font-bold text-due" onClick={() => setMsg('Snoozed. We will remind you again in 10 minutes.')}>Snooze</button>
                <button className="min-h-12 rounded-full bg-line font-bold text-ink/80" onClick={() => act(dose?.id, 'skipped')}>Skip</button>
              </div>
            </div>
            {msg && <p role="status" className="mt-4 text-center font-bold text-caution-line">{msg}</p>}
            <p className="mt-6 text-center text-white/70">Reminders work without internet.</p>
            <button onClick={() => nav(-1)} className="mx-auto mt-auto mb-8 min-h-12 px-6 font-bold text-white/80 underline">Back to the app</button>
          </>
        );
      }}</Load>
    </div>
  );
}
