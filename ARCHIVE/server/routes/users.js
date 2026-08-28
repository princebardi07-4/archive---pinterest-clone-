// routes/users.js — User profile, follow/unfollow, user's pins & boards
import { Router } from 'express';
import db from '../db.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';

const router = Router();

// Helper to get follower/following counts
function getUserStats(userId) {
  const followers = db.prepare('SELECT COUNT(*) as count FROM follows WHERE following_id = ?').get(userId).count;
  const following = db.prepare('SELECT COUNT(*) as count FROM follows WHERE follower_id = ?').get(userId).count;
  const pinCount = db.prepare('SELECT COUNT(*) as count FROM pins WHERE owner_id = ?').get(userId).count;
  return { followers, following, pinCount };
}

// GET /api/users/:id — public profile
router.get('/:id', optionalAuth, (req, res) => {
  try {
    const user = db.prepare('SELECT id, name, email, avatar_url, bio, created_at FROM users WHERE id = ?').get(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const stats = getUserStats(user.id);

    let isFollowing = false;
    if (req.user?.id && req.user.id !== user.id) {
      const follow = db.prepare('SELECT id FROM follows WHERE follower_id = ? AND following_id = ?').get(req.user.id, user.id);
      isFollowing = !!follow;
    }

    res.json({ ...user, ...stats, isFollowing });
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/users/:id/pins — user's created pins
router.get('/:id/pins', optionalAuth, (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const offset = (page - 1) * limit;

    const pins = db.prepare('SELECT * FROM pins WHERE owner_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?')
      .all(parseInt(req.params.id), limit, offset);

    const total = db.prepare('SELECT COUNT(*) as total FROM pins WHERE owner_id = ?')
      .get(parseInt(req.params.id)).total;

    const enriched = pins.map(pin => {
      const owner = db.prepare('SELECT id, name, avatar_url FROM users WHERE id = ?').get(pin.owner_id);
      return {
        ...pin,
        tags: JSON.parse(pin.tags || '[]'),
        owner,
        savedByUser: req.user?.id ? !!db.prepare('SELECT id FROM saves WHERE pin_id = ? AND user_id = ?').get(pin.id, req.user.id) : false
      };
    });

    res.json({
      pins: enriched,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit), hasMore: page * limit < total }
    });
  } catch (err) {
    console.error('Get user pins error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/users/:id/boards — user's boards
router.get('/:id/boards', optionalAuth, (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const boards = db.prepare(
      'SELECT * FROM boards WHERE owner_id = ? AND (is_private = 0 OR owner_id = ?) ORDER BY created_at DESC'
    ).all(userId, req.user?.id || -1);

    const enriched = boards.map(board => {
      const pinCount = db.prepare(
        `SELECT COUNT(*) as count FROM (
          SELECT id FROM pins WHERE board_id = ?
          UNION
          SELECT pin_id as id FROM saves WHERE board_id = ?
        )`
      ).get(board.id, board.id).count;

      let coverImage = board.cover_image;
      if (!coverImage) {
        const firstPin = db.prepare('SELECT image_url FROM pins WHERE board_id = ? LIMIT 1').get(board.id);
        if (firstPin) coverImage = firstPin.image_url;
      }

      return { ...board, pinCount, coverImage: coverImage || '' };
    });

    res.json(enriched);
  } catch (err) {
    console.error('Get user boards error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/users/:id/follow — follow a user
router.post('/:id/follow', requireAuth, (req, res) => {
  try {
    const targetId = parseInt(req.params.id);
    if (targetId === req.user.id) {
      return res.status(400).json({ error: 'Cannot follow yourself' });
    }

    const target = db.prepare('SELECT id FROM users WHERE id = ?').get(targetId);
    if (!target) return res.status(404).json({ error: 'User not found' });

    const existing = db.prepare('SELECT id FROM follows WHERE follower_id = ? AND following_id = ?').get(req.user.id, targetId);
    if (existing) {
      return res.status(409).json({ error: 'Already following' });
    }

    db.prepare('INSERT INTO follows (follower_id, following_id) VALUES (?, ?)').run(req.user.id, targetId);
    res.status(201).json({ message: 'Followed', ...getUserStats(targetId) });
  } catch (err) {
    console.error('Follow error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/users/:id/follow — unfollow a user
router.delete('/:id/follow', requireAuth, (req, res) => {
  try {
    const targetId = parseInt(req.params.id);
    db.prepare('DELETE FROM follows WHERE follower_id = ? AND following_id = ?').run(req.user.id, targetId);
    res.json({ message: 'Unfollowed', ...getUserStats(targetId) });
  } catch (err) {
    console.error('Unfollow error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/users/me — update own profile
router.put('/me', requireAuth, (req, res) => {
  try {
    const { name, bio, avatar_url } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);

    db.prepare('UPDATE users SET name = ?, bio = ?, avatar_url = ? WHERE id = ?').run(
      name || user.name,
      bio !== undefined ? bio : user.bio,
      avatar_url || user.avatar_url,
      req.user.id
    );

    const updated = db.prepare('SELECT id, name, email, avatar_url, bio, created_at FROM users WHERE id = ?').get(req.user.id);
    res.json(updated);
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
