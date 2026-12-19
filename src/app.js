const STATIONS = [
  { name: "Konkuk Univ.", lines: ["Line 2", "Line 7"], note: "Dorm / Kul House hub", kmFromBase: 0 },
  { name: "Gangnam", lines: ["Line 2"], note: "Major south transfer hub", kmFromBase: 9 },
  { name: "Hongik Univ.", lines: ["Line 2"], note: "West nightlife & AREX link", kmFromBase: 16 },
  { name: "Seoul Station", lines: ["Line 1", "Line 4"], note: "Rail & airport transfer", kmFromBase: 12 },
  { name: "Myeongdong", lines: ["Line 4"], note: "Central shopping district", kmFromBase: 10 },
  { name: "Jamsil", lines: ["Line 2", "Line 8"], note: "Lotte World & park hub", kmFromBase: 4 }
];

const MODE_FARES = {
  subway:    { label: "Subway", adult: 1550, youth: 900,  child: 550 },
  bus_blue:  { label: "Blue/Green Bus", adult: 1500, youth: 900, child: 550 },
  bus_town:  { label: "Town Bus", adult: 1200, youth: 600, child: 400 },
  bus_red:   { label: "Red Express Bus", adult: 3000, youth: 1700, child: 1500 },
  bus_night: { label: "Night N-Bus", adult: 2500, youth: 1600, child: 1400 },
  taxi:      { label: "Taxi (base)", adult: 4800, youth: 4800, child: 4800 }
};

const KEY = "seoul_transit_trips_v1";
let trips = JSON.parse(localStorage.getItem(KEY) || "[]");

function calcFare(origin, dest, rider, mode, transfer) {
  const o = STATIONS.find(s => s.name === origin) || STATIONS[0];
  const d = STATIONS.find(s => s.name === dest) || STATIONS[1];
  const distKm = Math.max(2, Math.abs(d.kmFromBase - o.kmFromBase) + 4);
  const mf = MODE_FARES[mode] || MODE_FARES.subway;
  let fare = mf[rider] ?? mf.adult;
  if (mode === "subway" && distKm > 10) {
    fare += Math.ceil((distKm - 10) / 5) * 100;
  }
  if (mode === "taxi") {
    fare += Math.max(0, Math.round((distKm - 1.6) * 700));
  }
  if (transfer && mode !== "taxi") fare = Math.max(0, fare - 150);
  return { fare, distKm };
}

function renderStats() {
  const totalKrw = trips.reduce((s, t) => s + t.fare, 0);
  const climateSavings = Math.max(0, totalKrw - 62000);
  document.getElementById("stats").innerHTML = `
    <div class="stat"><b>₩${totalKrw.toLocaleString()}</b><span>Logged Spend</span></div>
    <div class="stat"><b>${trips.length}</b><span>Trips</span></div>
    <div class="stat"><b>₩62,000</b><span>Climate Card (30d, no bike)</span></div>
    <div class="stat"><b>${totalKrw >= 62000 ? "Pass Worth It" : "Card Cheaper"}</b><span>${totalKrw >= 62000 ? "Over by ₩" + climateSavings.toLocaleString() : "Under ₩62k"}</span></div>
  `;
}

function renderStations() {
  const q = document.getElementById("q").value.trim().toLowerCase();
  const line = document.getElementById("lineFilter").value;
  const list = STATIONS.filter(s =>
    (line === "ALL" || s.lines.includes(line)) &&
    (!q || s.name.toLowerCase().includes(q) || s.note.toLowerCase().includes(q))
  );
  document.getElementById("stationsGrid").innerHTML = list.map(s => {
    const est = calcFare("Konkuk Univ.", s.name, "adult", "subway", false);
    return `<article class="card"><strong>${s.name}</strong><div class="sub">${s.note}</div><span class="pill">${s.lines.join(" · ")} · Est ₩${est.fare.toLocaleString()}</span></article>`;
  }).join("");
}

function renderTrips() {
  document.getElementById("tripsList").innerHTML = trips.length ? trips.map((t, idx) => `
    <div class="trip-row">
      <span><b>${t.origin} → ${t.dest}</b> · ${t.modeLabel} (${t.rider}, ~${t.distKm} km)</span>
      <span><b>₩${t.fare.toLocaleString()}</b> <button class="btn ghost" onclick="delTrip(${idx})">✕</button></span>
    </div>
  `).join("") : `<div class="sub">No trips logged yet. Use the calculator above.</div>`;
}

window.delTrip = idx => {
  trips.splice(idx, 1);
  localStorage.setItem(KEY, JSON.stringify(trips));
  render();
};

document.getElementById("addTripBtn").addEventListener("click", () => {
  const origin = document.getElementById("origin").value;
  const dest = document.getElementById("dest").value;
  const rider = document.getElementById("rider").value;
  const mode = document.getElementById("mode").value;
  const transfer = document.getElementById("transfer").checked;
  const { fare, distKm } = calcFare(origin, dest, rider, mode, transfer);
  trips.unshift({ origin, dest, rider, mode, modeLabel: MODE_FARES[mode].label, distKm, fare });
  localStorage.setItem(KEY, JSON.stringify(trips));
  render();
});

function download(name, text, mime) {
  const b = new Blob([text], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(b);
  a.download = name;
  a.click();
}

document.getElementById("exportJsonBtn").addEventListener("click", () => download("seoul-trips.json", JSON.stringify(trips, null, 2), "application/json"));
document.getElementById("exportCsvBtn").addEventListener("click", () => {
  const rows = ["origin,dest,rider,mode,distKm,fare", ...trips.map(t => `${t.origin},${t.dest},${t.rider},${t.mode},${t.distKm},${t.fare}`)];
  download("seoul-trips.csv", rows.join("\n"), "text/csv");
});
document.getElementById("clearBtn").addEventListener("click", () => { trips = []; localStorage.setItem(KEY, "[]"); render(); });
document.getElementById("themeBtn").addEventListener("click", () => {
  const r = document.documentElement;
  r.dataset.theme = r.dataset.theme === "light" ? "dark" : "light";
});
["q", "lineFilter"].forEach(id => document.getElementById(id).addEventListener("input", renderStations));

function render() { renderStats(); renderStations(); renderTrips(); }
render();
