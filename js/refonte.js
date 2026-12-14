/* =====================================================================
   refonte.js : petites améliorations d'affichage pour le site NSI
   (thème clair/sombre, dossier "Activités" dans le menu, étapes
   numérotées des activités, bloc "Ma progression" sur l'accueil,
   indicateur de chargement, confettis, fond animé "terminal",
   barre d'état, raccourcis clavier et fenêtre "mes commentaires").

   - Facultatif : sans ce fichier, le site marche et reste propre.
   - Ne touche à aucun formulaire, ni au formulaire caché nav_form,
     ni aux boutons de navigation (on ne lit que leur texte et leurs
     attributs ; on ajoute seulement des attributs d'affichage).
   - À charger dans le <head> SANS defer, pour éviter un flash
     de couleur au changement de thème :
       <script src="/js/refonte.js"></script>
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

	/* ---------- 5. Barre de chargement pendant un changement de page ----------
	   On observe les envois de formulaires sans jamais les modifier. Si le
	   site annule l'envoi (fenêtre "modifications non enregistrées"), on
	   n'affiche rien. */
	function loader() {
		var bar = document.createElement("div");
		bar.className = "nsi-loader";
		bar.setAttribute("aria-hidden", "true");
		document.body.appendChild(bar);
		// Petite roue en caractères | / - \ qui tourne tant que html.nsi-loading est là
		var frames = ["|", "/", "-", "\\"], f = 0, spin = 0;
		function draw() { bar.textContent = "[" + frames[f++ % 4] + "] chargement"; }
		draw();
		new MutationObserver(function () {
			var on = root.classList.contains("nsi-loading");
			if (on && !spin) spin = setInterval(draw, 110);
			if (!on && spin) { clearInterval(spin); spin = 0; }
		}).observe(root, { attributes: true, attributeFilter: ["class"] });
		var pending = null, timer = 0;
		function stop() {
			root.classList.remove("nsi-loading");
			if (pending) pending.classList.remove("nsi-pending");
			pending = null;
			clearTimeout(timer);
		}
		document.addEventListener("submit", function (e) {
			setTimeout(function () {
				var modal = document.getElementById("unsavedModal");
				if (e.defaultPrevented || (modal && getComputedStyle(modal).display !== "none")) return;
				root.classList.add("nsi-loading");
				pending = e.submitter || null;
				if (pending) pending.classList.add("nsi-pending");
				timer = setTimeout(stop, 10000);	// sécurité si la page ne change pas
			}, 0);
		});
		window.addEventListener("pageshow", stop);	// retour arrière (cache du navigateur)
	}

	/* ---------- 6. Confettis pour les moments qui comptent ----------
	   - en ouvrant une activité déjà terminée (clic sur son badge à 100 %) ;
	   - la première fois qu'on voit toutes les étapes d'une activité faites.
	   Le clic change de page : on note l'envie de fêter et on la joue sur
	   la page suivante. Rien si l'appareil demande moins d'animations. */
	var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	function confetti(x, y) {
		if (calm) return;
		var cs = getComputedStyle(root);
		var ink = cs.getPropertyValue("--text").trim() || "#111", red = cs.getPropertyValue("--brand-red").trim() || "#c8102e";
		var mono = cs.getPropertyValue("--mono").trim() || "monospace";
		var glyphs = "01{}<>[]/*+=#;:$".split("");
		var cv = document.createElement("canvas"), dpr = window.devicePixelRatio || 1;
		cv.className = "nsi-confetti";
		cv.width = innerWidth * dpr;
		cv.height = innerHeight * dpr;
		document.body.appendChild(cv);
		var ctx = cv.getContext("2d"), parts = [];
		ctx.scale(dpr, dpr);
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		for (var i = 0; i < 90; i++) {
			var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 6 + Math.random() * 7;
			parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (Math.random() - 0.5) * 0.6,
				vr: (Math.random() - 0.5) * 0.12, s: 12 + Math.random() * 10,
				g: glyphs[i % glyphs.length], c: i % 5 === 0 ? red : ink });
		}
		var t0 = performance.now(), life = 1700;
		(function frame(now) {
			var k = (now - t0) / life;
			ctx.clearRect(0, 0, innerWidth, innerHeight);
			if (k >= 1) { cv.remove(); return; }
			ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
			parts.forEach(function (q) {
				q.vy += 0.28; q.vx *= 0.985; q.x += q.vx; q.y += q.vy; q.r += q.vr;
				ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r);
				ctx.font = "600 " + Math.round(q.s) + "px " + mono;
				ctx.fillStyle = q.c; ctx.fillText(q.g, 0, 0);
				ctx.restore();
			});
			requestAnimationFrame(frame);
		})(t0);
	}
	function celebrations(menu) {
		document.addEventListener("click", function (e) {
			var b = e.target.closest && e.target.closest("div.Act > button.activite");
			if (b && !b.disabled && parseFloat(b.getAttribute("percent")) >= 100) {
				try { sessionStorage.setItem("nsi-celebrate", "1"); } catch (err) {}
			}
		});
		if (!menu) return;
		var btns = menu.querySelectorAll("button.progress"), done = menu.querySelectorAll("button.progress.done");
		var title = document.querySelector("#console_title p"), key = "nsi-done:" + (title ? txt(title) : "");
		var asked = false;
		try { asked = sessionStorage.getItem("nsi-celebrate") === "1"; sessionStorage.removeItem("nsi-celebrate"); } catch (err) {}
		var allDone = btns.length > 0 && done.length === btns.length;
		if (asked || (allDone && !store.get(key))) {
			if (allDone) store.set(key, "1");
			var main = document.querySelector("main"), r = main ? main.getBoundingClientRect() : { left: 0, width: innerWidth };
			setTimeout(function () { confetti(r.left + r.width / 2, innerHeight * 0.45); }, 350);
		}
	}

	/* ---------- 7. Fond animé : champ de caractères ASCII ----------
	Conçu pour ne presque rien coûter, même sur un PC faible :
	  - le champ de caractères (. , : ; - = + *) est dessiné UNE SEULE FOIS
	    sur une petite tuile qui se répète, puis déplacé case par case par
	    une animation CSS "par paliers" (environ 1 déplacement par seconde) :
	    aucun calcul en JavaScript, aucune image à redessiner ;
	  - la souris éclaire les caractères autour d'elle sur un petit canevas
	    (une centaine de cases au maximum, seulement quand la souris bouge) ;
	  - arrêt quand l'onglet est caché, quand la fenêtre perd le focus, et après
	    5 s sans souris ni clavier ni défilement (il repart au moindre geste) ;
	  - PC faible (2 cœurs ou moins, 2 Go ou moins) ou page lente à l'ouverture :
	    pas de déplacement, seulement la réaction à la souris ;
	  - si l'éclairage de la souris est lent, il est coupé : image fixe ;
	  - mouvements réduits (réglage de l'appareil) : une image fixe, rien d'autre.
	Rien n'est alloué à chaque image, et le rendu Retina n'est pas utilisé. */
	function background() {
		var CW = 16, CH = 26, TX = 32, TY = 32;			// case 16 × 26 px ; tuile de 32 × 32 cases
		var RAMP = " .,:;-=+*", GLYPHS = RAMP.length - 1, LEVELS = 6;
		var ALPHA = [0.035, 0.05, 0.065, 0.085, 0.11, 0.22];	// très pâle ; seul le centre du halo de la souris monte à 0,22
		var STEP_MS = 900, IDLE = 5000, RADIUS = 150;
		var weak = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
			(navigator.deviceMemory && navigator.deviceMemory <= 2);

		var layer = document.createElement("div");		// la tuile répétée, déplacée par CSS
		layer.className = "nsi-bg";
		layer.setAttribute("aria-hidden", "true");
		var fx = document.createElement("canvas");		// éclairage autour de la souris
		fx.className = "nsi-bg-fx";
		fx.setAttribute("aria-hidden", "true");
		document.body.insertBefore(fx, document.body.firstChild);
		document.body.insertBefore(layer, document.body.firstChild);
		var ctx = fx.getContext("2d");

		// Champ de caractères de la tuile : somme d'ondes qui se raccordent d'un bord à l'autre
		var field = new Uint8Array(TX * TY), x, y, k;
		var WAVES = [[1, 0, 0.0], [0, 1, 1.3], [1, 1, 2.1], [2, -1, 0.7], [1, 2, 4.0]];
		for (y = 0; y < TY; y++) for (x = 0; x < TX; x++) {
			var v = 0;
			for (k = 0; k < WAVES.length; k++) v += Math.sin(2 * Math.PI * (WAVES[k][0] * x / TX + WAVES[k][1] * y / TY) + WAVES[k][2]);
			var n = Math.floor((v + 5) / 10 * GLYPHS * 1.3) - 2;		// beaucoup de vide
			field[y * TX + x] = n < 0 ? 0 : (n > GLYPHS ? GLYPHS : n);
		}

		var rgb = "17,17,17", font = "monospace";
		var atlas = document.createElement("canvas"), actx = atlas.getContext("2d");
		function colors() {
			var cs = getComputedStyle(root);
			rgb = cs.getPropertyValue("--glyph").trim() || "17, 17, 17";
			font = cs.getPropertyValue("--mono").trim() || "monospace";
		}
		function paintTile() {						// une seule fois (et au changement de thème)
			colors();
			var tile = document.createElement("canvas"), t = tile.getContext("2d");
			tile.width = TX * CW; tile.height = TY * CH;
			t.font = "14px " + font; t.textBaseline = "top";
			atlas.width = GLYPHS * CW; atlas.height = LEVELS * CH;
			actx.font = "14px " + font; actx.textBaseline = "top";
			var l, g;
			for (l = 0; l < LEVELS; l++) {
				actx.fillStyle = "rgba(" + rgb + "," + ALPHA[l] + ")";
				for (g = 1; g <= GLYPHS; g++) actx.fillText(RAMP.charAt(g), (g - 1) * CW + 2, l * CH + 4);
			}
			for (var yy = 0; yy < TY; yy++) for (var xx = 0; xx < TX; xx++) {
				var nn = field[yy * TX + xx];
				if (nn < 1) continue;
				t.drawImage(atlas, (nn - 1) * CW, (nn >> 1) * CH, CW, CH, xx * CW, yy * CH, CW, CH);
			}
			layer.style.backgroundImage = "url(" + tile.toDataURL("image/png") + ")";
			layer.style.backgroundSize = TX * CW + "px " + TY * CH + "px";
		}
		paintTile();

		if (calm) {							// image fixe, sans souris
			fx.remove();
			new MutationObserver(paintTile).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
			return;
		}

		// Déplacement : 32 paliers = une tuile entière, donc le motif boucle sans coupure
		var drift = null;
		if (layer.animate) {
			drift = layer.animate(
				[{ backgroundPosition: "0px 0px" }, { backgroundPosition: TX * CW + "px " + TY * CH + "px" }],
				{ duration: STEP_MS * TX, iterations: Infinity, easing: "steps(" + TX + ", end)" });
			drift.pause();
		}
		function step() {						// palier actuel (0 à 31)
			if (!drift) return 0;
			return Math.floor(((drift.currentTime || 0) % (STEP_MS * TX)) / STEP_MS);
		}

		// Éclairage autour de la souris
		var mx = -9999, my = -9999, drawnStep = -1, drawnX = -1, drawnY = -1, fxOn = true;
		var cost = 0, costN = 0;
		function size() { fx.width = innerWidth; fx.height = innerHeight; drawnStep = -1; }
		function light() {
			var s = step(), cx = (mx / CW) | 0, cy = (my / CH) | 0;
			if (s === drawnStep && cx === drawnX && cy === drawnY) return;	// rien n'a changé
			drawnStep = s; drawnX = cx; drawnY = cy;
			var t0 = performance.now();
			ctx.clearRect(0, 0, fx.width, fx.height);
			if (mx > -999) {
				var rc = RADIUS / CW, rr = RADIUS / CH, mcx = mx / CW, mcy = my / CH;
				var x0 = Math.max(0, (mcx - rc) | 0), x1 = Math.min((fx.width / CW) | 0, Math.ceil(mcx + rc));
				var y0 = Math.max(0, (mcy - rr) | 0), y1 = Math.min((fx.height / CH) | 0, Math.ceil(mcy + rr));
				for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) {
					var dx = (xx + 0.5 - mcx) / rc, dy = (yy + 0.5 - mcy) / rr, d2 = dx * dx + dy * dy;
					if (d2 >= 1) continue;
					// le motif a glissé de "s" cases : on lit la case d'origine dans la tuile
					var tx = ((xx - s) % TX + TX) % TX, ty = ((yy - s) % TY + TY) % TY;
					var n = field[ty * TX + tx];
					if (n < 2) n = 2;
					var lv = 1 + (n >> 1) + (((1 - d2) * 3.5) | 0);
					if (lv >= LEVELS) lv = LEVELS - 1;
					ctx.drawImage(atlas, (n - 1) * CW, lv * CH, CW, CH, xx * CW, yy * CH, CW, CH);
				}
			}
			cost += performance.now() - t0;
			if (++costN === 30) {					// éclairage trop lent : on le coupe
				if (cost / costN > 6) { fxOn = false; ctx.clearRect(0, 0, fx.width, fx.height); }
				cost = 0; costN = 0;
			}
		}

		// Marche / arrêt
		var timer = 0, activeAt = 0, lite = !!weak;
		function tick() {
			timer = 0;
			if (document.hidden || !document.hasFocus() || performance.now() - activeAt > IDLE) { pause(); return; }
			if (fxOn) light();
			timer = setTimeout(tick, 100);
		}
		function pause() {
			clearTimeout(timer); timer = 0;
			if (drift) drift.pause();
		}
		function wake() {
			activeAt = performance.now();
			if (document.hidden) return;
			if (drift && !lite && drift.playState !== "running") drift.play();
			if (!timer) timer = setTimeout(tick, 0);
		}
		size();
		window.addEventListener("resize", size);
		window.addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; wake(); }, { passive: true });
		document.addEventListener("pointerleave", function () { mx = my = -9999; });
		["keydown", "pointerdown", "wheel", "scroll", "touchstart", "focus"].forEach(function (n) { window.addEventListener(n, wake, { passive: true, capture: true }); });
		window.addEventListener("blur", pause);
		document.addEventListener("visibilitychange", function () { if (document.hidden) pause(); else wake(); });
		new MutationObserver(paintTile).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
		if (window.matchMedia) {
			var mq = window.matchMedia("(prefers-color-scheme: dark)");
			if (mq.addEventListener) mq.addEventListener("change", paintTile);
		}

		// Page lente à l'ouverture ? (moins de 20 images/s sur 12 images) => pas de déplacement
		var probe = 0, p0 = 0;
		(function measure(now) {
			if (!p0) p0 = now;
			if (++probe < 12) { requestAnimationFrame(measure); return; }
			if ((now - p0) / 11 > 50) { lite = true; if (drift) drift.pause(); }
		})(performance.now());
		wake();
	}

	/* ---------- 8. Fenêtre "mes commentaires" (pages d'activité) ----------
	   La zone #console_remark (étiquette + textarea name="remark") est
	   DÉPLACÉE (pas copiée) dans une fenêtre qui s'ouvre avec un bouton
	   toujours visible. Le textarea garde son id, son nom et form="mainform" :
	   il est enregistré exactement comme avant. Sans JS, rien ne change. */
	var notes = null;
	function notesWindow() {
		var zone = document.getElementById("console_remark"), area = document.getElementById("remark");
		if (!zone || !area) return;
		var save = document.getElementById("save_button");

		var btn = document.createElement("button");
		btn.type = "button";
		btn.className = "nsi-notes-btn";
		btn.setAttribute("aria-haspopup", "dialog");
		btn.setAttribute("aria-controls", "nsi-notes");
		btn.setAttribute("aria-expanded", "false");
		btn.innerHTML = "<span class='nsi-key'>[c]</span> mes commentaires<span class='nsi-notes-dot' aria-hidden='true'></span>";

		var box = document.createElement("div");
		box.className = "nsi-notes";
		box.id = "nsi-notes";
		box.hidden = true;
		box.innerHTML =
			"<div class='nsi-notes-win' role='dialog' aria-modal='true' aria-labelledby='nsi-notes-title'>" +
			"<div class='nsi-notes-bar'><span id='nsi-notes-title'>commentaires.txt</span>" +
			"<button type='button' class='nsi-notes-close'><span class='nsi-key'>[esc]</span> fermer</button></div>" +
			"<div class='nsi-notes-body'></div>" +
			"<div class='nsi-notes-foot'><span class='nsi-notes-state' aria-live='polite'></span></div></div>";
		box.querySelector(".nsi-notes-body").appendChild(zone);	// déplacement, pas de copie

		// Bouton "Sauvegarder" de la fenêtre : il appuie simplement sur le vrai
		var foot = box.querySelector(".nsi-notes-foot"), state = box.querySelector(".nsi-notes-state"), proxy = null;
		if (save) {
			proxy = document.createElement("button");
			proxy.type = "button";
			proxy.className = "nsi-notes-save";
			proxy.textContent = "Sauvegarder";
			proxy.addEventListener("click", function () { if (!save.disabled) save.click(); });
			foot.appendChild(proxy);
		}
		function sync() {
			if (proxy) proxy.disabled = save.disabled;
			state.textContent = save ? (save.disabled ? "enregistré" : "modifié, pas encore enregistré") : "";
			btn.classList.toggle("nsi-has-text", area.value.trim() !== "");
		}
		if (save) new MutationObserver(sync).observe(save, { attributes: true, attributeFilter: ["disabled"] });
		area.addEventListener("input", sync);
		sync();

		function focusables() {
			return Array.prototype.filter.call(box.querySelectorAll("button, textarea, input, select, a[href]"), function (el) {
				return !el.disabled && el.offsetParent !== null;
			});
		}
		function open() {
			box.hidden = false;
			root.classList.add("nsi-notes-open");
			btn.setAttribute("aria-expanded", "true");
			area.focus();
		}
		function close() {
			box.hidden = true;
			root.classList.remove("nsi-notes-open");
			btn.setAttribute("aria-expanded", "false");
			btn.focus();
		}
		btn.addEventListener("click", open);
		box.querySelector(".nsi-notes-close").addEventListener("click", close);
		box.addEventListener("mousedown", function (e) { if (e.target === box) close(); });	// clic à côté de la fenêtre
		box.addEventListener("keydown", function (e) {
			if (e.key === "Escape") { e.preventDefault(); close(); return; }
			if (e.key !== "Tab") return;
			var f = focusables(); if (!f.length) return;
			var first = f[0], lastEl = f[f.length - 1];
			if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
			else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
		});
		document.body.appendChild(btn);
		document.body.appendChild(box);
		root.classList.add("nsi-has-notes");
		notes = { open: open, isOpen: function () { return !box.hidden; } };
	}

	/* ---------- 9. Barre d'état en bas de l'écran ---------- */
	function slug(s) {
		return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
	}
	function statusBar(menu) {
		var path = "~";
		var chosenNav = document.querySelector("nav#headernav li.chosen > button[value]");
		var title = document.querySelector("#console_title p");
		if (menu && title) {
			var step = menu.querySelector("button.progress.chosen");
			path += "/" + slug(txt(title)) + (step ? "/" + slug(step.getAttribute("data-label") || txt(step)) : "");
		} else if (chosenNav) {
			var v = chosenNav.getAttribute("value");
			path += "/" + (v === "menu.account" ? "compte" : v === "menu.home" ? "accueil" : slug(txt(chosenNav)));
		} else if (document.querySelector("form.box, #registerform")) {
			path += "/connexion";
		}
		var bar = document.createElement("div");
		bar.className = "nsi-status";
		bar.setAttribute("aria-hidden", "true");	// décoratif : tout y est déjà ailleurs
		var hints = document.getElementById("headernav") ? "<span>[1-6] menu</span><span>[t] thème</span>" : "<span>[t] thème</span>";
		if (notes) hints += "<span>[c] commentaires</span>";
		bar.innerHTML = "<b>NSI</b><span class='nsi-path'>" + esc(path) + "</span><span class='nsi-hints'>" + hints + "</span>" +
			"<span class='nsi-save'></span><span class='nsi-clock'></span>";
		document.body.appendChild(bar);
		root.classList.add("nsi-has-status");
		var save = document.getElementById("save_button"), saveEl = bar.querySelector(".nsi-save");
		function saveState() { if (save) saveEl.textContent = save.disabled ? "[ok] enregistré" : "[*] modifié"; }
		if (save) new MutationObserver(saveState).observe(save, { attributes: true, attributeFilter: ["disabled"] });
		saveState();
		var clock = bar.querySelector(".nsi-clock");
		function tick() { var d = new Date(); clock.textContent = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
		tick();
		setInterval(tick, 15000);
	}

	/* ---------- 10. Raccourcis clavier ----------
	   1 à 6 : rubriques du menu (on clique le vrai bouton : même
	   comportement qu'à la souris, y compris l'alerte "non enregistré") ;
	   t : thème ; c : commentaires. Inactifs pendant la saisie. */
	var KEYS = { "1": "menu.home", "2": "menu.ressources", "3": "menu.activities:normal", "4": "menu.activities:python", "5": "menu.activities:projet", "6": "menu.wall" };
	function keyboard() {
		document.addEventListener("keydown", function (e) {
			if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
			var el = e.target;
			if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
			if (notes && notes.isOpen()) return;
			var modal = document.getElementById("unsavedModal");
			if (modal && getComputedStyle(modal).display !== "none") return;
			var k = e.key.toLowerCase(), target = null;
			if (KEYS[k]) target = document.querySelector("nav#headernav button[value='" + KEYS[k] + "']");
			else if (k === "t") target = Array.prototype.filter.call(document.querySelectorAll(".nsi-theme-toggle"), function (b) { return b.offsetParent !== null; })[0];
			else if (k === "c" && notes) { e.preventDefault(); notes.open(); return; }
			if (target && target.offsetParent !== null) { e.preventDefault(); target.click(); }
		});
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
			loader();
			celebrations(menu);
			background();
			notesWindow();
			statusBar(menu);
			keyboard();
		} catch (e) {
			if (window.console) console.warn("refonte.js :", e);
		}
	}
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
	else init();
})();
