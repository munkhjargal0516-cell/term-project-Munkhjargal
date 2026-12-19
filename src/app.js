const list = document.getElementById("list");
const q = document.getElementById("q");
let items = ["Sample Workspace A", "Option Preset B", "Check Rollback Flow"];
const render = () => {
  list.innerHTML = items.filter(x => x.toLowerCase().includes(q.value.toLowerCase())).map(x => `<li>${x}</li>`).join("");
};
document.getElementById("add").onclick = () => { items.unshift("New Item " + (items.length + 1)); render(); };
q.oninput = render;
render();
