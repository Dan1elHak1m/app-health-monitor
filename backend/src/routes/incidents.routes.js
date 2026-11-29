const router = require('express').Router();
const db = require('../config/db');

router.get('/', async (req, res) => {
  const [rows] = await db.query(`
    SELECT i.*, m.name AS monitor_name, m.url,
           TIMESTAMPDIFF(SECOND, i.started_at, COALESCE(i.resolved_at, NOW())) AS duration_sec
    FROM incidents i
    JOIN monitors m ON m.id = i.monitor_id
    ORDER BY i.started_at DESC
  `);
  res.json(rows);
});

module.exports = router;