import { addDays, fmt12, fromMin, toMin, ymd } from '../utils/time.js';

export const SLOTS = ['morning', 'noon', 'night'];
export const SLOT_LABEL = { morning: 'Morning', noon: 'Noon', night: 'Night' };
export const MEAL_LABEL = { morning: 'Breakfast', noon: 'Lunch', night: 'Dinner' };

export const PRESETS = {
  'Usual day':  { morning: { start: '05:00', meal: '08:00' }, noon: { start: '12:00', meal: '14:00' }, night: { start: '18:00', meal: '21:00' } },
  'Early riser': { morning: { start: '04:00', meal: '07:00' }, noon: { start: '11:00', meal: '13:00' }, night: { start: '17:00', meal: '20:00' } },
  'Late riser': { morning: { start: '07:00', meal: '10:00' }, noon: { start: '13:00', meal: '15:00' }, night: { start: '19:00', meal: '22:00' } },
  'Night shift': { morning: { start: '14:00', meal: '17:00' }, noon: { start: '21:00', meal: '23:00' }, night: { start: '03:00', meal: '05:00' } },
};

// Sample medicine database (the real one will live in the backend "medicines" table)
export const MEDICINES = {
  'napa 500': { name: 'Napa 500', generic: 'Paracetamol', purpose: 'Eases mild pain and lowers fever.', price: 'About Tk 1.20 per tablet (sample data)' },
  'napa': { name: 'Napa', generic: 'Paracetamol', purpose: 'Eases mild pain and lowers fever.', price: 'About Tk 1.20 per tablet (sample data)' },
};

// Past-day statuses: [morning, noon, night] for offsets -6..+1 from today
const PATTERN = {
  '-6': ['taken', 'taken', 'taken'], '-5': ['taken', 'taken', 'taken'], '-4': ['taken', 'missed', 'taken'],
  '-3': ['taken', 'taken', 'taken'], '-2': ['taken', 'taken', 'skipped'], '-1': ['taken', 'taken', 'taken'],
  '0': ['taken', 'due', 'later'], '1': ['later', 'later', 'later'],
};

export function generateDoses(items, times) {
  const doses = [];
  const now = new Date();
  for (let off = -6; off <= 1; off++) {
    const date = ymd(addDays(now, off));
    SLOTS.forEach((slot, si) => {
      const meds = items.filter((i) => i[slot] > 0);
      if (!meds.length) return;
      doses.push({
        id: `${date}-${slot}`, date, slot, time: times[slot].meal,
        medicines: meds.map((m) => m.name), meal: meds[0].meal,
        status: PATTERN[String(off)][si],
      });
    });
  }
  return doses;
}

export function makeInitialDb() {
  const items = [
    { id: 'a1', name: 'Napa 500', morning: 1, noon: 0, night: 1, meal: 'after', days: 5, uncertain: false, uncertainFields: [], caution: '' },
    { id: 'a2', name: 'Ace', morning: 1, noon: 1, night: 1, meal: 'after', days: 3, uncertain: false, uncertainFields: [], caution: '' },
  ];
  const times = JSON.parse(JSON.stringify(PRESETS['Usual day']));
  const today = ymd(new Date());
  return {
    user: { name: 'Rahim Uddin', email: 'rahim@example.com' },
    times,
    caregivers: 1,
    activeItems: items,
    prescriptions: [
      { id: 'rx3', date: today, condition: 'Fever', status: 'Active', items },
      { id: 'rx2', date: ymd(addDays(new Date(), -23)), condition: 'Cough', status: 'Needs review',
        items: [{ id: 'b1', name: 'Cough syrup', morning: 1, noon: 1, night: 1, meal: 'after', days: 5, uncertain: false, uncertainFields: [], caution: '' },
                { id: 'b2', name: 'Montelukast', morning: 0, noon: 0, night: 1, meal: 'after', days: 7, uncertain: false, uncertainFields: [], caution: '' }] },
      { id: 'rx1', date: ymd(addDays(new Date(), -46)), condition: 'Gastric', status: 'Finished',
        items: [{ id: 'c1', name: 'Omeprazole', morning: 1, noon: 0, night: 0, meal: 'before', days: 14, uncertain: false, uncertainFields: [], caution: '' },
                { id: 'c2', name: 'Antacid', morning: 1, noon: 1, night: 1, meal: 'after', days: 7, uncertain: false, uncertainFields: [], caution: '' }] },
    ],
    doses: generateDoses(items, times),
  };
}

export function extractionResult() {
  return {
    condition: 'Fever',
    items: [
      { id: 'n1', name: 'Napa 500', morning: 1, noon: 0, night: 1, meal: 'after', days: 5, uncertain: false, uncertainFields: [], caution: '' },
      { id: 'n2', name: 'Ace', morning: 1, noon: 1, night: 1, meal: 'after', days: 3, uncertain: true, uncertainFields: ['name'],
        caution: 'Ace may not match "Fever". Ask your doctor or pharmacist.' },
    ],
  };
}

// Which slot comes next after "now"? Used for "First reminder" and the next-dose card.
export function firstReminder(times, items) {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const used = SLOTS.filter((s) => items.some((i) => i[s] > 0));
  if (!used.length) return '';
  const upcoming = used.map((s) => ({ s, t: toMin(times[s].meal) })).sort((a, b) => a.t - b.t);
  const later = upcoming.find((u) => u.t > nowMin);
  const pick = later || upcoming[0];
  return `${later ? 'Today' : 'Tomorrow'}, ${fmt12(fromMin(pick.t))}`;
}
