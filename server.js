const express = require('express');
const cors = require('cors');
const { DatabaseSync } = require('node:sqlite');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Database setup
const db = new DatabaseSync('guestbook.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    message TEXT NOT NULL,
    timestamp TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

// GET /messages — returns all guestbook messages
app.get('/messages', (req, res) => {
  const rows = db.prepare('SELECT name, message, timestamp FROM messages ORDER BY id DESC').all();
  res.json(rows);
});

// POST /messages — saves a new guestbook message
app.post('/messages', (req, res) => {
  const { name, message } = req.body;

  if (!name || !message) {
    return res.status(400).json({ error: 'Both name and message are required.' });
  }

  const insert = db.prepare(
    "INSERT INTO messages (name, message, timestamp) VALUES (?, ?, datetime('now'))"
  );
  const result = insert.run(name.trim(), message.trim());

  const created = db.prepare('SELECT name, message, timestamp FROM messages WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(created);
});

app.listen(PORT, () => {
  console.log(`Guestbook API running on http://localhost:${PORT}`);
});
