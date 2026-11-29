const db = require('../config/db');

async function checkMonitor(m) {
  const start = Date.now();
  let isUp = false;
  let code = null;
  let reason = null;

  try {
    const res = await fetch(m.url, { signal: AbortSignal.timeout(8000) });
    code = res.status;
    isUp = res.ok;
    if (!isUp) reason = 'HTTP ' + code;
    res.body?.cancel().catch(() => {}); // we only need the status, not the page
  } catch (e) {
    reason = e.name === 'TimeoutError' ? 'Timeout after 8s' : 'Connection failed';
  }

  const ms = Date.now() - start;

  await db.query(
    'INSERT INTO checks (monitor_id, status_code, response_ms, is_up) VALUES (?,?,?,?)',
    [m.id, code, ms, isUp]
  );

  const wasUp = !!m.is_up;

  // went from UP to DOWN: open an incident
  if (wasUp && !isUp) {
    await db.query(
      'INSERT INTO incidents (monitor_id, reason) VALUES (?,?)',
      [m.id, reason]
    );
  }

  // went from DOWN to UP: close the open incident
  if (!wasUp && isUp) {
    await db.query(
      'UPDATE incidents SET resolved_at = NOW() WHERE monitor_id = ? AND resolved_at IS NULL',
      [m.id]
    );
  }

  await db.query(
    'UPDATE monitors SET is_up = ?, last_checked = NOW() WHERE id = ?',
    [isUp, m.id]
  );
}

let running = false;

// Runs every minute; only checks monitors that are due
async function runDue() {
  if (running) return; // don't overlap with a check that is still running
  running = true;

  try {
    const [rows] = await db.query(
      `SELECT * FROM monitors
       WHERE last_checked IS NULL
          OR TIMESTAMPDIFF(SECOND, last_checked, NOW()) >= interval_sec - 5`
    );
    await Promise.allSettled(rows.map(checkMonitor)); // one failure won't stop the others
  } catch (e) {
    console.error('Checker error:', e.message);
  } finally {
    running = false;
  }
}

module.exports = { checkMonitor, runDue };