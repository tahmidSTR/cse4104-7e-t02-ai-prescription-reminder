import { useParams } from 'react-router-dom';
import * as api from '../services/api.js';
import { useAsync } from '../hooks/useAsync.js';
import { TopBar, Page, Load, Card, Notice, H1 } from '../components/ui.jsx';

const DISCLAIMER = 'This information does not replace a doctor or pharmacist.';

export default function MedicineInfo() {
  const { name } = useParams();
  const medName = decodeURIComponent(name);
  const state = useAsync(() => api.getMedicine(medName), [medName]);
  return (
    <>
      <TopBar />
      <Page>
        <Load state={state}>{(m) => m ? (
          <>
            <H1>{m.name}</H1>
            <p className="mb-4 text-muted">Generic name: {m.generic}</p>
            <Card className="mb-3"><p className="font-extrabold">What it is for</p><p>{m.purpose}</p></Card>
            <Card className="mb-3"><p className="font-extrabold">General price</p><p>{m.price}</p></Card>
            <Notice>{DISCLAIMER}</Notice>
          </>
        ) : (
          <>
            <H1>{medName}</H1>
            {/* FR-42: never show invented price or generic-name data */}
            <Card className="my-4"><p className="font-extrabold">Not in our medicine list yet</p>
              <p className="text-muted">We do not have an explanation, generic name or price for this medicine, so we show nothing instead of guessing.</p></Card>
            <Notice>{DISCLAIMER}</Notice>
          </>
        )}</Load>
      </Page>
    </>
  );
}
