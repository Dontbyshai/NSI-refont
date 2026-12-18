/* ============================================================================
   demo-nav.js — UNIQUEMENT pour la démonstration statique de nsi.shai.biz.
   ----------------------------------------------------------------------------
   La démo est une copie HTML sans PHP : ce script fait fonctionner les clics
   (menus, activités, étapes, précédent / suivant, déconnexion, connexion)
   en ouvrant la page de démonstration correspondante.
   Il ne fait PAS partie de la refonte : le professeur ne doit pas l'installer.
   Il ne modifie ni refonte-v2.css ni refonte-v2.js.
   ========================================================================== */
(function () {
  "use strict";
  var inPublic = /\/pages-publiques\//.test(location.pathname);
  var base = inPublic ? "../" : "../";
  var here = (location.pathname.split("/").pop() || "");

  var MENU = {
    "menu.home": "pages/01-accueil.html",
    "menu.ressources": "pages/02-ressources.html",
    "menu.activities:normal": "pages/03-activites.html",
    "menu.activities:python": "pages/04-python.html",
    "menu.activities:projet": "pages/05-projets.html",
    "menu.wall": "pages/06-idees.html",
    "menu.account": "pages/07-compte.html"
  };
  var OPEN = {
    "activity.open:15": "pages/08-activite-recursivite-E1.html",
    "activity.open:54": "pages/09-activite-python-poo.html",
    "activity.open:51": "pages/10-projet-escape-game.html"
  };
  var BY_NAME = [
    [/r[ée]cursivit/i, "pages/08-activite-recursivite-E1.html"],
    [/orient[ée]e? objet|poo/i, "pages/09-activite-python-poo.html"],
    [/escape|robot|site web/i, "pages/10-projet-escape-game.html"]
  ];
  // Pages d'exemple ouvertes par les autres activités / projets de la démo
  function sampleForList() {
    if (/04-python/.test(here)) return "pages/09-activite-python-poo.html";
    if (/05-projets/.test(here)) return "pages/10-projet-escape-game.html";
    return "pages/08-activite-recursivite-E1.html";
  }
  function listForDetail() {
    if (/09-/.test(here)) return "pages/04-python.html";
    if (/10-/.test(here)) return "pages/05-projets.html";
    return "pages/03-activites.html";
  }

  function go(path) { if (path) location.href = base + path; }

  /* ---------- Petit message discret ---------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "nsi-demo-toast";
      toastEl.setAttribute("role", "status");
      var st = document.createElement("style");
      st.textContent =
        ".nsi-demo-toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,8px);z-index:500;" +
        "padding:10px 14px;border-radius:10px;background:var(--nsi-ink,#23272B);color:var(--nsi-canvas,#F8F6EC);" +
        "font:500 13px/18px var(--nsi-font,system-ui,sans-serif);box-shadow:0 4px 14px rgba(0,0,0,.14);" +
        "opacity:0;pointer-events:none;transition:opacity 160ms ease,transform 160ms ease;max-width:calc(100vw - 32px);text-align:center}" +
        ".nsi-demo-toast.show{opacity:1;transform:translate(-50%,0)}" +
        ".nsi-progress .nsi-item[data-demo-link]{cursor:pointer;border-radius:6px}" +
        ".nsi-progress .nsi-item[data-demo-link]:hover .nsi-name{text-decoration:underline;text-underline-offset:3px}" +
        "section#menu_progression button.progress[data-demo-off]{cursor:default}";
      document.head.appendChild(st);
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
  }

  /* ---------- Étapes : précédent / suivant dans la page de progression ---------- */
  function steps() {
    return Array.prototype.slice.call(document.querySelectorAll("section#menu_progression button.progress"));
  }
  function stepMove(dir) {
    var list = steps();
    var i = list.findIndex(function (b) { return b.classList.contains("chosen"); });
    if (i < 0) i = 0;
    var j = i + dir;
    while (j >= 0 && j < list.length && list[j].disabled) j += dir;
    if (j < 0) { go(listForDetail()); return; }
    if (j >= list.length) { toast("Dernière étape de cette démonstration."); return; }
    stepSelect(list[j], j > i);
  }
  function stepSelect(btn, forward) {
    var list = steps();
    var cur = list.findIndex(function (b) { return b.classList.contains("chosen"); });
    var idx = list.indexOf(btn);
    if (idx === cur) return;
    list.forEach(function (b) { b.classList.remove("chosen"); });
    btn.classList.add("chosen");
    var label = (btn.textContent || "").trim().replace(/\s+/g, " ");
    var part = btn.parentElement && btn.parentElement.classList.contains("part") ? btn.parentElement : null;
    if (part) {
      var head = "";
      for (var c = part.firstChild; c; c = c.nextSibling) { if (c.nodeType === 3 && c.textContent.trim()) { head = c.textContent.trim().replace(/\s+/g, " "); break; } }
      if (head && head !== label) label = head + (/^\d+$/.test(label) ? " " + label : " · " + label);
      else if (head) label = /^\d+$/.test(head) ? "n° " + head : head;
    }
    toast("Étape « " + label.replace(/\s+/g, " ") + " » : seule l'étape d'exemple est reproduite dans la démonstration.");
    try { btn.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) {}
  }

  /* ---------- Sauvegarde simulée ---------- */
  function demoSave() {
    var btn = document.getElementById("save_button");
    if (btn) btn.disabled = true;
    document.querySelectorAll("textarea.rawdata").forEach(function (t) { t.setAttribute("data-demo-saved", "1"); });
    toast("Réponses enregistrées (démonstration).");
    window.__nsiDemoDirty = false;
  }
  function markDirty() {
    var btn = document.getElementById("save_button");
    if (btn) btn.disabled = false;
    window.__nsiDemoDirty = true;
  }

  /* ---------- Clics ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    // Déconnexion
    var out = t.closest("a#deconnexion, a[href='/logout.php']");
    if (out) { e.preventDefault(); go("pages-publiques/login.html"); return; }
    var reg = t.closest("a[href='/register.php']");
    if (reg) { e.preventDefault(); go("pages-publiques/register.html"); return; }
    var log = t.closest("a[href='/login.php'], a[href='/index.php']");
    if (log) { e.preventDefault(); go("pages-publiques/login.html"); return; }

    // Lignes « À reprendre » de l'accueil
    var item = t.closest(".nsi-progress .nsi-item");
    if (item) {
      var name = (item.querySelector(".nsi-name") || item).textContent || "";
      var dest = null;
      for (var k = 0; k < BY_NAME.length; k++) if (BY_NAME[k][0].test(name)) dest = BY_NAME[k][1];
      if (!dest) {
        var small = item.querySelector(".nsi-name small");
        var cat = small ? small.textContent : "";
        dest = /python/i.test(cat) ? "pages/09-activite-python-poo.html" : /projet/i.test(cat) ? "pages/10-projet-escape-game.html" : "pages/08-activite-recursivite-E1.html";
      }
      go(dest);
      return;
    }

    // Enregistrer
    if (t.closest("#save_button")) { e.preventDefault(); demoSave(); return; }

    // Fenêtre « modifications non enregistrées » (au cas où elle s'affiche)
    if (t.closest("#cancelLeave")) { var m = document.getElementById("unsavedModal"); if (m) m.style.display = "none"; return; }

    var btn = t.closest("button[name='nav'], input[name='nav']");
    if (!btn || btn.disabled) return;
    var val = btn.getAttribute("value") || "";
    if (MENU[val]) { e.preventDefault(); go(MENU[val]); return; }
    if (val.indexOf("activity.open:") === 0) { e.preventDefault(); go(OPEN[val] || sampleForList()); return; }
    if (val === "activity.next") { e.preventDefault(); stepMove(1); return; }
    if (val === "activity.prev") { e.preventDefault(); stepMove(-1); return; }
    if (val.indexOf("activity.goto:") === 0) { e.preventDefault(); stepSelect(btn); return; }
  }, true);

  // Empêche tout envoi POST (la démo n'a pas de serveur PHP)
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f) return;
    e.preventDefault();
    if (f.id === "nav_form") return;
    if (inPublic) {
      if (/register/.test(here)) {
        var fn = f.querySelector("[name='us_firstname']"), ln = f.querySelector("[name='us_lastname']");
        var nm = ((fn && fn.value) || "").trim() + " " + ((ln && ln.value) || "").trim();
        try { if (nm.trim()) localStorage.setItem("nsi-v2-name", nm.trim()); } catch (x) {}
      }
      go("pages/01-accueil.html");
      return;
    }
    if (f.id === "mainform") { demoSave(); }
  }, true);

  document.addEventListener("input", function (e) {
    if (e.target && e.target.matches && e.target.matches("textarea, input[type='text']") && !inPublic) markDirty();
  });

  // Langue sur la page compte (démo)
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button[name='us_language']");
    if (!b) return;
    e.preventDefault();
    document.querySelectorAll("button[name='us_language']").forEach(function (x) { x.classList.remove("chosen"); x.disabled = false; });
    b.classList.add("chosen"); b.disabled = true;
    toast(b.value === "en" ? "Language: English (demo, interface stays in French)." : "Langue : français.");
  });

  // Connexion / inscription : la démo n'exige pas d'identifiants
  if (inPublic) {
    var rmReq = function () { document.querySelectorAll("form.box [required]").forEach(function (el) { el.removeAttribute("required"); }); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", rmReq); else rmReq();
  }

  // Liens « À reprendre » repérables
  function tagItems() {
    document.querySelectorAll(".nsi-progress .nsi-item").forEach(function (it) {
      it.setAttribute("data-demo-link", "1");
      it.setAttribute("role", "link");
      it.setAttribute("tabindex", "0");
    });
  }
  document.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target && e.target.matches && e.target.matches(".nsi-progress .nsi-item")) { e.preventDefault(); e.target.click(); }
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(tagItems, 0); });
  else setTimeout(tagItems, 0);
})();
