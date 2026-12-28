const router = require('express').Router();
const { z } = require('zod');
const db = require('../config/db');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/search', async (req, res, next) => {
  try {
    const { q } = z.object({ q: z.string().trim().min(1).max(100) }).parse(req.query);
    const result = await db.query(
      `SELECT id AS medicine_id, brand_name, generic_name
       FROM medicines
       WHERE brand_name ILIKE $1 OR generic_name ILIKE $1
       ORDER BY brand_name LIMIT 10`,
      [`%${q}%`]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { id } = z.object({ id: z.coerce.number().int().positive() }).parse(req.params);
    const result = await db.query(
      `SELECT id AS medicine_id, brand_name, generic_name, explanation, price_info
       FROM medicines WHERE id = $1`,
      [id]
    );
    if (!result.rows[0]) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Medicine not found.' } });
    }
    res.json(result.rows[0]);
  } catch (err) { next(err); }
});

module.exports = router;