// routes/pins.js — CRUD for pins, save/repin, comments, search
import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import db from '../db.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const router = Router();

// ── Multer config for image uploads ─────────────────────────────────────
// Images go to /uploads with a UUID filename to avoid collisions.
// For production, swap this storage engine for an S3/Cloudinary adapter.
const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  }
});

// Helper: enrich a pin row with owner info and save count
function enrichPin(pin, userId) {
  const owner = db.prepare('SELECT id, name, avatar_url FROM users WHERE id = ?').get(pin.owner_id);
  const saveCount = db.prepare('SELECT COUNT(*) as count FROM saves WHERE pin_id = ?').get(pin.id).count;
  const commentCount = db.prepare('SELECT COUNT(*) as count FROM comments WHERE pin_id = ?').get(pin.id).count;

  let savedByUser = false;
  if (userId) {
    const s = db.prepare('SELECT id FROM saves WHERE pin_id = ? AND user_id = ?').get(pin.id, userId);
    savedByUser = !!s;
  }

  return {
    ...pin,
    tags: JSON.parse(pin.tags || '[]'),
    owner,
    saveCount,
    commentCount,
    savedByUser
  };
}

// GET /api/pins — paginated feed with optional search
router.get('/', optionalAuth, (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20));
    const offset = (page - 1) * limit;
    const { q, tag, board_id } = req.query;

    let query = 'SELECT * FROM pins';
    let countQuery = 'SELECT COUNT(*) as total FROM pins';
    const conditions = [];
    const params = [];

    if (q) {
      conditions.push("(title LIKE ? OR description LIKE ? OR tags LIKE ?)");
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }

    if (tag) {
      conditions.push("tags LIKE ?");
      params.push(`%"${tag}"%`);
    }

    if (board_id) {
      conditions.push("board_id = ?");
      params.push(parseInt(board_id));
    }

    if (conditions.length > 0) {
      const where = ' WHERE ' + conditions.join(' AND ');
      query += where;
      countQuery += where;
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';

    const total = db.prepare(countQuery).get(...params).total;
    const pins = db.prepare(query).all(...params, limit, offset);

    const enriched = pins.map(p => enrichPin(p, req.user?.id));

    res.json({
      pins: enriched,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total
      }
    });
  } catch (err) {
    console.error('Get pins error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/pins/:id — single pin detail
router.get('/:id', optionalAuth, (req, res) => {
  try {
    const pin = db.prepare('SELECT * FROM pins WHERE id = ?').get(req.params.id);
    if (!pin) return res.status(404).json({ error: 'Pin not found' });

    const enriched = enrichPin(pin, req.user?.id);

    // Get comments with user info
    const comments = db.prepare(`
      SELECT c.*, u.name as user_name, u.avatar_url as user_avatar
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.pin_id = ?
      ORDER BY c.created_at DESC
    `).all(pin.id);

    // Get related pins (same tags or same board, excluding this pin)
    const tags = JSON.parse(pin.tags || '[]');
    let relatedPins = [];
    if (tags.length > 0) {
      const tagConditions = tags.map(() => "tags LIKE ?").join(' OR ');
      relatedPins = db.prepare(`
        SELECT * FROM pins WHERE id != ? AND (${tagConditions})
        ORDER BY RANDOM() LIMIT 12
      `).all(pin.id, ...tags.map(t => `%"${t}"%`));
    }

    if (relatedPins.length < 12) {
      const moreNeeded = 12 - relatedPins.length;
      const existingIds = [pin.id, ...relatedPins.map(p => p.id)];
      const placeholders = existingIds.map(() => '?').join(',');
      const more = db.prepare(`
        SELECT * FROM pins WHERE id NOT IN (${placeholders})
        ORDER BY RANDOM() LIMIT ?
      `).all(...existingIds, moreNeeded);
      relatedPins = [...relatedPins, ...more];
    }

    res.json({
      ...enriched,
      comments,
      relatedPins: relatedPins.map(p => enrichPin(p, req.user?.id))
    });
  } catch (err) {
    console.error('Get pin error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/pins — create a new pin (with file upload or URL)
router.post('/', requireAuth, upload.single('image'), (req, res) => {
  try {
    const { title, description, link, board_id, tags, image_url } = req.body;

    // Either a file was uploaded or an image_url was provided
    let finalImageUrl = image_url || '';
    if (req.file) {
      finalImageUrl = `/uploads/${req.file.filename}`;
    }

    if (!finalImageUrl) {
      return res.status(400).json({ error: 'An image file or URL is required' });
    }

    const parsedTags = tags ? (typeof tags === 'string' ? tags : JSON.stringify(tags)) : '[]';

    const result = db.prepare(`
      INSERT INTO pins (image_url, title, description, link, owner_id, board_id, tags)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      finalImageUrl,
      title || '',
      description || '',
      link || '',
      req.user.id,
      board_id ? parseInt(board_id) : null,
      parsedTags
    );

    const pin = db.prepare('SELECT * FROM pins WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(enrichPin(pin, req.user.id));
  } catch (err) {
    console.error('Create pin error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/pins/:id/save — save/repin to a board
router.post('/:id/save', requireAuth, (req, res) => {
  try {
    const { board_id } = req.body;
    const pin_id = parseInt(req.params.id);

    if (!board_id) {
      return res.status(400).json({ error: 'board_id is required' });
    }

    // Check pin exists
    const pin = db.prepare('SELECT id FROM pins WHERE id = ?').get(pin_id);
    if (!pin) return res.status(404).json({ error: 'Pin not found' });

    // Check board exists and belongs to user
    const board = db.prepare('SELECT id FROM boards WHERE id = ? AND owner_id = ?').get(board_id, req.user.id);
    if (!board) return res.status(404).json({ error: 'Board not found or not owned by you' });

    // Check if already saved
    const existing = db.prepare('SELECT id FROM saves WHERE pin_id = ? AND user_id = ? AND board_id = ?').get(pin_id, req.user.id, board_id);
    if (existing) {
      return res.status(409).json({ error: 'Pin already saved to this board' });
    }

    db.prepare('INSERT INTO saves (pin_id, user_id, board_id) VALUES (?, ?, ?)').run(pin_id, req.user.id, board_id);

    res.status(201).json({ message: 'Pin saved', pin_id, board_id });
  } catch (err) {
    console.error('Save pin error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/pins/:id/save — unsave from a board
router.delete('/:id/save', requireAuth, (req, res) => {
  try {
    const { board_id } = req.body;
    const pin_id = parseInt(req.params.id);

    if (board_id) {
      db.prepare('DELETE FROM saves WHERE pin_id = ? AND user_id = ? AND board_id = ?').run(pin_id, req.user.id, board_id);
    } else {
      db.prepare('DELETE FROM saves WHERE pin_id = ? AND user_id = ?').run(pin_id, req.user.id);
    }

    res.json({ message: 'Pin unsaved' });
  } catch (err) {
    console.error('Unsave error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/pins/:id/comments — add a comment
router.post('/:id/comments', requireAuth, (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Comment text is required' });
    }

    const pin = db.prepare('SELECT id FROM pins WHERE id = ?').get(req.params.id);
    if (!pin) return res.status(404).json({ error: 'Pin not found' });

    const result = db.prepare('INSERT INTO comments (pin_id, user_id, text) VALUES (?, ?, ?)').run(
      parseInt(req.params.id),
      req.user.id,
      text.trim()
    );

    const comment = db.prepare(`
      SELECT c.*, u.name as user_name, u.avatar_url as user_avatar
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json(comment);
  } catch (err) {
    console.error('Comment error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/pins/:id — delete a pin (owner only)
router.delete('/:id', requireAuth, (req, res) => {
  try {
    const pin = db.prepare('SELECT * FROM pins WHERE id = ?').get(req.params.id);
    if (!pin) return res.status(404).json({ error: 'Pin not found' });
    if (pin.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

    db.prepare('DELETE FROM pins WHERE id = ?').run(req.params.id);
    res.json({ message: 'Pin deleted' });
  } catch (err) {
    console.error('Delete pin error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
