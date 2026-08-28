// routes/boards.js — CRUD for boards, with pins listing
import { Router } from 'express';
import db from '../db.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';

const router = Router();

// Helper to enrich a board with pin count and cover
function enrichBoard(board) {
  const pinCount = db.prepare(
    `SELECT COUNT(*) as count FROM (
      SELECT id FROM pins WHERE board_id = ?
      UNION
      SELECT pin_id as id FROM saves WHERE board_id = ?
    )`
  ).get(board.id, board.id).count;

  let coverImage = board.cover_image;
  if (!coverImage) {
    const firstPin = db.prepare(
      `SELECT image_url FROM pins WHERE board_id = ? ORDER BY created_at DESC LIMIT 1`
    ).get(board.id);
    if (firstPin) coverImage = firstPin.image_url;
    else {
      const savedPin = db.prepare(
        `SELECT p.image_url FROM saves s JOIN pins p ON s.pin_id = p.id WHERE s.board_id = ? ORDER BY s.created_at DESC LIMIT 1`
      ).get(board.id);
      if (savedPin) coverImage = savedPin.image_url;
    }
  }

  const owner = db.prepare('SELECT id, name, avatar_url FROM users WHERE id = ?').get(board.owner_id);

  return { ...board, pinCount, coverImage: coverImage || '', owner };
}

// GET /api/boards — list boards (optionally filter by owner)
router.get('/', optionalAuth, (req, res) => {
  try {
    const { owner_id } = req.query;
    let boards;

    if (owner_id) {
      boards = db.prepare(
        'SELECT * FROM boards WHERE owner_id = ? AND (is_private = 0 OR owner_id = ?) ORDER BY created_at DESC'
      ).all(parseInt(owner_id), req.user?.id || -1);
    } else {
      boards = db.prepare('SELECT * FROM boards WHERE is_private = 0 ORDER BY created_at DESC LIMIT 50').all();
    }

    res.json(boards.map(enrichBoard));
  } catch (err) {
    console.error('Get boards error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/boards/:id — board detail with its pins
router.get('/:id', optionalAuth, (req, res) => {
  try {
    const board = db.prepare('SELECT * FROM boards WHERE id = ?').get(req.params.id);
    if (!board) return res.status(404).json({ error: 'Board not found' });

    // Private board check
    if (board.is_private && board.owner_id !== req.user?.id) {
      return res.status(403).json({ error: 'This board is private' });
    }

    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const offset = (page - 1) * limit;

    // Get pins: both created in this board and saved to this board
    const pins = db.prepare(`
      SELECT DISTINCT p.* FROM pins p
      LEFT JOIN saves s ON s.pin_id = p.id AND s.board_id = ?
      WHERE p.board_id = ? OR s.board_id = ?
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `).all(board.id, board.id, board.id, limit, offset);

    const total = db.prepare(`
      SELECT COUNT(DISTINCT p.id) as total FROM pins p
      LEFT JOIN saves s ON s.pin_id = p.id AND s.board_id = ?
      WHERE p.board_id = ? OR s.board_id = ?
    `).get(board.id, board.id, board.id).total;

    // Enrich each pin
    const enrichedPins = pins.map(pin => {
      const owner = db.prepare('SELECT id, name, avatar_url FROM users WHERE id = ?').get(pin.owner_id);
      return {
        ...pin,
        tags: JSON.parse(pin.tags || '[]'),
        owner,
        savedByUser: req.user?.id ? !!db.prepare('SELECT id FROM saves WHERE pin_id = ? AND user_id = ?').get(pin.id, req.user.id) : false
      };
    });

    res.json({
      ...enrichBoard(board),
      pins: enrichedPins,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit), hasMore: page * limit < total }
    });
  } catch (err) {
    console.error('Get board error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/boards — create a new board
router.post('/', requireAuth, (req, res) => {
  try {
    const { name, description, is_private } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Board name is required' });
    }

    const result = db.prepare(
      'INSERT INTO boards (name, description, owner_id, is_private) VALUES (?, ?, ?, ?)'
    ).run(name.trim(), description || '', req.user.id, is_private ? 1 : 0);

    const board = db.prepare('SELECT * FROM boards WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(enrichBoard(board));
  } catch (err) {
    console.error('Create board error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/boards/:id — update a board
router.put('/:id', requireAuth, (req, res) => {
  try {
    const board = db.prepare('SELECT * FROM boards WHERE id = ?').get(req.params.id);
    if (!board) return res.status(404).json({ error: 'Board not found' });
    if (board.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

    const { name, description, is_private } = req.body;

    db.prepare(
      'UPDATE boards SET name = ?, description = ?, is_private = ? WHERE id = ?'
    ).run(
      name || board.name,
      description !== undefined ? description : board.description,
      is_private !== undefined ? (is_private ? 1 : 0) : board.is_private,
      board.id
    );

    const updated = db.prepare('SELECT * FROM boards WHERE id = ?').get(board.id);
    res.json(enrichBoard(updated));
  } catch (err) {
    console.error('Update board error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/boards/:id
router.delete('/:id', requireAuth, (req, res) => {
  try {
    const board = db.prepare('SELECT * FROM boards WHERE id = ?').get(req.params.id);
    if (!board) return res.status(404).json({ error: 'Board not found' });
    if (board.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

    db.prepare('DELETE FROM boards WHERE id = ?').run(board.id);
    res.json({ message: 'Board deleted' });
  } catch (err) {
    console.error('Delete board error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
