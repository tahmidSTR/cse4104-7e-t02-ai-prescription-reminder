// All backend calls live in this one file.
//
// How to choose between sample data and the real backend (see frontend/.env):
//   VITE_USE_MOCK=true                 -> every feature uses built-in sample data (no backend needed)
//   VITE_USE_MOCK=true  + VITE_REAL_FEATURES=auth,profile
//                                      -> only the listed features call the real backend, the rest stay sample data
//   VITE_USE_MOCK=false                -> every feature calls the real backend
//
// Feature names: auth, profile, doses, prescriptions, scan, medicines
import { makeInitialDb, extractionResult, generateDoses, firstReminder, MEDICINES, SLOTS } from './mockData.js';
import { addDays, ymd } from '../utils/time.js';

const ALL_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const REAL_FEATURES = (import.meta.env.VITE_REAL_FEATURES || '').split(',').map((s) => s.trim()).filter(Boolean);
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// True when this feature should call the real backend
const real = (feature) => !ALL_MOCK || REAL_FEATURES.includes(feature);

const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms));
const clone = (x) => JSON.parse(JSON.stringify(x));
const hhmm = (t) => (t || '').slice(0, 5); // Postgres TIME comes back as "08:00:00", the app uses "08:00"

/* ------------------------------------------------------------------ helpers */
// The Profile screen shows its developer tools only while the scan feature uses sample data
export const isMock = !real('scan');

const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  del: (k) => { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};
export const storage = store;

let db = makeInitialDb();
const adherence = (doses) => {
  const done = doses.filter((d) => ['taken', 'missed', 'skipped'].includes(d.status));
  return done.length ? Math.round((done.filter((d) => d.status === 'taken').length / done.length) * 100) : 0;
};

/* Developer switch (Profile screen): make the next sample scan behave like "nothing found" or "AI error". */
export const devMode = {
  get: () => store.get('devExtract') || 'normal',
  set: (v) => store.set('devExtract', v),
};

// One place that talks to the backend: adds the JWT, reads the { error: { code, message } } format
async function request(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  const token = store.get('token');
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: form || (body ? JSON.stringify(body) : undefined) });
  } catch {
    throw new Error('Cannot reach the server. Check your internet connection and try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // An expired or invalid token on a normal request: log the user out and go to the login screen
    if (res.status === 401 && !path.startsWith('/auth/')) {
      store.del('token'); store.del('user');
      window.location.hash = '#/login';
      window.location.reload();
    }
    const err = new Error(data?.error?.message || 'Something went wrong. Please try again.');
    err.status = res.status; err.code = data?.error?.code;
    throw err;
  }
  return data;
}

// Wakes up a sleeping free-tier backend (Render) so the first real request is not slow
export async function wakeServer() {
  if (ALL_MOCK && REAL_FEATURES.length === 0) return;
  try { await fetch(`${API_URL}/health`); } catch { /* ignore: the real request shows its own error */ }
}

/* ------------------------------------------------------------------ auth (implemented in the backend) */
export async function login({ email, password }) {
  if (!real('auth')) {
    await wait();
    if (!email || !password) throw new Error('Email or password is wrong.');
    return { user: { name: db.user.name, email }, token: 'mock-token' };
  }
  const r = await request('/auth/login', { method: 'POST', body: { email, password } });
  return { user: r.user, token: r.token };
}
export async function register({ name, email, password }) {
  if (!real('auth')) { await wait(); db.user = { name, email }; return { user: { name, email }, token: 'mock-token' }; }
  await request('/auth/register', { method: 'POST', body: { name, email, password } }); // backend returns { id, name, email }
  return login({ email, password }); // log the new user in straight away
}

/* ------------------------------------------------------------------ profile and dose times (implemented in the backend) */
// Start time of each day window. The backend only stores the meal (dose) times today,
// so these defaults are used until the backend adds morning_start / noon_start / night_start columns.
const DEFAULT_START = { morning: '05:00', noon: '12:00', night: '18:00' };

