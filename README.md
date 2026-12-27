# TaskFlow — Interactive To-Do List

A responsive task manager with add, complete, delete, filters, progress tracking, and browser persistence. The frontend runs independently on static hosting, including GitHub Pages. An optional Node.js + Express + SQLite REST API is included for a separate backend deployment.

## Frontend deployment (GitHub Pages)

1. Open repository **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then Save.
4. Wait for GitHub Pages to publish the site.

No build step is required. The frontend uses browser LocalStorage under `taskflow.tasks.v1`, so tasks persist after reload in the same browser/device.

## Backend and database

Requires Node.js 18 or newer.

```bash
cd backend
npm install
cp .env.example .env
npm start
```

The API listens on port 3000 by default and creates `backend/tasks.db` automatically.

### API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create task (`{"title":"..." }`) |
| PATCH | `/api/tasks/:id` | Update title and/or completion |
| DELETE | `/api/tasks/:id` | Delete one task |
| DELETE | `/api/tasks` | Delete completed tasks |

GitHub Pages only hosts static frontend files; it cannot run Node.js or SQLite. The supplied frontend works without the API. To use server-side persistence, deploy the backend to a Node-compatible host with persistent disk storage and configure `CLIENT_ORIGIN` in `.env`.

## Files

- `index.html` — page structure
- `styles.css` — responsive styling
- `app.js` — task interactions and LocalStorage
- `backend/` — optional Express API and SQLite persistence
