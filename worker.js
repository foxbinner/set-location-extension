if (typeof importScripts !== "undefined") {
  self.importScripts("context.js");
}

chrome.runtime.onMessage.addListener((request, sender) => {
  if (request.method === "geo-requested") {
    chrome.action.setIcon({
      tabId: sender.tab.id,
      path: {
        16:
          "/data/icons/" + (request.enabled ? "granted" : "denied") + "/16.png",
        32:
          "/data/icons/" + (request.enabled ? "granted" : "denied") + "/32.png",
        48:
          "/data/icons/" + (request.enabled ? "granted" : "denied") + "/48.png",
      },
    });
    chrome.action.setTitle({
      tabId: sender.tab.id,
      title: request.enabled
        ? "GEO is spoofed on this page"
        : "GEO request is denied",
    });
  } else if (request.method === "geo-bypassed") {
    chrome.action.setIcon({
      tabId: sender.tab.id,
      path: {
        16: "/data/icons/bypassed/16.png",
        32: "/data/icons/bypassed/32.png",
        48: "/data/icons/bypassed/48.png",
      },
    });
    chrome.action.setTitle({
      tabId: sender.tab.id,
      title: "Spoofing is bypassed. This website is in the exception list",
    });
  }
});

const activate = async () => {
  const prefs = await chrome.storage.local.get({
    active: true,
  });
  await chrome.scripting.unregisterContentScripts();
  if (prefs.active) {
    await chrome.scripting.registerContentScripts([
      {
        id: "unprotected",
        matches: ["*://*/*"],
        allFrames: true,
        matchOriginAsFallback: true,
        runAt: "document_start",
        js: ["/data/unprotected.js"],
        world: "MAIN",
      },
      {
        id: "protected",
        matches: ["*://*/*"],
        allFrames: true,
        matchOriginAsFallback: true,
        runAt: "document_start",
        js: ["/data/protected.js"],
        world: "ISOLATED",
      },
    ]);
    chrome.action.setTitle({
      title: "GeoSpoof is ON",
    });
    chrome.action.setIcon({
      path: {
        16: "/data/icons/16.png",
        32: "/data/icons/32.png",
        48: "/data/icons/48.png",
      },
    });
  } else {
    chrome.action.setTitle({
      title: "GeoSpoof is OFF",
    });
    chrome.action.setIcon({
      path: {
        16: "/data/icons/disabled/16.png",
        32: "/data/icons/disabled/32.png",
        48: "/data/icons/disabled/48.png",
      },
    });
  }
};

chrome.runtime.onStartup.addListener(activate);
chrome.runtime.onInstalled.addListener(activate);
chrome.storage.onChanged.addListener((ps) => {
  if (ps.active) {
    activate();
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command === "toggle-action") {
    const prefs = await chrome.storage.local.get({
      active: true,
    });
    chrome.storage.local.set({
      active: prefs.active === false,
    });
  }
});
