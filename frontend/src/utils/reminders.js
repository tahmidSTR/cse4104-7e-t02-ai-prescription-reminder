import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import * as api from '../services/api.js';
import { createReminders } from './reminderService.js';

// Connects the reminder logic to the real phone plugin and to the API
const reminders = createReminders({
  isNative: Capacitor.isNativePlatform(),
  notifications: LocalNotifications,
  getUpcomingDoses: api.getUpcomingDoses,
  markDose: api.markDose,
});

export const getReminderStatus = reminders.getStatus;
export const rescheduleAll = reminders.rescheduleAll;
export const setupReminderActions = reminders.setupActions;
