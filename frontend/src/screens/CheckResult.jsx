import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import * as api from '../services/api.js';
import { useFlow } from '../context/FlowContext.jsx';
import { rescheduleAll } from '../utils/reminders.js';
import { Page, H1, Card, DoseCircle, Notice, Button, ErrorBox } from '../components/ui.jsx';

export default function CheckResult() {
  const nav = useNavigate();
  const { flow, patch } = useFlow();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!flow.items.length && !flow.prescriptionId) return <Navigate to="/scan" replace />;

  const confirm = async () => {
    setBusy(true); setError('');
    try {
      const result = await api.confirm(flow.prescriptionId, { condition: flow.condition, items: flow.items });
      await rescheduleAll(); // set the phone reminders for the confirmed schedule (never throws)
      patch({ result }); nav('/scan/confirmed', { replace: true });   // reminders are only created after this (FR-27)
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const subtitle = (i) => `${i.uncertain ? `Check ${i.uncertainFields[0] || 'values'}` : i.meal === 'before' ? 'Before meal' : 'After meal'} · ${i.days} days`;

  return (
    <Page className="pt-8">
      <H1>Check the result</H1>
      <p className="mb-4 mt-1 text-muted">The AI can misread handwriting. Highlighted lines need your check.</p>
      <details className="mb-3 rounded-xl border border-line bg-white p-3">
        <summary className="min-h-8 cursor-pointer font-bold">Show my prescription photo</summary>
        {flow.previewUrl && <img src={flow.previewUrl} alt="Your prescription" className="mt-3 max-h-72 w-full rounded-lg object-contain" />}
      </details>

      {flow.items.length === 0 ? (
        <Notice tone="bad" title="No medicines left">Add a medicine, or go back and take a new photo.</Notice>
      ) : (
        <ul className="space-y-3">
          {flow.items.map((i) => (
            <li key={i.id}>
              <button onClick={() => nav(`/scan/edit/${i.id}`)} aria-label={`Edit ${i.name}`}
                className={`w-full rounded-2xl border-2 bg-white p-4 text-left ${i.uncertain ? 'border-caution-line' : 'border-line'}`}>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className={`text-xl font-extrabold ${i.uncertain ? 'rounded bg-caution-bg px-1.5' : ''}`}>{i.name}{i.uncertain ? ' ?' : ''}</span>
                  <span className="text-sm text-muted">{subtitle(i)}</span>
                </div>
                <div className="flex gap-4">
                  <DoseCircle n={i.morning} slot="morning" label="Morning" />
                  <DoseCircle n={i.noon} slot="noon" label="Noon" />
                  <DoseCircle n={i.night} slot="night" label="Night" />
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 space-y-3">
        {flow.items.filter((i) => i.caution).map((i) => <Notice key={i.id} title="Caution">{i.caution} </Notice>)}
        {flow.items.some((i) => i.caution) && <p className="text-sm text-muted">This information does not replace a doctor or pharmacist.</p>}
      </div>
      <Button variant="outline" className="mt-4" onClick={() => nav(`/scan/edit/new-${Date.now()}`)}>+ Add a missed medicine</Button>
      {error && <ErrorBox message={error} />}
      <Button className="mt-3" onClick={confirm} disabled={busy || flow.items.length === 0}>{busy ? 'Saving…' : 'Confirm schedule'}</Button>
    </Page>
  );
}
