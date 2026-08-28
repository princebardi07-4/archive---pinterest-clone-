// seed.js — Populate the database with sample users, boards, and ~30 pins
// Uses picsum.photos for placeholder images with varied aspect ratios.
import db, { initializeDatabase } from './db.js';
import bcrypt from 'bcryptjs';

async function seed() {
  console.log('🌱 Seeding database...\n');

  initializeDatabase();

  // Clear existing data
  db.exec('DELETE FROM comments');
  db.exec('DELETE FROM saves');
  db.exec('DELETE FROM follows');
  db.exec('DELETE FROM pins');
  db.exec('DELETE FROM boards');
  db.exec('DELETE FROM users');

  // Reset auto-increment
  db.exec("DELETE FROM sqlite_sequence");

  // ── Users ───────────────────────────────────────────────────────────
  const password_hash = await bcrypt.hash('password123', 12);

  const users = [
    { name: 'Alex Chen', email: 'alex@archive.dev', bio: 'Photographer & visual storyteller. Capturing moments one frame at a time.', avatar: 'alex' },
    { name: 'Maya Johnson', email: 'maya@archive.dev', bio: 'Interior designer | Minimalism enthusiast | Coffee lover', avatar: 'maya' },
    { name: 'Sam Rivera', email: 'sam@archive.dev', bio: 'Digital artist and illustrator. Creating worlds in pixels.', avatar: 'sam' },
    { name: 'Jordan Lee', email: 'jordan@archive.dev', bio: 'Food photographer. Every dish tells a story.', avatar: 'jordan' },
    { name: 'Demo User', email: 'demo@archive.dev', bio: 'Just browsing the archive! Try logging in with demo@archive.dev / password123', avatar: 'demo' },
  ];

  const userIds = [];
  for (const u of users) {
    const result = db.prepare(
      'INSERT INTO users (name, email, password_hash, avatar_url, bio) VALUES (?, ?, ?, ?, ?)'
    ).run(u.name, u.email, password_hash, `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.avatar}`, u.bio);
    userIds.push(result.lastInsertRowid);
  }
  console.log(`✓ Created ${users.length} users`);

  // ── Boards ──────────────────────────────────────────────────────────
  const boardData = [
    { name: 'Photography Inspiration', desc: 'Stunning shots that inspire my work', owner: 0 },
    { name: 'Architecture', desc: 'Beautiful buildings and structures', owner: 0 },
    { name: 'Home Decor Ideas', desc: 'Ideas for the perfect living space', owner: 1 },
    { name: 'Minimalist Design', desc: 'Less is more', owner: 1 },
    { name: 'Digital Art', desc: 'Inspiring digital artwork', owner: 2 },
    { name: 'Color Palettes', desc: 'Beautiful color combinations', owner: 2 },
    { name: 'Food Styling', desc: 'Making food look amazing', owner: 3 },
    { name: 'Recipe Ideas', desc: 'Dishes to try', owner: 3 },
    { name: 'Travel Goals', desc: 'Places I want to visit', owner: 4 },
    { name: 'All Pins', desc: 'Default board', owner: 4 },
  ];

  const boardIds = [];
  for (const b of boardData) {
    const result = db.prepare(
      'INSERT INTO boards (name, description, owner_id) VALUES (?, ?, ?)'
    ).run(b.name, b.desc, userIds[b.owner]);
    boardIds.push(result.lastInsertRowid);
  }
  console.log(`✓ Created ${boardData.length} boards`);

  // ── Pins ────────────────────────────────────────────────────────────
  // Using picsum.photos with different dimensions for varied masonry heights
  const pinData = [
    { title: 'Golden Hour in the Mountains', desc: 'The last rays of sunlight painting the peaks', w: 800, h: 1200, tags: ['photography','nature','mountains','landscape'], owner: 0, board: 0 },
    { title: 'Misty Forest Path', desc: 'A trail disappearing into morning fog', w: 800, h: 600, tags: ['photography','nature','forest','moody'], owner: 0, board: 0 },
    { title: 'Urban Geometry', desc: 'Lines and shapes in modern architecture', w: 800, h: 1000, tags: ['architecture','urban','geometry','minimal'], owner: 0, board: 1 },
    { title: 'Concrete Dreams', desc: 'Brutalist architecture at its finest', w: 800, h: 800, tags: ['architecture','brutalism','concrete','design'], owner: 0, board: 1 },
    { title: 'Scandinavian Living Room', desc: 'Clean lines, warm woods, perfect light', w: 800, h: 1100, tags: ['interior','scandinavian','minimal','home'], owner: 1, board: 2 },
    { title: 'Cozy Reading Nook', desc: 'The perfect spot for a rainy afternoon', w: 800, h: 900, tags: ['interior','cozy','reading','home'], owner: 1, board: 2 },
    { title: 'Japanese Minimalism', desc: 'Wabi-sabi inspired interior design', w: 800, h: 1300, tags: ['interior','japanese','minimal','zen'], owner: 1, board: 3 },
    { title: 'White Space', desc: 'When negative space becomes the design', w: 800, h: 700, tags: ['design','minimal','white','clean'], owner: 1, board: 3 },
    { title: 'Neon Dreams', desc: 'Cyberpunk-inspired digital art', w: 800, h: 1200, tags: ['art','digital','neon','cyberpunk'], owner: 2, board: 4 },
    { title: 'Abstract Flow', desc: 'Organic shapes in digital medium', w: 800, h: 800, tags: ['art','abstract','digital','flow'], owner: 2, board: 4 },
    { title: 'Gradient Study #7', desc: 'Exploring color transitions', w: 800, h: 1000, tags: ['design','gradient','color','study'], owner: 2, board: 5 },
    { title: 'Sunset Palette', desc: 'Colors inspired by California sunsets', w: 800, h: 600, tags: ['color','sunset','palette','warm'], owner: 2, board: 5 },
    { title: 'Artisan Sourdough', desc: 'Perfectly scored, perfectly baked', w: 800, h: 1100, tags: ['food','bread','artisan','baking'], owner: 3, board: 6 },
    { title: 'Berry Tart Perfection', desc: 'Fresh berries on vanilla custard', w: 800, h: 900, tags: ['food','dessert','berries','baking'], owner: 3, board: 6 },
    { title: 'Matcha Latte Art', desc: 'The perfect green canvas', w: 800, h: 800, tags: ['food','matcha','coffee','art'], owner: 3, board: 7 },
    { title: 'Ocean Aerial View', desc: 'Turquoise waters from above', w: 800, h: 1200, tags: ['photography','ocean','aerial','blue'], owner: 4, board: 8 },
    { title: 'Desert Dunes', desc: 'Sand ripples stretching to the horizon', w: 800, h: 700, tags: ['photography','desert','landscape','sand'], owner: 4, board: 8 },
    { title: 'Cherry Blossom Season', desc: 'Spring in full bloom in Kyoto', w: 800, h: 1300, tags: ['photography','japan','spring','flowers'], owner: 4, board: 8 },
    { title: 'Modern Ceramics', desc: 'Handmade pottery with contemporary design', w: 800, h: 1000, tags: ['design','ceramics','handmade','craft'], owner: 1, board: 3 },
    { title: 'Studio Setup', desc: 'My creative workspace', w: 800, h: 600, tags: ['workspace','studio','creative','setup'], owner: 2, board: 4 },
    { title: 'Northern Lights', desc: 'Aurora borealis dancing over Iceland', w: 800, h: 1200, tags: ['photography','aurora','iceland','night'], owner: 0, board: 0 },
    { title: 'Vintage Film Camera', desc: 'The beauty of analog photography', w: 800, h: 800, tags: ['photography','vintage','film','camera'], owner: 0, board: 0 },
    { title: 'Tropical Greenhouse', desc: 'Urban jungle vibes', w: 800, h: 1100, tags: ['plants','greenhouse','tropical','green'], owner: 1, board: 2 },
    { title: 'Ramen Bowl', desc: 'Rich tonkotsu broth with all the toppings', w: 800, h: 900, tags: ['food','ramen','japanese','soup'], owner: 3, board: 7 },
    { title: 'Street Mural', desc: 'Vibrant street art in Melbourne', w: 800, h: 1400, tags: ['art','street','mural','urban'], owner: 2, board: 4 },
    { title: 'Marble Texture', desc: 'Natural stone patterns', w: 800, h: 800, tags: ['texture','marble','natural','stone'], owner: 1, board: 3 },
    { title: 'Wildflower Meadow', desc: 'A sea of colors in summer', w: 800, h: 700, tags: ['nature','flowers','meadow','summer'], owner: 0, board: 0 },
    { title: 'Coffee Table Book Stack', desc: 'Curated collection of art books', w: 800, h: 1000, tags: ['books','coffee','table','design'], owner: 1, board: 2 },
    { title: 'Geometric Pattern', desc: 'Islamic-inspired geometric design', w: 800, h: 800, tags: ['design','geometric','pattern','islamic'], owner: 2, board: 5 },
    { title: 'Autumn Forest', desc: 'Fall foliage in all its glory', w: 800, h: 1200, tags: ['nature','autumn','forest','foliage'], owner: 0, board: 0 },
    { title: 'Sushi Platter', desc: 'Omakase-style presentation', w: 800, h: 600, tags: ['food','sushi','japanese','platter'], owner: 3, board: 6 },
    { title: 'Cloud Formations', desc: 'Dramatic skies and cloud patterns', w: 800, h: 900, tags: ['photography','clouds','sky','dramatic'], owner: 4, board: 8 },
  ];

  for (let i = 0; i < pinData.length; i++) {
    const p = pinData[i];
    // Use picsum with unique IDs so each image is different
    const imageId = 100 + i;
    const imageUrl = `https://picsum.photos/id/${imageId}/${p.w}/${p.h}`;

    db.prepare(`
      INSERT INTO pins (image_url, title, description, owner_id, board_id, tags, width, height)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      imageUrl,
      p.title,
      p.desc,
      userIds[p.owner],
      boardIds[p.board],
      JSON.stringify(p.tags),
      p.w,
      p.h
    );
  }
  console.log(`✓ Created ${pinData.length} pins`);

  // ── Saves (some users save other users' pins) ──────────────────────
  const saveData = [
    { pin: 1, user: 1, board: 2 },
    { pin: 3, user: 1, board: 3 },
    { pin: 9, user: 0, board: 0 },
    { pin: 13, user: 4, board: 9 },
    { pin: 16, user: 0, board: 0 },
    { pin: 5, user: 4, board: 9 },
    { pin: 21, user: 1, board: 2 },
    { pin: 25, user: 4, board: 9 },
  ];

  for (const s of saveData) {
    try {
      db.prepare('INSERT INTO saves (pin_id, user_id, board_id) VALUES (?, ?, ?)').run(s.pin, userIds[s.user], boardIds[s.board]);
    } catch { /* ignore duplicate saves */ }
  }
  console.log(`✓ Created ${saveData.length} saves`);

  // ── Comments ────────────────────────────────────────────────────────
  const commentData = [
    { pin: 1, user: 1, text: 'This is absolutely stunning! The light is perfect.' },
    { pin: 1, user: 2, text: 'Where was this taken? I need to visit!' },
    { pin: 5, user: 0, text: 'Love the warm tones in this space.' },
    { pin: 9, user: 4, text: 'The colors are incredible 🎨' },
    { pin: 13, user: 1, text: 'That scoring is perfect!' },
    { pin: 16, user: 3, text: 'Ocean views never get old' },
    { pin: 18, user: 1, text: 'Adding Kyoto to my travel list!' },
    { pin: 21, user: 4, text: 'Northern lights are on my bucket list ✨' },
    { pin: 24, user: 0, text: 'This looks delicious!' },
    { pin: 25, user: 4, text: 'Love the colors and scale of this mural' },
  ];

  for (const c of commentData) {
    db.prepare('INSERT INTO comments (pin_id, user_id, text) VALUES (?, ?, ?)').run(c.pin, userIds[c.user], c.text);
  }
  console.log(`✓ Created ${commentData.length} comments`);

  // ── Follows ─────────────────────────────────────────────────────────
  const followData = [
    { follower: 4, following: 0 },
    { follower: 4, following: 1 },
    { follower: 4, following: 2 },
    { follower: 0, following: 1 },
    { follower: 1, following: 0 },
    { follower: 2, following: 3 },
    { follower: 3, following: 2 },
    { follower: 1, following: 3 },
  ];

  for (const f of followData) {
    try {
      db.prepare('INSERT INTO follows (follower_id, following_id) VALUES (?, ?)').run(userIds[f.follower], userIds[f.following]);
    } catch { /* ignore duplicate follows */ }
  }
  console.log(`✓ Created ${followData.length} follows`);

  console.log('\n✅ Seed complete!');
  console.log('   Demo login: demo@archive.dev / password123');
  console.log('   All users use password: password123\n');
}

seed().catch(console.error);
