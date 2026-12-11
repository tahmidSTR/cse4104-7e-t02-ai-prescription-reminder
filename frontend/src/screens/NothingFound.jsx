import { useNavigate } from 'react-router-dom';
import { useFlow } from '../context/FlowContext.jsx';
import { Page, H1, Button, DoseCircle } from '../components/ui.jsx';

export default function NothingFound() {
  const nav = useNavigate();
  const { reset } = useFlow();
  return (
    <Page className="pt-20">
      <div className="mb-6 flex justify-center gap-3">{['morning', 'noon', 'night'].map((s) => <DoseCircle key={s} n={0} slot={s} size="h-12 w-12" />)}</div>
      <H1 className="text-center">No medicines found</H1>
      <p className="mb-8 mt-2 text-center text-muted">The photo may be blurry or cut off. Your photo is saved, so you can try again.</p>
      <Button onClick={() => { reset(); nav('/scan', { replace: true }); }}>Take a new photo</Button>
      <Button variant="outline" className="mt-3" onClick={() => nav('/scan/reading', { replace: true })}>Retry reading this photo</Button>
      <Button variant="ghost" className="mt-2 !text-muted" onClick={() => { reset(); nav('/home', { replace: true }); }}>Back to home</Button>
    </Page>
  );
}
