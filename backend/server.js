require("dotenv").config();
const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");
const app = express();
const port = Number(process.env.PORT || 3000);
const dbPath = process.env.DB_PATH || path.join(__dirname, "tasks.db");
fs.mkdirSync(path.dirname(dbPath), {recursive:true});
const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 160),
    completed INTEGER NOT NULL DEFAULT 0 CHECK(completed IN (0,1)),
    created_at TEXT NOT NULL
  )
`);
const allowedOrigins = process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(",").map(x => x.trim()) : true;
app.use(cors({origin: allowedOrigins}));
app.use(express.json({limit:"20kb"}));
const toTask = row => row && ({id:row.id, title:row.title, completed:Boolean(row.completed), createdAt:row.created_at});
app.get("/api/health", (_req,res) => res.json({status:"ok", service:"TaskFlow API"}));
app.get("/api/tasks", (_req,res) => res.json(db.prepare("SELECT * FROM tasks ORDER BY created_at DESC").all().map(toTask)));
app.post("/api/tasks", (req,res) => {
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  if (!title || title.length > 160) return res.status(400).json({error:"Task title must be between 1 and 160 characters."});
  const task = {id:require("crypto").randomUUID(), title, completed:0, created_at:new Date().toISOString()};
  db.prepare("INSERT INTO tasks (id,title,completed,created_at) VALUES (@id,@title,@completed,@created_at)").run(task);
  res.status(201).json(toTask(task));
});
app.patch("/api/tasks/:id", (req,res) => {
  const existing = db.prepare("SELECT * FROM tasks WHERE id=?").get(req.params.id);
  if (!existing) return res.status(404).json({error:"Task not found."});
  const title = req.body.title === undefined ? existing.title : (typeof req.body.title === "string" ? req.body.title.trim() : "");
  if (!title || title.length > 160) return res.status(400).json({error:"Task title must be between 1 and 160 characters."});
  const completed = req.body.completed === undefined ? existing.completed : (req.body.completed === true ? 1 : req.body.completed === false ? 0 : null);
  if (completed === null) return res.status(400).json({error:"completed must be true or false."});
  db.prepare("UPDATE tasks SET title=?, completed=? WHERE id=?").run(title, completed, req.params.id);
  res.json(toTask(db.prepare("SELECT * FROM tasks WHERE id=?").get(req.params.id)));
});
app.delete("/api/tasks/:id", (req,res) => {
  const result = db.prepare("DELETE FROM tasks WHERE id=?").run(req.params.id);
  if (!result.changes) return res.status(404).json({error:"Task not found."});
  res.status(204).end();
});
app.delete("/api/tasks", (_req,res) => res.json({deleted:db.prepare("DELETE FROM tasks WHERE completed=1").run().changes}));
app.use((err,_req,res,_next) => { console.error(err); res.status(500).json({error:"Internal server error."}); });
app.listen(port, () => console.log(`TaskFlow API listening on port ${port}; database: ${dbPath}`));
