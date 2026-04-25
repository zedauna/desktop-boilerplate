// Logique UI (boutons, formulaires)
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

// ===============================
// Interface
// ===============================
  setStatus("Prêt à lancer un traitement", "info");
  // console.log("window.api =", window.api);
  if (!window.api) {
    console.error("❌ preload non chargé : window.api undefined");
    return;
  }

  const btn = document.getElementById("run");
  const log = document.getElementById("log");

  let pathRdf = "";
  let pathIn = "";
  let pathOut = "";

  // Réception des logs backend
  window.api.onBackendLog((rawMessage) => {
    // Nettoyage (important en packagé)
    const message = rawMessage.trim();

    // --- PROGRESS ---
    if (message.startsWith("[PROGRESS]")) {
      const [, ratio, ...label] = message.split(" ");
      const [step, total] = ratio.split("/").map(Number);
      updateProgress(step, total, label.join(" "));
      return;
    }

    // --- LOGS NORMAUX
    appendLog(message);
  });

  // Sélecteurs
  document.getElementById("btnRdf").onclick = async () => {
    const res = await window.api.selectFile();
    if (res) {
      pathRdf = res;
      color_input("#rdfPath", res);
    }
  };

  document.getElementById("btnIn").onclick = async () => {
    const res = await window.api.selectDirectory();
    if (res) {
      pathIn = res;
      color_input("#pathIn", res);
    }
  };

  document.getElementById("btnOut").onclick = async () => {
    const res = await window.api.selectDirectory();
    if (res) {
      pathOut = res;
      color_input("#pathOut", res);
    }
  };

  // Lancement
  btn.onclick = async () => {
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
    btn.disabled = true;
    try {
      const result = await window.api.runBackend({
        agence,
        pathRdf,
        pathIn,
        pathOut,
      });
      if (result === "cancelled") {
        appendLog("[INFO] Traitement annulé par l'utilisateur.");
        setStatus("Traitement annulé par l'utilisateur", "warning");
      } else {
        appendLog("[INFO] ✅ Traitement terminé.");
        setStatus("Traitement terminé avec succès", "success");
      }
    } catch (e) {
      appendLog("[ERROR] ❌ Erreur : " + (e.message || e));
      setStatus("Erreur lors du traitement", "error");
    } finally {
      btn.disabled = false;
    }
  };

  // btn_cancel?.addEventListener("click", async () => {
  //   console.log("Traitement annulé par l’utilisateur");
  //   await window.api.cancelBackend();
  //   btn.disabled = false;
  //   btn_cancel.disabled = true;
  // });

});
