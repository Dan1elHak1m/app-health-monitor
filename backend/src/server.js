require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const checker = require('./services/checker');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ server: 'up' }));

// Demo endpoint: down for 2 minutes, then up for 2 minutes, repeating.
// Monitor this URL to see incidents open and close by themselves.
app.get('/api/demo/flaky', (req, res) => {
  const down = Math.floor(Date.now() / 60000) % 4 < 2;
  res.status(down ? 503 : 200).json({ status: down ? 'down' : 'up' });
});

app.use('/api/monitors', require('./routes/monitors.routes'));
app.use('/api/incidents', require('./routes/incidents.routes'));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Health monitor API on http://localhost:${PORT}`);
  cron.schedule('* * * * *', checker.runDue); // every minute
  setTimeout(checker.runDue, 2000); // and once right after start
});