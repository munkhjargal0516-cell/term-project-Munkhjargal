const STATIONS = [
  { id:"konkuk", name:"Konkuk Univ.", lines:["Line 2","Line 7"], note:"Campus & Kul House hub" },
  { id:"wangsimni", name:"Wangsimni", lines:["Line 2","Line 5","Gyeongui-Jungang"], note:"East rail transfer" },
  { id:"jamsil", name:"Jamsil", lines:["Line 2","Line 8"], note:"Lotte Tower & park" },
  { id:"gangnam", name:"Gangnam", lines:["Line 2","Shinbundang"], note:"South business core" },
  { id:"sinsa", name:"Sinsa", lines:["Line 3","Shinbundang"], note:"Garosu-gil corridor" },
  { id:"express_bus", name:"Express Bus Terminal", lines:["Line 3","Line 7","Line 9"], note:"Intercity & express" },
  { id:"yeouido", name:"Yeouido", lines:["Line 5","Line 9"], note:"Financial district" },
  { id:"hongdae", name:"Hongik Univ.", lines:["Line 2","AREX","Gyeongui-Jungang"], note:"West hub & AREX" },
  { id:"hapjeong", name:"Hapjeong", lines:["Line 2","Line 6"], note:"River & cafe area" },
  { id:"sinchon", name:"Sinchon", lines:["Line 2"], note:"University strip" },
  { id:"seoul_st", name:"Seoul Station", lines:["Line 1","Line 4","AREX"], note:"KTX & airport hub" },
  { id:"city_hall", name:"City Hall", lines:["Line 1","Line 2"], note:"Civic transfer" },
  { id:"myeongdong", name:"Myeongdong", lines:["Line 4"], note:"Central shopping" },
  { id:"dongdaemun", name:"Dongdaemun DDP", lines:["Line 2","Line 4","Line 5"], note:"Design plaza" },
  { id:"jongno3", name:"Jongno 3-ga", lines:["Line 1","Line 3","Line 5"], note:"Historic center" },
  { id:"itaewon", name:"Itaewon", lines:["Line 6"], note:"Dining district" },
  { id:"kondae_n", name:"Gunja", lines:["Line 5","Line 7"], note:"North of Konkuk" },
  { id:"cheongnyangni", name:"Cheongnyangni", lines:["Line 1","Gyeongui-Jungang"], note:"Northeast terminal" },
  { id:"samsung", name:"Samseong", lines:["Line 2"], note:"COEX center" },
  { id:"sadang", name:"Sadang", lines:["Line 2","Line 4"], note:"South transfer" },
  { id:"noryangjin", name:"Noryangjin", lines:["Line 1","Line 9"], note:"Market & express" },
  { id:"gimpo_apt", name:"Gimpo Airport", lines:["Line 5","Line 9","AREX"], note:"Domestic airport" },
  { id:"incheon_t1", name:"Incheon Airport T1", lines:["AREX"], note:"International terminal" },
  { id:"seongsu", name:"Seongsu", lines:["Line 2"], note:"Pop-ups & studios" }
];

const EDGES = [
  ["konkuk","seongsu",2],["seongsu","wangsimni",3],["konkuk","kondae_n",2],["kondae_n","cheongnyangni",4],
  ["konkuk","jamsil",3],["jamsil","samsung",3],["samsung","gangnam",3],["gangnam","sinsa",2],
  ["sinsa","express_bus",2],["express_bus","sadang",5],["sadang","gangnam",5],["wangsimni","dongdaemun",3],
  ["dongdaemun","jongno3",2],["jongno3","city_hall",2],["city_hall","seoul_st",1],["seoul_st","myeongdong",2],
  ["myeongdong","itaewon",3],["itaewon","express_bus",3],["city_hall","sinchon",4],["sinchon","hongdae",2],
  ["hongdae","hapjeong",2],["hapjeong","yeouido",4],["yeouido","noryangjin",2],["noryangjin","express_bus",4],
  ["yeouido","gimpo_apt",11],["gimpo_apt","incheon_t1",16],["hongdae","gimpo_apt",12],["seoul_st","hongdae",5]
];

const MODES = {
  subway:    { label:"Subway", adult:1550, senior:0, youth:900, child:550 },
  bus_blue:  { label:"Blue/Green Bus", adult:1500, senior:1500, youth:900, child:550 },
  bus_town:  { label:"Town Bus", adult:1200, senior:1200, youth:600, child:400 },
  bus_red:   { label:"Red Express", adult:3000, senior:3000, youth:1700, child:1500 },
  bus_night: { label:"Night N-Bus", adult:2500, senior:2500, youth:1600, child:1400 },
  taxi:      { label:"Taxi", adult:4800, senior:4800, youth:4800, child:4800 }
};

