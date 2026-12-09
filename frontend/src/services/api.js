// All backend calls live in this one file.
//  - VITE_USE_MOCK=true  -> everything runs on built-in sample data (no backend needed)
//  - VITE_USE_MOCK=false -> calls the real REST API described in the System Design document
import { makeInitialDb, extractionResult, generateDoses, firstReminder, MEDICINES, SLOTS } from './mockData.js';
import { addDays, ymd } from '../utils/time.js';

const MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms));
const clone = (x) => JSON.parse(JSON.stringify(x));

/* ------------------------------------------------------------------ helpers */
export const isMock = MOCK;
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
                set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
                del: (k) => { try { localStorage.removeItem(k); } catch { /* ignore */ } } };
export const storage = store;

let db = makeInitialDb();
const adherence = (doses) => {
  const done = doses.filter((d) => ['taken', 'missed', 'skipped'].includes(d.status));
  return done.length ? Math.round((done.filter((d) => d.status === 'taken').length / done.length) * 100) : 0;
};

/* Developer switch (Profile screen): make the next scan behave like "nothing found" or "AI error". */
export const devMode = {
  get: () => store.get('devExtract') || 'normal',
  set: (v) => store.set('devExtract', v),
};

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
    const err = new Error(data?.error?.message || 'Something went wrong. Please try again.');
    err.status = res.status; err.code = data?.error?.code;
    throw err;
  }
  return data;
}

/* ------------------------------------------------------------------ auth */
export async function login({ email, password }) {
  if (MOCK) {
    await wait();
    if (!email || !password) throw new Error('Email or password is wrong.');
    return { user: { name: db.user.name, email }, token: 'mock-token' };
  }
  const r = await request('/auth/login', { method: 'POST', body: { email, password } });
  return { user: r.user, token: r.token };
}
export async function register({ name, email, password }) {
  if (MOCK) { await wait(); db.user = { name, email }; return { user: { name, email }, token: 'mock-token' }; }
  await request('/auth/register', { method: 'POST', body: { name, email, password } });
  return login({ email, password });
}

/* ------------------------------------------------------------------ profile and dose times */
export async function getProfile() {
  if (MOCK) { await wait(250); return clone({ ...db.user, times: db.times, caregivers: db.caregivers }); }
  const p = await request('/profile');
  return { name: p.name, email: p.email, caregivers: p.caregivers ?? 0,
    times: p.day_times || { morning: { start: '05:00', meal: p.morning_time }, noon: { start: '12:00', meal: p.noon_time }, night: { start: '18:00', meal: p.night_time } } };
}
export async function saveTimes(times) {
  if (MOCK) {
    await wait(300); db.times = clone(times);
    db.doses = generateDoses(db.activeItems, db.times); // reminders move to match (FR-32)
    return { ok: true };
  }
  // NOTE: the API design only stores three clock times. "day_times" (window start + meal time) needs a backend change.
  await request('/profile/dose-times', { method: 'PUT',
    body: { morning_time: times.morning.meal, noon_time: times.noon.meal, night_time: times.night.meal, day_times: times } });
  return { ok: true };
}

/* ------------------------------------------------------------------ doses, dashboard, history */
export async function getDashboard() {
  if (MOCK) {
    await wait();
    const today = ymd(new Date());
    const todays = db.doses.filter((d) => d.date === today);
    const next = todays.find((d) => d.status === 'due') || todays.find((d) => d.status === 'later') || null;
    const week = db.doses.filter((d) => d.date >= ymd(addDays(new Date(), -6)) && d.date <= today);
    const rx = db.prescriptions.find((p) => p.status === 'Active');
    return clone({ name: db.user.name, today: todays, next, adherence: adherence(week),
      latest: rx ? { condition: rx.condition, date: rx.date } : null });
  }
  const d = await request('/dashboard');
  return { name: d.name || '', today: d.today, next: d.next_dose, adherence: d.adherence?.percent_taken ?? 0, latest: d.latest || null };
}
export async function markDose(id, status) {
  if (MOCK) { await wait(250); const d = db.doses.find((x) => x.id === id); if (d) d.status = status; return { ok: true }; }
  return request(`/doses/${id}`, { method: 'PUT', body: { status } });
}
export async function getHistory(date) {
  if (MOCK) {
    await wait(300);
    const week = db.doses.filter((d) => d.date >= ymd(addDays(new Date(), -6)) && d.date <= ymd(new Date()));
    return clone({ doses: db.doses.filter((d) => d.date === date), adherence: adherence(week) });
  }
  const [doses, adh] = await Promise.all([request(`/doses?date=${date}`), request('/adherence?days=7')]);
  return { doses, adherence: adh.percent_taken };
}
export async function getCaregiverView() {
  await wait(300);
  return { name: 'Rahim', since: '20 Nov', missed: { text: 'Missed noon dose', detail: 'Napa 500 · due 2:00 PM' },
    percent: 71, days: ['taken', 'taken', 'missed', 'taken', 'taken', 'missed', 'later'] };
}

