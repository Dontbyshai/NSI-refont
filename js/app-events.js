/* ============================================================
   CONFIGURATION GLOBALE
============================================================ */

const {
    maxFileSize = null,
	maxFilePj = null,
    scrollPOST = null
} = window.APP_CONFIG || {};

/* ============================================================
   POINT D’ENTRÉE
============================================================ */

document.addEventListener("DOMContentLoaded", () => {
    initMainFormSubmit();			// Gestion du submit et du prétraitement des rawdata + scroll
    initCopyButtons();				// Boutons de copie de code
    initKeyboardShortcuts();		// Surcharge du CTRL+S
    initTextareaIndentation();		// Gestion du TAB dans les textarea
    initPythonSyntaxHighlighting();	// Coloration syntaxique des textarea de code python
	initTextareaAutoSize();			// Redimensionnement textarea

    restoreScrollPosition();		// Gestion du scroll
	
	restoreAdminSidebar();			// Remet la sidebar dans l'état précédent

	// Nettoyage du hash après usage
    if (location.hash) {
       setTimeout(() => {
           history.replaceState(
                null,
                "",
                location.pathname + location.search
            );
        }, 50);
	}
	
    initReportFilesLock();			// Déblocage des fichiers pour les rapports d'équipe
	initAdminBarOffset();			// Décalage automatique du corps/footer si admin-bar

});



/* ============================================================
   INITIALISATIONS
============================================================ */

function initAdminBarOffset() {
    const adminBar = document.getElementById("admin-bar");
    if (!adminBar) return;

    function updateAdminOffset() {
        const width = adminBar.offsetWidth;

        document.documentElement.style.setProperty(
            "--admin-offset",
            width + "px"
        );
    }

    // initialisation
    updateAdminOffset();

    // observe changement de largeur
    const observer = new ResizeObserver(updateAdminOffset);
    observer.observe(adminBar);
}

function initTextareaAutoSize() {
	document.querySelectorAll('textarea.code-input').forEach(textarea => {
        autoResizeTextarea(textarea);
    });
}

// Interception du submit avec traitement des données postées
function initMainFormSubmit() {
    const form = document.getElementById("mainform");
    if (!form) return;

    form.addEventListener("submit", handleFormSubmit);
}

// Fonction permettant d'afficher un bouton copier dans les zones de code
function initCopyButtons() {
    // --- Icônes SVG ---
	const copyIcon = `
	  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
		width="14" height="14" fill="none" stroke="currentColor"
		stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" class="icon-copy">
		<rect x="9" y="9" width="12" height="12" rx="2" ry="2"></rect>
		<path d="M5 15H4a2 2 0 0 1-2-2V4
				 a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
	  </svg>`;

	const checkIcon = `
	  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
		width="14" height="14" fill="none" stroke="currentColor"
		stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" class="icon-check">
		<path d="M20 6L9 17l-5-5"/>
	  </svg>`;


	document.querySelectorAll('pre > code[class*="language-"]:not(.code-editor code)').forEach(code => {
		const pre = code.parentElement;
		
		// Ne pas dupliquer le bouton si déjà présent
		if (pre.querySelector('.copy-btn')) return;

		pre.classList.add('code-container');

		// Création du bouton
		const btn = document.createElement('div');
		btn.className = 'copy-btn';
		btn.innerHTML = copyIcon + `<span>Copier le code</span>`;

		pre.appendChild(btn);

		// Gestion du clic
		btn.addEventListener('click', () => {
			const code = pre.querySelector('code');
			if (!code) return;
			navigator.clipboard.writeText(code.innerText).then(() => {
				btn.innerHTML = checkIcon + `<span>Copié</span>`;
				setTimeout(() => btn.innerHTML = copyIcon + `<span>Copier le code</span>`, 3000);
			});
		});
		
	});
}

