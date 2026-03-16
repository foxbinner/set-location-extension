const args = new URLSearchParams(location.search);

document.getElementById("msg").textContent = args.get("msg");

// Fix #12: only allow known safe storage keys to prevent prototype pollution
// or unexpected writes from a crafted URL parameter.
const ALLOWED_KEYS = new Set(["bypass"]);
const rawKey = args.get("storage");
const key = ALLOWED_KEYS.has(rawKey) ? rawKey : null;

if (!key) {
  document.getElementById("editor").value = "";
  document.getElementById("editor").disabled = true;
  document.getElementById("save").disabled = true;
  console.error("Unknown or missing storage key:", rawKey);
} else {
  chrome.storage.local.get({ [key]: [] }, (prefs) => {
    document.getElementById("editor").value = prefs[key].join("\n");
  });

  document.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    chrome.storage.local.set(
      {
        [key]: document
          .getElementById("editor")
          .value.split("\n")
          .filter((s, i, l) => {
            return s.trim() && l.indexOf(s) === i;
          }),
      },
      () => {
        const e = document.getElementById("save");
        e.value = "SAVED";
        setTimeout(() => (e.value = "SAVE"), 750);
      },
    );
  };
}
