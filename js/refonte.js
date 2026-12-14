/* =====================================================================
   refonte.js : petites améliorations d'affichage pour le site NSI
   (thème clair/sombre, dossier "Activités" dans le menu, étapes
   numérotées des activités, bloc "Ma progression" sur l'accueil).

   - Facultatif : sans ce fichier, le site marche et reste propre.
   - Ne touche à aucun formulaire, ni au formulaire caché nav_form,
     ni aux boutons de navigation (on ne lit que leur texte et leurs
     attributs ; on ajoute seulement des attributs d'affichage).
   - À charger dans le <head> SANS defer, pour éviter un flash
     de couleur au changement de thème :
       <script src="/js/refonte.js"><\/script>
   ===================================================================== */
(function () {
	"use strict";
	var root = document.documentElement;
	var store = {
		get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
		set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
	};

	/* ---------- 1. Thème : appliqué tout de suite ---------- */
	var saved = store.get("nsi-theme");
	if (saved === "dark" || saved === "light") root.setAttribute("data-theme", saved);

	function currentTheme() {
		var t = root.getAttribute("data-theme");
		if (t) return t;
		return (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
	}
	function makeToggle() {
		var b = document.createElement("button");
		b.type = "button";
		b.className = "nsi-theme-toggle";
		function label() {
			var dark = currentTheme() === "dark";
			b.textContent = dark ? "Mode clair" : "Mode sombre";
			b.setAttribute("aria-label", dark ? "Passer en mode clair" : "Passer en mode sombre");
			b.title = b.getAttribute("aria-label");
		}
		label();
		b.addEventListener("click", function (ev) {
			ev.preventDefault();
			var next = currentTheme() === "dark" ? "light" : "dark";
			root.setAttribute("data-theme", next);
			store.set("nsi-theme", next);
			var all = document.querySelectorAll(".nsi-theme-toggle");
			for (var i = 0; i < all.length; i++) if (all[i]._nsiLabel) all[i]._nsiLabel();
		});
		b._nsiLabel = label;
		return b;
	}

	function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
	function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
	function navValue() {
		var b = document.querySelector("nav#headernav li.chosen > button[value]");
		return b ? b.getAttribute("value") : "";
	}

	/* ---------- 2. Dossier "Activités" dans le menu ---------- */
	function folder(ul) {
		if (!ul) return;
		var lis = [], kids = ul.children;
		for (var i = 0; i < kids.length; i++) {
			var btn = kids[i].querySelector(":scope > button[value^='menu.activities']");
			if (btn) lis.push(kids[i]);
		}
		if (lis.length < 2) return;
		for (var j = 0; j < lis.length; j++) lis[j].classList.add("nsi-sub");
		var li = document.createElement("li");
		li.className = "nsi-folder";
		var b = document.createElement("button");
		b.type = "button";
		b.className = "nsi-folder-btn";
		b.textContent = "Activités";
		li.appendChild(b);
		ul.insertBefore(li, lis[0]);
		function apply(closed) {
			ul.classList.toggle("nsi-closed", closed);
			b.setAttribute("aria-expanded", closed ? "false" : "true");
		}
		apply(store.get("nsi-folder") === "closed");
		b.addEventListener("click", function (ev) {
			ev.preventDefault();
			var closed = !ul.classList.contains("nsi-closed");
			apply(closed);
			store.set("nsi-folder", closed ? "closed" : "open");
		});
	}

	/* ---------- 3. Étapes numérotées d'une activité ---------- */
	function steps(menu) {
		var btns = menu.querySelectorAll("button.progress");
		if (!btns.length) return;
		var prefix = "", done = 0, chosen = null;
		for (var i = 0; i < btns.length; i++) {
			var b = btns[i], t = txt(b), label = t, m;
			if ((m = t.match(/^(.*?\D)\s*:?\s*(\d+)$/)) && !/^E\d+$/i.test(t)) {
				prefix = m[1].replace(/[\s:]+$/, "");
				label = prefix + " " + m[2];
			} else if (/^\d+$/.test(t)) {
				label = (prefix ? prefix + " " : "Étape ") + t;
			} else if ((m = t.match(/^E(\d+)$/i))) {
				label = "Exercice " + m[1];
			} else if (t === "B") {
				label = "Bilan";
			}
			if (label !== t) b.setAttribute("data-label", label);
			if (!b.title) b.title = label;
			if (b.classList.contains("done")) done++;
			if (b.classList.contains("chosen")) chosen = b;
		}
		var title = document.querySelector("#console_title p");
		var name = title ? txt(title) : "";
		var pct = Math.round(done * 100 / btns.length);
		var head = document.createElement("header");
		head.className = "nsi-steps-head";
		head.innerHTML = "<small>Activité</small><b>" + esc(name || "Étapes") + "</b>" +
			"<div class='nsi-bar'><span style='width:" + pct + "%'></span></div>" +
			"<span class='nsi-count'>" + done + " / " + btns.length + " étapes faites</span>";
		menu.insertBefore(head, menu.firstChild);
		menu.classList.add("nsi-has-head");
		if (chosen) {
			// Fait défiler le panneau (pas la page) jusqu'à l'étape en cours
			if (menu.scrollHeight > menu.clientHeight + 4) menu.scrollTop = Math.max(0, chosen.offsetTop - menu.clientHeight / 3);
			if (menu.scrollWidth > menu.clientWidth + 4) menu.scrollLeft = Math.max(0, chosen.offsetLeft - 40);
		}
	}

	/* ---------- 4. Progression : lecture des pages de listes ---------- */
	var CATS = [["menu.activities:normal", "Cours NSI"], ["menu.activities:python", "Python"], ["menu.activities:projet", "Projets"]];
	function saveList() {
		var btns = document.querySelectorAll("div.Act > button.activite");
		var cat = navValue();
		if (!btns.length || cat.indexOf("menu.activities") !== 0) return;
		var items = [];
		for (var i = 0; i < btns.length; i++) {
			var b = btns[i], p = b.getAttribute("percent");
			var n = (p === null || p === "") ? null : parseInt(p, 10);
			items.push({ l: txt(b), p: isNaN(n) ? null : n, o: !(b.disabled || b.classList.contains("locked")) });
		}
		store.set("nsi-progress:" + cat, JSON.stringify({ t: Date.now(), items: items }));
	}

	function accueil(main) {
		var data = [], all = [], last = 0;
		for (var i = 0; i < CATS.length; i++) {
			var raw = store.get("nsi-progress:" + CATS[i][0]), d = null;
			try { d = raw ? JSON.parse(raw) : null; } catch (e) { d = null; }
			var open = d ? d.items.filter(function (x) { return x.o && x.p !== null; }) : [];
			var avg = open.length ? Math.round(open.reduce(function (s, x) { return s + Math.min(100, Math.max(0, x.p)); }, 0) / open.length) : null;
			data.push({ name: CATS[i][1], has: !!d, avg: avg, open: open });
			open.forEach(function (x) { all.push({ l: x.l, p: x.p, c: CATS[i][1] }); });
			if (d && d.t > last) last = d.t;
		}
		var sec = document.createElement("section");
		sec.className = "nsi-progress";
		sec.setAttribute("aria-label", "Ma progression");
		if (!all.length) {
			sec.innerHTML = "<div class='nsi-card nsi-empty'><div class='nsi-label'>Ma progression</div>" +
				"<p>Ouvre une fois les pages <b>Activités</b>, <b>Python</b> et <b>Projets</b> : ta progression s'affichera ici automatiquement.</p></div>";
		} else {
			var tot = Math.round(all.reduce(function (s, x) { return s + Math.min(100, Math.max(0, x.p)); }, 0) / all.length);
			var fini = all.filter(function (x) { return x.p >= 100; }).length;
			var encours = all.filter(function (x) { return x.p > 0 && x.p < 100; });
			var reste = all.filter(function (x) { return x.p < 100; }).sort(function (a, b) { return b.p - a.p; }).slice(0, 4);
			var ticks = ""; for (var k = 0; k <= 100; k += 10) ticks += "<span>" + k + "</span>";
			var rows = data.map(function (d) {
				return "<div class='nsi-skill'><span>" + esc(d.name) + "</span><div class='nsi-bar'><span style='width:" + (d.avg || 0) + "%'></span></div><b>" +
					(d.avg === null ? "<i>pas encore vu</i>" : d.avg + " %") + "</b></div>";
			}).join("");
			var list = reste.length ? reste.map(function (x) {
				return "<div class='nsi-item'><span>" + esc(x.l) + "<small>" + esc(x.c) + "</small></span><div class='nsi-bar'><span style='width:" + x.p + "%'></span></div><b>" + x.p + " %</b></div>";
			}).join("") : "<p class='nsi-note'>Tout est terminé dans les activités ouvertes. Bravo !</p>";
			var dt = new Date(last), when = ("0" + dt.getDate()).slice(-2) + "/" + ("0" + (dt.getMonth() + 1)).slice(-2) + " à " + dt.getHours() + "h" + ("0" + dt.getMinutes()).slice(-2);
			sec.innerHTML =
				"<div class='nsi-card nsi-hero'><div class='nsi-row'><div><div class='nsi-label'>Progression globale</div>" +
				"<div class='nsi-big'>" + tot + "<small>%</small></div><div class='nsi-sub'>" + fini + " activité" + (fini > 1 ? "s" : "") + " terminée" + (fini > 1 ? "s" : "") + " sur " + all.length + " ouverte" + (all.length > 1 ? "s" : "") + "</div></div>" +
				"<div class='nsi-right'><div class='nsi-label'>En cours</div><div class='nsi-value'>" + encours.length + "</div><div class='nsi-sub'>commencée" + (encours.length > 1 ? "s" : "") + "</div></div></div>" +
				"<div class='nsi-ruler'><div class='nsi-fill' style='width:" + tot + "%'></div></div><div class='nsi-ticks'>" + ticks + "</div></div>" +
				"<div class='nsi-card'><h4>Par rubrique</h4>" + rows + "<p class='nsi-note'>Mis à jour le " + when + ", à ta dernière visite des listes.</p></div>" +
				"<div class='nsi-card nsi-wide'><h4>À reprendre</h4>" + list + "</div>";
		}
		var after = main.querySelector(":scope > h3") || main.querySelector(":scope > h2");
		if (after && after.nextSibling) main.insertBefore(sec, after.nextSibling); else main.insertBefore(sec, main.firstChild);
	}

	/* ---------- Lancement ---------- */
	function init() {
		try {
			var menu = document.getElementById("menu_progression");
			if (menu) document.body.classList.add("nsi-activite");
			folder(document.querySelector("nav#headernav > ul:not(#shortmenu)"));
			folder(document.querySelector("nav#sidenav > ul:not(#shortmenu)"));
			var head = document.getElementById("headernav"), side = document.getElementById("sidenav");
			if (head) head.appendChild(makeToggle());
			if (side) side.appendChild(makeToggle());
			if (!head && !side) document.body.appendChild(makeToggle());
			if (menu) steps(menu);
			saveList();
			var main = document.querySelector("main");
			if (main && navValue() === "menu.home") accueil(main);
		} catch (e) {
			if (window.console) console.warn("refonte.js :", e);
		}
	}
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
	else init();
})();
