(() => {
  "use strict";
  const STORAGE_KEY = "taskflow.tasks.v1";
  const API_BASE = (window.TASKFLOW_API_URL || "").replace(/\/$/, "");
  const form = document.querySelector("#task-form");
  const input = document.querySelector("#task-input");
  const list = document.querySelector("#task-list");
  const empty = document.querySelector("#empty-state");
  const filterButtons = [...document.querySelectorAll(".filter")];
  const saveStatus = document.querySelector(".local-pill");
  let tasks = [];
  let filter = "all";
  let useApi = Boolean(API_BASE);

  function loadLocal() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(saved) ? saved.filter(t => t && typeof t.id === "string" && typeof t.title === "string") : [];
    } catch { return []; }
  }
  function saveLocal() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); } catch {}
  }
  function setStatus(message, online) {
    if (!saveStatus) return;
    saveStatus.textContent = message;
    saveStatus.classList.toggle("api-online", Boolean(online));
  }
  async function api(path, options = {}) {
    const response = await fetch(API_BASE + path, {
      ...options,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || `API request failed (${response.status})`);
    }
    return response.status === 204 ? null : response.json();
  }
  async function request(path, options, fallback) {
    if (useApi) {
      try { return await api(path, options); }
      catch (error) {
        useApi = false;
        setStatus("Offline · saved on this device", false);
        console.warn("TaskFlow API unavailable; using LocalStorage.", error);
      }
    }
    return fallback();
  }
  function safeDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString(undefined, {month:"short", day:"numeric"});
  }
  function render() {
    const completed = tasks.filter(t => t.completed).length;
    const active = tasks.length - completed;
    const visible = tasks.filter(t => filter === "all" || (filter === "active" ? !t.completed : t.completed));
    list.replaceChildren();
    empty.hidden = visible.length !== 0;
    list.hidden = visible.length === 0;
    visible.forEach(task => {
      const li = document.createElement("li");
      li.className = `task-item${task.completed ? " completed" : ""}`;
      const check = document.createElement("button");
      check.className = `check${task.completed ? " done" : ""}`;
      check.type = "button";
      check.setAttribute("aria-label", task.completed ? "Mark task incomplete" : "Mark task complete");
      check.setAttribute("aria-pressed", String(task.completed));
      check.addEventListener("click", () => updateTask(task.id, {completed: !task.completed}));
      const title = document.createElement("span"); title.className = "task-text"; title.textContent = task.title;
      const date = document.createElement("span"); date.className = "task-date"; date.textContent = safeDate(task.createdAt);
      const del = document.createElement("button"); del.className = "delete-btn"; del.type = "button"; del.textContent = "×";
      del.setAttribute("aria-label", `Delete ${task.title}`);
      del.addEventListener("click", () => deleteTask(task.id));
      li.append(check, title, date, del); list.append(li);
    });
    document.querySelector("#task-count").textContent = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;
    document.querySelector("#all-count").textContent = tasks.length;
    document.querySelector("#active-count").textContent = active;
    document.querySelector("#completed-count").textContent = completed;
    const percent = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
    document.querySelector("#progress-label").textContent = `${percent}%`;
    document.querySelector("#progress-bar").style.width = `${percent}%`;
    document.querySelector("#remaining-text").textContent = active ? `${active} ${active === 1 ? "task" : "tasks"} left to complete` : "You're all caught up.";
    document.querySelector("#clear-completed").disabled = completed === 0;
    document.querySelector("#clear-completed").style.opacity = completed ? "1" : ".45";
    filterButtons.forEach(btn => { const selected = btn.dataset.filter === filter; btn.classList.toggle("active", selected); btn.setAttribute("aria-pressed", String(selected)); });
  }
  async function updateTask(id, changes) {
    const old = tasks;
    tasks = tasks.map(t => t.id === id ? {...t, ...changes} : t);
    render(); saveLocal();
    await request(`/api/tasks/${encodeURIComponent(id)}`, {method:"PATCH", body:JSON.stringify(changes)}, () => null);
  }
  async function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id); render(); saveLocal();
    await request(`/api/tasks/${encodeURIComponent(id)}`, {method:"DELETE"}, () => null);
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const title = input.value.trim();
    if (!title) { input.focus(); return; }
    const localTask = {id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, title, completed:false, createdAt:new Date().toISOString()};
    input.disabled = true;
    try {
      const created = await request("/api/tasks", {method:"POST", body:JSON.stringify({title})}, () => localTask);
      tasks.unshift(created || localTask);
    } finally {
      input.disabled = false; input.value = ""; saveLocal(); render(); input.focus();
    }
  });
  filterButtons.forEach(btn => btn.addEventListener("click", () => { filter = btn.dataset.filter; render(); }));
  document.querySelector("#clear-completed").addEventListener("click", async () => {
    const removed = tasks.filter(t => t.completed);
    tasks = tasks.filter(t => !t.completed); saveLocal(); render();
    await request("/api/tasks", {method:"DELETE"}, () => null);
  });
  async function start() {
    tasks = loadLocal();
    if (useApi) {
      try {
        tasks = await api("/api/tasks");
        setStatus("Synced with cloud", true);
        saveLocal();
      } catch (error) {
        useApi = false;
        setStatus("Offline · saved on this device", false);
        console.warn("TaskFlow API unavailable; using LocalStorage.", error);
      }
    } else setStatus("Saved on this device", false);
    render();
  }
  start();
})();