export async function getProfile() {
  if (!real('profile')) { await wait(250); return clone({ ...db.user, times: db.times, caregivers: db.caregivers }); }
  const p = await request('/users/me');
  return {
    name: p.name,
    email: p.email,
    caregivers: 0, // caregiver feature is optional and not built in the backend yet
    times: {
      morning: { start: hhmm(p.morning_start) || DEFAULT_START.morning, meal: hhmm(p.morning_time) },
      noon: { start: hhmm(p.noon_start) || DEFAULT_START.noon, meal: hhmm(p.noon_time) },
      night: { start: hhmm(p.night_start) || DEFAULT_START.night, meal: hhmm(p.night_time) },
    },
  };
}
export async function saveTimes(times) {
  if (!real('profile')) {
    await wait(300); db.times = clone(times);
    db.doses = generateDoses(db.activeItems, db.times); // reminders move to match (FR-32)
    return { ok: true };
  }
  // The backend expects camelCase and HH:MM. Extra "...Start" fields are ignored until the backend supports them.
  await request('/users/me/dose-times', { method: 'PATCH', body: {
    morningTime: times.morning.meal, noonTime: times.noon.meal, nightTime: times.night.meal,
    morningStart: times.morning.start, noonStart: times.noon.start, nightStart: times.night.start,
  } });
  return { ok: true };
}

/* ------------------------------------------------------------------ doses, dashboard, history (PLANNED: not built in the backend yet) */
export async function getDashboard() {
  if (!real('doses')) {
    await wait();
    const today = ymd(new Date());
    const todays = db.doses.filter((d) => d.date === today);
    const next = todays.find((d) => d.status === 'due') || todays.find((d) => d.status === 'later') || null;
    const week = db.doses.filter((d) => d.date >= ymd(addDays(new Date(), -6)) && d.date <= today);
    const rx = db.prescriptions.find((p) => p.status === 'Active');
    return clone({ name: db.user.name, today: todays, next, adherence: adherence(week),
      latest: rx ? { condition: rx.condition, date: rx.date } : null });
  }
  // TODO when the endpoint exists: GET /dashboard must return doses grouped by slot (see docs/API_CONTRACT.md)
  const d = await request('/dashboard');
  return { name: (JSON.parse(store.get('user') || '{}').name) || '', today: d.today, next: d.next, adherence: d.adherence, latest: d.latest || null };
}
// All doses that can still fire (today and later). The phone reminders are (re)scheduled from this list.
export async function getUpcomingDoses() {
  if (!real('doses')) { await wait(100); return clone(db.doses); }
  // Planned endpoint (not built in the backend yet): doses grouped like the dashboard, from now on
  return request('/doses/upcoming');
}
export async function markDose(id, status) {
  if (!real('doses')) { await wait(250); const d = db.doses.find((x) => x.id === id); if (d) d.status = status; return { ok: true }; }
  return request(`/doses/${id}`, { method: 'PATCH', body: { status } });
}
export async function getHistory(date) {
  if (!real('doses')) {
    await wait(300);
    const week = db.doses.filter((d) => d.date >= ymd(addDays(new Date(), -6)) && d.date <= ymd(new Date()));
    return clone({ doses: db.doses.filter((d) => d.date === date), adherence: adherence(week) });
  }
  // Endpoints planned in the System Design: GET /doses?date= and GET /doses/summary?days=7
  const [doses, summary] = await Promise.all([request(`/doses?date=${date}`), request('/doses/summary?days=7')]);
  return { doses, adherence: summary.percentTaken ?? summary.percent ?? 0 };
}
export async function getCaregiverView() {
  // Optional feature: always sample data for now
  await wait(300);
  return { name: 'Rahim', since: '20 Nov', missed: { text: 'Missed noon dose', detail: 'Napa 500 · due 2:00 PM' },
    percent: 71, days: ['taken', 'taken', 'missed', 'taken', 'taken', 'missed', 'later'] };
}

