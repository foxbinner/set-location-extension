/* global cloneInto */
const root = document.documentElement;

root.addEventListener("sp-request-permission", async () => {
  let prefs = await chrome.storage.local.get({
    enabled: true,
    bypass: [],
  });

  if (typeof cloneInto !== "undefined") {
    prefs = cloneInto(prefs, window);
  }

  root.dispatchEvent(
    new CustomEvent("sp-response-permission", {
      detail: prefs,
    }),
  );
});

const save = async (r, fix = false) => {
  const [latitude, longitude, name] = r.split(/\s*,\s*/);

  try {
    // validate latitude
    if (!isFinite(latitude) || Math.abs(latitude) > 90) {
      throw Error("Latitude must be a number between -90 and 90");
    }
    if (!isFinite(longitude) || Math.abs(longitude) > 180) {
      throw Error("Longitude must a number between -180 and 180");
    }

    // Fix #1: guard against integers with no decimal point
    const latDec = latitude.split(".")[1] || "";
    const lngDec = longitude.split(".")[1] || "";
    if (latDec.length < 5 || lngDec.length < 5) {
      throw Error(
        "At least 5 digits must appear after the decimal point. Example: 51.507368, -0.127695",
      );
    }

    const prefs = {
      latitude: Number(latitude),
      longitude: Number(longitude),
    };

    const ps = await chrome.storage.local.get({ history: [] });
    const n = ps.history.findIndex(([lat, lng]) => {
      return lat === prefs.latitude && lng === prefs.longitude;
    });
    let fname = name;
    if (fix && fname) {
      fname = decodeURIComponent(name);
    }
    if (n >= 0) {
      // only update name
      if (fname) {
        ps.history[n][2] = fname;
      }
    } else {
      ps.history.unshift([prefs.latitude, prefs.longitude, fname || ""]);
    }
    prefs.history = ps.history.slice(0, 10);

    await chrome.storage.local.set(prefs);

    return prefs;
  } catch (e) {
    console.error(e);
    alert("GEO Request Denied\n\n" + e.message);
  }
};

// Fix #9: module-level flag instead of property on function object
let respondBusy = false;

const respond = async () => {
  if (respondBusy) {
    return;
  }
  respondBusy = true;

  let prefs = await chrome.storage.local.get({
    latitude: -1,
    longitude: -1,
    accuracy: 14.0999,
    enabled: true,
    randomize: 0.00001,
    bypass: [],
  });
  if (prefs.latitude === -1) {
    prefs.latitude = undefined;
  }
  if (prefs.longitude === -1) {
    prefs.longitude = undefined;
  }

  if (prefs.enabled) {
    if (prefs.latitude === undefined || prefs.longitude === undefined) {
      respondBusy = false;
      return;
    }
  }

  if (prefs.randomize) {
    try {
      const m = prefs.latitude.toString().split(".")[1].length;
      prefs.latitude =
        prefs.latitude +
        (Math.random() > 0.5 ? 1 : -1) * prefs.randomize * Math.random();
      prefs.latitude = Number(prefs.latitude.toFixed(m));

      const n = prefs.longitude.toString().split(".")[1].length;
      prefs.longitude =
        prefs.longitude +
        (Math.random() > 0.5 ? 1 : -1) * prefs.randomize * Math.random();
      prefs.longitude = Number(prefs.longitude.toFixed(n));
    } catch (e) {
      console.warn("Cannot randomize GEO", e);
    }
  }

  if (typeof cloneInto !== "undefined") {
    prefs = cloneInto(prefs, window);
  }

  root.dispatchEvent(
    new CustomEvent("sp-response-geo-data", {
      detail: prefs,
    }),
  );
  respondBusy = false;
};

root.addEventListener("sp-request-geo-data", () => {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", respond);
  } else {
    respond();
  }
});

root.addEventListener("sp-bypassed", () =>
  chrome.runtime.sendMessage({
    method: "geo-bypassed",
  }),
);
root.addEventListener("sp-requested", (e) =>
  chrome.runtime.sendMessage({
    method: "geo-requested",
    enabled: e.detail,
  }),
);

// Fix #5: BrowserLeaks integration — require explicit user confirmation
// before applying coordinates sent via postMessage from the test site.
if (location.href && location.href.startsWith("https://browserleaks.com/geo")) {
  addEventListener("message", (e) => {
    if (e.data && e.data.method === "configure-geolocation") {
      const confirmed = confirm(
        "BrowserLeaks wants to set your spoofed location to:\n\n" +
          e.data.geo +
          "\n\nAllow this site to update your GeoSpoof coordinates?",
      );

      if (!confirmed) return;

      setTimeout(
        () => top.postMessage({ method: "configuration-accepted" }, "*"),
        750,
      );
      save(e.data.geo, true).catch((e) => {
        console.error(e);
        alert(e.message);
      });
    }
  });
}
