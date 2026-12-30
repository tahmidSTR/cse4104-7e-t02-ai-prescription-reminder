// Reminder logic without any phone plugin or API import, so it can be tested without a phone.
// utils/reminders.js connects it to the real Capacitor plugin and to services/api.js.

// iOS keeps at most 64 pending local notifications per app, so we schedule the 60 soonest ones
// and top the list up every time the Home screen opens.
export const MAX_PENDING = 60;
export const SNOOZE_MINUTES = 10;

// Android needs a 32-bit integer id for each notification; this turns a text id into a stable number
export function toId(text) {
  let h = 0;
  for (const c of String(text)) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h) || 1;
}

// Turns dose groups ({ id, date, slot, time, medicines, meal, status }) into reminders.
// Only doses that are still open and in the future are kept, soonest first.
export function toReminders(doses, now = Date.now()) {
  return doses
    .filter((d) => d.status === 'due' || d.status === 'later')
    .map((d) => ({
      id: d.id,
      at: `${d.date}T${String(d.time).slice(0, 5)}:00`, // no time zone = the phone's local time
      title: `Time for your ${d.slot} dose`,
      body: `${d.medicines.join(', ')}, ${d.meal} meal`,
    }))
    .filter((r) => new Date(r.at).getTime() > now)
    .sort((a, b) => new Date(a.at) - new Date(b.at));
}

export function createReminders({ isNative, notifications, getUpcomingDoses, markDose }) {
  // 'granted' | 'denied' | 'prompt' | 'unsupported'
  async function getStatus() {
    if (!isNative) return 'unsupported';
    const { display } = await notifications.checkPermissions();
    if (display === 'granted') return 'granted';
    if (display === 'denied') return 'denied';
    return 'prompt';
  }

  // Replaces every scheduled reminder with the given list. Returns true when reminders were scheduled.
  async function schedule(reminders) {
    if (!isNative) return false; // reminders only work inside the phone app
    if ((await getStatus()) !== 'granted') {
      const asked = await notifications.requestPermissions();
      if (asked.display !== 'granted') return false;
    }
    const pending = await notifications.getPending();
    if (pending.notifications.length) await notifications.cancel({ notifications: pending.notifications });
    const next = reminders.slice(0, MAX_PENDING);
    if (!next.length) return true;
    await notifications.schedule({
      notifications: next.map((r) => ({
        id: toId(r.id),
        title: r.title,
        body: r.body,
        schedule: { at: new Date(r.at), allowWhileIdle: true },
        actionTypeId: 'DOSE',
        foreground: true,
        extra: { doseId: r.id, title: r.title, body: r.body },
      })),
    });
    return true;
  }

  // Call this after a schedule is confirmed, dose times change, or a prescription is deleted.
  // It never throws: a reminder problem must not break the screen that called it.
  async function rescheduleAll() {
    try { return await schedule(toReminders(await getUpcomingDoses())); } catch { return false; }
  }

  let ready = false;
  // Registers the Taken / Snooze / Skip buttons on the notification. Call once when the app starts.
  async function setupActions() {
    if (!isNative || ready) return;
    ready = true;
    await notifications.registerActionTypes({
      types: [{ id: 'DOSE', actions: [
        { id: 'taken', title: 'Taken' },
        { id: 'snooze', title: 'Snooze' },
        { id: 'skip', title: 'Skip' },
      ] }],
    });
    await notifications.addListener('localNotificationActionPerformed', async ({ actionId, notification }) => {
      const { doseId, title, body } = notification.extra || {};
      try {
        if (actionId === 'taken') await markDose(doseId, 'taken');
        if (actionId === 'skip') await markDose(doseId, 'skipped');
        if (actionId === 'snooze') {
          await notifications.schedule({ notifications: [{
            id: toId(`${doseId}-snooze-${Date.now()}`), title, body,
            schedule: { at: new Date(Date.now() + SNOOZE_MINUTES * 60 * 1000), allowWhileIdle: true },
            actionTypeId: 'DOSE', foreground: true, extra: { doseId, title, body },
          }] });
        }
      } catch { /* the user can still change the dose inside the app */ }
    });
  }

  return { getStatus, schedule, rescheduleAll, setupActions };
}
