const STATIONS = [
  { id:"konkuk", name:"Konkuk Univ.", zone:"East / Campus", lines:["Line 2","Line 7"], note:"Kul House dorm hub" },
  { id:"wangsimni", name:"Wangsimni", zone:"East / Campus", lines:["Line 2","Line 5","Gyeongui-Jungang"], note:"Major east rail transfer" },
  { id:"jamsil", name:"Jamsil", zone:"Gangnam / South", lines:["Line 2","Line 8"], note:"Lotte Tower & Seokchon" },
  { id:"gangnam", name:"Gangnam", zone:"Gangnam / South", lines:["Line 2","Shinbundang"], note:"Tech & business core" },
  { id:"sinsa", name:"Sinsa", zone:"Gangnam / South", lines:["Line 3","Shinbundang"], note:"Garosu-gil corridor" },
  { id:"express_bus", name:"Express Bus Terminal", zone:"Gangnam / South", lines:["Line 3","Line 7","Line 9"], note:"Intercity & Line 9 express" },
  { id:"yeouido", name:"Yeouido", zone:"West / Hongdae", lines:["Line 5","Line 9"], note:"Financial district & IFC" },
  { id:"hongdae", name:"Hongik Univ.", zone:"West / Hongdae", lines:["Line 2","AREX","Gyeongui-Jungang"], note:"Indie hub & airport rail" },
  { id:"hapjeong", name:"Hapjeong", zone:"West / Hongdae", lines:["Line 2","Line 6"], note:"Mangwon & river access" },
  { id:"sinchon", name:"Sinchon", zone:"West / Hongdae", lines:["Line 2"], note:"University strip" },
  { id:"seoul_st", name:"Seoul Station", zone:"Central / CBD", lines:["Line 1","Line 4","AREX"], note:"KTX & airport rail hub" },
  { id:"city_hall", name:"City Hall", zone:"Central / CBD", lines:["Line 1","Line 2"], note:"Core civic transfer" },
  { id:"myeongdong", name:"Myeongdong", zone:"Central / CBD", lines:["Line 4"], note:"Retail & Namsan access" },
  { id:"dongdaemun", name:"Dongdaemun DDP", zone:"Central / CBD", lines:["Line 2","Line 4","Line 5"], note:"Design plaza & night market" },
  { id:"jongno3", name:"Jongno 3-ga", zone:"Central / CBD", lines:["Line 1","Line 3","Line 5"], note:"Historic grid" },
  { id:"itaewon", name:"Itaewon", zone:"Central / CBD", lines:["Line 6"], note:"International dining hill" },
  { id:"kondae_n", name:"Gunja", zone:"East / Campus", lines:["Line 5","Line 7"], note:"North of Konkuk" },
  { id:"cheongnyangni", name:"Cheongnyangni", zone:"East / Campus", lines:["Line 1","Gyeongui-Jungang"], note:"Northeast rail terminal" },
  { id:"samsung", name:"Samseong", zone:"Gangnam / South", lines:["Line 2"], note:"COEX & convention center" },
  { id:"sadang", name:"Sadang", zone:"Gangnam / South", lines:["Line 2","Line 4"], note:"South bottleneck transfer" },
  { id:"noryangjin", name:"Noryangjin", zone:"West / Hongdae", lines:["Line 1","Line 9"], note:"Market & express stop" },
  { id:"gimpo_apt", name:"Gimpo Airport", zone:"Airport / Transit", lines:["Line 5","Line 9","AREX"], note:"Domestic & regional hub" },
  { id:"incheon_t1", name:"Incheon Airport T1", zone:"Airport / Transit", lines:["AREX"], note:"International terminal" },
  { id:"seongsu", name:"Seongsu", zone:"East / Campus", lines:["Line 2"], note:"Pop-ups & cafes" }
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
  subway:    { label:"Subway", adult:1550, youth:900, child:550 },
  bus_blue:  { label:"Blue/Green Bus", adult:1500, youth:900, child:550 },
  bus_town:  { label:"Town Bus", adult:1200, youth:600, child:400 },
  bus_red:   { label:"Red Express", adult:3000, youth:1700, child:1500 },
  bus_night: { label:"Night N-Bus", adult:2500, youth:1600, child:1400 },
  taxi:      { label:"Taxi", adult:4800, youth:4800, child:4800 }
};

const KEY = "seoul_transit_cmd_v1";
const SEED_TRIPS = [
  { id:1, origin:"Konkuk Univ.", dest:"Gangnam", rider:"adult", mode:"subway", timeBand:"normal", roundTrip:true, transfer:true, hops:4, km:13, fare:3300 },
  { id:2, origin:"Konkuk Univ.", dest:"Hongik Univ.", rider:"youth", mode:"subway", timeBand:"normal", roundTrip:false, transfer:true, hops:6, km:16, fare:950 },
  { id:3, origin:"Gangnam", dest:"Konkuk Univ.", rider:"adult", mode:"taxi", timeBand:"late_23", roundTrip:false, transfer:false, hops:4, km:13, fare:18060 }
];

