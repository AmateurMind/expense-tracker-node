const express = require('express');
const router = express.Router();
const { query } = require('../db');
const { categorizeExpenseTitle } = require('../ai/categorize');

// List expenses
router.get('/', async (req, res) => {
  try {
    const rows = await query('SELECT * FROM expenses ORDER BY occurred_at DESC');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
});

// Create expense (auto-categorize if not provided)
router.post('/', async (req, res) => {
  try {
    const { title, amount, category, occurred_at, notes } = req.body || {};
    if (!title || amount == null || !occurred_at) {
      return res.status(400).json({ error: 'title, amount, occurred_at are required' });
    }
    const cat = category || await categorizeExpenseTitle(title);
    const params = [title, amount, cat, occurred_at, notes ?? null];
    const result = await query(
      'INSERT INTO expenses (title, amount, category, occurred_at, notes) VALUES (?, ?, ?, ?, ?)',
      params
    );
    const id = result.insertId || result?.[0]?.insertId; // mysql2 returns insertId
    res.status(201).json({ id, title, amount, category: cat, occurred_at, notes: notes ?? null });
  } catch (e) {
    res.status(500).json({ error: 'Failed to create expense' });
  }
});

module.exports = router;
