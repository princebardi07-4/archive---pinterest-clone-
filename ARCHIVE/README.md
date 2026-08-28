# ARCHIVE — Visual Inspiration Board

ARCHIVE is a full-stack, Pinterest-style image curation web application built with **React (Vite)**, **Tailwind CSS**, **Node.js/Express**, and **SQLite/PostgreSQL**.

---

## Features

- **Masonry Grid Feed**: Responsive waterfall layout with variable image aspect ratios, category pills, and skeleton loading states.
- **Pin Detail Page**: High-resolution image view, creator profile card, destination links, follow/unfollow toggle, comments section, and related pins masonry.
- **Create / Upload Pin**: Drag-and-drop file upload (stored in `/uploads` with collision-safe UUIDs) or image URL input, tagged topics, description, and board assignment.
- **Boards & Organization**: Create custom boards with public/secret privacy controls and organize pins.
- **Save & Repin**: Instant save modal allowing repinning to existing boards or creating a new board inline.
- **Search**: Dynamic search across titles, descriptions, and tags with curated topic recommendations.
- **User Profiles**: View public profiles, follower/following counts, created pins, and saved boards.
- **JWT Authentication**: Secure signup and login with token persistence and protected routes.

---

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router v6, Zustand
- **Backend**: Node.js, Express, Multer, JSON Web Tokens (JWT), bcryptjs
- **Database**: SQLite (via `better-sqlite3`, structured identically to PostgreSQL for easy migration)
- **Image Storage**: Local `/uploads` directory (abstractable to S3 / Cloudinary)

---

## Quick Start Guide

### 1. Prerequisites
- Node.js (v18+) and npm

### 2. Start the Backend Server

```bash
cd server
npm install
node seed.js      # Populates database with sample users, boards, and pins
npm start         # Runs API on http://localhost:3001
```

### 3. Start the Frontend Client

In a separate terminal:

```bash
cd client
npm install
npm run dev       # Runs UI on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Demo Credentials

All seed accounts use the default password: `password123`

- **Demo Account**: `demo@archive.dev` (Or click the **Quick Demo Login** button on the Login page!)
- **Alex Chen**: `alex@archive.dev`
- **Maya Johnson**: `maya@archive.dev`
- **Sam Rivera**: `sam@archive.dev`
- **Jordan Lee**: `jordan@archive.dev`

---

## API Endpoints

### Auth
- `POST /api/auth/signup` — Register a new account
- `POST /api/auth/login` — Login & receive JWT token
- `GET /api/auth/me` — Get current logged-in user

### Pins
- `GET /api/pins` — Paginated pin feed (supports `?page=`, `?limit=`, `?q=`, `?tag=`)
- `GET /api/pins/:id` — Single pin detail with creator, comments, and related pins
- `POST /api/pins` — Create a new pin (multipart file upload or image URL)
- `POST /api/pins/:id/save` — Save/repin a pin to a board
- `DELETE /api/pins/:id/save` — Unsave a pin
- `POST /api/pins/:id/comments` — Post a comment on a pin
- `DELETE /api/pins/:id` — Delete a pin (owner only)

### Boards
- `GET /api/boards` — List public boards (or user boards with `?owner_id=`)
- `GET /api/boards/:id` — Get board detail and all pins contained
- `POST /api/boards` — Create a new board
- `PUT /api/boards/:id` — Update board name, description, privacy
- `DELETE /api/boards/:id` — Delete board

### Users
- `GET /api/users/:id` — Public user profile and stats
- `GET /api/users/:id/pins` — Pins created by user
- `GET /api/users/:id/boards` — Boards created by user
- `POST /api/users/:id/follow` — Follow user
- `DELETE /api/users/:id/follow` — Unfollow user
- `PUT /api/users/me` — Update personal profile details