let trips = JSON.parse(localStorage.getItem(KEY) || "null") || structuredClone(SEED_TRIPS);
let undoStack = [];
let fontScale = Number(localStorage.getItem("elder_scale") || 1);
document.documentElement.style.setProperty("--scale", String(fontScale));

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
  if (pathIds.length <= 2) return 0;
  let transfers = 0;
  let active = STATIONS.find(s => s.id === pathIds[0])?.lines || [];
  for (let i = 1; i < pathIds.length; i++) {
    const lines = STATIONS.find(s => s.id === pathIds[i])?.lines || [];
    if (!lines.some(l => active.includes(l))) { transfers++; active = lines; }
  }
  return transfers;
}

function calcTrip(origin, dest, rider, mode, timeBand, roundTrip, transfer) {
  const { path, km, hops } = shortestPath(origin, dest);
  const transfers = estimateTransfers(path);
  const mf = MODES[mode] || MODES.subway;
  let oneWay = mf[rider] ?? mf.adult;
  if (mode === "subway" && km > 10) oneWay += Math.ceil((km - 10) / 5) * 100;
  if (mode === "taxi") {
    oneWay += Math.max(0, Math.round((km - 1.6) * 850));
    if (timeBand === "late_22") oneWay = Math.round(oneWay * 1.2);
    if (timeBand === "late_23") oneWay = Math.round(oneWay * 1.4);
  }
  if (transfer && mode !== "taxi") oneWay = Math.max(0, oneWay - 150 * Math.min(transfers, 2));
  const fare = roundTrip ? oneWay * 2 : oneWay;
  const names = path.map(id => STATIONS.find(s => s.id === id)?.name || id);
  return { fare, oneWay, km, hops, transfers, names };
}

function commit(pushUndo = true) {
  if (pushUndo) undoStack.push(JSON.stringify(trips));
  localStorage.setItem(KEY, JSON.stringify(trips));
  document.getElementById("undoBtn").disabled = undoStack.length === 0;
  renderAll();
}

function populateSelects() {
  const opts = STATIONS.map(s => `<option value="${s.name}">${s.name} (${s.lines.join("/")})</option>`).join("");
  const oSel = document.getElementById("origin");
  const dSel = document.getElementById("dest");
  const prevO = oSel.value || "Konkuk Univ.";
  const prevD = dSel.value || "Gangnam";
  oSel.innerHTML = opts; dSel.innerHTML = opts;
  oSel.value = prevO; dSel.value = prevD;
}

function currentRouteSummary() {
  const origin = document.getElementById("origin").value;
  const dest = document.getElementById("dest").value;
  const rider = document.getElementById("rider").value;
  const mode = document.getElementById("mode").value;
  const timeBand = document.getElementById("timeBand").value;
  const roundTrip = document.getElementById("roundTrip").checked;
  const transfer = document.getElementById("transfer").checked;
  const r = calcTrip(origin, dest, rider, mode, timeBand, roundTrip, transfer);
  return { origin, dest, mode, roundTrip, r };
}

function renderPreview() {
  const { origin, dest, mode, roundTrip, r } = currentRouteSummary();
  const isElder = document.documentElement.dataset.elder === "on";
  document.getElementById("routePreview").innerHTML = isElder
    ? `<b>${origin} → ${dest}</b> · <b>₩${r.fare.toLocaleString()}</b> (${MODES[mode].label}, ${r.transfers} transfer${r.transfers===1?"":"s"})<br><span class="sub">Stops: ${r.names.join(" → ")}</span>`
    : `<b>Path (${r.hops} hops · ~${r.km} km · ${r.transfers} transfer${r.transfers===1?"":"s"}):</b> ${r.names.join(" → ")} · <b>Est. ₩${r.fare.toLocaleString()}</b>${roundTrip ? ` (₩${r.oneWay.toLocaleString()} each way)` : ""}`;
}

