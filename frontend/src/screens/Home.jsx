import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as api from '../services/api.js';
import { useAsync } from '../hooks/useAsync.js';
import { Page, Load, Card, Pill, Button, EmptyState, ErrorBox } from '../components/ui.jsx';
import { fmt12, fmtLongDate, greeting, fmtShort } from '../utils/time.js';
import { rescheduleAll } from '../utils/reminders.js';
import { SLOT_LABEL } from '../services/mockData.js';

export default function Home() {
  const nav = useNavigate();
  const state = useAsync(api.getDashboard, []);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  // Top up the phone reminders every time Home opens (iOS keeps only 60 at a time)
  useEffect(() => { rescheduleAll(); }, []);

  const markTaken = async (id) => {
    setBusy(true); setErr('');
    try { await api.markDose(id, 'taken'); state.reload(); } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <Page>
      <Load state={state}>{(d) => (
        <>
          <p className="text-muted">{fmtLongDate(new Date())}</p>
          <h1 className="mb-4 text-[26px] font-extrabold">{greeting()}, {d.name.split(' ')[0]}</h1>

          {d.today.length === 0 ? (
            <EmptyState title="No doses today" text="Scan a prescription to set up your reminders."
              action={<Button onClick={() => nav('/scan')}>Scan a prescription</Button>} />
          ) : (
            <>
              {d.next ? (
                <div className="rounded-3xl bg-brand p-5 text-white">
                  <p className="text-sm opacity-90">Next dose · {fmt12(d.next.time)} · {SLOT_LABEL[d.next.slot]}</p>
                  <p className="mt-1 text-[28px] font-extrabold leading-tight">{d.next.medicines.join(', ')}</p>
                  <p className="mb-4 opacity-90">{d.next.medicines.length > 1 ? `${d.next.medicines.length} medicines` : '1 tablet'}, {d.next.meal} meal</p>
                  {d.next.status === 'due'
                    ? <Button variant="white" disabled={busy} onClick={() => markTaken(d.next.id)}>{busy ? 'Saving…' : 'Mark as taken'}</Button>
                    : <p className="rounded-xl bg-white/15 p-3 text-center font-medium">Not due yet. We will remind you.</p>}
                </div>
              ) : (
                <div className="rounded-3xl bg-brand p-5 text-white"><p className="text-xl font-extrabold">All done for today</p><p className="opacity-90">No more doses left today.</p></div>
              )}
              {err && <ErrorBox message={err} />}

              <div className="mb-2 mt-5 flex flex-wrap items-baseline justify-between gap-x-3">
                <h2 className="text-lg font-extrabold">Today</h2>
                {d.latest && <span className="text-sm text-muted">Latest prescription: {d.latest.condition}, {fmtShort(d.latest.date).slice(0, 6)}</span>}
              </div>
              <ul className="space-y-3">
                {d.today.map((x) => (
                  <li key={x.id}>
                    <Card className="flex items-center justify-between !py-3">
                      <div><p className="text-lg font-extrabold">{SLOT_LABEL[x.slot]} · {fmt12(x.time)}</p><p className="text-muted">{x.medicines.join(', ')}</p></div>
                      <Pill status={x.status} />
                    </Card>
                  </li>
                ))}
              </ul>
              <Card className="mt-3">
                <div className="mb-2 flex justify-between font-extrabold"><span>This week</span><span>{d.adherence}%</span></div>
                <div className="h-2.5 rounded-full bg-line" role="progressbar" aria-valuenow={d.adherence} aria-valuemin={0} aria-valuemax={100}>
                  <div className="h-full rounded-full bg-brand" style={{ width: `${d.adherence}%` }} />
                </div>
              </Card>
            </>
          )}
          {/* Demo link: only shown while sample data is used */}
          {api.isMock && <Link to="/reminder" className="mt-6 block text-center text-sm font-bold text-muted underline">Preview the reminder notification</Link>}
        </>
      )}</Load>
    </Page>
  );
}
