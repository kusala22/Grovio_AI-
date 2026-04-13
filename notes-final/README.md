# 📝 Markdown Notes App

A full-stack Markdown notes application with live split-screen preview, JWT authentication, debounced auto-save, version history, full-text search, and dark mode.

---

## Features

| Feature | Details |
|---|---|
| ✅ Notes CRUD | Create, edit, delete, list notes |
| ✅ Markdown Editor | Split-screen with live preview |
| ✅ Auto-save | Debounced — fires 1.2s after you stop typing |
| ✅ Ctrl/Cmd + S | Manual save shortcut |
| ✅ JWT Auth | Register, login, logout — token-based, 7-day expiry |
| ✅ Version History | Automatic snapshots on every save; restore any version |
| ✅ Full-text Search | Searches across title and content |
| ✅ Dark Mode | Toggle, persisted to localStorage |
| ✅ Two-click Delete | Prevents accidental data loss |

---

## Project Structure

```
markdown-notes/
├── .gitignore
├── README.md
│
├── server/                          # Node.js + Express backend
│   ├── index.js                     # Entry point
│   ├── package.json
│   ├── .env.example
│   ├── db/
│   │   └── database.js              # SQLite init + schema
│   ├── middleware/
│   │   └── auth.js                  # JWT requireAuth middleware
│   └── routes/
│       ├── auth.js                  # /register, /login, /me
│       └── notes.js                 # CRUD + versions + search
│
└── client/                          # React + Vite frontend
    ├── index.html
    ├── vite.config.js               # Dev proxy → :3001
    ├── package.json
    ├── .env.example
    └── src/
        ├── main.jsx
        ├── App.jsx                  # Root + routing + notes workspace
        ├── App.css                  # All styles + dark mode
        ├── api/
        │   ├── auth.js              # register/login/me calls
        │   └── notes.js             # CRUD + versions; JWT interceptor
        ├── context/
        │   └── AuthContext.jsx      # Global auth state
        ├── components/
        │   ├── NoteList.jsx         # Sidebar + search + user footer
        │   ├── NoteEditor.jsx       # Split-screen + auto-save + Ctrl+S
        │   └── VersionHistory.jsx   # Slide-in history panel
        └── pages/
            └── AuthPage.jsx         # Login / Register form
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- npm v9+

---

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/markdown-notes.git
cd markdown-notes
```

---

### 2. Set up the backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env`:

```
PORT=3001
CLIENT_URL=http://localhost:5173
JWT_SECRET=pick_a_long_random_string_here
```

Start the server:

```bash
npm run dev     # development (nodemon)
npm start       # production
```

The database file (`server/db/notes.db`) is created automatically on first run. No migration step needed.

---

### 3. Set up the frontend

```bash
cd client
npm install
cp .env.example .env
```

For local development you don't need to set `VITE_API_URL` — Vite proxies `/api/*` to `localhost:3001` automatically.

```bash
npm run dev
```

Open **http://localhost:5173**

---

## API Reference

All responses follow this shape:
```json
{ "success": true,  "data": { ... } }
{ "success": false, "error": "message" }
```

### Auth

| Method | Endpoint | Auth | Body | Description |
|--------|----------|------|------|-------------|
| POST | `/api/auth/register` | — | `{ name, email, password }` | Create account → returns `{ user, token }` |
| POST | `/api/auth/login`    | — | `{ email, password }`       | Sign in → returns `{ user, token }` |
| GET  | `/api/auth/me`       | ✅ | — | Returns current user |

### Notes

All notes endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/notes` | List all notes (lightweight — no content) |
| GET    | `/api/notes?q=term` | Full-text search |
| GET    | `/api/notes/:id` | Get note with full content |
| POST   | `/api/notes` | Create note |
| PUT    | `/api/notes/:id` | Update note (auto-saves version before overwriting) |
| DELETE | `/api/notes/:id` | Delete note (cascades to versions) |
| GET    | `/api/notes/:id/versions` | List up to 20 saved versions |
| POST   | `/api/notes/:id/versions/:versionId/restore` | Restore a version |

---

## Deployment

### Backend → Render

1. Push repo to GitHub
2. New **Web Service** on [render.com](https://render.com)
3. Root directory: `server`
4. Build command: `npm install`
5. Start command: `node index.js`
6. Environment variables:
   - `CLIENT_URL` = your Vercel frontend URL
   - `JWT_SECRET` = a strong random string

### Frontend → Vercel

1. New project on [vercel.com](https://vercel.com)
2. Root directory: `client`
3. Framework preset: **Vite**
4. Environment variable:
   - `VITE_API_URL` = `https://your-render-app.onrender.com/api`

---

## Design Decisions

**`better-sqlite3` over `sqlite3`**
Synchronous API → cleaner route handlers without callback nesting. Also faster.

**Vite over Create React App**
CRA is deprecated. Vite's HMR is near-instant, and the proxy config is simpler.

**Debounce at 1.2s**
Long enough that the API isn't hit on every keystroke; short enough to feel responsive. Ctrl+S available for manual saves.

**Version history capped at 20 per note**
Prevents unbounded DB growth. The oldest version is pruned automatically when the cap is hit.

**List API excludes `content`**
`GET /notes` returns only `id`, `title`, `updated_at`. Fetching full content for every note on list load would be wasteful at scale.

**Two-click delete**
First click shows "Sure?", second confirms. Prevents accidental data loss without a modal dialog.

**JWT stored in localStorage**
Simpler to implement for an assignment. In production, consider `httpOnly` cookies to prevent XSS access.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Routing  | React Router v6 |
| Markdown | react-markdown + remark-gfm |
| HTTP     | Axios (with interceptors) |
| Backend  | Node.js + Express |
| Auth     | JWT (jsonwebtoken) + bcryptjs |
| Database | SQLite (better-sqlite3) |
| Fonts    | IBM Plex Sans, IBM Plex Mono, Syne |
