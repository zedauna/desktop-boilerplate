// composant
export default  class Footer extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
    <footer class="footer footer-center p-4 bg-base-100 text-base-content border-t">
        <div>
            <p>© <span id="year">2026</span> – JerosWeb</p>
            <p class="text-xs opacity-60">Auteur : Jéros VIGAN</p>
            <p class="text-xs opacity-60">Responsable métier : </p>
            <div class="flex gap-3 mt-1 text-xs">
                <a href="#" target="_blank" class="link">Documentation</a>
                <a href="#" target="_blank" class="link">Application</a>
                <a href="https://jerosweb.com/" target="_blank" class="link">Contact</a>
            </div>
        </div>
    </footer>`;

  }
};
