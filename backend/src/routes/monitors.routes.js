const router = require('express').Router();
const db = require('../config/db');
const checker = require('../services/checker');

function validUrl(u) {
  try {
    return ['http:', 'https:'].includes(new URL(u).protocol);
  } catch {
    return false;
  }
}

// List monitors with latest response time and 24-hour uptime
router.get('/', async (req, res) => {
  const [rows] = await db.query(`
    SELECT m.*,
      (SELECT response_ms FROM checks c WHERE c.monitor_id = m.id ORDER BY c.id DESC LIMIT 1) AS last_response_ms,
      (SELECT ROUND(100 * AVG(is_up), 1) FROM checks c
        WHERE c.monitor_id = m.id AND c.checked_at > NOW() - INTERVAL 24 HOUR) AS uptime_24h
    FROM monitors m
    ORDER BY m.id
  `);
  res.json(rows);
});

// Add a monitor and check it straight away
router.post('/', async (req, res) => {
  const { name, url } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }
  if (!validUrl(url)) {
    return res.status(400).json({ error: 'Enter a valid http or https URL' });
  }

  const interval = Math.min(3600, Math.max(60, Number(req.body.interval_sec) || 60));
  const [r] = await db.query(
    'INSERT INTO monitors (name, url, interval_sec) VALUES (?,?,?)',
    [name.trim(), url.trim(), interval]
  );

  const [rows] = await db.query('SELECT * FROM monitors WHERE id = ?', [r.insertId]);
  checker.checkMonitor(rows[0]).catch(console.error); // don't make the user wait for it

  res.status(201).json({ id: r.insertId });
});

router.delete('/:id', async (req, res) => {
  await db.query('DELETE FROM monitors WHERE id = ?', [req.params.id]);
  res.json({ message: 'Monitor deleted' });
});

// Last 50 checks, oldest first (for the chart)
router.get('/:id/checks', async (req, res) => {
  const [rows] = await db.query(
    `SELECT status_code, response_ms, is_up, checked_at
     FROM checks
     WHERE monitor_id = ?
     ORDER BY id DESC
     LIMIT 50`,
    [req.params.id]
  );
  res.json(rows.reverse());
});

module.exports = router;