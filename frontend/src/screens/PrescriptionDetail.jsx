import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as api from '../services/api.js';
import { rescheduleAll } from '../utils/reminders.js';
import { useAsync } from '../hooks/useAsync.js';
import { TopBar, Page, Load, Card, Pill, Row, DoseCircle, Notice, Button, ConfirmDialog, ErrorBox } from '../components/ui.jsx';
import { fmtShort } from '../utils/time.js';

export default function PrescriptionDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const state = useAsync(() => api.getPrescription(id), [id]);
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const remove = async () => {
    setBusy(true);
    try { await api.deletePrescription(id); await rescheduleAll(); nav('/medicines', { replace: true }); }   // FR-15: image, schedule and history go too
    catch (e) { setErr(e.message); setAsk(false); } finally { setBusy(false); }
  };

  return (
    <>
      <TopBar title="Prescription" />
      <Page>
        <Load state={state}>{(p) => (
          <>
            <div className="mb-4 flex items-center justify-between">
              <div><h2 className="text-2xl font-extrabold">{fmtShort(p.date)}</h2><p className="text-muted">{p.condition}</p></div>
              <Pill status={p.status} />
            </div>
            <ul className="space-y-3">
              {p.items.map((i) => (
                <li key={i.id}>
                  <Row title={i.name} subtitle={`${i.meal === 'before' ? 'Before' : 'After'} meal · ${i.days} days`}
                    onClick={() => nav(`/medicines/info/${encodeURIComponent(i.name)}`)}
                    right={<div className="flex gap-1.5"><DoseCircle n={i.morning} slot="morning" size="h-9 w-9" /><DoseCircle n={i.noon} slot="noon" size="h-9 w-9" /><DoseCircle n={i.night} slot="night" size="h-9 w-9" /></div>} />
                  {i.caution && <div className="mt-2"><Notice title="Caution">{i.caution}</Notice></div>}
                </li>
              ))}
            </ul>
            <Card className="mt-4 !border-0 !bg-transparent !p-0 text-sm text-muted">Tap a medicine to read what it is for.</Card>
            {err && <ErrorBox message={err} />}
            <Button variant="danger" className="mt-6" onClick={() => setAsk(true)}>Delete this prescription</Button>
            <ConfirmDialog open={ask} busy={busy} title="Delete this prescription?"
              text="The photo, the medicine schedule, future reminders and the dose history for this prescription will be removed. This cannot be undone."
              confirmText="Delete" onConfirm={remove} onCancel={() => setAsk(false)} />
          </>
        )}</Load>
      </Page>
    </>
  );
}
