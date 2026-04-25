// preload
//Pont IPC sécurisé

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  runBackend: (params) => ipcRenderer.invoke("run-backend", params),
  onBackendLog: (cb) => ipcRenderer.on("backend-log", (_, msg) => cb(msg)),
  onBackendError: (cb) => ipcRenderer.on("backend-error", (_, msg) => cb(msg)),
  selectFile: () => ipcRenderer.invoke("select-file"),
  selectDirectory: () => ipcRenderer.invoke("select-directory"),

  BackendLog: (cb) => {
    ipcRenderer.removeAllListeners("backend-log");
    ipcRenderer.on("backend-log", (_, msg) => cb(msg));
  },
});
