import { useMemo, useState } from 'react';
import * as api from '../services/api.js';
import { useAsync } from '../hooks/useAsync.js';
import { Page, H1, Load, Card, Pill, EmptyState } from '../components/ui.jsx';
import { addDays, fmt12, ymd } from '../utils/time.js';
import { SLOT_LABEL } from '../services/mockData.js';

export default function History() {
  const days = useMemo(() => [-4, -3, -2, -1, 0, 1].map((o) => addDays(new Date(), o)), []);
  const [date, setDate] = useState(ymd(new Date()));
  const state = useAsync(() => api.getHistory(date), [date]);

  return (
    <Page>
      <H1 className="mb-4">History</H1>
      <div className="mb-4 flex justify-between gap-1.5" role="tablist" aria-label="Choose a day">
        {days.map((d) => {
          const id = ymd(d); const on = id === date;
          return (
            <button key={id} role="tab" aria-selected={on} onClick={() => setDate(id)}
              className={`flex min-h-16 flex-1 flex-col items-center justify-center rounded-xl border ${on ? 'border-brand bg-brand text-white' : 'border-line bg-white'}`}>
              <span className="text-xs font-semibold">{d.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
              <span className="text-lg font-extrabold">{d.getDate()}</span>
            </button>
          );
        })}
      </div>
      <Load state={state}>{(d) => (
        <>
          <Card className="mb-3">
            <div className="mb-2 flex justify-between font-extrabold"><span>7-day adherence</span><span>{d.adherence}%</span></div>
            <div className="h-2.5 rounded-full bg-line"><div className="h-full rounded-full bg-brand" style={{ width: `${d.adherence}%` }} /></div>
          </Card>
          {d.doses.length === 0 ? <EmptyState title="No doses on this day" text="Pick another day to see your history." /> : (
            <ul className="space-y-3">
              {d.doses.map((x) => (
                <li key={x.id}>
                  <Card className="flex items-center justify-between !py-3">
                    <div><p className="text-lg font-extrabold">{SLOT_LABEL[x.slot]} · {fmt12(x.time).replace(' AM', '').replace(' PM', '')}</p><p className="text-muted">{x.medicines.join(', ')}</p></div>
                    <Pill status={x.status} />
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </>
      )}</Load>
    </Page>
  );
}
