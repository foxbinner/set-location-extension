const MAX_HISTORY = 10; // shared constant — keep in sync with context.js

const $ = (id) => document.getElementById(id);

const el = {
  form: $("coordForm"),
  power: $("power"),
  apply: $("applyButton"),
  enabled: $("enabled"),
  lat: $("latitude"),
  lng: $("longitude"),
  label: $("labelInput"),
  labelError: $("labelError"),
  clear: $("clearCoord"),
  refresh: $("refresh"),
  geo: $("geo"),
};

/* ── helpers ──────────────────────────────── */
const ok = (lat, lng) => lat !== -1 && lng !== -1;

const truncNum = (n) => {
  const s = String(n);
  const dot = s.indexOf(".");
  if (dot === -1) return s;
  const dec = s.slice(dot + 1);
  return dec.length > 6 ? s.slice(0, dot + 7) + "…" : s;
};

const fmtGeo = (lat, lng) =>
  ok(lat, lng) ? `${truncNum(lat)}, ${truncNum(lng)}` : "N/A";

const defaultApplyContent = el.apply ? el.apply.innerHTML : "Apply";
let applyTimer;
const flashApply = (label = "Applied") => {
  if (!el.apply) return;
  clearTimeout(applyTimer);
  el.apply.classList.add("is-success");
  el.apply.textContent = label;
  applyTimer = setTimeout(() => {
    el.apply.classList.remove("is-success");
    el.apply.innerHTML = defaultApplyContent;
  }, 2200);
};

const showLabelError = (message = "Label is required") => {
  if (!el.labelError) return;
  el.labelError.textContent = message;
  el.labelError.hidden = false;
  el.label.setAttribute("aria-invalid", "true");
};

const clearLabelError = () => {
  if (!el.labelError) return;
  el.labelError.hidden = true;
  el.labelError.textContent = "";
  el.label.removeAttribute("aria-invalid");
};

const setPower = (on) => {
  el.power.classList.toggle("on", on);
  el.power.classList.toggle("off", !on);
};

const setGeo = (lat, lng) => {
  el.geo.textContent = fmtGeo(lat, lng);
};

const fillInputs = (lat, lng, label = "") => {
  el.lat.value = ok(lat, lng) ? lat : "";
  el.lng.value = ok(lat, lng) ? lng : "";
  el.label.value = label;
  clearLabelError();
};

const parseNum = (v, name, limit) => {
  const n = Number(v.trim());
  if (v.trim() === "" || Number.isNaN(n)) throw Error(`${name} is required`);
  if (Math.abs(n) > limit)
    throw Error(`${name} must be between -${limit} and ${limit}`);
  return n;
};

const savedLabel = (history, lat, lng) => {
  const m = history.find(([a, b]) => a === lat && b === lng);
  return m ? m[2] || "" : "";
};

const pushHistory = (history, lat, lng, label) => {
  const h = [...history];
  const i = h.findIndex(([a, b]) => a === lat && b === lng);
  if (i >= 0) {
    if (label) h[i][2] = label;
  } else {
    h.unshift([lat, lng, label || ""]);
  }
  return h.slice(0, MAX_HISTORY);
};

/* ── init ─────────────────────────────────── */
let _history = [];

const load = async () => {
  const p = await chrome.storage.local.get({
    active: true,
    enabled: true,
    latitude: -1,
    longitude: -1,
    history: [],
  });

  _history = p.history;
  const lbl = savedLabel(_history, p.latitude, p.longitude);

  setPower(p.active);
  el.enabled.checked = p.enabled;
  setGeo(p.latitude, p.longitude);
  fillInputs(p.latitude, p.longitude, lbl);
};

/* ── events ───────────────────────────────── */

/* Auto-split pasted coordinate pairs */
el.lat.addEventListener("paste", (e) => {
  const text = (e.clipboardData || window.clipboardData).getData("text").trim();
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
    e.preventDefault();
    el.lat.value = parts[0];
    el.lng.value = parts[1];
    el.lng.focus();
  }
});

el.power.addEventListener("click", async () => {
  const on = !el.power.classList.contains("on");
  await chrome.storage.local.set({ active: on });
  setPower(on);
});

el.enabled.addEventListener("change", (e) => {
  chrome.storage.local.set({ enabled: e.target.checked });
});

el.label.addEventListener("input", () => {
  if (el.label.value.trim()) clearLabelError();
});

el.form.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const lat = parseNum(el.lat.value, "Latitude", 90);
    const lng = parseNum(el.lng.value, "Longitude", 180);
    const label = el.label.value.trim();
    // Fix #7: JS-only validation (no HTML `required` attribute on the field)
    if (!label) {
      showLabelError();
      el.label.focus();
      return;
    }

    clearLabelError();

    const hist = pushHistory(_history, lat, lng, label);

    await chrome.storage.local.set({
      latitude: lat,
      longitude: lng,
      history: hist,
    });
    _history = hist;
    setGeo(lat, lng);
    flashApply("Applied");
  } catch {
    // Validation messages are shown inline when needed.
  }
});

el.clear.addEventListener("click", async () => {
  await chrome.storage.local.set({ latitude: -1, longitude: -1 });
  // Fix #3: clear all three inputs, not just lat/lng
  fillInputs(-1, -1, "");
  setGeo(-1, -1);
});

el.refresh.addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({
    active: true,
    lastFocusedWindow: true,
  });
  if (tab) {
    chrome.tabs.reload(tab.id);
  }
});

/* ── live sync ────────────────────────────── */
chrome.storage.onChanged.addListener((c) => {
  if (c.history) _history = c.history.newValue || [];
  if (c.active) setPower(c.active.newValue);
  if (c.enabled) el.enabled.checked = c.enabled.newValue;
  if (c.latitude || c.longitude) {
    chrome.storage.local
      .get({ latitude: -1, longitude: -1 })
      .then(({ latitude, longitude }) => setGeo(latitude, longitude));
  }
});

load();