function initKeyboardShortcuts() {

    document.addEventListener("keydown", handleCtrlSave);

    document.addEventListener("keydown", (e) => {

        // 🔹 1. Gestion modale (PRIORITAIRE)
        const modal = document.getElementById("unsavedModal");

        if (modal && modal.style.display === "flex") {

            if (e.key === "Escape") {
                e.preventDefault();

                const cancelBtn = document.getElementById("cancelLeave");
                if (cancelBtn) cancelBtn.click();

                return; // ⚠️ on stoppe ici → évite conflits
            }
        }

        // 🔹 2. Console admin (comportement existant)
        if (e.ctrlKey && e.key === "²") {

            const adminBar = document.getElementById("admin-bar");

            adminBar.classList.toggle("open");

            localStorage.setItem(
                "adminOpen",
                adminBar.classList.contains("open") ? "1" : "0"
            );
        }

    });
}

function initTextareaIndentation() {
    document.addEventListener("keydown", handleTextareaTab);
}

function initPythonSyntaxHighlighting() {
    document
        .querySelectorAll(".code-editor textarea.code-input")
        .forEach(textarea => {

            const code = textarea
                .closest(".code-editor")
                .querySelector("code");

            // initialisation
            code.textContent = textarea.value;
            Prism.highlightElement(code);

            textarea.addEventListener("input", () => {
                code.textContent = textarea.value;
                Prism.highlightElement(code);
            });
        });
}

function initReportFilesLock() {
    const report = document.getElementById('te_report');
    const console = document.getElementById('file_console_team');

    if (!report || !console) return;

    const controls = console.querySelectorAll(
        'input, button, textarea, select'
    );

    const toggleConsole = () => {
        const hasText = report.value.trim().length > 0;

        console.classList.toggle('is-disabled', !hasText);

        controls.forEach(ctrl => {
            if ('disabled' in ctrl) {
                ctrl.disabled = !hasText;
            }

            if (!hasText && ctrl.type === 'file') {
                ctrl.value = '';
            }
        });
    };

    report.addEventListener('input', toggleConsole);
    toggleConsole();
}



/* ============================================================
   HANDLERS
============================================================ */

function handleFormSubmit() {
    // Encodage / obfuscation
    encodeFormDataObf();

    // Insertion du scroll courant
    insertScrollIntoForm(this);
}

function handleCtrlSave(event) {
    const isSaveShortcut =
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "s";

    if (!isSaveShortcut) return;

    const saveBtn = document.getElementById("save_button");
    if (!saveBtn || saveBtn.disabled) return;

    event.preventDefault();
    triggerSaveWithFeedback(saveBtn);
}

function handleTextareaTab(event) {
    const ta = event.target;

    if (ta.tagName !== "TEXTAREA" || event.key !== "Tab") return;

    event.preventDefault();

	freeSave();

    const indent = getIndent(ta);
    const { selectionStart: start, selectionEnd: end, value } = ta;

    // --- Cas simple : une seule ligne
    if (start === end || !value.slice(start, end).includes("\n")) {
        handleSingleLineIndent(ta, start, end, indent, event.shiftKey);
        return;
    }

    // --- Cas bloc multi-lignes
    handleBlockIndent(ta, start, end, indent, event.shiftKey);
}


/* ============================================================
   LOGIQUE MÉTIER
============================================================ */

function insertScrollIntoForm(form) {
    const scrollY = window.scrollY || document.documentElement.scrollTop;

    let scrollField = form.querySelector("input[name='scroll']");
    if (!scrollField) {
        scrollField = document.createElement("input");
        scrollField.type = "hidden";
        scrollField.name = "scroll";
        form.appendChild(scrollField);
    }
    scrollField.value = scrollY;
}

function restoreScrollPosition() {
    const posY = window.APP_CONFIG?.scrollPOST;

    if (typeof posY !== "number") return;

	console.log("On applique le scrolling");
    window.scrollTo({
        top: posY,
        left: 0,
        behavior: "smooth"
    });
}


/* ============================================================
   INDENTATION TEXTAREA
============================================================ */

function getIndent(textarea) {
    return textarea.classList.contains("language-python")
        ? "    "
        : "\t";
}

function handleSingleLineIndent(ta, start, end, indent, isShift) {
    const value = ta.value;

    if (!isShift) {
        ta.value = value.slice(0, start) + indent + value.slice(end);
        ta.selectionStart = ta.selectionEnd = start + indent.length;
    } else if (value.slice(start - indent.length, start) === indent) {
        ta.value = value.slice(0, start - indent.length) + value.slice(start);
        ta.selectionStart = ta.selectionEnd = start - indent.length;
    }
}

