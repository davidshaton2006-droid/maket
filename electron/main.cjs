const { app, BrowserWindow } = require("electron");

const APP_URL = "https://davidshaton2006-droid.github.io/maket/";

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

app.whenReady().then(() => {
  app.setAppUserModelId("com.maket.workspace");
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});