// main electron
const { app, BrowserWindow, ipcMain, dialog, screen } = require("electron");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

if (process.platform === "win32") {
  app.setAppUserModelId("fr.onf.forege.prod");
}

let mainWindow;
let proc = null;
let isCancelling = false;
let currentPathOut = null;

// path exe
const backendPath = app.isPackaged
  ? path.join(process.resourcesPath)
  : path.join(__dirname, "..", "backend", "dist");
const exePath = path.join(backendPath, "forege_backend.exe");

//path icon
const iconPath = path.join( __dirname,"src","assets","images","peuplement.ico");

// ===============================
// Création de la fenêtre
// ===============================
function createWindow() {
  //  Multi-écrans : écran où se trouve la souris
  const display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  mainWindow = new BrowserWindow({
    width: Math.round(display.workArea.width * 0.85),
    height: Math.round(display.workArea.height * 0.85),
    width: 1024,
    height: 700,
    icon: iconPath,
    resizable: true,
    webPreferences: {
      preload: path.join(app.getAppPath(), "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, "src", "index.html"));
}

// ===============================
// IPC : sélection fichier RDF
// ===============================
ipcMain.handle("select-file", async () => {
  const result = await dialog.showOpenDialog({
    properties: ["openFile"],
    filters: [{ name: "Excel", extensions: ["xlsx"] }],
  });

  if (result.canceled) return null;
  return result.filePaths[0];
});

// ===============================
// IPC : sélection dossier
// ===============================
ipcMain.handle("select-directory", async () => {
  const result = await dialog.showOpenDialog({
    properties: ["openDirectory"],
  });

  if (result.canceled) return null;
  return result.filePaths[0];
});

// ===============================
// IPC : lancement backend
// ===============================
ipcMain.handle("run-backend", async (event, params) => {
  currentPathOut = params.pathOut;
  return new Promise((resolve, reject) => {
    const args = [
      "--agence",
      params.agence,
      "--path-rdf",
      params.pathRdf,
      "--path-in",
      params.pathIn,
      "--path-out",
      params.pathOut,
    ];

    if (!fs.existsSync(exePath)) {
      throw new Error(`Backend introuvable : ${exePath}`);
    }

    proc = spawn(exePath, args, {
      cwd: path.dirname(exePath),
      stdio: ["ignore", "pipe", "pipe"],
      env: {
        ...process.env,
        PYTHONUNBUFFERED: "1",
      },
    });

    proc.stdout.on("data", (data) => {
      event.sender.send("backend-log", data.toString());
    });
    proc.stderr.on("data", (data) => {
      const msg = data.toString();
      event.sender.send("backend-log", "[ERR] " + msg);
      event.sender.send("backend-error", msg);
    });

    // annuler une action
    proc.on("close", (code, signal) => {
      proc = null;

      // ✅ PRIORITÉ ABSOLUE : annulation utilisateu
      if (isCancelling) {
        isCancelling = false;
        event.sender.send("backend-cancelled");
        resolve("cancelled");
        return;
      }

      // ✅ Cas : annulation volontaire (Linux / macOS)
      if (signal === "SIGTERM") {
        event.sender.send("backend-cancelled");
        resolve("cancelled");
        return;
      }

      // ✅ Succès normal
      if (code === 0) {
        resolve("success");
      } else {
        reject(new Error(`Backend exited with code ${code}`));
      }
    });
  });
});

// ===============================
// Lancement de l'application
// ===============================
app.whenReady().then(() => {
  console.log(app.getName());
  console.log(app.getVersion());
  createWindow();
});

// ===============================
// Annuler le traitement
// ===============================
ipcMain.handle("cancel-backend", async () => {
  if (proc) {
    proc.kill("SIGTERM");
    proc = null;
  }
  isCancelling = true;
  // 2️⃣ Sécurité : kill uniquement si le process refuse de mourir
  setTimeout(() => {
    if (proc) {
      console.warn("Force killing backend");
      proc.kill("SIGKILL");
      // proc.kill("SIGTERM");
    }
  }, 10_000); // 10 secondes

  console.log("Backend cancellation requested");
  console.log("Graceful cancel requested");
});

// Quitter proprement
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
