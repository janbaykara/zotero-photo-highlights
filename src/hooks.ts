import { getString, initLocale } from "./utils/locale";
import { getCSSUrl } from "./utils/css";
import { configureWorkspacePackages } from "./utils/configurePackages";
import { registerPhotoMenus, unregisterPhotoMenus } from "./modules/photoMenus";

async function onStartup(rootURI: string) {
  await Promise.all([
    Zotero.initializationPromise,
    Zotero.unlockPromise,
    Zotero.uiReadyPromise,
  ]);

  initLocale();
  configureWorkspacePackages();
  registerPrefs(rootURI);

  addon.data.initialized = true;

  await Promise.all(
    Zotero.getMainWindows().map((win) =>
      onMainWindowLoad(win).catch((error) => {
        ztoolkit.log("Error in onMainWindowLoad:", error);
      }),
    ),
  );
}

function registerPrefs(rootURI: string) {
  Zotero.PreferencePanes.register({
    pluginID: addon.data.config.addonID,
    src: `${rootURI}content/preferences.xhtml`,
    label: getString("app-name"),
    image: `chrome://${addon.data.config.addonRef}/content/icons/favicon.png`,
    stylesheets: [`${rootURI}content/preferences.css`],
  });
}

function registerStyleSheet(win: _ZoteroTypes.MainWindow) {
  const doc = win.document;
  const existing = doc.querySelectorAll('link[data-plugin-stylesheet="true"]');
  existing.forEach((link) => {
    link.remove();
  });

  const tailwind = ztoolkit.UI.createElement(doc, "link", {
    properties: {
      type: "text/css",
      rel: "stylesheet",
      href: getCSSUrl(),
    },
    attributes: {
      "data-plugin-stylesheet": "true",
    },
  });
  doc.documentElement?.appendChild(tailwind);

  const pane = ztoolkit.UI.createElement(doc, "link", {
    properties: {
      type: "text/css",
      rel: "stylesheet",
      href: `chrome://${addon.data.config.addonRef}/content/zoteroPane.css?t=${Date.now()}`,
    },
    attributes: {
      "data-plugin-stylesheet": "true",
    },
  });
  doc.documentElement?.appendChild(pane);
}

async function onMainWindowLoad(win: _ZoteroTypes.MainWindow): Promise<void> {
  try {
    registerStyleSheet(win);
  } catch (error) {
    ztoolkit.log("Error registering stylesheets:", error);
  }

  try {
    const mainWindowFtl = `${addon.data.config.addonRef}-mainWindow.ftl`;
    win.MozXULElement.insertFTLIfNeeded(mainWindowFtl);
    await win.document.l10n?.addResourceIds?.([mainWindowFtl]);
  } catch (error) {
    ztoolkit.log("Error loading mainWindow fluent:", error);
  }

  try {
    registerPhotoMenus(win);
  } catch (error) {
    ztoolkit.log("Error registering menus:", error);
  }
}

// Zotero 11 can have several main windows; closing one must leave the others.
async function onMainWindowUnload(win: _ZoteroTypes.MainWindow): Promise<void> {
  unregisterPhotoMenus(win);
  if (!Zotero.getMainWindows().some((other) => other !== win)) {
    addon.data.dialog?.window?.close();
  }
}

function onShutdown(): void {
  for (const win of Zotero.getMainWindows()) {
    unregisterPhotoMenus(win);
    win.document
      .querySelectorAll('link[data-plugin-stylesheet="true"]')
      .forEach((link) => link.remove());
  }
  ztoolkit.unregisterAll();
  addon.data.dialog?.window?.close();
  addon.data.alive = false;
  // @ts-expect-error - Plugin instance is not typed
  delete Zotero[addon.data.config.addonInstance];
}

async function onNotify(
  event: string,
  type: string,
  ids: Array<string | number>,
  extraData: { [key: string]: any },
) {
  ztoolkit.log("onNotify", event, type, ids, extraData);
}

export default {
  onStartup,
  onShutdown,
  onMainWindowLoad,
  onMainWindowUnload,
  onNotify,
};
