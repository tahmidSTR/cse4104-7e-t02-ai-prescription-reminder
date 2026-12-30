import assert from 'node:assert/strict';
import { toId, toReminders, createReminders, MAX_PENDING } from '../src/utils/reminderService.js';

const now = new Date('2026-12-30T10:00:00').getTime();
const day = (date, slot, time, status, meds = ['Napa 500']) => ({ id: `${date}-${slot}`, date, slot, time, medicines: meds, meal: 'after', status });

// --- toReminders keeps only open, future doses and sorts them
const doses = [
  day('2026-12-30', 'morning', '08:00', 'taken'),
  day('2026-12-30', 'noon', '09:30', 'due'),            // already in the past
  day('2026-12-30', 'night', '21:00', 'later'),
  day('2026-12-31', 'morning', '08:00', 'later', ['Napa 500', 'Ace']),
  day('2026-12-31', 'noon', '14:00', 'missed'),
];
const r = toReminders(doses, now);
assert.deepEqual(r.map((x) => x.id), ['2026-12-30-night', '2026-12-31-morning']);
assert.equal(r[1].body, 'Napa 500, Ace, after meal');
assert.equal(r[0].title, 'Time for your night dose');
assert.ok(Number.isInteger(toId('abc')) && toId('abc') > 0 && toId('abc') === toId('abc'));
console.log('PASS toReminders / toId');

// --- fake phone plugin
function fakePlugin({ display = 'granted', pending = [] } = {}) {
  const calls = { scheduled: [], cancelled: [], types: null, listener: null, asked: 0 };
  return { calls, api: {
    checkPermissions: async () => ({ display }),
    requestPermissions: async () => { calls.asked++; display = 'granted'; return { display }; },
    getPending: async () => ({ notifications: pending }),
    cancel: async (o) => calls.cancelled.push(...o.notifications),
    schedule: async (o) => { calls.scheduled.push(...o.notifications); },
    registerActionTypes: async (o) => { calls.types = o.types; },
    addListener: async (name, fn) => { calls.listener = fn; },
  } };
}

// --- not native: nothing happens
{
  const p = fakePlugin(); const svc = createReminders({ isNative: false, notifications: p.api, getUpcomingDoses: async () => doses, markDose: async () => {} });
  assert.equal(await svc.getStatus(), 'unsupported');
  assert.equal(await svc.rescheduleAll(), false); assert.equal(p.calls.scheduled.length, 0);
  console.log('PASS browser does nothing');
}
// --- schedules, cancels old ones, sets the 60 limit
{
  const many = Array.from({ length: 100 }, (_, i) => ({ id: `d${i}`, at: new Date(now + (i + 1) * 3600e3).toISOString(), title: 't', body: 'b' }));
  const p = fakePlugin({ pending: [{ id: 5 }, { id: 6 }] });
  const svc = createReminders({ isNative: true, notifications: p.api, getUpcomingDoses: async () => [], markDose: async () => {} });
  assert.equal(await svc.schedule(many), true);
  assert.equal(p.calls.scheduled.length, MAX_PENDING);
  assert.deepEqual(p.calls.cancelled, [{ id: 5 }, { id: 6 }]);
  assert.equal(p.calls.scheduled[0].actionTypeId, 'DOSE');
  assert.equal(p.calls.scheduled[0].schedule.allowWhileIdle, true);
  console.log('PASS schedule: cancels old, limits to', MAX_PENDING);
}
// --- permission prompt and denial
{
  const p = fakePlugin({ display: 'prompt' });
  const svc = createReminders({ isNative: true, notifications: p.api, getUpcomingDoses: async () => doses, markDose: async () => {} });
  assert.equal(await svc.getStatus(), 'prompt');
  assert.equal(await svc.rescheduleAll(), true); assert.equal(p.calls.asked, 1);
  const q = fakePlugin({ display: 'denied' }); q.api.requestPermissions = async () => ({ display: 'denied' });
  const svc2 = createReminders({ isNative: true, notifications: q.api, getUpcomingDoses: async () => doses, markDose: async () => {} });
  assert.equal(await svc2.getStatus(), 'denied'); assert.equal(await svc2.rescheduleAll(), false); assert.equal(q.calls.scheduled.length, 0);
  console.log('PASS permission asked once, denial handled');
}
// --- errors never escape
{
  const p = fakePlugin(); const svc = createReminders({ isNative: true, notifications: p.api, getUpcomingDoses: async () => { throw new Error('offline'); }, markDose: async () => {} });
  assert.equal(await svc.rescheduleAll(), false);
  console.log('PASS rescheduleAll never throws');
}
// --- notification buttons
{
  const marks = []; const p = fakePlugin();
  const svc = createReminders({ isNative: true, notifications: p.api, getUpcomingDoses: async () => [], markDose: async (id, s) => marks.push([id, s]) });
  await svc.setupActions(); await svc.setupActions(); // second call must do nothing
  assert.equal(p.calls.types[0].actions.length, 3);
  const n = { extra: { doseId: 'g1', title: 'T', body: 'B' } };
  await p.calls.listener({ actionId: 'taken', notification: n });
  await p.calls.listener({ actionId: 'skip', notification: n });
  await p.calls.listener({ actionId: 'snooze', notification: n });
  assert.deepEqual(marks, [['g1', 'taken'], ['g1', 'skipped']]);
  const snooze = p.calls.scheduled[0]; const mins = (snooze.schedule.at.getTime() - Date.now()) / 60000;
  assert.ok(mins > 9 && mins <= 10.1, 'snooze is about 10 minutes');
  console.log('PASS Taken / Skip / Snooze buttons');
}
console.log('ALL REMINDER TESTS PASSED');