const LINE_CLASS = {
  "Line 1":"l-1","Line 2":"l-2","Line 3":"l-3","Line 4":"l-4","Line 5":"l-5","Line 6":"l-6",
  "Line 7":"l-7","Line 8":"l-8","Line 9":"l-9","Shinbundang":"l-sb","AREX":"l-ar","Gyeongui-Jungang":"l-gj"
};

const QUICK_DESTS = ["Gangnam", "Hongik Univ.", "Seoul Station", "Myeongdong", "Jamsil", "Incheon Airport T1"];
const KEY = "seoul_metro_board_v1";
const SEED = [
  { id:1, origin:"Konkuk Univ.", dest:"Gangnam", rider:"adult", mode:"subway", timeBand:"normal", roundTrip:true, transfer:true, km:13, mins:26, fare:3300 },
  { id:2, origin:"Konkuk Univ.", dest:"Seoul Station", rider:"senior", mode:"subway", timeBand:"normal", roundTrip:false, transfer:true, km:11, mins:32, fare:0 }
];

let trips = JSON.parse(localStorage.getItem(KEY) || "null") || structuredClone(SEED);
let undoStack = [];

function shortestPath(originName, destName) {
  const o = STATIONS.find(s => s.name === originName)?.id || "konkuk";
  const d = STATIONS.find(s => s.name === destName)?.id || "gangnam";
  if (o === d) return { path:[o], km:2, hops:0 };
  const adj = Object.fromEntries(STATIONS.map(s => [s.id, []]));
  EDGES.forEach(([a,b,w]) => { adj[a].push([b,w]); adj[b].push([a,w]); });
  const dist = Object.fromEntries(STATIONS.map(s => [s.id, Infinity]));
  const prev = {};
  dist[o] = 0;
  const q = [...STATIONS.map(s => s.id)];
  while (q.length) {
    q.sort((a,b) => dist[a] - dist[b]);
    const u = q.shift();
    if (u === d || dist[u] === Infinity) break;
    for (const [v,w] of adj[u]) {
      if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
    }
  }
  const path = [];
  let cur = d;
  while (cur) { path.unshift(cur); if (cur === o) break; cur = prev[cur]; }
  const km = Number.isFinite(dist[d]) ? Math.max(2, dist[d]) : 10;
  return { path, km, hops: Math.max(0, path.length - 1) };
}

function estimateTransfers(pathIds) {
  if (pathIds.length <= 2) return { transfers: 0, points: [] };
  let transfers = 0;
  const points = [];
  let active = STATIONS.find(s => s.id === pathIds[0])?.lines || [];
  for (let i = 1; i < pathIds.length; i++) {
    const st = STATIONS.find(s => s.id === pathIds[i]);
    const lines = st?.lines || [];
    if (!lines.some(l => active.includes(l))) {
      transfers++;
      points.push({ station: st.name, line: lines[0] || "Transit" });
      active = lines;
    }
  }
  return { transfers, points };
}

function planRoute() {
  const origin = document.getElementById("origin").value;
  const dest = document.getElementById("dest").value;
  const rider = document.getElementById("rider").value;
  const mode = document.getElementById("mode").value;
  const timeBand = document.getElementById("timeBand").value;
  const roundTrip = document.getElementById("roundTrip").checked;
  const transfer = document.getElementById("transfer").checked;

  const { path, km, hops } = shortestPath(origin, dest);
  const { transfers, points } = estimateTransfers(path);
  const mf = MODES[mode] || MODES.subway;

  let oneWay = mf[rider] ?? mf.adult;
  if (!(mode === "subway" && rider === "senior")) {
    if (mode === "subway" && km > 10) oneWay += Math.ceil((km - 10) / 5) * 100;
    if (mode === "taxi") {
      oneWay += Math.max(0, Math.round((km - 1.6) * 850));
      if (timeBand === "late_22") oneWay = Math.round(oneWay * 1.2);
      if (timeBand === "late_23") oneWay = Math.round(oneWay * 1.4);
    }
    if (transfer && mode !== "taxi") oneWay = Math.max(0, oneWay - 150 * Math.min(transfers, 2));
  }

  const fare = roundTrip ? oneWay * 2 : oneWay;
  const mins = mode === "taxi" ? Math.max(6, Math.round(km * 2.2)) : Math.max(6, hops * 4 + transfers * 4);
  const names = path.map(id => STATIONS.find(s => s.id === id)?.name || id);
  return { origin, dest, rider, mode, timeBand, roundTrip, transfer, km, hops, transfers, points, fare, mins, names };
}

