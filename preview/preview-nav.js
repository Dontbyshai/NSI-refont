/* =====================================================================
   preview-nav.js : navigation de l'APERÇU nsi.shai.biz uniquement.
   ---------------------------------------------------------------------
   NE FAIT PAS PARTIE de ce que le professeur installe.
   Le vrai site navigue via un formulaire POST caché (nav_form) traité
   en PHP. Ici il n'y a pas de serveur : on intercepte ces envois et on
   ouvre la page HTML copiée qui correspond. Aucun envoi n'est réalisé
   (pas de sauvegarde, pas de connexion réelle, pas de paramètres).
   ===================================================================== */
(function () {
	"use strict";

	// Pages copiées, relatives au dossier de la version (/ancien/ ou /nouveau/)
	var PAGES = {
		"menu.home": "pages/01-accueil.html",
		"menu.ressources": "pages/02-ressources.html",
		"menu.activities:normal": "pages/03-activites.html",
		"menu.activities:python": "pages/04-python.html",
		"menu.activities:projet": "pages/05-projets.html",
		"menu.wall": "pages/06-idees.html",
		"menu.account": "pages/07-compte.html",
		login: "pages-publiques/login.html",
		register: "pages-publiques/register.html"
	};
	// Chaque liste d'activités ouvre l'activité copiée de sa catégorie
	var ACTIVITY_OF_LIST = {
		"03-activites": "pages/08-activite-recursivite-E1.html",
		"04-python": "pages/09-activite-python-poo.html",
		"05-projets": "pages/10-projet-escape-game.html"
	};
	// ... et chaque activité revient à sa liste
	var LIST_OF_ACTIVITY = {
		"08-activite-recursivite-E1": "menu.activities:normal",
		"09-activite-python-poo": "menu.activities:python",
		"10-projet-escape-game": "menu.activities:projet"
	};

	var path = location.pathname;
	var base = path.replace(/(pages|pages-publiques)\/[^\/]*$/, "");
	var current = (path.match(/([^\/]+)\.html$/) || [])[1] || "";

	function go(rel) {
		document.documentElement.classList.add("nsi-loading");	// barre de chargement de la refonte (si présente)
		location.href = base + rel;
	}

	function toast(msg) {
		var t = document.getElementById("preview-toast");
		if (!t) {
			t = document.createElement("div");
			t.id = "preview-toast";
			t.setAttribute("role", "status");
			t.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647;" +
				"background:#1c1c1e;color:#fff;font:500 14px/1.4 -apple-system,system-ui,sans-serif;" +
				"padding:10px 16px;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:90vw;text-align:center;transition:opacity .3s";
			document.body.appendChild(t);
		}
		t.textContent = msg;
		t.style.opacity = "1";
		clearTimeout(t._h);
		t._h = setTimeout(function () { t.style.opacity = "0"; }, 2600);
	}

	// Décide quoi faire pour une valeur "nav" du site
	function route(value) {
		value = value || "";
		if (PAGES[value]) return go(PAGES[value]);
		if (value.indexOf("menu.activities") === 0) return go(PAGES["menu.activities:normal"]);
		if (value.indexOf("activity.open") === 0) {
			return go(ACTIVITY_OF_LIST[current] || PAGES["menu.activities:normal"]);
		}
		if (value.indexOf("activity.goto") === 0) {
			var chosen = document.querySelector("#menu_progression button.chosen");
			if (chosen && chosen.value === value) return;
			return toast("Aperçu : seule une étape de cette activité a été copiée.");
		}
		if (value === "activity.prev" || value === "activity.next") {
			return go(PAGES[LIST_OF_ACTIVITY[current] || "menu.activities:normal"]);
		}
		toast("Aperçu : cette action n'existe que sur le vrai site.");
	}

	function navValueOf(form, submitter) {
		if (submitter && submitter.name === "nav") return submitter.value;
		var hidden = form.querySelector('input[name="nav"], input[name="pending_nav"]');
		return hidden ? hidden.value : "";
	}

	// Un envoi de formulaire : on n'envoie jamais rien, on choisit une page
	function handle(form, submitter) {
		if (form.id === "nav_form") return route(navValueOf(form, submitter));
		if (form.id === "registerform") return go(PAGES.login);
		if (form.classList.contains("box")) return go(PAGES["menu.home"]); // connexion
		var pending = form.querySelector('input[name="pending_nav"]');
		if (pending && pending.value) return route(pending.value);
		toast("Aperçu : rien n'est enregistré (pas de serveur).");
	}

	// Phase de capture : passe avant les scripts du site
	window.addEventListener("submit", function (e) {
		e.preventDefault();
		e.stopImmediatePropagation();
		handle(e.target, e.submitter);
	}, true);

	// form.submit() ne déclenche pas l'événement "submit" : on le remplace aussi
	HTMLFormElement.prototype.submit = function () { handle(this, null); };

	// Liens vers le PHP du vrai site
	document.addEventListener("click", function (e) {
		var a = e.target.closest && e.target.closest("a[href]");
		if (!a) return;
		var href = a.getAttribute("href");
		var map = { "/logout.php": PAGES.login, "/login.php": PAGES.login, "/register.php": PAGES.register, "/index.php": PAGES["menu.home"] };
		if (map[href]) { e.preventDefault(); go(map[href]); }
	}, true);

	// Petit badge "Aperçu" pour revenir au choix de version
	document.addEventListener("DOMContentLoaded", function () {
		var b = document.createElement("a");
		b.href = "/";
		b.id = "preview-badge";
		b.textContent = "Aperçu · changer de version";
		b.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:2147483646;background:rgba(28,28,30,.82);color:#fff;" +
			"font:500 12px/1 -apple-system,system-ui,sans-serif;padding:8px 12px;border-radius:999px;text-decoration:none;" +
			"-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)";
		document.body.appendChild(b);
	});
})();
