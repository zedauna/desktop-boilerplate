// composant
export default  class Header extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
    <header class="navbar bg-base-100 shadow-md px-6 flex justify-between">
        <div class="">
            <div class="flex items-center gap-1">
                <img src="./assets/images/logo.png" alt="logo" class="w-20 h-10">
            </div>
        </div>
        <div class="flex flex-col align-center justify-center">
            <h1 class="text-xl font-bold">Titre</h1>
            <h3 class="text-xs opacity-60">Description de l'application</h3>
        </div>
        <div class="flex items-center gap-3">
            <!-- Sélecteur de thème -->
            <select id="themeSwitcher" class="select select-bordered select-sm">
                <option value="light">🌞 Light</option>
                <option value="dark">🌙 Dark</option>
                <option value="corporate">🏢 Corporate</option>
                <option value="cupcake">🧁 Cupcake</option>
                <option value="bumblebee">🐝 Bumblebee</option>
                <option value="emerald">💚 Emerald</option>
                <option value="synthwave">🌆 Synthwave</option>
                <option value="halloween">🎃 Halloween</option>
                <option value="forest">🌲 Forest</option>
                <option value="aqua">💧 Aqua</option>
            </select>
            <!-- Version -->
            <div class="text-right">
                <p class="text-sm">Version 1.0</p>
                <p class="text-xs opacity-60" id="date"></p>
            </div>
            <div>
                <button class="btn btn-sm btn-outline" id="btn-aide">
                    ❓ Aide
                </button>
            </div>
        </div>
    </header>`;

  }
};
