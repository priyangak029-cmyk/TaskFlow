# TaskFlow — Interactive To-Do List

A responsive task manager with add, complete, delete, filters, progress tracking, browser LocalStorage fallback, and an Express + SQLite API.

## Frontend (GitHub Pages)

1. Open repository **Settings → Pages**.
2. Choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then Save.

## Backend deployment

GitHub Pages cannot run Node.js or SQLite. Deploy the `backend` folder to a Node.js host with a persistent disk.

1. Create a Node.js web service connected to this repository.
2. Set root directory to `backend`.
3. Build command: `npm install`
4. Start command: `npm start`
5. Attach persistent storage and set `DB_PATH` to a file on that disk, e.g. `/var/data/tasks.db`.
6. Set `CLIENT_ORIGIN` to your GitHub Pages origin, e.g. `https://priyangak029-cmyk.github.io`.
7. Test `https://YOUR-BACKEND-URL/api/health`.

Then edit `config.js` and set `window.TASKFLOW_API_URL = "https://YOUR-BACKEND-URL";`, commit, and reload the site. The status label displays **Synced with cloud** when the API is connected. If the API is unavailable, the app uses LocalStorage on that device.

## Run backend locally

Requires Node.js 18 or newer.

```bash
cd backend
npm install
npm start
```

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create task |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete one task |
| DELETE | `/api/tasks` | Delete completed tasks |

## Files

- `index.html` — page structure
- `styles.css` — responsive styling
- `config.js` — backend URL configuration
- `app.js` — UI, API integration, and LocalStorage fallback
- `backend/` — Express API and SQLite database
