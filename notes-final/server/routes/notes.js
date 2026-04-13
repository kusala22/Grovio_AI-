const express = require('express');
const router  = express.Router();
const db      = require('../db/database');
const { requireAuth } = require('../middleware/auth');

// Every notes route requires authentication
router.use(requireAuth);

// ─── GET all notes (lightweight list) ────────────────────────────────────────
router.get('/', (req, res) => {
  try {
    const { q } = req.query;
    let notes;
    if (q && q.trim()) {
      notes = db.prepare(`
        SELECT id, title, updated_at, created_at FROM notes
        WHERE user_id = ? AND (title LIKE ? OR content LIKE ?)
        ORDER BY updated_at DESC
      `).all(req.user.id, `%${q}%`, `%${q}%`);
    } else {
      notes = db.prepare(`
        SELECT id, title, updated_at, created_at FROM notes
        WHERE user_id = ? ORDER BY updated_at DESC
      `).all(req.user.id);
    }
    res.json({ success: true, data: notes });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── GET single note ──────────────────────────────────────────────────────────
router.get('/:id', (req, res) => {
  try {
    const note = db.prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?')
                   .get(req.params.id, req.user.id);
    if (!note) return res.status(404).json({ success: false, error: 'Note not found' });
    res.json({ success: true, data: note });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── POST create note ─────────────────────────────────────────────────────────
router.post('/', (req, res) => {
  try {
    const { title = 'Untitled', content = '' } = req.body;
    const result = db.prepare('INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)')
                     .run(req.user.id, title.trim() || 'Untitled', content);
    const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ success: true, data: note });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── PUT update note (saves a version snapshot before updating) ───────────────
router.put('/:id', (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?')
                       .get(req.params.id, req.user.id);
    if (!existing) return res.status(404).json({ success: false, error: 'Note not found' });

    // Save current state as a version before overwriting
    // Only save if content actually changed (avoids duplicate versions on title-only edits)
    const newTitle   = (req.body.title   ?? existing.title).trim() || 'Untitled';
    const newContent =  req.body.content ?? existing.content;

    const contentChanged = newContent !== existing.content || newTitle !== existing.title;
    if (contentChanged) {
      db.prepare('INSERT INTO note_versions (note_id, title, content) VALUES (?, ?, ?)')
        .run(existing.id, existing.title, existing.content);

      // Keep only the 20 most recent versions per note to avoid unbounded growth
      db.prepare(`
        DELETE FROM note_versions WHERE id NOT IN (
          SELECT id FROM note_versions WHERE note_id = ? ORDER BY saved_at DESC LIMIT 20
        ) AND note_id = ?
      `).run(existing.id, existing.id);
    }

    db.prepare(`
      UPDATE notes SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ?
    `).run(newTitle, newContent, req.params.id, req.user.id);

    const updated = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── DELETE note ──────────────────────────────────────────────────────────────
router.delete('/:id', (req, res) => {
  try {
    const existing = db.prepare('SELECT id FROM notes WHERE id = ? AND user_id = ?')
                       .get(req.params.id, req.user.id);
    if (!existing) return res.status(404).json({ success: false, error: 'Note not found' });
    db.prepare('DELETE FROM notes WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── GET version history for a note ──────────────────────────────────────────
router.get('/:id/versions', (req, res) => {
  try {
    const note = db.prepare('SELECT id FROM notes WHERE id = ? AND user_id = ?')
                   .get(req.params.id, req.user.id);
    if (!note) return res.status(404).json({ success: false, error: 'Note not found' });

    const versions = db.prepare(`
      SELECT id, title, saved_at,
             SUBSTR(content, 1, 120) AS preview
      FROM note_versions WHERE note_id = ? ORDER BY saved_at DESC
    `).all(req.params.id);

    res.json({ success: true, data: versions });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── POST restore a specific version ─────────────────────────────────────────
router.post('/:id/versions/:versionId/restore', (req, res) => {
  try {
    const note = db.prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?')
                   .get(req.params.id, req.user.id);
    if (!note) return res.status(404).json({ success: false, error: 'Note not found' });

    const version = db.prepare('SELECT * FROM note_versions WHERE id = ? AND note_id = ?')
                      .get(req.params.versionId, req.params.id);
    if (!version) return res.status(404).json({ success: false, error: 'Version not found' });

    // Save current state as a version before restoring
    db.prepare('INSERT INTO note_versions (note_id, title, content) VALUES (?, ?, ?)')
      .run(note.id, note.title, note.content);

    db.prepare(`
      UPDATE notes SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(version.title, version.content, note.id);

    const restored = db.prepare('SELECT * FROM notes WHERE id = ?').get(note.id);
    res.json({ success: true, data: restored });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
