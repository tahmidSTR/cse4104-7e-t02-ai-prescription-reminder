const router = require('express').Router();
const { z } = require('zod');
const db = require('../config/db');
const auth = require('../middleware/auth');

router.use(auth); // every route in this file needs a valid token

router.get('/me', async (req, res, next) => {
  try {
    const result = await db.query(
      'SELECT id, name, email, role, morning_time, noon_time, night_time FROM users WHERE id = $1',
      [req.user.id]
    );
    if (!result.rows[0]) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User not found.' } });
    }
    res.json(result.rows[0]);
  } catch (err) { next(err); }
});

router.patch('/me', async (req, res, next) => {
  try {
    const { name } = z.object({ name: z.string().trim().min(2).max(100) }).parse(req.body);
    const result = await db.query(
      'UPDATE users SET name = $1 WHERE id = $2 RETURNING id, name, email, role',
      [name, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
});

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'use HH:MM like 08:30');

router.patch('/me/dose-times', async (req, res, next) => {
  try {
    const { morningTime, noonTime, nightTime } = z.object({
      morningTime: time, noonTime: time, nightTime: time,
    }).parse(req.body);
    const result = await db.query(
      `UPDATE users SET morning_time = $1, noon_time = $2, night_time = $3
       WHERE id = $4 RETURNING morning_time, noon_time, night_time`,
      [morningTime, noonTime, nightTime, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
});

module.exports = router;