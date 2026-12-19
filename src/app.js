const KEY = "pulseboard_v2";
const SEED = [
  { id: 1, title: "Sample Workspace A", category: "Feature", priority: 4, notes: "Core layout & filters", fav: true },
  { id: 2, title: "Option Preset B", category: "Option", priority: 3, notes: "Toggleable demo preset", fav: false },
  { id: 3, title: "Check Rollback Flow", category: "Bug", priority: 5, notes: "Verify undo & DB rollback", fav: true }
];
let items = JSON.parse(localStorage.getItem(KEY) || "null") || structuredClone(SEED);
let undoStack = [];
function commit(pushUndo = true) {
  if (pushUndo) undoStack.push(JSON.stringify(items));
  localStorage.setItem(KEY, JSON.stringify(items));
  document.getElementById("undoBtn").disabled = undoStack.length === 0;
  render();
}
function renderStats() {
  const favs = items.filter(i => i.fav).length;
  const high = items.filter(i => i.priority >= 4).length;
  const bugs = items.filter(i => i.category === "Bug").length;
  document.getElementById("stats").innerHTML = `<div class="stat"><b>${items.length}</b><span>Total Items</span></div><div class="stat"><b>${high}</b><span>High / Urgent (P4–P5)</span></div><div class="stat"><b>${favs}</b><span>Favorites</span></div><div class="stat"><b>${bugs}</b><span>Bugs</span></div>`;
}
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }
function render() {
  renderStats();
  const q = document.getElementById("q").value.trim().toLowerCase();
  const cat = document.getElementById("catFilter").value;
  const sort = document.getElementById("sortBy").value;
  const favOnly = document.getElementById("favOnly").checked;
  let list = items.filter(i => (!favOnly || i.fav) && (cat === "ALL" || i.category === cat) && (!q || i.title.toLowerCase().includes(q) || (i.notes || "").toLowerCase().includes(q)));
  if (sort === "prio_desc") list.sort((a, b) => b.priority - a.priority || a.id - b.id);
  if (sort === "prio_asc") list.sort((a, b) => a.priority - b.priority || a.id - b.id);
  if (sort === "title_asc") list.sort((a, b) => a.title.localeCompare(b.title));
  document.getElementById("grid").innerHTML = list.length ? list.map(i => `<article class="card"><div class="card-top"><strong>${esc(i.title)}</strong><span class="tag">${i.category} · P${i.priority}</span></div><p class="notes">${esc(i.notes || "No notes")}</p><div class="actions"><button class="btn ghost" onclick="toggleFav(${i.id})">${i.fav ? "★ Fav" : "☆ Fav"}</button><button class="btn ghost" onclick="bumpPrio(${i.id})">+Prio</button><button class="btn ghost" onclick="delItem(${i.id})">Delete</button></div></article>`).join("") : `<p class="sub">No matching items.</p>`;
}
window.toggleFav = id => { items = items.map(i => i.id === id ? { ...i, fav: !i.fav } : i); commit(); };
window.bumpPrio = id => { items = items.map(i => i.id === id ? { ...i, priority: (i.priority % 5) + 1 } : i); commit(); };
window.delItem = id => { items = items.filter(i => i.id !== id); commit(); };
document.getElementById("form").addEventListener("submit", e => {
  e.preventDefault();
  const title = document.getElementById("title").value.trim();
  if (!title) return;
  items.unshift({ id: Date.now(), title, category: document.getElementById("cat").value, priority: Number(document.getElementById("prio").value), notes: document.getElementById("notes").value.trim(), fav: false });
  e.target.reset();
  commit();
});
document.getElementById("undoBtn").addEventListener("click", () => { if (!undoStack.length) return; items = JSON.parse(undoStack.pop()); commit(false); });
document.getElementById("exportBtn").addEventListener("click", () => { const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "pulseboard-export.json"; a.click(); });
document.getElementById("resetBtn").addEventListener("click", () => { items = structuredClone(SEED); commit(); });
["q", "catFilter", "sortBy", "favOnly"].forEach(id => document.getElementById(id).addEventListener("input", render));
render();
