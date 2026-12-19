const KEY = "pulseboard_v3";
const BUDGET_KEY = "pulseboard_budget_v3";
const SEED = [
  { id: 1, title: "Cloud DB Hosting", category: "Cost", priority: 5, cost: 45, notes: "PostgreSQL 16 managed instance", fav: true, done: false },
  { id: 2, title: "Sample Workspace A", category: "Feature", priority: 4, cost: 0, notes: "Core layout & filters", fav: true, done: true },
  { id: 3, title: "Option Preset B", category: "Option", priority: 3, cost: 19, notes: "Optional export add-on", fav: false, done: false },
  { id: 4, title: "Check Rollback Flow", category: "Bug", priority: 5, cost: 0, notes: "Verify undo & DB rollback", fav: false, done: false }
];

let items = JSON.parse(localStorage.getItem(KEY) || "null") || structuredClone(SEED);
let budget = Number(localStorage.getItem(BUDGET_KEY) || 500);
let undoStack = [];
document.getElementById("budgetInput").value = budget;

function commit(pushUndo = true) {
  if (pushUndo) undoStack.push(JSON.stringify(items));
  localStorage.setItem(KEY, JSON.stringify(items));
  document.getElementById("undoBtn").disabled = undoStack.length === 0;
  render();
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
}

function renderBudget(totalCost) {
  const pct = budget > 0 ? Math.min(100, (totalCost / budget) * 100) : 0;
  const fill = document.getElementById("meterFill");
  fill.style.width = pct + "%";
  fill.style.background = totalCost > budget ? "var(--bad)" : pct > 80 ? "var(--warn)" : "var(--ok)";
  const diff = budget - totalCost;
  document.getElementById("budgetText").textContent =
    diff >= 0 ? `$${diff.toFixed(2)} remaining (${pct.toFixed(0)}%)` : `$${Math.abs(diff).toFixed(2)} OVER budget`;
}

function renderStats() {
  const totalCost = items.reduce((s, i) => s + Number(i.cost || 0), 0);
  const openCount = items.filter(i => !i.done).length;
  const favs = items.filter(i => i.fav).length;
  const high = items.filter(i => i.priority >= 4).length;
  document.getElementById("stats").innerHTML = `
    <div class="stat"><b>$${totalCost.toFixed(2)}</b><span>Total Cost</span></div>
    <div class="stat"><b>${openCount} / ${items.length}</b><span>Open Items</span></div>
    <div class="stat"><b>${high}</b><span>High / Urgent (P4–P5)</span></div>
    <div class="stat"><b>${favs}</b><span>Favorites</span></div>
  `;
  renderBudget(totalCost);
}

function render() {
  renderStats();
  const q = document.getElementById("q").value.trim().toLowerCase();
  const cat = document.getElementById("catFilter").value;
  const status = document.getElementById("statusFilter").value;
  const sort = document.getElementById("sortBy").value;
  const favOnly = document.getElementById("favOnly").checked;

  let list = items.filter(i =>
    (!favOnly || i.fav) &&
    (cat === "ALL" || i.category === cat) &&
    (status === "ALL" || (status === "DONE" ? i.done : !i.done)) &&
    (!q || i.title.toLowerCase().includes(q) || (i.notes || "").toLowerCase().includes(q))
  );

  if (sort === "prio_desc") list.sort((a, b) => b.priority - a.priority || b.cost - a.cost);
  if (sort === "cost_desc") list.sort((a, b) => b.cost - a.cost);
  if (sort === "prio_asc") list.sort((a, b) => a.priority - b.priority);
  if (sort === "title_asc") list.sort((a, b) => a.title.localeCompare(b.title));

  document.getElementById("grid").innerHTML = list.length ? list.map(i => `
    <article class="card ${i.done ? "done" : ""}">
      <div class="card-top">
        <strong>${esc(i.title)}</strong>
        <div class="meta">
          <span class="cost-tag">$${Number(i.cost || 0).toFixed(2)}</span>
          <span class="tag">${i.category} · P${i.priority}</span>
        </div>
      </div>
      <p class="notes">${esc(i.notes || "No notes")}</p>
      <div class="actions">
        <button class="btn ghost" onclick="toggleDone(${i.id})">${i.done ? "Reopen" : "Done"}</button>
        <button class="btn ghost" onclick="editItem(${i.id})">Edit</button>
        <button class="btn ghost" onclick="toggleFav(${i.id})">${i.fav ? "★" : "☆"}</button>
        <button class="btn ghost" onclick="delItem(${i.id})">Delete</button>
      </div>
    </article>
  `).join("") : `<p class="sub">No matching items.</p>`;
}

window.toggleDone = id => { items = items.map(i => i.id === id ? { ...i, done: !i.done } : i); commit(); };
window.toggleFav = id => { items = items.map(i => i.id === id ? { ...i, fav: !i.fav } : i); commit(); };
window.delItem = id => { items = items.filter(i => i.id !== id); commit(); };
window.editItem = id => {
  const cur = items.find(i => i.id === id);
  if (!cur) return;
  const title = prompt("Title:", cur.title);
  if (title === null || !title.trim()) return;
  const costRaw = prompt("Cost ($):", cur.cost);
  const cost = Math.max(0, Number(costRaw ?? cur.cost) || 0);
  const notes = prompt("Notes:", cur.notes || "") ?? cur.notes;
  items = items.map(i => i.id === id ? { ...i, title: title.trim(), cost, notes } : i);
  commit();
};

document.getElementById("budgetInput").addEventListener("input", e => {
  budget = Math.max(0, Number(e.target.value) || 0);
  localStorage.setItem(BUDGET_KEY, String(budget));
  render();
});

document.getElementById("form").addEventListener("submit", e => {
  e.preventDefault();
  const title = document.getElementById("title").value.trim();
  if (!title) return;
  items.unshift({
    id: Date.now(),
    title,
    category: document.getElementById("cat").value,
    priority: Number(document.getElementById("prio").value),
    cost: Math.max(0, Number(document.getElementById("cost").value) || 0),
    notes: document.getElementById("notes").value.trim(),
    fav: false,
    done: false
  });
  e.target.reset();
  document.getElementById("cost").value = "0";
  commit();
});

document.getElementById("undoBtn").addEventListener("click", () => {
  if (!undoStack.length) return;
  items = JSON.parse(undoStack.pop());
  commit(false);
});

function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
}

document.getElementById("exportJsonBtn").addEventListener("click", () =>
  downloadFile("pulseboard-export.json", JSON.stringify(items, null, 2), "application/json")
);

document.getElementById("exportCsvBtn").addEventListener("click", () => {
  const hdr = "id,title,category,priority,cost,done,fav,notes";
  const rows = items.map(i => [
    i.id, `"${String(i.title).replace(/"/g,'""')}"`, i.category, i.priority, i.cost, i.done, i.fav, `"${String(i.notes||"").replace(/"/g,'""')}"`
  ].join(","));
  downloadFile("pulseboard-export.csv", [hdr, ...rows].join("\n"), "text/csv");
});

document.getElementById("resetBtn").addEventListener("click", () => {
  items = structuredClone(SEED);
  commit();
});

document.getElementById("themeBtn").addEventListener("click", () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
});

["q", "catFilter", "statusFilter", "sortBy", "favOnly"].forEach(id =>
  document.getElementById(id).addEventListener("input", render)
);

render();