function commit(pushUndo = true) {
  if (pushUndo) undoStack.push(JSON.stringify(trips));
  localStorage.setItem(KEY, JSON.stringify(trips));
  document.getElementById("undoBtn").disabled = undoStack.length === 0;
  renderAll();
}

function populateSelects() {
  const opts = STATIONS.map(s => `<option value="${s.name}">${s.name}</option>`).join("");
  const o = document.getElementById("origin");
  const d = document.getElementById("dest");
  const po = o.value || "Konkuk Univ.";
  const pd = d.value || "Gangnam";
  o.innerHTML = opts; d.innerHTML = opts;
  o.value = po; d.value = pd;
}

function renderHero(p) {
  document.getElementById("heroRoute").textContent = `${p.origin} ${p.roundTrip ? "⇄" : "→"} ${p.dest}`;
  document.getElementById("heroFare").textContent = `₩${p.fare.toLocaleString()}`;
  document.getElementById("heroMeta").textContent = `~${p.mins} min · ${p.transfers} transfer${p.transfers === 1 ? "" : "s"} · ~${p.km} km`;

  const steps = [`Board ${MODES[p.mode].label} at ${p.origin}.`];
  p.points.forEach(pt => steps.push(`Transfer at ${pt.station} onto ${pt.line}.`));
  steps.push(`Arrive at ${p.dest}${p.roundTrip ? " (return trip included)" : ""}.`);
  document.getElementById("heroSteps").innerHTML = steps.map(s => `<li>${s}</li>`).join("");

  document.getElementById("quickChips").innerHTML = QUICK_DESTS.map(name =>
    `<button class="chip" onclick="quickTo('${name}')">→ ${name}</button>`
  ).join("");
}

function renderKpis() {
  const total = trips.reduce((s,t) => s + t.fare, 0);
  const days = Math.max(1, Number(document.getElementById("commuteDays").value) || 22);
  const avg = trips.length ? total / trips.length : 0;
  const projMonth = Math.round(avg * days * 2);
  const tier = Number(document.getElementById("kpassTier").value);
  const kpassNet = Math.round(projMonth * (1 - tier));

  document.getElementById("kpiStrip").innerHTML = `
    <div class="kpi"><span class="muted">Total Logged</span><strong>₩${total.toLocaleString()}</strong></div>
    <div class="kpi"><span class="muted">Trips Saved</span><strong>${trips.length}</strong></div>
    <div class="kpi"><span class="muted">Est. Monthly (K-Pass)</span><strong>₩${kpassNet.toLocaleString()}</strong></div>
    <div class="kpi"><span class="muted">Climate Break-Even</span><strong>${total >= 62000 ? "Yes" : "₩" + (62000 - total).toLocaleString() + " left"}</strong></div>
  `;

  const pct = Math.min(100, (total / 62000) * 100);
  document.getElementById("climatePct").textContent = `${pct.toFixed(0)}%`;
  document.getElementById("climateBar").style.width = `${pct}%`;
  document.getElementById("climateNote").textContent = total >= 62000 ? "30-day Climate Card is saving money." : "Add more trips to compare against ₩62,000.";
  document.getElementById("kpassNote").textContent = `Gross est.: ₩${projMonth.toLocaleString()}/mo`;
  document.getElementById("commuteNote").textContent = `${days * 2} trips/month estimated`;
}

function renderStations(currentOrigin) {
  const q = document.getElementById("q").value.trim().toLowerCase();
  const line = document.getElementById("lineFilter").value;
  const list = STATIONS.filter(s =>
    (line === "ALL" || s.lines.includes(line)) &&
    (!q || s.name.toLowerCase().includes(q) || s.note.toLowerCase().includes(q) || s.lines.join(" ").toLowerCase().includes(q))
  );
  document.getElementById("stationCount").textContent = list.length;
  document.getElementById("stationsGrid").innerHTML = list.map(s => {
    const badges = s.lines.map(l => `<span class="l-pill ${LINE_CLASS[l] || "l-2"}">${l}</span>`).join("");
    return `<div class="st-card">
      <strong>${s.name}</strong>
      <div class="muted">${s.note}</div>
      <div class="line-row">${badges}</div>
      <div class="st-btns">
        <button class="btn ghost" onclick="setOrigin('${s.name}')">Start</button>
        <button class="btn ghost" onclick="setDest('${s.name}')">End</button>
      </div>
    </div>`;
  }).join("");
  void currentOrigin;
}