function renderStats() {
  const total = trips.reduce((s,t) => s + t.fare, 0);
  const kmTotal = trips.reduce((s,t) => s + (t.km || 0) * (t.roundTrip ? 2 : 1), 0);
  const avg = trips.length ? Math.round(total / trips.length) : 0;
  const days = Math.max(1, Number(document.getElementById("commuteDays").value) || 22);
  const projMonth = Math.round((total / Math.max(1, trips.length)) * days * 2);
  const tier = Number(document.getElementById("kpassTier").value);
  const kpassNet = Math.round(projMonth * (1 - tier));

  document.getElementById("stats").innerHTML = `
    <div class="stat"><b>₩${total.toLocaleString()}</b><span>Logged Spend</span></div>
    <div class="stat"><b>${trips.length}</b><span>Routes Logged</span></div>
    <div class="stat"><b>${kmTotal} km</b><span>Distance Covered</span></div>
    <div class="stat advanced-only"><b>₩${avg.toLocaleString()}</b><span>Avg Fare / Entry</span></div>
    <div class="stat advanced-only"><b>₩${kpassNet.toLocaleString()}</b><span>Est. K-Pass Net / Mo</span></div>
  `;

  const pct = Math.min(100, (total / 62000) * 100);
  const bar = document.getElementById("climateBar");
  bar.style.width = pct + "%";
  bar.style.background = total >= 62000 ? "var(--ok)" : "var(--acc)";
  document.getElementById("climateMeta").textContent = `${pct.toFixed(0)}% of ₩62,000 pass (${total >= 62000 ? "Break-even reached" : "₩" + (62000 - total).toLocaleString() + " to break even"})`;
  document.getElementById("kpassMeta").textContent = `Projected monthly gross: ₩${projMonth.toLocaleString()}`;
  document.getElementById("commuteMeta").textContent = `${days * 2} estimated trips/month`;
}

function renderStations() {
  const q = document.getElementById("q").value.trim().toLowerCase();
  const line = document.getElementById("lineFilter").value;
  const zone = document.getElementById("zoneFilter").value;
  const origin = document.getElementById("origin").value;
  const list = STATIONS.filter(s =>
    (line === "ALL" || s.lines.includes(line)) &&
    (zone === "ALL" || s.zone === zone) &&
    (!q || s.name.toLowerCase().includes(q) || s.zone.toLowerCase().includes(q) || s.lines.join(" ").toLowerCase().includes(q))
  );
  document.getElementById("stationCount").textContent = list.length;
  document.getElementById("stationsGrid").innerHTML = list.map(s => {
    const est = calcTrip(origin, s.name, "adult", "subway", "normal", false, true);
    return `<article class="card">
      <div><strong>${s.name}</strong> <span class="sub advanced-only">· ${s.zone}</span></div>
      <div class="sub">${s.note}</div>
      <div><span class="pill">${s.lines.join(" · ")}</span> <span class="pill">₩${est.fare.toLocaleString()}</span></div>
      <div class="card-actions">
        <button class="btn ghost" onclick="setOrigin('${s.name}')">Set Start</button>
        <button class="btn ghost" onclick="setDest('${s.name}')">Set End</button>
      </div>
    </article>`;
  }).join("");
}

function renderTrips() {
  const fq = document.getElementById("tripSearch").value.trim().toLowerCase();
  const list = trips.filter(t => !fq || `${t.origin} ${t.dest} ${t.mode} ${t.rider}`.toLowerCase().includes(fq));
  document.getElementById("tripsList").innerHTML = list.length ? list.map(t => `
    <div class="trip-row">
      <div>
        <b>${t.origin} → ${t.dest}</b>
        <span class="sub">· ${MODES[t.mode]?.label || t.mode}${t.roundTrip ? " · Round-trip" : ""}</span>
      </div>
      <div class="row">
        <b>₩${Number(t.fare).toLocaleString()}</b>
        <button class="btn ghost advanced-only" onclick="editFare(${t.id})">Edit ₩</button>
        <button class="btn ghost" onclick="delTrip(${t.id})">✕</button>
      </div>
    </div>
  `).join("") : `<div class="sub">No matching trips.</div>`;
}

function renderSql() {
  const lines = trips.slice(0, 8).map(t =>
    `INSERT INTO trips (origin, destination, rider_type, mode, round_trip, km, fare_krw) VALUES ('${t.origin.replace(/'/g,"''")}', '${t.dest.replace(/'/g,"''")}', '${t.rider}', '${t.mode}', ${Boolean(t.roundTrip)}, ${Number(t.km||0)}, ${Number(t.fare||0)});`
  );
  document.getElementById("sqlPreview").textContent = lines.join("\n") || "-- No trips to export";
}

function speakCurrentRoute() {
  if (!("speechSynthesis" in window)) return;
  const { origin, dest, mode, r } = currentRouteSummary();
  const msg = new SpeechSynthesisUtterance(
    `From ${origin} to ${dest} by ${MODES[mode].label}. Estimated fare ${r.fare} won, with ${r.transfers} transfers.`
  );
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(msg);
}

