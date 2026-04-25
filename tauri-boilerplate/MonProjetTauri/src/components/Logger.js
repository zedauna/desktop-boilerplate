// composant
export default class Logger extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
        <section class="card bg-base-100 shadow-xl p-6 flex flex-col">
            <h2 class="text-lg font-semibold mb-4">Suivi</h2>
            <!-- Progress -->
            <div class="mb-4">
                <progress id="progress" class="progress progress-primary w-full" value="0" max="100"></progress>
                <p id="progressLabel" class="text-sm mt-1"></p>
                <p id="status" class="mt-2 text-sm text-gray-400"></p>
            </div>
            <!-- Logs -->
            <div class="flex-1">
                <div class="mockup-code h-full overflow-auto text-xs">
                    <pre id="log"></pre>
                </div>
            </div>
        </section>`;
  }
};


