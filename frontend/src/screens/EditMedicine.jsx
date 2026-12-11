import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useFlow } from '../context/FlowContext.jsx';
import { TopBar, Page, H1, Field, Stepper, DoseCircle, Button } from '../components/ui.jsx';

export default function EditMedicine() {
  const { id } = useParams();
  const nav = useNavigate();
  const { flow, saveItem, removeItem } = useFlow();
  const existing = flow.items.find((i) => i.id === id);
  const [item, setItem] = useState(existing || { id, name: '', morning: 1, noon: 0, night: 1, meal: 'after', days: 5, uncertain: false, uncertainFields: [], caution: '' });
  const [error, setError] = useState('');
  const set = (k, v) => setItem((x) => ({ ...x, [k]: v }));

  const save = () => {
    if (!item.name.trim()) { setError('Please type the medicine name.'); return; }
    if (item.morning + item.noon + item.night <= 0) { setError('Choose at least one dose per day.'); return; }   // FR-26
    if (!(item.days >= 1)) { setError('Duration must be at least 1 day.'); return; }
    const renamed = existing && existing.name !== item.name;
    saveItem({ ...item, name: item.name.trim(), uncertain: false, uncertainFields: [], caution: renamed ? '' : item.caution });
    nav('/scan/check', { replace: true });
  };
  const remove = () => { removeItem(id); nav('/scan/check', { replace: true }); };

  return (
    <>
      <TopBar />
      <Page className="pt-0">
        <H1 className="mb-3">{existing ? 'Edit medicine' : 'Add medicine'}</H1>
        <Field id="name" label="Name" value={item.name} onChange={(e) => { set('name', e.target.value); setError(''); }} placeholder="For example: Napa 500" />
        <p className="mb-2 text-sm font-bold">Doses per day</p>
        <div className="mb-2 flex gap-4">
          <DoseCircle n={item.morning} slot="morning" label="Morning" /><DoseCircle n={item.noon} slot="noon" label="Noon" /><DoseCircle n={item.night} slot="night" label="Night" />
        </div>
        <Stepper label="Morning" value={item.morning} onChange={(v) => set('morning', v)} max={9} step={0.5} />
        <Stepper label="Noon" value={item.noon} onChange={(v) => set('noon', v)} max={9} step={0.5} />
        <Stepper label="Night" value={item.night} onChange={(v) => set('night', v)} max={9} step={0.5} />
        <Stepper label="Duration (days)" value={item.days} onChange={(v) => set('days', v)} min={1} max={365} />
        <p className="mb-2 mt-2 text-sm font-bold">Meal timing</p>
        <div className="mb-4 grid grid-cols-2 gap-3">
          {['before', 'after'].map((m) => (
            <button key={m} aria-pressed={item.meal === m} onClick={() => set('meal', m)}
              className={`min-h-12 rounded-xl border-2 border-brand font-bold ${item.meal === m ? 'bg-brand text-white' : 'bg-white text-brand'}`}>{m === 'before' ? 'Before' : 'After'}</button>
          ))}
        </div>
        {error && <p role="alert" className="mb-3 font-bold text-bad">{error}</p>}
        <Button onClick={save}>Save</Button>
        {existing && <Button variant="danger" className="mt-2" onClick={remove}>Remove medicine</Button>}
      </Page>
    </>
  );
}
