import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import * as api from '../services/api.js';
import { useFlow } from '../context/FlowContext.jsx';
import { Page, H1, Button, DoseCircle, ErrorBox } from '../components/ui.jsx';
import { CheckIcon } from '../components/Icons.jsx';

const STEPS = ['Photo uploaded', 'Reading the handwriting', 'Matching medicines'];

export default function Reading() {
  const nav = useNavigate();
  const { flow, patch } = useFlow();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const cancelled = useRef(false);
  const idRef = useRef(flow.prescriptionId);

  useEffect(() => {
    if (!flow.blob) return;
    cancelled.current = false; setError(''); setStep(0);
    (async () => {
      try {
        // NFR-19: if the AI fails, the photo stays uploaded, so a retry does not upload again
        if (!idRef.current) { idRef.current = (await api.uploadPrescription(flow.blob)).prescriptionId; patch({ prescriptionId: idRef.current }); }
        if (cancelled.current) return;
        setStep(1);
        const res = await api.extract(idRef.current);
        if (cancelled.current) return;
        setStep(2);
        await new Promise((r) => setTimeout(r, 500));
        if (cancelled.current) return;
        patch({ items: res.items, condition: res.condition });
        nav(res.items.length ? '/scan/check' : '/scan/none', { replace: true });   // FR-22
      } catch (e) { if (!cancelled.current) setError(e.message); }
    })();
    return () => { cancelled.current = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  if (!flow.blob) return <Navigate to="/scan" replace />;
  return (
    <Page className="pt-16">
      <div className="mb-6 flex justify-center gap-3"><DoseCircle n={1} slot="morning" size="h-14 w-14" /><DoseCircle n={0} slot="noon" size="h-14 w-14" /><DoseCircle n={1} slot="night" size="h-14 w-14" /></div>
      <H1 className="text-center">Reading your prescription</H1>
      <p className="mb-8 mt-2 text-center text-muted">This usually takes under 20 seconds.</p>
      {error ? (
        <>
          <ErrorBox message={error} />
          <Button onClick={() => setAttempt((a) => a + 1)}>Try again</Button>
          <Button variant="ghost" className="mt-2" onClick={() => nav('/scan', { replace: true })}>Take a new photo</Button>
        </>
      ) : (
        <>
          <ul className="mx-auto mb-10 max-w-xs space-y-4" aria-live="polite">
            {STEPS.map((t, i) => (
              <li key={t} className={`flex items-center gap-3 text-lg font-bold ${i > step ? 'text-muted/60' : ''}`}>
                <span className={`flex h-9 w-9 items-center justify-center rounded-full ${i < step ? 'bg-good text-white' : i === step ? 'bg-noon text-ink' : 'bg-line'}`}>
                  {i < step ? <CheckIcon width={20} height={20} /> : i === step ? '…' : ''}
                </span>{t}
              </li>
            ))}
          </ul>
          <Button variant="ghost" onClick={() => nav('/home', { replace: true })}>Cancel</Button>
        </>
      )}
    </Page>
  );
}
