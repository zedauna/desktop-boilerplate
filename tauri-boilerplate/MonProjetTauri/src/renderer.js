import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { open } from "@tauri-apps/plugin-dialog";
import { getCurrentWindow } from "@tauri-apps/api/window";
import "./input.css";

document.addEventListener("DOMContentLoaded", () => {
  // ===============================
  // Fonctions
  // ===============================
  const color_input = (selector, res) => {
    const container = document.querySelector(selector);

    if (!container) {
      console.error("❌ Élément introuvable :", selector);
      return;
    }
    const textEl = container.querySelector(".rdfText");
    const iconEl = container.querySelector(".rdfIcon");

    if (textEl) textEl.textContent = res;
    if (iconEl) iconEl.textContent = "✅";

    container.classList.remove(
      "text-gray-400",
      "text-red-500",
      "text-green-500",
    );
    container.classList.add(
      "text-green-600",
      "font-medium",
      "transition-colors",
      "duration-300",
    );
  };

  //barre de progression
  function updateProgress(step, total, label) {
    const percent = Math.round((step / total) * 100);
    document.getElementById("progress").value = percent;
    document.getElementById("progressLabel").textContent = label;
  }

  // affichage des logs
  function appendLog(message) {
    const line = document.createElement("div");
    if (message.startsWith("[ERROR]")) {
      line.style.color = "red";
    } else if (message.startsWith("[INFO]")) {
      line.style.color = "#0f0";
    } else if (message.startsWith("[SKIP]")) {
      line.style.color = "yellow";
    } else {
      line.style.color = "#ccc";
    }
    line.textContent = message;
    log.appendChild(line);
    log.scrollTop = log.scrollHeight;
  }

  function setStatus(text, type = "info") {
    const el = document.getElementById("status");
    if (!el) return;
    el.textContent = text;
    el.classList.remove(
      "text-gray-400",
      "text-green-600",
      "text-red-500",
      "text-yellow-500",
      "font-medium",
    );

    switch (type) {
      case "success":
        el.classList.add("text-green-600", "font-medium");
        break;
      case "error":
        el.classList.add("text-red-500", "font-medium");
        break;
      case "warning":
        el.classList.add("text-yellow-500", "font-medium");
        break;
      default:
        el.classList.add("text-gray-400");
    }
  }

  // ===============================
  // Interface
  // ===============================
  setStatus("Prêt à lancer un traitement", "info");

  const btn = document.getElementById("run");
  const log = document.getElementById("log");

  let pathRdf = "";
  let pathIn = "";
  let pathOut = "";

  // ===============================
  // LOGS
  // ===============================
  listen("backend-log", (event) => {
    event.payload
      .split("\n")
      .filter(Boolean)
      .forEach((line) => {
        // ✅ PROGRESS
        if (line.startsWith("[PROGRESS]")) {
          const match = line.match(/\[PROGRESS\]\s+(\d+)\/(\d+)\s+(.*)/);
          if (match) {
            const step = parseInt(match[1], 10);
            const total = parseInt(match[2], 10);
            const label = match[3];
            updateProgress(step, total, label);
          }
          return;
        }

        // ✅ LOG NORMAL
        appendLog(line);
      });
  });

  listen("backend-error", (event) => {
    appendLog("[ERROR] " + event.payload);
  });

  listen("backend-exit", async () => {
    appendLog("[INFO] ✅ Traitement terminé.");
    setStatus("Traitement terminé avec succès", "success");

    const window = getCurrentWindow();
    await window.close();

    btn.disabled = false;
    //btn_cancel.disabled = true;
  });

  listen("ui-close-requested", () => {
    appendLog("[INFO] Fermeture de l'application demandée");
    setStatus("Arrêt du process en cours ...", "warning");

    if (pathOut) {
      invoke("cancel_backend", { pathOut });
    }
  });

  // ===============================
  // Sélecteurs
  // ===============================
  document.getElementById("btnRdf")?.addEventListener("click", async () => {
    const file = await open({
      multiple: false,
      filters: [{ name: "Excel", extensions: ["xlsx"] }],
    });

    if (file) {
      pathRdf = file;
      color_input("#rdfPath", file);
    }
  });

  document.getElementById("btnIn")?.addEventListener("click", async () => {
    const folder = await open({ directory: true });

    if (folder) {
      pathIn = folder;
      document.getElementById("pathIn").textContent = folder;
      color_input("#pathIn", folder);
    }
  });

  document.getElementById("btnOut")?.addEventListener("click", async () => {
    const folder = await open({ directory: true });

    if (folder) {
      pathOut = folder;
      document.getElementById("pathOut").textContent = folder;
      color_input("#pathOut", folder);
    }
  });

  // ===============================
  // RUN
  // ===============================
  btn?.addEventListener("click", async () => {
    log.textContent = ""; // nettoyage

    const agence = document.getElementById("agence").value;
    if (!agence) {
      appendLog("[ERROR] ❌ Merci de sélectionner une agence.");
      setStatus("Agence manquante", "error");
      return;
    }

    if (!pathRdf || !pathIn || !pathOut) {
      appendLog("[ERROR] ❌ Tous les paramètres doivent être renseignés.");
      setStatus("Paramètres incomplets", "error");
      return;
    }

    appendLog("[INFO] Traitement en cours...");
    setStatus("Traitement en cours…", "info");

    try {
      btn.disabled = true;
      const result = await invoke("run_backend", {
        agence,
        pathRdf,
        pathIn,
        pathOut,
      });
    } catch (e) {
      appendLog("[ERROR] ❌ Erreur : " + (e?.message || e));
      setStatus("Erreur lors du traitement", "error");
    } finally {
      btn.disabled = false;
    }
  });

  // ===============================
  // STOP
  // ===============================
  // btn_cancel.addEventListener("click", async () => {
  //   appendLog("[INFO] Annulation demandée par l'utilisateur");
  //   setStatus("Annulation en cours…", "warning");
  //   await invoke("cancel_backend", {
  //     pathOut, // ⚠️ indispensable pour écrire CANCEL.FLAG
  //   });

  //   btn_cancel.disabled = true;
  // });

  // Date dynamique
  const now = new Date();
  document.getElementById("date").innerText = now.toLocaleDateString();
  document.getElementById("year").innerText = now.getFullYear();

  const modal = document.querySelector("#modal");
  const btnModal = document.querySelector("#startBtn");
  const aideBtn = document.getElementById("btn-aide");

  // Charger thème sauvegardé
  const themeSelect = document.getElementById("themeSwitcher");

  //const savedTheme = localStorage.getItem("theme") || "light";
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const savedTheme =
    localStorage.getItem("theme") || (prefersDark ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", savedTheme);
  themeSelect.value = savedTheme;

  // Changement de thème
  themeSelect.addEventListener("change", (e) => {
    const theme = e.target.value;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  });

  // Modal
  function closeModal() {
    const checkbox = document.getElementById("dontShow");
    if (checkbox?.checked) {
      localStorage.setItem("hideWelcome", "true");
    }
    document.querySelector("#modal").close();
  }

  // ouverture auto
  if (!localStorage.getItem("hideWelcome")) {
    modal?.showModal();
  } else {
    closeModal();
  }

  btnModal?.addEventListener("click", () => modal.close());

  // Info Aide
  aideBtn?.addEventListener("click", () => modal.showModal());
});