function handleBlockIndent(ta, start, end, indent, isShift) {
    const value = ta.value;

    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const lineEnd = value.indexOf("\n", end);
    const endIndex = lineEnd === -1 ? value.length : lineEnd;

    const lines = value.slice(lineStart, endIndex).split("\n");

    const modifiedLines = lines.map(line => {
        if (!isShift) return indent + line;

        if (line.startsWith(indent)) {
            return line.slice(indent.length);
        }
        if (indent === "\t") {
            return line.replace(/^ {1,4}/, "");
        }
        return line;
    });

    const newBlock = modifiedLines.join("\n");

    ta.value =
        value.slice(0, lineStart) +
        newBlock +
        value.slice(endIndex);

    ta.selectionStart = lineStart;
    ta.selectionEnd = lineStart + newBlock.length;
}



/* ============================================================
   ADMIN SIDEBAR REOUVERTURE
============================================================ */

function restoreAdminSidebar() {
	const savedPanel = localStorage.getItem("adminPanel");
	const savedOpen  = localStorage.getItem("adminOpen");

	if(savedOpen === "1" && savedPanel){

		const btn = document.querySelector(
			`.admin-buttons button[data-panel="${savedPanel}"]`
		);

		const panel = document.getElementById("panel-"+savedPanel);

		if(btn && panel){

			btn.classList.add("active");
			panel.classList.add("active");
			adminBar.classList.add("open");

		}
	}
}


/* ============================================================
   VERIFICATION ETAT DE SAUVEGARDE / NAVIGATION
============================================================ */

let allowUnload = false;

function hasUnsavedChanges() {
    const btn = document.getElementById("save_button");
    return btn && !btn.disabled;
}

// Prévention contre:
// - fermeture onglet
// - refresh F5
// - changement d'url manuel
window.addEventListener("beforeunload", function (e) {

    if (allowUnload) return;

    if (!hasUnsavedChanges()) return;

    e.preventDefault();
    e.returnValue = "";
});

// Interception de la navigation
document.getElementById("nav_form").addEventListener("submit", function (e) {

    if (!hasUnsavedChanges()) return;

    e.preventDefault();

    const form = this;
    const submitter = e.submitter;

    showUnsavedModal(function (choice) {

		if (choice === "save") {
			console.log("DEBUG: sauvegarder puis quitter");

			const mainform = document.getElementById("mainform");

			// 🔹 1. injecter save
			let saveInput = mainform.querySelector('input[name="save"]');
			if (!saveInput) {
				saveInput = document.createElement("input");
				saveInput.type = "hidden";
				saveInput.name = "save";
				mainform.appendChild(saveInput);
			}

			// 🔹 2. injecter la navigation (temporaire)
			let navInput = mainform.querySelector('input[name="pending_nav"]');
			if (!navInput) {
				navInput = document.createElement("input");
				navInput.type = "hidden";
				navInput.name = "pending_nav";
				mainform.appendChild(navInput);
			}
			navInput.value = submitter.value;

			console.log("DEBUG pending_nav =", submitter.value);

			// 🔹 3. submit
			allowUnload = true;
			mainform.requestSubmit();
			
		} else if (choice === "leave") {
			console.log("DEBUG: quitter sans sauvegarder");

            try {
				allowUnload = true;

				// créer un submit "propre"
				const input = document.createElement("input");
				input.type = "hidden";
				input.name = "nav";
				input.value = submitter.value;

				form.querySelectorAll('input[name="nav"]').forEach(el => el.remove());
				form.appendChild(input);

				form.submit();
			} catch (err) {
                console.error("Erreur requestSubmit:", err);
            }
        }

        if (choice === "cancel") return;
    });
});

function showUnsavedModal(callback) {
    const modal = document.getElementById("unsavedModal");
    modal.style.display = "flex";

    document.getElementById("saveAndLeave").onclick = () => {
        modal.style.display = "none";
        callback("save");
    };

    document.getElementById("leaveWithoutSave").onclick = () => {
        modal.style.display = "none";
        callback("leave");
    };

    document.getElementById("cancelLeave").onclick = () => {
        modal.style.display = "none";
        callback("cancel");
    };
}