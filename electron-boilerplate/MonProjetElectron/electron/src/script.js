document.addEventListener("DOMContentLoaded", () => {
  // Date dynamique
  const now = new Date();
  document.getElementById("date").innerText = now.toLocaleDateString();
  document.getElementById("year").innerText = now.getFullYear();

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

  const modal = document.querySelector("#modal");
  const btn = document.querySelector("#startBtn");
  const aideBtn = document.getElementById("btn-aide");

  // ouverture auto
  if (!localStorage.getItem("hideWelcome")) {
    modal?.showModal();
  }else {
    closeModal()
  }

  btn?.addEventListener("click", () => modal.close());

  // Info Aide
  aideBtn?.addEventListener("click", () => modal.showModal());

});
