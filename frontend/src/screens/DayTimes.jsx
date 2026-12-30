import { useNavigate, useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import * as api from '../services/api.js';
import { rescheduleAll } from '../utils/reminders.js';
import { useFlow } from '../context/FlowContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { TopBar, Page, H1, Load, Button, Notice } from '../components/ui.jsx';
import { fmt12, toMin } from '../utils/time.js';
import { PRESETS, SLOTS, SLOT_LABEL, MEAL_LABEL } from '../services/mockData.js';

const COLOR = { morning: 'bg-morning', noon: 'bg-noon', night: 'bg-night' };

// Order check that also works for night-shift days (windows go around the clock)
export function validTimes(t) {
  const d1 = (toMin(t.noon.start) - toMin(t.morning.start) + 1440) % 1440;
  const d2 = (toMin(t.night.start) - toMin(t.morning.start) + 1440) % 1440;
  return d1 > 0 && d2 > d1;
}
function segments(t) {
  const win = { morning: [t.morning.start, t.noon.start], noon: [t.noon.start, t.night.start], night: [t.night.start, t.morning.start] };
  const out = [];
  SLOTS.forEach((s) => {
    const a = toMin(win[s][0]); const b = toMin(win[s][1]);
    if (a < b) out.push({ s, from: a, to: b }); else { out.push({ s, from: a, to: 1440 }); if (b > 0) out.push({ s, from: 0, to: b }); }
  });
  return out;
}

export default function DayTimes() {
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const onboarding = sp.get('onboarding') === '1';
  const { timesDraft, setTimesDraft } = useFlow();
  const state = useAsync(async () => (await api.getProfile()).times, []);
  const times = timesDraft || state.data;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const leave = () => { setTimesDraft(null); nav(onboarding ? '/home' : '/profile', { replace: true }); };
  const save = async () => {
    setBusy(true); setErr('');
    try { await api.saveTimes(times); await rescheduleAll(); leave(); } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  const activePreset = times && Object.keys(PRESETS).find((k) => JSON.stringify(PRESETS[k]) === JSON.stringify(times));
  const editSlot = (s) => { setTimesDraft(times); nav(`/profile/times/${s}${onboarding ? '?onboarding=1' : ''}`); };

  return (
    <>
      <TopBar onBack={() => { setTimesDraft(null); nav(onboarding ? '/home' : '/profile', { replace: true }); }} title={onboarding ? 'Set up your day' : ''} />
      <Page className="pt-0">
        <Load state={{ ...state, data: times }}>{() => (
          <>
            <H1>Meal and day times</H1>
            <p className="mb-4 mt-1 text-muted">Each window starts at the time shown. Meals set when after-meal doses are reminded.</p>
            <div className="mb-4 grid grid-cols-2 gap-3">
              {Object.keys(PRESETS).map((k) => (
                <button key={k} aria-pressed={activePreset === k} onClick={() => setTimesDraft(JSON.parse(JSON.stringify(PRESETS[k])))}
                  className={`min-h-12 rounded-xl border-2 border-brand font-bold ${activePreset === k ? 'bg-brand text-white' : 'bg-white text-brand'}`}>{k}</button>
              ))}
            </div>
            <ul className="space-y-3">
              {SLOTS.map((s) => (
                <li key={s}>
                  <button onClick={() => editSlot(s)} className="flex min-h-[68px] w-full items-center gap-3 rounded-2xl border border-line bg-white px-4 text-left">
                    <span className={`h-9 w-9 rounded-full ${COLOR[s]}`} />
                    <span className="flex-1"><span className="block text-lg font-extrabold">{SLOT_LABEL[s]} · {fmt12(times[s].start)}</span>
                      <span className="text-sm text-muted">{MEAL_LABEL[s]} about {fmt12(times[s].meal)}</span></span>
                    <span className="text-xl font-bold text-brand">›</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="mb-1 mt-4 flex h-3 overflow-hidden rounded-full bg-line" aria-hidden="true">
              <div className="relative h-full w-full">
                {segments(times).map((g, i) => (
                  <div key={i} className={`absolute top-0 h-full ${COLOR[g.s]}`} style={{ left: `${(g.from / 1440) * 100}%`, width: `${((g.to - g.from) / 1440) * 100}%` }} />
                ))}
              </div>
            </div>
            <div className="mb-5 flex justify-between text-xs font-bold text-muted">{['12 AM', '6 AM', '12 PM', '6 PM', '12 AM'].map((x, i) => <span key={i}>{x}</span>)}</div>
            {!validTimes(times) && <div className="mb-3"><Notice tone="bad" title="Check the order">Morning, noon and night must start one after another through the day.</Notice></div>}
            {err && <div className="mb-3"><Notice tone="bad">{err}</Notice></div>}
            <Button onClick={save} disabled={busy || !validTimes(times)}>{busy ? 'Saving…' : 'Save'}</Button>
          </>
        )}</Load>
      </Page>
    </>
  );
}
