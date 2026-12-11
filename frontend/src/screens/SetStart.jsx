import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { useFlow } from '../context/FlowContext.jsx';
import { TopBar, Page, H1, Stepper, Card, Notice, Button } from '../components/ui.jsx';
import { fmt12, fromMin, toMin } from '../utils/time.js';
import { SLOTS, SLOT_LABEL, MEAL_LABEL } from '../services/mockData.js';

const COLOR = { morning: 'bg-morning', noon: 'bg-noon', night: 'bg-night' };

export default function SetStart() {
  const { slot } = useParams();
  const nav = useNavigate();
  const { timesDraft, setTimesDraft } = useFlow();
  const cur = timesDraft?.[slot];
  const [start, setStart] = useState(cur ? toMin(cur.start) : 0);
  const [meal, setMeal] = useState(cur ? toMin(cur.meal) : 0);
  if (!SLOTS.includes(slot) || !timesDraft) return <Navigate to="/profile/times" replace />;

  const nextSlot = SLOTS[(SLOTS.indexOf(slot) + 1) % 3];
  const hour = Math.floor(start / 60); const minute = start % 60;
  const h12 = hour % 12 === 0 ? 12 : hour % 12;

  const save = () => {
    setTimesDraft({ ...timesDraft, [slot]: { start: fromMin(start), meal: fromMin(meal) } });
    nav(-1);
  };
  return (
    <>
      <TopBar />
      <Page className="pt-0">
        <H1 className="mb-1">When does {slot} start?</H1>
        <p className="my-3 text-center text-5xl font-extrabold">{fmt12(fromMin(start))}</p>
        <Stepper label="Hour" value={hour} min={0} max={23} onChange={(h) => setStart(h * 60 + minute)} display={`${h12} ${hour >= 12 ? 'PM' : 'AM'}`} />
        <Stepper label="Minutes" value={minute} min={0} max={55} step={5} onChange={(m) => setStart(hour * 60 + m)} display={String(minute).padStart(2, '0')} />
        <Stepper label={MEAL_LABEL[slot]} value={meal} min={0} max={1410} step={30} onChange={setMeal} display={fmt12(fromMin(meal))} />
        <Card className="my-3 flex items-center gap-3">
          <span className={`h-9 w-9 rounded-full ${COLOR[slot]}`} />
          <div><p className="font-extrabold">{SLOT_LABEL[slot]} window</p><p className="text-sm text-muted">Starts at {fmt12(fromMin(start))}, then {nextSlot}</p></div>
        </Card>
        <div className="mb-4"><Notice>Reminders already scheduled in this window will move to match.</Notice></div>
        <Button onClick={save}>Save</Button>
        <Button variant="ghost" className="mt-2" onClick={() => nav(-1)}>Cancel</Button>
      </Page>
    </>
  );
}
