const express = require('express');
const cors = require('cors');
const db = require('./database');
const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors()); app.use(express.json());

app.get('/movies', (req, res) => {
  const items = db.prepare('SELECT * FROM movies ORDER BY created_at DESC').all();
  res.json(items);
});

app.get('/movies/:id', (req, res) => {
  const item = db.prepare('SELECT * FROM movies WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Movie not found' });
  res.json(item);
});

app.post('/movies', (req, res) => {
  const vals = [req.body.title, req.body.director, req.body.year, req.body.genre];
  if (!vals[0] || !vals[0].toString().trim() || !vals[1] || !vals[2] || !vals[3]) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  const result = db.prepare('INSERT INTO movies (title, director, year, genre) VALUES (?, ?, ?, ?)').run(vals[0], vals[1], vals[2], vals[3]);
  const item = db.prepare('SELECT * FROM movies WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(item);
});

app.put('/movies/:id', (req, res) => {
  const item = db.prepare('SELECT * FROM movies WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Movie not found' });
  const vals = [(req.body.title !== undefined ? req.body.title : item.title), (req.body.director !== undefined ? req.body.director : item.director), (req.body.year !== undefined ? req.body.year : item.year), (req.body.genre !== undefined ? req.body.genre : item.genre)];
  db.prepare("UPDATE movies SET title = ?, director = ?, year = ?, genre = ?, updated_at = datetime('now') WHERE id = ?").run(vals[0], vals[1], vals[2], vals[3], req.params.id);
  const updated = db.prepare('SELECT * FROM movies WHERE id = ?').get(req.params.id);
  res.json(updated);
});

app.delete('/movies/:id', (req, res) => {
  const result = db.prepare('DELETE FROM movies WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Movie not found' });
  res.status(204).send();
});

app.listen(PORT, () => console.log(`movies-api running on http://localhost:${PORT}`));
