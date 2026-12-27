(() => {
  "use strict";
  const STORAGE_KEY = "taskflow.tasks.v1";
  const form = document.querySelector("#task-form");
  const input = document.querySelector("#task-input");
  const list = document.querySelector("#task-list");
  const empty = document.querySelector("#empty-state");
  const filterButtons = [...document.querySelectorAll(".filter")];
  let tasks = loadTasks();
  let filter = "all";
  function loadTasks() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(saved) ? saved.filter(t => t && typeof t.id === "string" && typeof t.title === "string") : [];
    } catch { return []; }
  }
  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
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
      check.type = "button"; check.setAttribute("aria-label", task.completed ? "Mark task incomplete" : "Mark task complete");
      check.setAttribute("aria-pressed", String(task.completed));
      check.addEventListener("click", () => updateTask(task.id, {completed: !task.completed}));
      const title = document.createElement("span"); title.className = "task-text"; title.textContent = task.title;
      const date = document.createElement("span"); date.className = "task-date"; date.textContent = safeDate(task.createdAt);
      const del = document.createElement("button"); del.className = "delete-btn"; del.type = "button"; del.textContent = "×";
      del.setAttribute("aria-label", `Delete ${task.title}`);
      del.addEventListener("click", () => { tasks = tasks.filter(t => t.id !== task.id); save(); render(); });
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
  function updateTask(id, changes) { tasks = tasks.map(t => t.id === id ? {...t, ...changes} : t); save(); render(); }
  form.addEventListener("submit", event => {
    event.preventDefault();
    const title = input.value.trim();
    if (!title) { input.focus(); return; }
    tasks.unshift({id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, title, completed:false, createdAt:new Date().toISOString()});
    save(); input.value = ""; render(); input.focus();
  });
  filterButtons.forEach(btn => btn.addEventListener("click", () => { filter = btn.dataset.filter; render(); }));
  document.querySelector("#clear-completed").addEventListener("click", () => { tasks = tasks.filter(t => !t.completed); save(); render(); });
  render();
})();