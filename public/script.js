const tempEl = document.getElementById("temp");
const humEl = document.getElementById("hum");
const timeEl = document.getElementById("time");
const statusEl = document.getElementById("status");
const fetchBtn = document.getElementById("fetchBtn");
const last24Body = document.getElementById("last24Body");
const allBody = document.getElementById("allBody");

const fmt = (iso) => new Date(iso).toLocaleString();

async function loadCurrent() {
  try {
    const res = await fetch("/api/readings/current");
    if (!res.ok) {
      timeEl.textContent = "No data yet. Click Fetch Now.";
      return;
    }
    const r = await res.json();
    tempEl.textContent = r.temperature;
    humEl.textContent = r.humidity;
    timeEl.textContent = "Last updated: " + fmt(r.timestamp);
  } catch (err) {
    timeEl.textContent = "Failed to load current reading.";
  }
}

function rows(readings, withDelete) {
  if (!readings.length) {
    return `<tr><td class="empty" colspan="${withDelete ? 4 : 3}">No readings</td></tr>`;
  }
  return readings
    .map(
      (r) => `<tr>
        <td>${fmt(r.timestamp)}</td>
        <td>${r.temperature}</td>
        <td>${r.humidity}</td>
        ${withDelete ? `<td><button class="del" data-id="${r._id}">Delete</button></td>` : ""}
      </tr>`
    )
    .join("");
}

async function loadLast24() {
  try {
    const res = await fetch("/api/readings/last24");
    last24Body.innerHTML = rows(await res.json(), false);
  } catch (err) {
    last24Body.innerHTML = `<tr><td class="empty" colspan="3">Failed to load</td></tr>`;
  }
}

async function loadAll() {
  try {
    const res = await fetch("/api/readings");
    allBody.innerHTML = rows(await res.json(), true);
  } catch (err) {
    allBody.innerHTML = `<tr><td class="empty" colspan="4">Failed to load</td></tr>`;
  }
}

function refreshAll() {
  return Promise.all([loadCurrent(), loadLast24(), loadAll()]);
}

fetchBtn.addEventListener("click", async () => {
  fetchBtn.disabled = true;
  statusEl.textContent = "Fetching...";
  try {
    const res = await fetch("/api/readings/fetch-now", { method: "POST" });
    if (!res.ok) throw new Error();
    statusEl.textContent = "New reading stored.";
    await refreshAll();
  } catch (err) {
    statusEl.textContent = "Failed to fetch a new reading.";
  } finally {
    fetchBtn.disabled = false;
  }
});

allBody.addEventListener("click", async (e) => {
  const id = e.target.dataset && e.target.dataset.id;
  if (!id) return;
  await fetch("/api/readings/" + id, { method: "DELETE" });
  refreshAll();
});

refreshAll();
