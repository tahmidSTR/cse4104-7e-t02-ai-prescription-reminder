import { useNavigate } from 'react-router-dom';
import * as api from '../services/api.js';
import { useAsync } from '../hooks/useAsync.js';
import { Page, H1, Load, Pill, Button, EmptyState } from '../components/ui.jsx';
import { fmtShort } from '../utils/time.js';

export default function Prescriptions() {
  const nav = useNavigate();
  const state = useAsync(api.listPrescriptions, []);
  return (
    <Page>
      <H1 className="mb-4">Prescriptions</H1>
      <Load state={state}>{(list) => list.length === 0 ? (
        <EmptyState title="No prescriptions yet" text="Scan your first prescription to see it here."
          action={<Button onClick={() => nav('/scan')}>Scan a prescription</Button>} />
      ) : (
        <ul className="space-y-3">
          {list.map((p) => (
            <li key={p.id}>
              <button onClick={() => nav(`/medicines/rx/${p.id}`)}
                className="flex min-h-20 w-full items-center justify-between rounded-2xl border border-line bg-white p-4 text-left">
                <div><p className="text-lg font-extrabold">{fmtShort(p.date)}</p><p className="text-muted">{p.condition} · {p.items.length} medicines</p></div>
                <Pill status={p.status} />
              </button>
            </li>
          ))}
        </ul>
      )}</Load>
    </Page>
  );
}
