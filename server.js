const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const { nanoid } = require('nanoid');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── Database Setup ───────────────────────────────────────────────────────────
const db = new sqlite3.Database('./urls.db', (err) => {
  if (err) console.error('DB Error:', err.message);
  else console.log('✅ Connected to SQLite database.');
});

db.run(`
  CREATE TABLE IF NOT EXISTS urls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    short_code TEXT UNIQUE NOT NULL,
    original_url TEXT NOT NULL,
    clicks INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// ─── Helper: Validate URL ─────────────────────────────────────────────────────
function isValidURL(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// ─── API: Shorten URL ─────────────────────────────────────────────────────────
app.post('/api/shorten', (req, res) => {
  const { originalUrl, customCode } = req.body;

  if (!originalUrl) {
    return res.status(400).json({ error: 'URL is required.' });
  }

  if (!isValidURL(originalUrl)) {
    return res.status(400).json({ error: 'Invalid URL format. Include http:// or https://' });
  }

  const shortCode = customCode?.trim() || nanoid(6);

  // Check if custom code already exists
  db.get(`SELECT * FROM urls WHERE short_code = ?`, [shortCode], (err, row) => {
    if (err) return res.status(500).json({ error: 'Database error.' });

    if (row) {
      return res.status(409).json({ error: 'This custom code is already taken. Try another.' });
    }

    db.run(
      `INSERT INTO urls (short_code, original_url) VALUES (?, ?)`,
      [shortCode, originalUrl],
      function (err) {
        if (err) return res.status(500).json({ error: 'Failed to save URL.' });

        const shortUrl = `${req.protocol}://${req.get('host')}/${shortCode}`;
        res.status(201).json({
          shortCode,
          shortUrl,
          originalUrl,
          createdAt: new Date().toISOString(),
        });
      }
    );
  });
});

// ─── API: Get All URLs (for display) ─────────────────────────────────────────
app.get('/api/urls', (req, res) => {
  db.all(`SELECT * FROM urls ORDER BY created_at DESC LIMIT 20`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error.' });
    res.json(rows);
  });
});

// ─── API: Get Stats for a short code ─────────────────────────────────────────
app.get('/api/stats/:code', (req, res) => {
  const { code } = req.params;
  db.get(`SELECT * FROM urls WHERE short_code = ?`, [code], (err, row) => {
    if (err) return res.status(500).json({ error: 'Database error.' });
    if (!row) return res.status(404).json({ error: 'Short URL not found.' });
    res.json(row);
  });
});

// ─── API: Delete a short URL ──────────────────────────────────────────────────
app.delete('/api/urls/:code', (req, res) => {
  const { code } = req.params;
  db.run(`DELETE FROM urls WHERE short_code = ?`, [code], function (err) {
    if (err) return res.status(500).json({ error: 'Database error.' });
    if (this.changes === 0) return res.status(404).json({ error: 'Short URL not found.' });
    res.json({ message: 'Deleted successfully.' });
  });
});

// ─── Redirect Route ───────────────────────────────────────────────────────────
app.get('/:code', (req, res) => {
  const { code } = req.params;

  db.get(`SELECT * FROM urls WHERE short_code = ?`, [code], (err, row) => {
    if (err) return res.status(500).send('Server error.');
    if (!row) return res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));

    // Increment click count
    db.run(`UPDATE urls SET clicks = clicks + 1 WHERE short_code = ?`, [code]);

    res.redirect(301, row.original_url);
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});