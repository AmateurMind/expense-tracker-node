const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { ensureSchema } = require('./db');
const expensesRouter = require('./routes/expenses');

const app = express();
app.use(cors());
app.use(express.json());

// Serve static assets from public
const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));

// API routes
app.use('/api/expenses', expensesRouter);

// Healthcheck
app.get('/api/health', (_req, res) => res.json({ ok: true }));

const port = Number(process.env.PORT || 3000);

(async () => {
  try {
    await ensureSchema();
    app.listen(port, () => console.log(`Server running at http://localhost:${port}`));
  } catch (e) {
    console.error('Failed to start server:', e);
    process.exit(1);
  }
})();
