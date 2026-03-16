/* global tld */

if (typeof importScripts !== "undefined") {
  self.importScripts("tld.js");
}

const MAX_HISTORY = 10;

const create = (o) =>
  chrome.contextMenus.create(o, () => {
    chrome.runtime.lastError;
  });

const populate = async (prefs) => {
  for (const [a, b, name] of prefs.history) {
    await create({
      title: a + ", " + b + (name ? " → " + name : ""),
      id: "set:" + a + "|" + b,
      contexts: ["action"],
      parentId: "history",
      type: "radio",
      checked: prefs.latitude === a && prefs.longitude === b,
    });
  }
};

const context = async () => {
  // Always remove all menus first so we never get duplicates
  // (handles both fresh installs and service-worker restarts where
  //  onStartup + onInstalled fire in the same session)
  await chrome.contextMenus.removeAll();

  const prefs = await chrome.storage.local.get({
    enabled: true,
    history: [],
    randomize: 0.00001,
    accuracy: 14.0999,
  });

  create({
    title: "Randomize",
    id: "randomize",
    contexts: ["action"],
  });
  create({
    title: "0.001",
    id: "randomize:0.001",
    contexts: ["action"],
    checked: prefs.randomize === 0.001,
    type: "radio",
    parentId: "randomize",
  });
  create({
    title: "0.0001",
    id: "randomize:0.0001",
    contexts: ["action"],
    checked: prefs.randomize === 0.0001,
    type: "radio",
    parentId: "randomize",
  });
  create({
    title: "0.00001",
    id: "randomize:0.00001",
    contexts: ["action"],
    checked: prefs.randomize === 0.00001,
    type: "radio",
    parentId: "randomize",
  });
  create({
    title: "Radius",
    id: "accuracy",
    contexts: ["action"],
  });
  create({
    title: "14.0999",
    id: "accuracy:14.0999",
    contexts: ["action"],
    checked: prefs.accuracy === 14.0999,
    type: "radio",
    parentId: "accuracy",
  });
  create({
    title: "34.0999",
    id: "accuracy:34.0999",
    contexts: ["action"],
    checked: prefs.accuracy === 34.0999,
    type: "radio",
    parentId: "accuracy",
  });
  create({
    title: "54.0999",
    id: "accuracy:54.0999",
    contexts: ["action"],
    checked: prefs.accuracy === 54.0999,
    type: "radio",
    parentId: "accuracy",
  });
  create({
    title: "GEO History",
    id: "history",
    contexts: ["action"],
    visible: prefs.history.length !== 0,
  });
  create({
    title: "Clear All",
    id: "history:clear",
    contexts: ["action"],
    parentId: "history",
  });
  populate(prefs);
  create({
    title: "Exception List",
    id: "bypass",
    contexts: ["action"],
  });
  create({
    title: "Add to Exception List",
    id: "add-exception",
    contexts: ["action"],
    parentId: "bypass",
  });
  create({
    title: "Remove from Exception List",
    id: "remove-exception",
    contexts: ["action"],
    parentId: "bypass",
  });
  create({
    title: "Open Exception List",
    id: "exception-editor",
    contexts: ["action"],
    parentId: "bypass",
  });
};

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId.startsWith("set:")) {
    const [latitude, longitude] = info.menuItemId
      .slice(4)
      .split("|")
      .map(Number);
    chrome.storage.local.set({ latitude, longitude });
  } else if (info.menuItemId === "history:clear") {
    // Also reset active coordinates so the readout reflects the clear
    chrome.storage.local.set({ history: [], latitude: -1, longitude: -1 });
  } else if (info.menuItemId.startsWith("randomize:")) {
    chrome.storage.local.set({
      randomize: parseFloat(info.menuItemId.slice(10)),
    });
  } else if (info.menuItemId.startsWith("accuracy:")) {
    chrome.storage.local.set({
      accuracy: parseFloat(info.menuItemId.slice(9)),
    });
  } else if (info.menuItemId === "add-exception") {
    const url = info.pageUrl || tab.url;

    if (url.startsWith("http")) {
      chrome.storage.local.get({ bypass: [] }, (prefs) => {
        const d = tld.getDomain(url);
        if (!d) {
          console.warn("Could not extract domain from", url);
          return;
        }

        const hosts = new Set(prefs.bypass);
        hosts.add(d);
        hosts.add("*." + d);
        console.info("adding", d, "*." + d, "to the exception list");

        chrome.storage.local.set({ bypass: [...hosts] });
      });
    }
  } else if (info.menuItemId === "remove-exception") {
    const url = info.pageUrl || tab.url;

    if (url.startsWith("http")) {
      chrome.storage.local.get({ bypass: [] }, (prefs) => {
        const d = tld.getDomain(url);
        if (!d) {
          console.warn("Could not extract domain from", url);
          return;
        }

        console.info("removing", d, "*." + d, "from the exception list");

        chrome.storage.local.set({
          bypass: prefs.bypass.filter((m) => m !== d && m !== "*." + d),
        });
      });
    }
  } else if (info.menuItemId === "exception-editor") {
    const msg = `Exception list: add one rule per line to bypass spoofing for matching sites.

Examples:

example.com
.example.com
https://example.com/
*://*.example.com/*

Note: If URLPattern is not supported (for example, Firefox), wildcard rules are not available and hostname keyword matching is used.`;
    const width = 520;
    const height = 600;
    chrome.windows.getCurrent((win) => {
      chrome.windows.create({
        url:
          "/data/editor/index.html?msg=" +
          encodeURIComponent(msg) +
          "&storage=bypass",
        width,
        height,
        left: win.left + Math.round((win.width - width) / 2),
        top: win.top + Math.round((win.height - height) / 2),
        type: "popup",
      });
    });
  }
});

chrome.runtime.onStartup.addListener(context);
chrome.runtime.onInstalled.addListener(context);

chrome.storage.onChanged.addListener((ps) => {
  if (ps.history) {
    chrome.storage.local.get({ latitude: -1, longitude: -1 }, async (prefs) => {
      for (const [a, b] of ps.history.oldValue || []) {
        await chrome.contextMenus.remove("set:" + a + "|" + b).catch(() => {});
      }
      await populate({
        ...prefs,
        history: ps.history.newValue || [],
      });
      chrome.contextMenus.update("history", {
        visible: ps.history.newValue.length !== 0,
      });
    });
  } else if (ps.latitude || ps.longitude) {
    chrome.storage.local.get({ latitude: -1, longitude: -1 }, (prefs) => {
      if (prefs.latitude !== -1 && prefs.longitude !== -1) {
        chrome.contextMenus
          .update("set:" + prefs.latitude + "|" + prefs.longitude, {
            checked: true,
          })
          .catch(() => {});
      }
    });
  }
});
