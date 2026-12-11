import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useFlow } from '../context/FlowContext.jsx';
import { Page, H1, Button, ErrorBox } from '../components/ui.jsx';
import { shrinkImage } from '../utils/image.js';

export default function Preview() {
  const nav = useNavigate();
  const { flow, patch } = useFlow();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!flow.file) return <Navigate to="/scan" replace />;

  const use = async () => {
    setBusy(true); setError('');
    try { patch({ blob: await shrinkImage(flow.file) }); nav('/scan/reading'); }   // under 2 MB before upload
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  return (
    <Page className="pt-8">
      <H1 className="mb-4">Is the photo clear?</H1>
      <div className="flex max-h-[55dvh] min-h-60 items-center justify-center overflow-hidden rounded-2xl border border-line bg-white">
        <img src={flow.previewUrl} alt="Your prescription photo" className="max-h-[55dvh] w-full object-contain" />
      </div>
      <p className="my-3 text-sm text-muted">Every line should be sharp and readable.</p>
      {error && <ErrorBox message={error} />}
      <div className="flex gap-3">
        <Button variant="outline" onClick={() => nav('/scan', { replace: true })} disabled={busy}>Retake</Button>
        <Button onClick={use} disabled={busy}>{busy ? 'Preparing…' : 'Use photo'}</Button>
      </div>
    </Page>
  );
}
