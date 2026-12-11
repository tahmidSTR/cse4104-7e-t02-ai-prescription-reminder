import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFlow } from '../context/FlowContext.jsx';
import { TopBar, Page, Button, ErrorBox } from '../components/ui.jsx';
import { checkImage } from '../utils/image.js';

// In the Android app, swap these two file inputs for @capacitor/camera (Camera.getPhoto) - same result: a photo file.
export default function Scan() {
  const nav = useNavigate();
  const { setPhoto, reset } = useFlow();
  const camera = useRef(null); const gallery = useRef(null);
  const [error, setError] = useState('');
  useEffect(() => { reset(); /* eslint-disable-next-line */ }, []);

  const onFile = (e) => {
    const file = e.target.files?.[0]; e.target.value = '';
    const problem = checkImage(file);
    if (problem) { setError(problem); return; }
    setPhoto(file); nav('/scan/preview');
  };

  return (
    <>
      <TopBar title="Scan prescription" onBack={() => nav('/home')} />
      <Page>
        <div className="relative flex aspect-[3/4] max-h-[55dvh] w-full flex-col items-center justify-end rounded-2xl bg-[#0b141c] p-4">
          <div className="absolute inset-6 bottom-20 rounded-2xl border-[3px] border-white" aria-hidden="true" />
          <p className="relative text-center text-white">Fit the whole prescription inside the frame</p>
        </div>
        <p className="my-3 text-muted">Good light, flat paper, no shadows.</p>
        {error && <ErrorBox message={error} />}
        <input ref={camera} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
        <input ref={gallery} type="file" accept="image/*" className="hidden" onChange={onFile} />
        <Button onClick={() => camera.current.click()}>Take photo</Button>
        <Button variant="ghost" className="mt-2" onClick={() => gallery.current.click()}>Choose from gallery</Button>
      </Page>
    </>
  );
}
