const { app, BrowserWindow, Notification } = require("electron");
const { autoUpdater } = require("electron-updater");

const APP_URL = "https://davidshaton2006-droid.github.io/maket/";
const UPDATE_CHECK_INTERVAL_MS = 4 * 60 * 60 * 1000;

function createWindow() {
  const window = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 980,
    minHeight: 680,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: "#101722",
    title: "Maket Workspace",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  window.once("ready-to-show", () => window.show());
  window.loadURL(APP_URL);
}

function configureAutoUpdates() {
  if (!app.isPackaged) return;

  // Downloads new desktop builds in the background and installs them
  // automatically when the user next exits the application.
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on("update-downloaded", (info) => {
    if (Notification.isSupported()) {
      new Notification({
        title: "Maket Workspace обновлён",
        body: `Версия ${info.version} загружена. Она установится при следующем запуске приложения.`
      }).show();
    }
  });

  autoUpdater.on("error", (error) => {
    // Update failures must never prevent the existing app from opening.
    console.error("Maket Workspace update check failed:", error);
  });

  const check = () => autoUpdater.checkForUpdates().catch((error) => {
    console.error("Maket Workspace update check failed:", error);
  });

  // Let the main window appear first; then check on launch and periodically.
  setTimeout(check, 12000);
  setInterval(check, UPDATE_CHECK_INTERVAL_MS);
}

app.whenReady().then(() => {
  app.setAppUserModelId("com.maket.workspace");
  createWindow();
  configureAutoUpdates();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
