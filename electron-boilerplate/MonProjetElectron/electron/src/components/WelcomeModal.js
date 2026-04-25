class WelcomeModal extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `<dialog id="modal" class="modal modal-bottom sm:modal-middle">
        <div class="modal-box max-w-2xl">

            <h3 class="font-bold text-lg mb-2">Bienvenue sur FOREGE</h3>
            <p class="text-sm opacity-80 mb-4">
                Application de traitement BDR pour l’ONF. Merci de respecter les règles ci-dessous pour un
                fonctionnement optimal.
            </p>

            <div class="space-y-4 text-sm">
                <div>
                    <h4 class="font-semibold">⚙️ Fonctionnement</h4>
                    <ul class="list-disc ml-5">
                        <li>Sélectionnez une agence</li>
                        <li>Chargez le fichier RDF <i class="text-xs text-orange-100">(ued_tenement_from_ugs_dtmm.xlsx produit via FME sur le SILO)</i></li>
                        <li>Choisissez les dossiers d’entrée et de sortie</li>
                        <li>Lancez le traitement</li>
                    </ul>
                </div>

                <div>
                    <h4 class="font-semibold">📌 Règles à respecter</h4>
                    <ul class="list-disc ml-5">
                        <li>Format RDF obligatoire (.xlsx)</li>
                        <li>Ne pas modifier les fichiers en cours de traitement</li>
                        <li>Vérifier les chemins sélectionnés</li>
                    </ul>
                </div>

                <div>
                    <h4 class="font-semibold">👤 Auteur</h4>
                    <p>Jéros Vigan</p>
                </div>

                <div>
                    <h4 class="font-semibold">⚡ Paramètres</h4>
                    <p>Les préférences (thème, etc.) sont sauvegardées automatiquement.</p>
                </div>
            </div>

            <div class="modal-action flex justify-between items-center">

                <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" id="dontShow" class="checkbox checkbox-sm" />
                    <span class="text-xs">Ne plus afficher</span>
                </label>

                <button id="startBtn" class="btn btn-primary">Commencer</button>
            </div>
        </div>
    </dialog>
`;
  }
}
customElements.define("welcome-modal", WelcomeModal);