/* ------------------------------------------------------------------ prescriptions */
export async function listPrescriptions() {
  if (MOCK) { await wait(350); return clone(db.prescriptions); }
  return request('/prescriptions');
}
export async function getPrescription(id) {
  if (MOCK) { await wait(300); const p = db.prescriptions.find((x) => x.id === id); if (!p) throw new Error('This prescription was not found.'); return clone(p); }
  return request(`/prescriptions/${id}`);
}
export async function deletePrescription(id) {
  if (MOCK) {
    await wait(350); db.prescriptions = db.prescriptions.filter((p) => p.id !== id);
    const act = db.prescriptions.find((p) => p.status === 'Active');
    db.activeItems = act ? act.items : []; db.doses = generateDoses(db.activeItems, db.times);
    return { ok: true };
  }
  return request(`/prescriptions/${id}`, { method: 'DELETE' });
}

/* ------------------------------------------------------------------ scan flow: upload, extract, confirm */
export async function uploadPrescription(blob) {
  if (MOCK) { await wait(700); return { prescriptionId: 'draft-' + Date.now() }; }
  const form = new FormData(); form.append('image', blob, 'prescription.jpg');
  const r = await request('/prescriptions', { method: 'POST', form });
  return { prescriptionId: r.prescription_id };
}
export async function extract(prescriptionId) {
  if (MOCK) {
    await wait(1600);
    const mode = devMode.get();
    if (mode === 'error') throw new Error('The reading service did not answer. Your photo is saved, so you can try again.');
    if (mode === 'empty') return { condition: '', items: [] };
    return extractionResult();
  }
  const r = await request(`/prescriptions/${prescriptionId}/extract`, { method: 'POST' });
  return { condition: r.condition_text, items: r.items.map((i) => ({
    id: i.item_id || crypto.randomUUID(), name: i.name_as_read, morning: i.morning_qty, noon: i.noon_qty, night: i.night_qty,
    meal: i.meal_timing === 'before' ? 'before' : 'after', days: i.duration_days, uncertain: i.is_uncertain,
    uncertainFields: i.uncertain_fields || [], caution: i.caution_note || '' })) };
}
export async function confirm(prescriptionId, { condition, items }) {
  if (MOCK) {
    await wait(900);
    db.prescriptions.forEach((p) => { if (p.status === 'Active') p.status = 'Finished'; });
    db.prescriptions.unshift({ id: 'rx-' + Date.now(), date: ymd(new Date()), condition: condition || 'Prescription', status: 'Active', items: clone(items) });
    db.activeItems = clone(items); db.doses = generateDoses(db.activeItems, db.times);
    const reminders = items.reduce((n, i) => n + SLOTS.filter((s) => i[s] > 0).length * i.days, 0);
    return { medicines: items.length, reminders, firstReminder: firstReminder(db.times, items) };
  }
  const r = await request(`/prescriptions/${prescriptionId}/confirm`, { method: 'PUT', body: {
    condition_text: condition, items: items.map((i) => ({ name_as_read: i.name, morning_qty: i.morning, noon_qty: i.noon,
      night_qty: i.night, meal_timing: i.meal, duration_days: i.days })) } });
  const reminders = (r.doses || []).length;
  return { medicines: items.length, reminders, firstReminder: r.doses?.[0]?.scheduled_at || '' , doses: r.doses };
}

/* ------------------------------------------------------------------ medicine information */
export async function getMedicine(name) {
  if (MOCK) { await wait(300); return clone(MEDICINES[name.trim().toLowerCase()] || null); }
  const found = await request(`/medicines/search?q=${encodeURIComponent(name)}`);
  if (!found.length) return null;
  const m = await request(`/medicines/${found[0].medicine_id}`);
  return { name: m.brand_name, generic: m.generic_name, purpose: m.explanation, price: m.price_info };
}