window.setOrigin = name => { document.getElementById("origin").value = name; renderPreview(); renderStations(); };
window.setDest = name => { document.getElementById("dest").value = name; renderPreview(); renderStations(); };
window.delTrip = id => { trips = trips.filter(t => t.id !== id); commit(); };
window.editFare = id => {
  const cur = trips.find(t => t.id === id);
  if (!cur) return;
  const val = prompt("Override fare (KRW):", cur.fare);
  if (val === null) return;
  const num = Math.max(0, Number(val) || 0);
  trips = trips.map(t => t.id === id ? { ...t, fare: num } : t);
  commit();
};

document.getElementById("elderBtn").addEventListener("click", () => {
  const root = document.documentElement;
  const next = root.dataset.elder === "on" ? "off" : "on";
  root.dataset.elder = next;
  if (next === "on" && fontScale < 1.35) {
    fontScale = 1.35;
    root.style.setProperty("--scale", String(fontScale));
    localStorage.setItem("elder_scale", String(fontScale));
  }
  const btn = document.getElementById("elderBtn");
  btn.textContent = next === "on" ? "Elder Mode: ON" : "Elder Mode: OFF";
  btn.setAttribute("aria-pressed", String(next === "on"));
  document.getElementById("elderBanner").hidden = next !== "on";
  renderAll();
});

document.getElementById("textUpBtn").addEventListener("click", () => {
  fontScale = Math.min(1.75, Number((fontScale + 0.15).toFixed(2)));
  document.documentElement.style.setProperty("--scale", String(fontScale));
  localStorage.setItem("elder_scale", String(fontScale));
});
document.getElementById("textResetBtn").addEventListener("click", () => {
  fontScale = 1.2;
  document.documentElement.style.setProperty("--scale", String(fontScale));
  localStorage.setItem("elder_scale", String(fontScale));
});
document.getElementById("quickKonkukGangnamBtn").addEventListener("click", () => {
  document.getElementById("origin").value = "Konkuk Univ.";
  document.getElementById("dest").value = "Gangnam";
  renderAll(); speakCurrentRoute();
});
document.getElementById("quickSeoulBtn").addEventListener("click", () => {
  document.getElementById("origin").value = "Konkuk Univ.";
  document.getElementById("dest").value = "Seoul Station";
  renderAll(); speakCurrentRoute();
});
document.getElementById("speakBtn").addEventListener("click", speakCurrentRoute);

document.getElementById("addTripBtn").addEventListener("click", () => {
  const { origin, dest, mode, roundTrip, r } = currentRouteSummary();
  const rider = document.getElementById("rider").value;
  const timeBand = document.getElementById("timeBand").value;
  const transfer = document.getElementById("transfer").checked;
  trips.unshift({ id: Date.now(), origin, dest, rider, mode, timeBand, roundTrip, transfer, hops: r.hops, km: r.km, fare: r.fare });
  commit();
  if (document.documentElement.dataset.elder === "on") speakCurrentRoute();
});

document.getElementById("undoBtn").addEventListener("click", () => {
  if (!undoStack.length) return;
  trips = JSON.parse(undoStack.pop());
  commit(false);
});
document.getElementById("seedPresetBtn").addEventListener("click", () => { trips = structuredClone(SEED_TRIPS); commit(); });
document.getElementById("clearBtn").addEventListener("click", () => { trips = []; commit(); });
document.getElementById("themeBtn").addEventListener("click", () => {
  const r = document.documentElement;
  r.dataset.theme = r.dataset.theme === "light" ? "dark" : "light";
});

function dl(name, text, mime) {
  const b = new Blob([text], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(b); a.download = name; a.click();
}
document.getElementById("exportJsonBtn").addEventListener("click", () => dl("seoul-transit.json", JSON.stringify(trips, null, 2), "application/json"));
document.getElementById("exportCsvBtn").addEventListener("click", () => {
  const hdr = "id,origin,dest,rider,mode,timeBand,roundTrip,km,fare";
  const rows = trips.map(t => [t.id, t.origin, t.dest, t.rider, t.mode, t.timeBand, t.roundTrip, t.km, t.fare].join(","));
  dl("seoul-transit.csv", [hdr, ...rows].join("\n"), "text/csv");
});
document.getElementById("exportSqlBtn").addEventListener("click", () => dl("trips_export.sql", document.getElementById("sqlPreview").textContent, "text/sql"));

["origin","dest","rider","mode","timeBand","roundTrip","transfer"].forEach(id =>
  document.getElementById(id).addEventListener("input", () => { renderPreview(); renderStations(); })
);
["q","lineFilter","zoneFilter"].forEach(id => document.getElementById(id).addEventListener("input", renderStations));
["tripSearch","commuteDays","kpassTier"].forEach(id => document.getElementById(id).addEventListener("input", renderAll));

function renderAll() { renderStats(); renderPreview(); renderStations(); renderTrips(); renderSql(); }
populateSelects();
renderAll();