/* ------------------------------------------------------------------ prescriptions (PLANNED: not built in the backend yet) */
export async function listPrescriptions() {
  if (!real('prescriptions')) { await wait(350); return clone(db.prescriptions); }
  return request('/prescriptions');
}
export async function getPrescription(id) {
  if (!real('prescriptions')) { await wait(300); const p = db.prescriptions.find((x) => x.id === id); if (!p) throw new Error('This prescription was not found.'); return clone(p); }
  return request(`/prescriptions/${id}`);
}
export async function deletePrescription(id) {
  if (!real('prescriptions')) {
    await wait(350); db.prescriptions = db.prescriptions.filter((p) => p.id !== id);
    const act = db.prescriptions.find((p) => p.status === 'Active');
    db.activeItems = act ? act.items : []; db.doses = generateDoses(db.activeItems, db.times);
    return { ok: true };
  }
  return request(`/prescriptions/${id}`, { method: 'DELETE' });
}

/* ------------------------------------------------------------------ scan flow: upload, extract, confirm (PLANNED) */
export async function uploadPrescription(blob) {
  if (!real('scan')) { await wait(700); return { prescriptionId: 'draft-' + Date.now() }; }
  const form = new FormData(); form.append('image', blob, 'prescription.jpg');
  const r = await request('/prescriptions', { method: 'POST', form });
  return { prescriptionId: r.id };
}
export async function extract(prescriptionId) {
  if (!real('scan')) {
    await wait(1600);
    const mode = devMode.get();
    if (mode === 'error') throw new Error('The reading service did not answer. Your photo is saved, so you can try again.');
    if (mode === 'empty') return { condition: '', items: [] };
    return extractionResult();
  }
  const r = await request(`/prescriptions/${prescriptionId}/extract`, { method: 'POST' });
  return { condition: r.condition_text, items: r.items.map((i) => ({
    id: i.id, name: i.name_as_read, morning: i.morning_qty, noon: i.noon_qty, night: i.night_qty,
    meal: String(i.meal_timing).startsWith('before') ? 'before' : 'after', // backend stores "before meal" / "after meal"
    days: i.duration_days, uncertain: !!i.is_uncertain, uncertainFields: i.uncertain_fields || [], caution: i.caution_note || '' })) };
}
export async function confirm(prescriptionId, { condition, items }) {
  if (!real('scan')) {
    await wait(900);
    db.prescriptions.forEach((p) => { if (p.status === 'Active') p.status = 'Finished'; });
    db.prescriptions.unshift({ id: 'rx-' + Date.now(), date: ymd(new Date()), condition: condition || 'Prescription', status: 'Active', items: clone(items) });
    db.activeItems = clone(items); db.doses = generateDoses(db.activeItems, db.times);
    const reminders = items.reduce((n, i) => n + SLOTS.filter((s) => i[s] > 0).length * i.days, 0);
    return { medicines: items.length, reminders, firstReminder: firstReminder(db.times, items) };
  }
  const r = await request(`/prescriptions/${prescriptionId}/confirm`, { method: 'POST', body: {
    condition_text: condition, items: items.map((i) => ({ name_as_read: i.name, morning_qty: i.morning, noon_qty: i.noon,
      night_qty: i.night, meal_timing: i.meal === 'before' ? 'before meal' : 'after meal', duration_days: i.days })) } });
  return { medicines: items.length, reminders: (r.doses || []).length, firstReminder: r.doses?.[0]?.scheduled_at || '', doses: r.doses };
}

/* ------------------------------------------------------------------ medicine information (PLANNED) */
export async function getMedicine(name) {
  if (!real('medicines')) { await wait(300); return clone(MEDICINES[name.trim().toLowerCase()] || null); }
  const found = await request(`/medicines/search?q=${encodeURIComponent(name)}`);
  if (!found.length) return null;
  const m = await request(`/medicines/${found[0].id}`);
  return { name: m.brand_name, generic: m.generic_name, purpose: m.explanation, price: m.price_info };
}
