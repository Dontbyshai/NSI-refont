/* ============================================================================
   ALKHWARIZMIQUE (NSI) — REFONTE v2 · refonte-v2.js (facultatif)
   ----------------------------------------------------------------------------
   Ajoute : bouton mode clair / mode sombre (mémorisé), menu latéral
   rétractable sur ordinateur (mémorisé), infobulles du menu replié, et le
   bloc « Ma progression » sur la page d'accueil.
   Ne modifie aucun formulaire, aucun envoi, aucune fonction du site.
   Installation : coller ce fichier à la fin de js/app-events.js
   (ou l'ajouter avec <script src="js/refonte-v2.js" defer></script>).
   ========================================================================== */
(function () {
	"use strict";
	if (window.__nsiRefonteV2) return;
	window.__nsiRefonteV2 = true;

	var root = document.documentElement;
	var store = {
		get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
		set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
	};

	/* ---------- Préférences appliquées tout de suite (évite un flash) ---------- */
	var savedTheme = store.get("nsi-v2-theme");
	if (savedTheme === "dark" || savedTheme === "light") root.setAttribute("data-theme", savedTheme);
	if (store.get("nsi-v2-nav") === "collapsed") root.setAttribute("data-nsi-nav", "collapsed");

	function systemDark() {
		return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
	}
	function currentTheme() {
		var t = root.getAttribute("data-theme");
		if (t === "dark" || t === "light") return t;
		return systemDark() ? "dark" : "light";
	}
	function refreshThemeButtons() {
		var dark = currentTheme() === "dark";
		var list = document.querySelectorAll(".nsi-theme-btn");
		for (var i = 0; i < list.length; i++) {
			var b = list[i];
			var label = b.querySelector(".nsi-label");
			if (label) label.textContent = dark ? "Mode clair" : "Mode sombre";
			b.setAttribute("aria-label", dark ? "Passer en mode clair" : "Passer en mode sombre");
			b.setAttribute("title", dark ? "Mode clair" : "Mode sombre");
			b.setAttribute("data-nsi-tip", dark ? "Mode clair" : "Mode sombre");
		}
	}
	function toggleTheme() {
		var next = currentTheme() === "dark" ? "light" : "dark";
		root.setAttribute("data-theme", next);
		store.set("nsi-v2-theme", next);
		refreshThemeButtons();
	}
	function themeButton(extraClass) {
		var b = document.createElement("button");
		b.type = "button";
		b.className = "nsi-theme-btn" + (extraClass ? " " + extraClass : "");
		b.innerHTML = '<span class="nsi-ico" aria-hidden="true"></span><span class="nsi-label"></span>';
		b.addEventListener("click", function (e) { e.preventDefault(); toggleTheme(); });
		return b;
	}

	/* ---------- Menu rétractable ---------- */
	function collapsed() { return root.getAttribute("data-nsi-nav") === "collapsed"; }
	function refreshCollapse(btn) {
		var c = collapsed();
		btn.setAttribute("aria-expanded", c ? "false" : "true");
		btn.setAttribute("aria-label", c ? "Déplier le menu" : "Replier le menu");
		btn.setAttribute("title", c ? "Déplier le menu" : "Replier le menu");
		btn.setAttribute("data-nsi-tip", c ? "Déplier le menu" : "Replier le menu");
	}

	var LABELS = {
		"menu.home": "Accueil",
		"menu.ressources": "Ressources",
		"menu.activities:normal": "Activités",
		"menu.activities:python": "Python",
		"menu.activities:projet": "Projets",
		"menu.wall": "Idées",
		"menu.account": "Mon compte"
	};

	function setupSidebar() {
		var nav = document.querySelector("nav#headernav");
		if (!nav) return false;

		// Ligne de marque : logo + bouton replier
		var img = nav.querySelector(":scope > img");
		if (img && !nav.querySelector(".nsi-brand-row")) {
			var row = document.createElement("div");
			row.className = "nsi-brand-row";
			nav.insertBefore(row, img);
			row.appendChild(img);
			var cb = document.createElement("button");
			cb.type = "button";
			cb.className = "nsi-icon-btn nsi-collapse-btn";
			cb.addEventListener("click", function (e) {
				e.preventDefault();
				if (collapsed()) root.removeAttribute("data-nsi-nav");
				else root.setAttribute("data-nsi-nav", "collapsed");
				store.set("nsi-v2-nav", collapsed() ? "collapsed" : "open");
				refreshCollapse(cb);
			});
			refreshCollapse(cb);
			row.appendChild(cb);
		}

		// Bouton de thème au-dessus du bloc compte
		var shortmenu = nav.querySelector(":scope > ul#shortmenu");
		if (shortmenu && !nav.querySelector(":scope > .nsi-theme-btn")) {
			nav.insertBefore(themeButton(""), shortmenu);
		}

		// Infobulles (affichées seulement quand le menu est replié)
		var tips = nav.querySelectorAll("button.menu_general_button, a#deconnexion");
		for (var i = 0; i < tips.length; i++) {
			var el = tips[i];
			var v = el.getAttribute("value");
			var tip = (v && LABELS[v]) || (el.id === "deconnexion" ? "Déconnexion" : (el.textContent || "").trim());
			if (el.id === "deconnexion") { tip = "Se déconnecter"; el.setAttribute("title", tip); el.setAttribute("aria-label", tip); }
		if (tip) el.setAttribute("data-nsi-tip", tip);
			var li = el.parentElement;
			if (li && li.tagName === "LI") li.style.position = "relative";
		}
		return true;
	}

	/* ---------- Pied de menu : avatar à initiales + nom de l'élève ---------- */
	function readName() {
		var name = "";
		var hs = document.querySelectorAll("main h1, main h2, main h3");
		for (var i = 0; i < hs.length && !name; i++) {
			var m = clean(hs[i].textContent).match(/^Bienvenue,?\s+(.+)$/i);
			if (m) name = m[1];
		}
		if (!name) {
			var t = document.querySelector("#informations p.titre");
			if (t) name = clean(t.textContent);
		}
		name = name.replace(/[!.]+$/, "").trim();
		if (name && name.length <= 60) store.set("nsi-v2-name", name);
		else name = store.get("nsi-v2-name") || "";
		return name;
	}
	function initials(name) {
		var parts = name.split(/\s+/).filter(Boolean);
		if (!parts.length) return "";
		var a = parts[0].charAt(0);
		var b = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";
		return (a + b).toLocaleUpperCase("fr");
	}
	function setupAccount() {
		var name = readName();
		var btns = document.querySelectorAll("ul#shortmenu button[value='menu.account']");
		for (var i = 0; i < btns.length; i++) {
			var b = btns[i];
			if (b.querySelector(".nsi-acct-text")) continue;
			var img = b.querySelector("img.avatar");
			var custom = img && !/avatar\.png(\?|$)/.test(img.getAttribute("src") || "");
			if (name && !custom) {
				var ini = document.createElement("span");
				ini.className = "nsi-acct-initials";
				ini.setAttribute("aria-hidden", "true");
				ini.textContent = initials(name);
				b.appendChild(ini);
				b.classList.add("nsi-has-initials");
			}
			var txt = document.createElement("span");
			txt.className = "nsi-acct-text";
			var n1 = document.createElement("span");
			n1.className = "nsi-acct-name";
			n1.textContent = name || "Mon compte";
			txt.appendChild(n1);
			if (name) {
				var n2 = document.createElement("span");
				n2.className = "nsi-acct-sub";
				n2.textContent = "Mon compte";
				txt.appendChild(n2);
			}
			b.appendChild(txt);
			b.classList.add("nsi-has-text");
			if (name) b.setAttribute("data-nsi-tip", name + " · Mon compte");
		}
		var outs = document.querySelectorAll("a#deconnexion");
		for (var j = 0; j < outs.length; j++) {
			outs[j].setAttribute("title", "Se déconnecter");
			outs[j].setAttribute("aria-label", "Se déconnecter");
		}
	}

	function setupMobileAndPublic(hasSidebar) {
		if (!hasSidebar) {
			// Pages de connexion / inscription : bouton discret en haut à droite
			var f = themeButton("nsi-icon-btn nsi-theme-float");
			document.body.appendChild(f);
			return;
		}
		var burger = document.querySelector("section#hamburger");
		var openBtn = document.getElementById("openBtn");
		// Tiroir mobile : bouton de thème au-dessus du bloc compte, comme sur ordinateur
		var drawer = document.querySelector("nav#sidenav");
		var dShort = drawer && drawer.querySelector(":scope > ul#shortmenu");
		if (dShort && !drawer.querySelector(".nsi-drawer-theme")) {
			drawer.insertBefore(themeButton("nsi-drawer-theme"), dShort);
		}
		if (burger && openBtn && !burger.querySelector(".nsi-mobile-theme")) {
			var m = themeButton("nsi-mobile-theme");
			burger.insertBefore(m, openBtn);
		}
	}

	/* ---------- Accueil : Ma progression ---------- */
	var CATS = [
		["menu.activities:normal", "Activités"],
		["menu.activities:python", "Python"],
		["menu.activities:projet", "Projets"]
	];
	function clean(s) { return String(s).replace(/\s+/g, " ").trim(); }
	function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

	function currentList() {
		var chosen = document.querySelector("nav#headernav > ul:not(#shortmenu) > li.chosen > button.menu_general_button");
		return chosen ? chosen.getAttribute("value") || "" : "";
	}

	function saveList() {
		var btns = document.querySelectorAll("div.Act > button.activite");
		var cat = currentList();
		if (!btns.length || cat.indexOf("menu.activities") !== 0) return;
		var items = [];
		for (var i = 0; i < btns.length; i++) {
			var b = btns[i], p = b.getAttribute("percent");
			var n = (p === null || p === "") ? null : parseFloat(p);
			items.push({
				l: clean(b.textContent),
				p: (n === null || isNaN(n)) ? null : Math.round(Math.min(100, Math.max(0, n))),
				o: !(b.disabled || b.classList.contains("locked"))
			});
		}
		store.set("nsi-v2-progress:" + cat, JSON.stringify({ t: Date.now(), items: items }));
	}

	function buildProgress() {
		var main = document.querySelector("section#corps > main");
		if (!main || currentList() !== "menu.home" || main.querySelector(".nsi-progress")) return;
		var data = [], all = [], last = 0;
		for (var i = 0; i < CATS.length; i++) {
			var d = null;
			try { d = JSON.parse(store.get("nsi-v2-progress:" + CATS[i][0]) || "null"); } catch (e) { d = null; }
			var open = d ? d.items.filter(function (x) { return x.o && x.p !== null; }) : [];
			var avg = open.length ? Math.round(open.reduce(function (s, x) { return s + x.p; }, 0) / open.length) : null;
			var locked = d ? d.items.filter(function (x) { return !x.o; }).length : 0;
			data.push({ name: CATS[i][1], seen: !!d, avg: avg, open: open.length, locked: locked });
			open.forEach(function (x) { all.push({ l: x.l, p: x.p, c: CATS[i][1] }); });
			if (d && d.t > last) last = d.t;
		}

		var sec = document.createElement("section");
		sec.className = "nsi-progress";
		sec.setAttribute("aria-label", "Ma progression");

		if (!all.length) {
			var seenAny = data.some(function (x) { return x.seen; });
			sec.innerHTML = "<div class='nsi-card nsi-empty'><div class='nsi-card-head'>Ma progression</div><p>" +
				(seenAny ? "Aucune activité ouverte pour le moment." :
				"Ouvrez une fois les pages Activités, Python et Projets : votre progression s'affichera ici.") +
				"</p></div>";
		} else {
			var tot = Math.round(all.reduce(function (s, x) { return s + x.p; }, 0) / all.length);
			var fini = all.filter(function (x) { return x.p >= 100; }).length;
			var encours = all.filter(function (x) { return x.p > 0 && x.p < 100; }).length;
			var pasCommence = all.filter(function (x) { return x.p === 0; }).length;
			var rows = data.map(function (x) {
				var right = x.avg === null ? "<b><i>" + (x.seen ? "aucune ouverte" : "pas encore vu") + "</i></b>" : "<b>" + x.avg + " %</b>";
				return "<div class='nsi-row'><span>" + esc(x.name) + "</span><div class='nsi-bar" + (x.avg >= 100 ? " done" : "") +
					"'><span style='width:" + (x.avg || 0) + "%'></span></div>" + right + "</div>";
			}).join("");
			var todo = all.filter(function (x) { return x.p < 100; }).sort(function (a, b) { return b.p - a.p; }).slice(0, 4);
			var list = todo.length ? todo.map(function (x) {
				return "<div class='nsi-item'><span class='nsi-name'>" + esc(x.l) + "<small>" + esc(x.c) + "</small></span>" +
					"<div class='nsi-bar'><span style='width:" + x.p + "%'></span></div><b>" + x.p + " %</b></div>";
			}).join("") : "<p class='nsi-note'>Toutes les activités ouvertes sont terminées.</p>";
			var dt = new Date(last);
			var pad = function (n) { return ("0" + n).slice(-2); };
			var when = pad(dt.getDate()) + "/" + pad(dt.getMonth() + 1) + " à " + pad(dt.getHours()) + " h " + pad(dt.getMinutes());

			sec.innerHTML =
				"<div class='nsi-card nsi-hero'>" +
					"<div class='nsi-card-head'>Progression globale</div>" +
					"<div class='nsi-hero-row'><div><div class='nsi-big'>" + tot + "<small>%</small></div>" +
					"<div class='nsi-sub'>" + fini + " activité" + (fini > 1 ? "s" : "") + " terminée" + (fini > 1 ? "s" : "") + " sur " + all.length + " ouverte" + (all.length > 1 ? "s" : "") + "</div></div>" +
					"<div class='nsi-stats'>" +
						"<div class='nsi-stat'><b>" + encours + "</b><span>en cours</span></div>" +
						"<div class='nsi-stat'><b>" + pasCommence + "</b><span>à commencer</span></div>" +
					"</div></div>" +
					"<div class='nsi-bar" + (tot >= 100 ? " done" : "") + "'><span style='width:" + tot + "%'></span></div>" +
				"</div>" +
				"<div class='nsi-card'><h4>Par rubrique</h4>" + rows + "<p class='nsi-note'>Mis à jour le " + when + ", lors de votre dernière visite des listes.</p></div>" +
				"<div class='nsi-card nsi-wide'><h4>À reprendre</h4>" + list + "</div>";
		}
		var h3 = main.querySelector(":scope > h3");
		var anchor = h3 || main.querySelector(":scope > h2");
		if (anchor && anchor.nextSibling) main.insertBefore(sec, anchor.nextSibling);
		else if (anchor) main.appendChild(sec);
		else main.insertBefore(sec, main.firstChild);
	}

	function init() {
		var hasSidebar = setupSidebar();
		setupMobileAndPublic(hasSidebar);
		setupAccount();
		refreshThemeButtons();
		saveList();
		buildProgress();
	}
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
	else init();
})();
