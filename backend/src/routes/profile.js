const router = require('express').Router();
const { z } = require('zod');
const db = require('../config/db');
const auth = require('../middleware/auth');

router.use(auth);

const hhmm = (t) => (t ? String(t).slice(0, 5) : null); // "08:00:00" -> "08:00"

router.get('/', async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT u.name, u.email, u.morning_time, u.noon_time, u.night_time, u.day_times,
              (SELECT COUNT(*) FROM caregiver_links c WHERE c.patient_id = u.id)::int AS caregivers
       FROM users u WHERE u.id = $1`,
      [req.user.id]
    );
    const u = result.rows[0];
    if (!u) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User not found.' } });
    }
    res.json({
      name: u.name,
      email: u.email,
      morning_time: hhmm(u.morning_time),
      noon_time: hhmm(u.noon_time),
      night_time: hhmm(u.night_time),
      day_times: u.day_times,
      caregivers: u.caregivers,
    });
  } catch (err) { next(err); }
});

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'use HH:MM like 08:30');
const slot = z.object({ start: time, meal: time });

router.put('/dose-times', async (req, res, next) => {
  try {
    const d = z.object({
      morning_time: time,
      noon_time: time,
      night_time: time,
      day_times: z.object({ morning: slot, noon: slot, night: slot }).optional(),
    }).parse(req.body);

    const result = await db.query(
      `UPDATE users
       SET morning_time = $1, noon_time = $2, night_time = $3,
           day_times = COALESCE($4::jsonb, day_times)
       WHERE id = $5
       RETURNING morning_time, noon_time, night_time, day_times`,
      [d.morning_time, d.noon_time, d.night_time,
       d.day_times ? JSON.stringify(d.day_times) : null, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
});

module.exports = router;