function renderTrips() {
  const fq = document.getElementById("tripSearch").value.trim().toLowerCase();
  const list = trips.filter(t => !fq || `${t.origin} ${t.dest} ${t.mode} ${t.rider}`.toLowerCase().includes(fq));
  document.getElementById("tripsList").innerHTML = list.length ? list.map(t => `
    <div class="trip-item">
      <div>
        <strong>${t.origin} ${t.roundTrip ? "⇄" : "→"} ${t.dest}</strong>
        <div class="muted">${MODES[t.mode]?.label || t.mode} · ${t.rider}</div>
      </div>
      <div class="actions">
        <strong>₩${Number(t.fare).toLocaleString()}</strong>
        <button class="btn ghost" onclick="dupTrip(${t.id})">Repeat</button>
        <button class="btn ghost danger" onclick="delTrip(${t.id})">✕</button>
      </div>
    </div>
  `).join("") : `<div class="muted">No trips saved yet.</div>`;

  const sql = trips.slice(0, 6).map(t =>
    `INSERT INTO trips (origin, destination, rider_type, mode, round_trip, km, fare_krw) VALUES ('${t.origin.replace(/'/g,"''")}', '${t.dest.replace(/'/g,"''")}', '${t.rider}', '${t.mode}', ${Boolean(t.roundTrip)}, ${Number(t.km||0)}, ${Number(t.fare||0)});`
  ).join("\n");
  document.getElementById("sqlPreview").textContent = sql || "-- No trips";
}

window.quickTo = name => { document.getElementById("dest").value = name; renderAll(); };
window.setOrigin = name => { document.getElementById("origin").value = name; renderAll(); };
window.setDest = name => { document.getElementById("dest").value = name; renderAll(); };
window.dupTrip = id => {
  const cur = trips.find(t => t.id === id);
  if (!cur) return;
  trips.unshift({ ...cur, id: Date.now() });
  commit();
};
window.delTrip = id => { trips = trips.filter(t => t.id !== id); commit(); };

document.getElementById("swapBtn").addEventListener("click", () => {
  const o = document.getElementById("origin");
  const d = document.getElementById("dest");
  [o.value, d.value] = [d.value, o.value];
  renderAll();
});

document.getElementById("addTripBtn").addEventListener("click", () => {
  const p = planRoute();
  trips.unshift({
    id: Date.now(), origin: p.origin, dest: p.dest, rider: p.rider, mode: p.mode,
    timeBand: p.timeBand, roundTrip: p.roundTrip, transfer: p.transfer, km: p.km, mins: p.mins, fare: p.fare
  });
  commit();
});

document.getElementById("speakBtn").addEventListener("click", () => {
  if (!("speechSynthesis" in window)) return;
  const p = planRoute();
  const txt = `From ${p.origin} to ${p.dest}. Fare is ${p.fare} won, about ${p.mins} minutes, with ${p.transfers} transfers.`;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(txt));
});

document.getElementById("elderBtn").addEventListener("click", () => {
  const root = document.documentElement;
  const on = root.dataset.elder === "on";
  root.dataset.elder = on ? "off" : "on";
  root.style.setProperty("--scale", on ? "1" : "1.35");
  const btn = document.getElementById("elderBtn");
  btn.textContent = on ? "Elder View: OFF" : "Elder View: ON";
  btn.setAttribute("aria-pressed", String(!on));
});

document.getElementById("themeBtn").addEventListener("click", () => {
  const r = document.documentElement;
  r.dataset.theme = r.dataset.theme === "dark" ? "light" : "dark";
});
document.getElementById("undoBtn").addEventListener("click", () => {
  if (!undoStack.length) return;
  trips = JSON.parse(undoStack.pop());
  commit(false);
});
document.getElementById("seedPresetBtn").addEventListener("click", () => { trips = structuredClone(SEED); commit(); });
document.getElementById("clearBtn").addEventListener("click", () => { trips = []; commit(); });

function dl(name, content, mime) {
  const b = new Blob([content], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(b); a.download = name; a.click();
}
document.getElementById("exportJsonBtn").addEventListener("click", () => dl("seoul-trips.json", JSON.stringify(trips, null, 2), "application/json"));
document.getElementById("exportCsvBtn").addEventListener("click", () => {
  const rows = ["id,origin,dest,rider,mode,roundTrip,km,fare", ...trips.map(t => `${t.id},${t.origin},${t.dest},${t.rider},${t.mode},${t.roundTrip},${t.km},${t.fare}`)];
  dl("seoul-trips.csv", rows.join("\n"), "text/csv");
});
document.getElementById("exportSqlBtn").addEventListener("click", () => dl("trips.sql", document.getElementById("sqlPreview").textContent, "text/sql"));

["origin","dest","rider","mode","timeBand","roundTrip","transfer","q","lineFilter","tripSearch","commuteDays","kpassTier"].forEach(id =>
  document.getElementById(id).addEventListener("input", renderAll)
);

function renderAll() {
  const p = planRoute();
  renderHero(p);
  renderKpis();
  renderStations(p.origin);
  renderTrips();
}
populateSelects();
renderAll();
