import * as api from '../services/api.js';
import { useAsync } from '../hooks/useAsync.js';
import { TopBar, Page, H1, Load, Card } from '../components/ui.jsx';

const DOT = { taken: 'bg-good', missed: 'bg-bad', later: 'bg-line' };

// Optional feature (FR-45 to FR-47): read-only view of a linked patient
export default function CaregiverView() {
  const state = useAsync(api.getCaregiverView, []);
  return (
    <>
      <TopBar />
      <Page className="pt-0">
        <Load state={state}>{(c) => (
          <>
            <H1>{c.name}'s medicines</H1>
            <p className="mb-4 mt-1 text-muted">View only. Linked since {c.since}.</p>
            <div className="mb-3 rounded-2xl border-2 border-bad/40 bg-bad-bg p-4">
              <p className="text-lg font-extrabold text-bad">{c.missed.text}</p><p>{c.missed.detail}</p>
            </div>
            <Card>
              <div className="mb-3 flex justify-between font-extrabold"><span>Last 7 days</span><span>{c.percent}%</span></div>
              <div className="flex gap-3" aria-label="Doses over the last 7 days">
                {c.days.map((d, i) => <span key={i} className={`h-7 w-7 rounded-full ${DOT[d]}`} title={d} />)}
              </div>
            </Card>
            <p className="mt-3 text-sm text-muted">Optional feature</p>
          </>
        )}</Load>
      </Page>
    </>
  );
}
