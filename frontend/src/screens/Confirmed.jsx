import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useFlow } from '../context/FlowContext.jsx';
import { Page, H1, Card, Button, Notice } from '../components/ui.jsx';
import { getReminderStatus } from '../utils/reminders.js';
import { CheckIcon } from '../components/Icons.jsx';

export default function Confirmed() {
  const nav = useNavigate();
  const { flow, reset } = useFlow();
  const [status, setStatus] = useState('unsupported');
  useEffect(() => { getReminderStatus().then(setStatus).catch(() => {}); }, []);
  const r = flow.result;
  if (!r) return <Navigate to="/home" replace />;
  return (
    <Page className="pt-20">
      <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-good-bg text-good"><CheckIcon width={40} height={40} strokeWidth={3} /></div>
      <H1 className="text-center">Schedule confirmed</H1>
      <Card className="my-6 space-y-1.5">
        <div className="flex justify-between"><span>Medicines</span><b>{r.medicines}</b></div>
        <div className="flex justify-between"><span>Reminders set</span><b>{r.reminders}</b></div>
        <div className="flex justify-between"><span>First reminder</span><b className="text-right">{r.firstReminder}</b></div>
      </Card>
      {status === 'denied' && (
        <div className="mb-4"><Notice tone="bad" title="Reminders are switched off">Turn on notifications for this app in your phone settings, or the reminders will not ring.</Notice></div>
      )}
      <p className="mb-4 text-center text-muted">Reminders work even without internet.</p>
      <Button onClick={() => { reset(); nav('/home', { replace: true }); }}>Go to home</Button>
    </Page>
  );
}
